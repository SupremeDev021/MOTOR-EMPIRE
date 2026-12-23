import { recordCareer, advanceCareer } from "../game/career/engine";
import { randomInt, randomUUID } from "node:crypto";
import type { GameStore } from "./store";
import {
  auctionFactory,
  auctionTotal,
  auctionTiming,
  AuctionV2,
} from "../game/v2/auctions";
import { V2_RULES } from "../game/v2/rules";
import { RULES, money } from "../game/config";
import { postLedger } from "../game/accounting";
import { publicCar } from "../game/v2/vehicles";
type Member = {
  publicId: string;
  name: string;
  deposit: number;
  seen: number;
  joined: boolean;
};
export type Room = {
  id: string;
  lot: AuctionV2;
  members: Record<string, Member>;
  leader?: string;
  revision: number;
  closed: boolean;
  history: { at: number; text: string }[];
};
function saveRoom(store: GameStore, r: Room) {
  store.db
    .prepare(
      "INSERT INTO demo_rooms(id,state,ends,closed) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET state=excluded.state,ends=excluded.ends,closed=excluded.closed",
    )
    .run(r.id, JSON.stringify(r), r.lot.ends, r.closed ? 1 : 0);
}
function latest(store: GameStore) {
  const row = store.db
    .prepare("SELECT state FROM demo_rooms ORDER BY rowid DESC LIMIT 1")
    .get() as { state: string } | undefined;
  return row ? (JSON.parse(row.state) as Room) : undefined;
}
export function roomView(r: Room, sid: string, now: number) {
  const member = r.members[sid];
  return {
    id: r.id,
    revision: r.revision,
    closed: r.closed,
    car: publicCar(r.lot.car),
    bid: r.lot.bid,
    nextBid: r.lot.bid + RULES.bidStep,
    totalNext: auctionTotal(r.lot, r.lot.bid + RULES.bidStep),
    ends: r.lot.ends,
    opened: r.lot.opened,
    timing: auctionTiming(r.lot),
    feePercent: r.lot.feePercent,
    transport: r.lot.transport,
    documents: r.lot.documents,
    deposit: V2_RULES.auctionDeposit,
    joined: member?.joined ?? false,
    leading: r.leader === sid,
    leader: r.leader ? r.members[r.leader]?.name : undefined,
    online: Object.values(r.members)
      .filter((m) => now - m.seen < 15_000)
      .map((m) => ({ id: m.publicId, name: m.name, joined: m.joined })),
    history: r.history.slice(-30),
    mode: "members-only",
  };
}
export type RoomView = ReturnType<typeof roomView>;
export function processRoomTick(store: GameStore, now: number) {
  const rows = store.db
    .prepare("SELECT state FROM demo_rooms WHERE closed=0 AND ends<=?")
    .all(now) as { state: string }[];
  for (const row of rows) {
    const r: Room = JSON.parse(row.state);
    for (const [id, m] of Object.entries(r.members)) {
      if (!m.joined) continue;
      const s = store.load(id);
      if (!s) continue;
      const g = s.game;
      if (r.leader === id) {
        const total = auctionTotal(r.lot, r.lot.bid);
        if ((g.onlineReserved ?? 0) < total)
          throw Error(
            "Reserva online inconsistente: liquidação será tentada novamente.",
          );
        if (g.onlineReserved! > total)
          postLedger(
            g,
            g.onlineReserved! - total,
            "Leilão online • liberação excedente",
            now,
            "reservation",
          );
        const c = {
          ...structuredClone(r.lot.car),
          status: "transit" as const,
          cost: r.lot.bid,
          expenses: total - r.lot.bid,
          transportEnd: now + V2_RULES.transportMs,
        };
        c.history.push(
          `Arrematado na sala online ${r.id}; transporte automático previsto em edital`,
        );
        g.cars.push(c);
        g.buys++;
        g.wins++;
        recordCareer(g, "auction", now, r.id);
        advanceCareer(g, now);
        g.xp += 40;
        g.simulation.auctionContracts.push({
          id: r.id,
          carId: c.id,
          bid: r.lot.bid,
          fee: Math.ceil((r.lot.bid * r.lot.feePercent) / 100),
          transport: r.lot.transport,
          documents: r.lot.documents,
          total,
          at: now,
        });
        postLedger(
          g,
          0,
          "Leilão online • contrato liquidado e transporte iniciado",
          now,
          "settlement",
        );
        g.messages.unshift(
          "Você venceu a sala online. Contrato liquidado e transporte iniciado.",
        );
      } else if (g.onlineReserved)
        postLedger(
          g,
          g.onlineReserved,
          "Leilão online • caução liberada",
          now,
          "reservation",
        );
      g.onlineReserved = 0;
      g.onlineSlot = false;
      g.revision++;
      store.save(id, s, now);
    }
    r.closed = true;
    r.revision++;
    r.history.push({
      at: now,
      text: r.leader
        ? `Encerrado. Vencedor: ${r.members[r.leader].name}.`
        : "Encerrado sem lances; cauções liberadas.",
    });
    saveRoom(store, r);
  }
}
export function roomRequest(
  store: GameStore,
  sid: string,
  action?: {
    type: "join" | "bid" | "leave";
    key: string;
    revision: number;
    accepted?: boolean;
  },
  now = Date.now(),
) {
  return store.transaction(() => {
    processRoomTick(store, now);
    const s = store.load(sid);
    if (!s) throw Error("Sessão do jogo expirada.");
    let r = latest(store);
    if (!r || (r.closed && now - r.lot.ends >= V2_RULES.roomCooldownMs)) {
      const lot = auctionFactory(randomInt(1, 2_000_000_000), now);
      lot.id = `online-${now}`;
      r = {
        id: lot.id,
        lot,
        members: {},
        revision: 0,
        closed: false,
        history: [
          {
            at: now,
            text: "Sala compartilhada por jogadores conectados a este servidor.",
          },
        ],
      };
    }
    if (!r.members[sid])
      r.members[sid] = {
        publicId: `p-${randomUUID()}`,
        name: `${s.game.simulation.company.name} #${Object.keys(r.members).length + 1}`,
        deposit: 0,
        seen: now,
        joined: false,
      };
    const member = r.members[sid];
    member.seen = now;
    const g = s.game;
    if (action) {
      const key = `room:${r.id}:${action.key}`;
      if (s.keys.includes(key)) {
        saveRoom(store, r);
        return roomView(r, sid, now);
      }
      if (g.life?.pending)
        throw Error("Resolva a decisão da trajetória antes de agir no leilão.");
      if (action.revision !== r.revision)
        throw Error(
          "A sala recebeu outra atualização. Confira o lance atual e tente novamente.",
        );
      if (r.closed) throw Error("Sala encerrada.");
      if (action.type === "join") {
        if (!action.accepted)
          throw Error("Aceite o edital antes de participar.");
        if (member.joined) throw Error("Participação já confirmada.");
        if (g.onlineReserved) throw Error("Há reserva online em outra sala.");
        postLedger(
          g,
          -V2_RULES.auctionDeposit,
          "Leilão online • caução (não é taxa)",
          now,
          "reservation",
        );
        g.onlineReserved = V2_RULES.auctionDeposit;
        member.deposit = V2_RULES.auctionDeposit;
        member.joined = true;
        r.history.push({
          at: now,
          text: `${member.name} aceitou edital e prestou caução.`,
        });
      } else if (action.type === "leave") {
        if (!member.joined || r.leader === sid)
          throw Error(
            "Líder não pode desistir; participação deve estar ativa.",
          );
        postLedger(
          g,
          g.onlineReserved ?? 0,
          "Leilão online • caução devolvida na saída",
          now,
          "reservation",
        );
        g.onlineReserved = 0;
        g.onlineSlot = false;
        member.joined = false;
        member.deposit = 0;
      } else {
        if (!member.joined) throw Error("Preste caução e aceite o edital.");
        if (r.leader === sid) throw Error("Você já lidera a sala.");
        const occupied =
          g.cars.filter((c) =>
            ["garage", "listed", "repair", "transit"].includes(c.status),
          ).length + (g.auction.leading && !g.auction.collected ? 1 : 0);
        if (occupied >= g.capacity)
          throw Error("Garagem cheia ou vaga reservada em outro leilão.");
        const bid = r.lot.bid + RULES.bidStep,
          total = auctionTotal(r.lot, bid);
        postLedger(
          g,
          -(total - (g.onlineReserved ?? 0)),
          `Leilão online • reserva para ${money(bid)}`,
          now,
          "reservation",
        );
        g.onlineReserved = total;
        g.onlineSlot = true;
        if (r.leader) {
          const old = store.load(r.leader);
          if (!old) throw Error("Participante anterior indisponível.");
          const deposit = r.members[r.leader].deposit;
          postLedger(
            old.game,
            (old.game.onlineReserved ?? 0) - deposit,
            "Leilão online • lance superado; saldo excedente liberado",
            now,
            "reservation",
          );
          old.game.onlineReserved = deposit;
          old.game.onlineSlot = false;
          old.game.revision++;
          old.game.messages.unshift(
            "Seu lance online foi superado por outro membro.",
          );
          store.save(r.leader, old, now);
        }
        r.leader = sid;
        r.lot.bid = bid;
        const timing = auctionTiming(r.lot);
        if (r.lot.ends - now <= timing.antiSnipe)
          r.lot.ends = Math.min(
            r.lot.opened + timing.maximum,
            Math.max(r.lot.ends, now + timing.extension),
          );
        r.history.push({ at: now, text: `${member.name}: ${money(bid)}` });
      }
      r.revision++;
      g.revision++;
      s.keys.push(key);
      s.keys = s.keys.slice(-2000);
      store.save(sid, s, now);
    }
    saveRoom(store, r);
    return roomView(r, sid, now);
  });
}
