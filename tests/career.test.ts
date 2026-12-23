import { readyBuyer, saleAct } from "./helpers";
import { it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import {
  objectives,
  collection,
  REAL_DAY,
  recordCareer,
  periodStart,
} from "../src/game/career/engine";
import { GameStore } from "../src/server/store";
import { creditLimit } from "../src/game/v2/bank";
import { EXPANSIONS } from "../src/game/career/expansions";
it("presença usa dia UTC e concede apenas XP/crédito cosmético uma vez", () => {
  const first = createGame(0),
    limit = creditLimit(first);
  let g = act(first, { type: "career-checkin" }, 1);
  expect(g.cash).toBe(first.cash);
  expect(creditLimit(g)).toBe(limit);
  expect(g.career).toMatchObject({ credits: 1, streak: 1, visits: 1 });
  expect(() => act(g, { type: "career-checkin" }, 2)).toThrow("já registrada");
  g = act(g, { type: "career-checkin" }, REAL_DAY + 1);
  expect(g.career?.streak).toBe(2);
  g = act(g, { type: "career-checkin" }, 4 * REAL_DAY + 1);
  expect(g.career?.streak).toBe(1);
  expect(g.cash).toBe(first.cash);
});
it("capítulo de primeira compra é guardado e resgatado uma vez sem dinheiro", () => {
  let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  const award = g.career!.awards.find((a) => a.id === "chapter:first-car")!;
  expect(award.claimedAt).toBeUndefined();
  const cash = g.cash,
    xp = g.xp;
  g = act(g, { type: "career-claim", choice: award.id }, 2);
  expect(g.xp).toBe(xp + 25);
  expect(g.cash).toBe(cash);
  expect(() => act(g, { type: "career-claim", choice: award.id }, 3)).toThrow(
    "já resgatada",
  );
  expect(g.ledger.reduce((s, e) => s + e.amount, 0)).toBe(g.cash);
});
it("objetivo diário conta contatos distintos e não permite farm por reabertura", () => {
  let g = act(createGame(0), { type: "chat-open", carId: "v0" }, 1);
  g = act(g, { type: "chat-open", carId: "v0" }, 2);
  expect(objectives(g, 2, "daily")[0].value).toBe(1);
  g = act(g, { type: "chat-open", carId: "v1" }, 3);
  const task = objectives(g, 3, "daily")[0];
  expect(task.value).toBe(2);
  expect(g.career?.awards.some((a) => a.id === task.id)).toBe(true);
  g = act(g, { type: "career-claim", choice: task.id }, REAL_DAY + 1);
  expect(g.career?.credits).toBe(1);
  expect(objectives(g, REAL_DAY + 1, "daily")[0].value).toBe(0);
});
it("diagnóstico só conta ao concluir; recuperação após meia-noite preserva prêmio anterior", () => {
  const at = REAL_DAY - 2000;
  let g = act(
    createGame(at),
    { type: "diagnose", carId: "v0", choice: "motor" },
    at + 1,
  );
  expect(g.career?.inspections).toBe(0);
  tick(g, at + 59999);
  expect(g.career?.inspections).toBe(0);
  tick(g, at + 60001);
  expect(g.career?.inspections).toBe(1);
  const task = objectives(g, at + 60001, "daily").find(
    (o) => o.key === "inspection",
  )!;
  expect(g.career?.awards.some((a) => a.id === task.id)).toBe(true);
  tick(g, 2 * REAL_DAY);
  expect(g.career?.inspections).toBe(1);
  g = act(g, { type: "career-claim", choice: task.id }, 2 * REAL_DAY + 1);
  expect(g.career?.awards.find((a) => a.id === task.id)?.claimedAt).toBe(
    2 * REAL_DAY + 1,
  );
});
it("serviço que vence no dia anterior ainda produz recompensa guardada ao recuperar", () => {
  const g = act(
    createGame(0),
    { type: "diagnose", carId: "v0", choice: "motor" },
    1,
  );
  tick(g, REAL_DAY + 1);
  const old = objectives(g, 1, "daily").find((o) => o.key === "inspection")!;
  expect(g.career?.awards.some((a) => a.id === old.id)).toBe(true);
  expect(
    objectives(g, REAL_DAY + 1, "daily").find((o) => o.key === "inspection")!
      .value,
  ).toBe(0);
});
it("meta semanal soma lucro e prejuízo sem contar faturamento como margem", () => {
  const g = createGame(0);
  recordCareer(g, "sale", 100, "one", 300000);
  recordCareer(g, "sale", 101, "two", -200000);
  const margin = objectives(g, 101, "weekly").find((o) => o.key === "margin")!;
  expect(margin.value).toBe(100000);
  expect(g.career?.awards.some((a) => a.id === margin.id)).toBe(false);
  recordCareer(g, "sale", 102, "two", 9000000);
  expect(
    objectives(g, 102, "weekly").find((o) => o.key === "margin")!.value,
  ).toBe(100000);
});
it("emblemas exigem créditos e propriedade; não alteram saldo ou crédito bancário", () => {
  let g = createGame(0);
  expect(() =>
    act(g, { type: "career-cosmetic", choice: "founder" }, 1),
  ).toThrow("insuficientes");
  expect(() => act(g, { type: "career-equip", choice: "founder" }, 1)).toThrow(
    "não adquirido",
  );
  for (let i = 0; i < 3; i++)
    g = act(g, { type: "career-checkin" }, i * REAL_DAY + 1);
  const cash = g.cash,
    limit = creditLimit(g);
  g = act(g, { type: "career-cosmetic", choice: "founder" }, 2 * REAL_DAY + 2);
  expect(g.career?.credits).toBe(0);
  expect(g.career?.equipped).toBe("founder");
  expect(g.cash).toBe(cash);
  expect(creditLimit(g)).toBe(limit);
  expect(() =>
    act(g, { type: "career-cosmetic", choice: "founder" }, 2 * REAL_DAY + 3),
  ).toThrow();
  expect(() =>
    act(g, { type: "career-cosmetic", choice: "__proto__" }, 2 * REAL_DAY + 3),
  ).toThrow();
});
it("coleção deriva propriedade adquirida e preserva descoberta após venda", () => {
  let g = createGame(0);
  expect(collection(g)).toHaveLength(0);
  g = act(g, { type: "buy", carId: "v0" }, 1);
  expect(collection(g)).toEqual([g.cars[0].modelId]);
  g = act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 2);
  g = readyBuyer(g);
  g = saleAct(g, { type: "sell", carId: "v0" }, 3);
  expect(collection(g)).toEqual([g.cars[0].modelId]);
  expect(objectives(g, 3, "daily").find((o) => o.key === "sale")!.value).toBe(
    1,
  );
  expect(
    objectives(g, 3, "weekly").find((o) => o.key === "margin")!.value,
  ).toBe(g.profit);
});
it("sessão dura 30 dias de inatividade, renova em acesso e worker não a renova", () => {
  const store = new GameStore(":memory:");
  try {
    let r = store.request(undefined, undefined, 0);
    const id = r.id;
    r = store.request(
      id,
      {
        type: "buy",
        carId: "v0",
        key: crypto.randomUUID(),
        revision: r.session.game.revision,
      },
      1,
    );
    const cash = r.session.game.cash;
    r = store.request(id, undefined, 2 * REAL_DAY);
    expect(r.id).toBe(id);
    expect(r.session.game.cash).toBe(cash);
    expect(r.session.expires).toBe(32 * REAL_DAY);
    store.processDue(31 * REAL_DAY);
    expect(store.load(id)!.expires).toBe(32 * REAL_DAY);
    expect(store.request(id, undefined, 33 * REAL_DAY).id).not.toBe(id);
  } finally {
    store.close();
  }
});
it("replay de presença no banco não duplica XP ou créditos", () => {
  const store = new GameStore(":memory:");
  try {
    const r = store.request(undefined, undefined, 0),
      a = {
        type: "career-checkin",
        key: crypto.randomUUID(),
        revision: r.session.game.revision,
      };
    const once = store.request(r.id, a, 1),
      twice = store.request(r.id, a, 2);
    expect(twice.session.game.xp).toBe(once.session.game.xp);
    expect(twice.session.game.career?.credits).toBe(1);
  } finally {
    store.close();
  }
});
it("fase imobiliária, náutica e empresarial continua fechada e calendário semanal inicia segunda UTC", () => {
  expect(
    EXPANSIONS.filter((e) => e.status === "live").map((e) => e.kind),
  ).toEqual(["vehicle"]);
  const monday = Date.UTC(2026, 11, 21);
  expect(periodStart(monday + 3 * REAL_DAY, "weekly")).toBe(monday);
  expect(() =>
    act(createGame(0), { type: "asset-buy", choice: "property" }, 1),
  ).toThrow("desconhecida");
});
