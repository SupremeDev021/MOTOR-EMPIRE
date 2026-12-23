import { randomUUID, randomInt } from "node:crypto";
import {
  createGame,
  act,
  tick,
  type Game,
  type Action,
} from "../../game/engine";
import { V2_RULES } from "../../game/v2/rules";
import type {
  AccountRepository,
  AccountRecord,
  AccountChange,
} from "./repository";
import { AccountError } from "./client";
export type AccountAction = Action & { key: string; revision: number };
export function nextDue(g: Game) {
  return Math.min(
    g.simulation.lastMarket + V2_RULES.marketMs,
    g.simulation.lastDay + V2_RULES.dayMs,
    ...g.cars.flatMap((c) => (c.jobs ?? []).map((j) => j.ends)),
    ...g.cars.filter((c) => c.status === "transit").map((c) => c.transportEnd!),
    ...(g.auction.closed ? [] : [g.auction.ends, g.auction.npcNext]),
  );
}
export function accountChange(
  player: string,
  previous: AccountRecord,
  state: Game,
  key: string = randomUUID(),
): AccountChange {
  const last = previous.state.ledger[0]?.id ?? 0;
  return {
    player,
    expected_revision: previous.revision,
    request_key: key,
    state,
    entries: state.ledger.filter((e) => e.id > last).reverse(),
    due_at: new Date(nextDue(state)).toISOString(),
  };
}
export class AccountStore {
  constructor(public repository: AccountRepository) {}
  async request(
    player: string,
    action?: AccountAction,
    now = Date.now(),
  ): Promise<Game> {
    await this.repository.consume(player);
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.performRequest(player, action, now);
      } catch (error) {
        if (
          action ||
          attempt >= 2 ||
          !(error instanceof AccountError) ||
          error.code !== "revision_conflict"
        )
          throw error;
      }
    }
  }
  private async performRequest(
    player: string,
    action: AccountAction | undefined,
    now: number,
  ): Promise<Game> {
    let loaded = await this.repository.load(player, action?.key);
    if (!loaded.record) {
      const initial = createGame(now, randomInt(1, 2_000_000_000));
      initial.demoTools = false;
      initial.scenarioTools = false;
      initial.simulation.company.name =
        loaded.company
          .normalize("NFC")
          .replace(/[\p{Cc}\p{Cf}<>]/gu, "")
          .trim()
          .slice(0, 40) || "Minha empresa";
      if (initial.simulation.company.name.length < 2)
        initial.simulation.company.name = "Minha empresa";
      tick(initial, now);
      try {
        await this.repository.commit({
          player,
          expected_revision: 0,
          request_key: randomUUID(),
          state: initial,
          entries: [],
          due_at: new Date(nextDue(initial)).toISOString(),
        });
      } catch (error) {
        if (!(
          error instanceof AccountError && error.code === "revision_conflict"
        ))
          throw error;
      }
      loaded = await this.repository.load(player, action?.key);
    }
    if (!loaded.record)
      throw new AccountError("Não foi possível preparar sua partida.");
    if (loaded.processed) return loaded.record.state;
    const previous = loaded.record;
    if (action && action.revision !== previous.revision)
      throw new AccountError(
        "Seu progresso foi atualizado em outra sessão. Confira e tente novamente.",
        409,
        "revision_conflict",
      );
    let state = structuredClone(previous.state);
    state.demoTools = false;
    state.scenarioTools = false;
    tick(state, now);
    state.simulation.absenceDaysCharged = 0;
    if (action) {
      if (["demo-plan", "demo-scenario"].includes(action.type))
        throw new AccountError(
          "Cenários de teste não estão disponíveis em contas de jogadores.",
          400,
          "invalid_action",
        );
      try {
        state = act(state, action, now);
      } catch (error) {
        throw new AccountError((error as Error).message, 400, "invalid_action");
      }
    }
    if (!action && JSON.stringify(previous.state) === JSON.stringify(state))
      return state;
    const result = await this.repository.commit(
      accountChange(player, previous, state, action?.key),
    );
    if (result.replay) {
      const current = await this.repository.load(player);
      if (!current.record) throw new AccountError("Progresso indisponível.");
      return current.record.state;
    }
    state.revision = result.revision;
    return state;
  }
  async processDue(now = Date.now()) {
    const due = await this.repository.due();
    let completed = 0;
    for (const row of due) {
      try {
        const state = structuredClone(row.state);
        state.demoTools = false;
        state.scenarioTools = false;
        tick(state, now);
        const result = await this.repository.commit(
          accountChange(
            row.player_id,
            { state: row.state, revision: row.revision },
            state,
          ),
        );
        if (!result.replay) completed++;
      } catch (error) {
        if (!(error instanceof AccountError && error.status === 409))
          console.error("account_worker_retry", {
            code: error instanceof AccountError ? error.code : "worker_error",
          });
      }
    }
    return completed;
  }
}
