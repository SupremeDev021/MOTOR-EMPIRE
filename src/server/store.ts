import { publicLife } from "../game/life/engine";
import { processRoomTick } from "./rooms";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { randomInt, randomUUID } from "node:crypto";
import { createGame, act, tick, Game, Action } from "../game/engine";
import { RULES } from "../game/config";
import { publicCar } from "../game/v2/vehicles";
import { score, creditLimit, debt } from "../game/v2/bank";
import { dailyCost } from "../game/v2/shop";
import { V2_RULES } from "../game/v2/rules";
export type StoredSession = {
  game: Game;
  expires: number;
  window: number;
  count: number;
  keys: string[];
};
export type StoreResult = {
  id: string;
  session: StoredSession;
  error?: string;
  status?: number;
};
export function gameView(g: Game) {
  return {
    ...g,
    life: publicLife(g),
    simulation: { ...g.simulation, seed: undefined },
    bankSummary: {
      score: score(g),
      limit: creditLimit(g),
      debt: debt(g),
      dailyCost: dailyCost(g),
      netWorth:
        g.cash +
        g.cars
          .filter((c) =>
            ["garage", "listed", "repair", "transit"].includes(c.status),
          )
          .reduce((s, c) => s + c.market, 0) +
        g.auction.reserved +
        (g.onlineReserved ?? 0) -
        debt(g),
      netProfit:
        g.profit -
        g.simulation.operatingPaid -
        g.simulation.interestPaid +
        (g.life?.netResult ?? 0),
    },
    cars: g.cars.map(publicCar),
    auction: {
      ...g.auction,
      car: publicCar(g.auction.car),
      npcBudget: undefined,
      npcNext: undefined,
      npcs: g.auction.npcs.map((n) => ({
        name: n.name,
        profile: n.profile,
        lastBid: n.lastBid,
      })),
    },
  };
}
export class GameStore {
  db: DatabaseSync;
  constructor(path: string) {
    if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS demo_sessions(id TEXT PRIMARY KEY,state TEXT NOT NULL,expires INTEGER NOT NULL,updated INTEGER NOT NULL,next_due INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS demo_due ON demo_sessions(next_due);
 CREATE TABLE IF NOT EXISTS demo_rooms(id TEXT PRIMARY KEY,state TEXT NOT NULL,ends INTEGER NOT NULL,closed INTEGER NOT NULL DEFAULT 0);
 `);
  }
  transaction<T>(callback: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const result = callback();
      this.db.exec("COMMIT");
      return result;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }
  load(id: string): StoredSession | undefined {
    const row = this.db
      .prepare("SELECT state FROM demo_sessions WHERE id=?")
      .get(id) as { state: string } | undefined;
    return row ? JSON.parse(row.state) : undefined;
  }
  save(id: string, s: StoredSession, now: number) {
    const g = s.game;
    const jobs = g.cars.flatMap((c) => (c.jobs ?? []).map((j) => j.ends));
    const due = Math.min(
      g.simulation.lastMarket + V2_RULES.marketMs,
      g.simulation.lastDay + V2_RULES.dayMs,
      ...jobs,
      ...g.cars
        .filter((c) => c.status === "transit")
        .map((c) => c.transportEnd!),
      ...(g.auction.closed ? [] : [g.auction.ends, g.auction.npcNext]),
    );
    this.db
      .prepare(
        "INSERT INTO demo_sessions VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET state=excluded.state,expires=excluded.expires,updated=excluded.updated,next_due=excluded.next_due",
      )
      .run(id, JSON.stringify(s), s.expires, now, due);
  }
  request(
    existingId: string | undefined,
    action?: Action & { key: string; revision: number },
    now = Date.now(),
  ): StoreResult {
    return this.transaction(() => {
      this.db.prepare("DELETE FROM demo_sessions WHERE expires<?").run(now);
      let id = existingId ?? randomUUID(),
        s = existingId ? this.load(existingId) : undefined;
      if (!s) {
        const count = this.db
          .prepare("SELECT count(*) AS count FROM demo_sessions")
          .get() as { count: number };
        if (count.count >= 1000) throw Error("Jogo temporariamente lotado.");
        id = randomUUID();
        s = {
          game: createGame(
            now,
            process.env.MOTOR_TEST_SEED
              ? Number(process.env.MOTOR_TEST_SEED)
              : randomInt(1, 2_000_000_000),
          ),
          expires: now + RULES.sessionMs,
          window: now,
          count: 0,
          keys: [],
        };
        s.game.demoTools = process.env.NODE_ENV !== "production";
        s.game.scenarioTools = process.env.MOTOR_DEMO_SCENARIOS === "1";
      }
      s.game.scenarioTools = process.env.MOTOR_DEMO_SCENARIOS === "1";
      s.expires = now + RULES.sessionMs;
      tick(s.game, now);
      s.game.simulation.absenceDaysCharged = 0;
      let error: string | undefined, status: number | undefined;
      if (now - s.window > 60_000) {
        s.window = now;
        s.count = 0;
      }
      s.count++;
      if (s.count > 180) {
        error = "Muitas requisições. Aguarde um minuto.";
        status = 429;
      } else if (action && !s.keys.includes(action.key)) {
        if (action.revision !== s.game.revision) {
          error = "Seu estado foi atualizado em outra aba. Tente novamente.";
          status = 409;
        } else
          try {
            s.game = act(s.game, action, now);
            s.keys.push(action.key);
            s.keys = s.keys.slice(-2000);
          } catch (e) {
            error = (e as Error).message;
            status = 400;
          }
      }
      this.save(id, s, now);
      return { id, session: s, error, status };
    });
  }
  processDue(now = Date.now()) {
    return this.transaction(() => {
      processRoomTick(this, now);
      const rows = this.db
        .prepare(
          "SELECT id,state FROM demo_sessions WHERE next_due<=? AND expires>? LIMIT 100",
        )
        .all(now, now) as { id: string; state: string }[];
      for (const row of rows) {
        const s: StoredSession = JSON.parse(row.state);
        tick(s.game, now);
        this.save(row.id, s, now);
      }
      return rows.length;
    });
  }
  close() {
    this.db.close();
  }
}
const holder = globalThis as typeof globalThis & {
  motorV2Store?: GameStore;
  motorV2Timer?: ReturnType<typeof setInterval>;
};
export function getStore() {
  if (!holder.motorV2Store) {
    holder.motorV2Store = new GameStore(
      process.env.MOTOR_DB_PATH ||
        join(
          process.env.VERCEL ? "/tmp" : process.cwd(),
          ".data",
          "motor-demo-v2.sqlite",
        ),
    );
    holder.motorV2Timer = setInterval(() => {
      try {
        holder.motorV2Store?.processDue();
      } catch {
        /* A due record stays queued; the next pass retries. */
      }
    }, 1000);
    holder.motorV2Timer.unref();
  }
  return holder.motorV2Store;
}
