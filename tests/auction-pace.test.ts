import { GameStore } from "../src/server/store";
import { roomRequest } from "../src/server/rooms";
import { describe, it, expect } from "vitest";
import { act, tick } from "../src/game/engine";
import { established } from "./helpers";
import { V2_RULES } from "../src/game/v2/rules";
import { RULES } from "../src/game/config";
import { auctionTotal } from "../src/game/v2/auctions";
describe("pregões curtos e incrementos rápidos", () => {
  it("abre com 45s e permite incremento rápido com reserva integral", () => {
    let g = established();
    expect(g.auction.ends - g.auction.opened).toBe(45000);
    g = act(g, { type: "auction-join", choice: "accept" }, 1);
    const bid = g.auction.bid + RULES.bidStep + 50000,
      cash = g.cash + g.auction.reserved;
    g = act(g, { type: "bid", amount: bid }, 2);
    expect(g.auction.bid).toBe(bid);
    expect(g.auction.reserved).toBe(auctionTotal(g.auction, bid));
    expect(g.cash + g.auction.reserved).toBe(cash);
    expect(g.auction.bids?.at(-1)?.amount).toBe(bid);
  });
  it("rejeita incrementos adulterados sem efeitos parciais", () => {
    const g = act(established(), { type: "auction-join", choice: "accept" }, 1),
      before = structuredClone(g);
    for (const amount of [
      g.auction.bid,
      g.auction.bid + RULES.bidStep + 1,
      Number.NaN,
      1e13,
    ])
      expect(() => act(g, { type: "bid", amount }, 2)).toThrow();
    expect(g).toEqual(before);
  });
  it("reinicia até 12s em vez de somar tempo e nunca ultrapassa 90s", () => {
    let g = act(established(), { type: "auction-join", choice: "accept" }, 1);
    g.auction.npcs.forEach((n) => (n.budget = 0));
    const late = g.auction.ends - 1000;
    g = act(g, { type: "bid" }, late);
    expect(g.auction.ends).toBe(late + 12000);
    const ends = g.auction.ends;
    g = act(g, { type: "bid" }, late + 1);
    expect(g.auction.ends).toBe(ends + 1);
    for (let time = late + 1000; time < 90000; time += 1000)
      g = act(g, { type: "bid" }, time);
    expect(g.auction.ends).toBeLessThanOrEqual(
      g.auction.opened + V2_RULES.maxAuctionMs,
    );
    tick(g, 90001);
    expect(g.auction.closed).toBe(true);
  });
  it("encurta pregões antigos para o novo teto sem apagar o histórico", () => {
    const g = established();
    g.auction.ends = 300000;
    const history = [...g.auction.history];
    tick(g, 91000);
    expect(g.auction.closed).toBe(true);
    expect(g.auction.history).toEqual(expect.arrayContaining(history));
  });
});

it("abre a próxima sala online em cinco segundos após o encerramento", () => {
  const store = new GameStore(":memory:");
  try {
    const session = store.request(undefined, undefined, 0);
    const room = roomRequest(store, session.id, undefined, 1);
    const closed = roomRequest(store, session.id, undefined, room.ends + 1);
    expect(closed.closed).toBe(true);
    const waiting = roomRequest(store, session.id, undefined, room.ends + 4999);
    expect(waiting.id).toBe(room.id);
    const next = roomRequest(store, session.id, undefined, room.ends + 5000);
    expect(next.closed).toBe(false);
    expect(next.id).not.toBe(room.id);
    expect(next.ends - next.opened).toBe(45000);
  } finally {
    store.close();
  }
});
