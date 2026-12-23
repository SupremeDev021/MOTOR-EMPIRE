import { deferLife } from "./helpers";
import { it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import { inboxThreads } from "../src/game/inbox";
import { GameStore } from "../src/server/store";
import { CARE_SERVICES } from "../src/game/v2/care";
it("caixa de entrada usa conversas reais, preserva leitura/arquivo e nunca altera caixa", () => {
  let g = act(createGame(0), { type: "chat-open", carId: "v0" }, 1);
  const thread = inboxThreads(g).find((t) => t.carId === "v0")!;
  expect(thread.unread).toBe(true);
  const cash = g.cash;
  g = act(g, { type: "inbox-update", choice: thread.id, inboxMode: "read" }, 2);
  expect(inboxThreads(g).find((t) => t.id === thread.id)!.unread).toBe(false);
  g = act(
    g,
    { type: "inbox-update", choice: thread.id, inboxMode: "archive" },
    3,
  );
  g = act(g, { type: "inbox-update", choice: thread.id, inboxMode: "mute" }, 4);
  g = act(g, { type: "chat-reply", carId: "v0", choice: "owners" }, 5);
  const changed = inboxThreads(g).find((t) => t.id === thread.id)!;
  expect(changed).toMatchObject({ archived: true, muted: true, unread: true });
  expect(g.cash).toBe(cash);
  expect(() =>
    act(g, { type: "inbox-update", choice: "__proto__", inboxMode: "read" }, 6),
  ).toThrow();
});
it("arquivo e silêncio persistem no mesmo snapshot com idempotência", () => {
  const store = new GameStore(":memory:");
  try {
    let r = store.request(undefined, undefined, 0);
    const a = {
      type: "inbox-update",
      choice: "bank",
      inboxMode: "mute" as const,
      key: crypto.randomUUID(),
      revision: r.session.game.revision,
    };
    r = store.request(r.id, a, 1);
    expect(store.load(r.id)!.game.inbox!.bank.muted).toBe(true);
    store.request(r.id, a, 2);
    expect(store.load(r.id)!.game.inbox!.bank.muted).toBe(true);
  } finally {
    store.close();
  }
});
it("lavagem cobra uma vez, termina no relógio do servidor e não cura componentes", () => {
  let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  deferLife(g);
  const parts = structuredClone(g.cars[0].components),
    cash = g.cash,
    market = g.cars[0].market;
  g = act(g, { type: "care-service", carId: "v0", choice: "wash" }, 2);
  expect(g.cash).toBe(cash - CARE_SERVICES.wash.cost);
  expect(g.cars[0].status).toBe("repair");
  expect(() =>
    act(g, { type: "care-service", carId: "v0", choice: "wash" }, 3),
  ).toThrow();
  tick(g, 60001);
  expect(g.cars[0].cleanliness).toBeUndefined();
  tick(g, 60002);
  expect(g.cars[0].cleanliness).toBe(100);
  expect(g.cars[0].components).toEqual(parts);
  expect(g.cars[0].market).toBe(market);
  expect(g.cars[0].status).toBe("garage");
  tick(g, 60003);
  expect(g.cash).toBe(cash - 8000);
  expect(g.repairs).toBe(0);
  expect(() =>
    act(g, { type: "care-service", carId: "v0", choice: "wash" }, 60004),
  ).toThrow("acabamento");
  expect(g.ledger.reduce((s, e) => s + e.amount, 0)).toBe(g.cash);
});
it("serviço de acabamento recusa carro alheio, saldo insuficiente e chave inválida", () => {
  const fresh = createGame(0);
  expect(() =>
    act(fresh, { type: "care-service", carId: "v0", choice: "wash" }, 1),
  ).toThrow();
  const bought = act(fresh, { type: "buy", carId: "v0" }, 1);
  expect(() =>
    act(bought, { type: "care-service", carId: "v0", choice: "__proto__" }, 2),
  ).toThrow();
  const poor = { ...bought, cash: 0 };
  expect(() =>
    act(poor, { type: "care-service", carId: "v0", choice: "wash" }, 2),
  ).toThrow("Saldo");
  expect(poor.cars[0].jobs).toEqual([]);
});
it("worker conclui estética sem navegador e preserva acabamento após revisão", () => {
  const store = new GameStore(":memory:");
  try {
    let r = store.request(undefined, undefined, 0);
    for (const a of [
      { type: "buy", carId: "v0" },
      { type: "care-service", carId: "v0", choice: "wash" },
    ])
      r = store.request(
        r.id,
        { ...a, key: crypto.randomUUID(), revision: r.session.game.revision },
        1,
      );
    store.processDue(60002);
    expect(store.load(r.id)!.game.cars[0].cleanliness).toBe(100);
    expect(store.load(r.id)!.game.simulation.completedJobs).toHaveLength(1);
    store.processDue(60003);
    expect(store.load(r.id)!.game.simulation.completedJobs).toHaveLength(1);
  } finally {
    store.close();
  }
});
