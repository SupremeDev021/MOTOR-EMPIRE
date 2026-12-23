import { describe, it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import { gameView, GameStore } from "../src/server/store";
import { deferLife, readyBuyer, saleAct } from "./helpers";
import { migrateSales, isScam } from "../src/game/sales";
import { conversationKey } from "../src/game/negotiation";
import { registryDebt } from "../src/game/registry-record";
import { documentationQuote } from "../src/game/registry-service";
import { repairDuration, diagnosisDuration } from "../src/game/v2/timing";
import { PART_QUALITIES } from "../src/game/v2/rules";
function listed(seed = 12345) {
  const g = deferLife(
    act(createGame(0, seed), { type: "buy", carId: "v0" }, 1),
  );
  return act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 2);
}
function arrived(seed = 12345) {
  const g = listed(seed);
  tick(g, g.cars[0].sale!.nextAt!);
  return g;
}
function scam() {
  for (let seed = 1; seed < 100; seed++) {
    const g = arrived(seed * 991);
    if (isScam(g.cars[0].sale!.active!)) return g;
  }
  throw Error("Missing scam fixture");
}
describe("anúncios e contatos individuais", () => {
  it("não cria oferta imediata, respeita prazo e preserva sorteio após salvar", () => {
    const g = listed(),
      c = g.cars[0],
      at = c.sale!.nextAt!;
    expect(c.offer).toBeUndefined();
    expect(at - 2).toBeGreaterThanOrEqual(20000);
    expect(at - 2).toBeLessThan(65000);
    expect(() => act(g, { type: "sell", carId: c.id }, 3)).toThrow();
    tick(g, at - 1);
    expect(c.offer).toBeUndefined();
    const restored = JSON.parse(JSON.stringify(g));
    tick(g, at);
    tick(restored, at);
    expect(restored.cars[0].sale).toEqual(c.sale);
    expect(c.offer).toBeGreaterThan(0);
    const publicContact = gameView(g).cars[0].sale!.active!;
    expect(documentationQuote(gameView(g).cars[0]).total).toBe(0);
    expect(publicContact.kind).toBeUndefined();
    expect(publicContact.ceiling).toBeUndefined();
    expect(gameView(g).cars[0].sale!.nextAt).toBeUndefined();
  });
  it("distribui ofertas baixas, intermediárias, altas e três riscos de pagamento", () => {
    const kinds = new Set<string>(),
      names = new Set<string>(),
      ratios: number[] = [];
    for (let seed = 1; seed <= 80; seed++) {
      const g = arrived(seed * 991),
        c = g.cars[0];
      kinds.add(c.sale!.active!.kind);
      names.add(c.sale!.active!.name);
      ratios.push(c.offer! / c.market);
    }
    expect(kinds.size).toBe(7);
    expect(names.size).toBeGreaterThan(10);
    expect(Math.min(...ratios)).toBeLessThan(0.65);
    expect(Math.max(...ratios)).toBeGreaterThan(1.1);
  });
  it("recusa contato antigo e aguarda outro; republicação não reutiliza ID", () => {
    let g = arrived(),
      c = g.cars[0];
    const id = c.sale!.active!.id,
      key = conversationKey(c, "sell");
    g = saleAct(
      g,
      { type: "buyer-decline", carId: c.id },
      c.sale!.nextAt ?? 70000,
    );
    c = g.cars[0];
    expect(c.offer).toBeUndefined();
    expect(c.sale!.past).toHaveLength(1);
    expect(g.conversations[key].messages.at(-1)!.speaker).toBe("npc");
    tick(g, c.sale!.nextAt!);
    expect(g.cars[0].sale!.active!.id).not.toBe(id);
    expect(() =>
      act(
        g,
        { type: "sell", carId: c.id, contactId: id },
        c.sale!.nextAt ?? 150000,
      ),
    ).toThrow();
    g = act(g, { type: "unlist", carId: c.id }, 150000);
    g = act(g, { type: "list", carId: c.id, amount: c.market }, 150001);
    expect(g.cars[0].sale!.round).toBe(2);
    expect(g.cars[0].sale!.sequence).toBe(0);
  });
  it("conferência detecta golpe sem dinheiro, bloqueia entrega e mantém o veículo", () => {
    let g = scam();
    const cash = g.cash,
      id = g.cars[0].sale!.active!.id;
    g = act(g, { type: "buyer-check", carId: "v0", contactId: id }, 70000);
    expect(g.cash).toBe(cash);
    expect(g.cars[0].sale!.active!.checkResult).toBe("pending");
    expect(() =>
      act(
        g,
        {
          type: "sell",
          carId: "v0",
          contactId: id,
          choice: "release-unverified",
        },
        70001,
      ),
    ).toThrow(/conferência/);
    expect(g.cars[0].status).toBe("listed");
  });
  it("entrega sem checagem exige aceite e registra perda uma vez, sem segundo débito", () => {
    const g = scam(),
      before = structuredClone(g),
      contactId = g.cars[0].sale!.active!.id;
    expect(() =>
      act(g, { type: "sell", carId: "v0", contactId }, 70000),
    ).toThrow(/expressamente/);
    const lost = act(
      g,
      { type: "sell", carId: "v0", contactId, choice: "release-unverified" },
      70000,
    );
    expect(g).toEqual(before);
    expect(lost.cars[0].status).toBe("lost");
    expect(lost.cash).toBe(g.cash);
    expect(lost.sales).toBe(0);
    expect(lost.xp).toBe(g.xp);
    expect(lost.profit).toBe(g.profit - g.cars[0].cost - g.cars[0].expenses);
    expect(lost.ledger[0].amount).toBe(0);
    expect(lost.ledger.reduce((s, e) => s + e.amount, 0)).toBe(lost.cash);
    expect(() =>
      act(
        lost,
        { type: "sell", carId: "v0", contactId, choice: "release-unverified" },
        70001,
      ),
    ).toThrow();
  });
  it("liquida contato honesto só no aceite e conserva saldo/ledger", () => {
    let g = readyBuyer(listed());
    const cash = g.cash;
    expect(g.cars[0].sale!.active!.checkResult).toBe("cleared");
    expect(g.cash).toBe(cash);
    g = saleAct(g, { type: "sell", carId: "v0" }, 4);
    expect(g.cash).toBeGreaterThan(cash);
    expect(g.sales).toBe(1);
    expect(g.ledger.reduce((s, e) => s + e.amount, 0)).toBe(g.cash);
  });
  it("migra oferta anterior como contrato honesto sem golpe retroativo", () => {
    let g = listed();
    const c = g.cars[0];
    delete c.sale;
    c.offer = 1200000;
    c.offerExpires = 100000;
    c.saleCeiling = 1300000;
    migrateSales(g, 3);
    expect(c.offer).toBe(1200000);
    expect(c.sale!.active!.legacy).toBe(true);
    expect(c.sale!.active!.checked).toBe(true);
    g = act(g, { type: "sell", carId: c.id }, 4);
    expect(g.sales).toBe(1);
  });
});
describe("oficina, documentação e trajetória", () => {
  it("orçamentos são de 1–5 min com diferenças por sistema e limite de treinamento", () => {
    expect(diagnosisDuration(false)).toBe(60000);
    expect(diagnosisDuration(true)).toBe(120000);
    expect(repairDuration([{ group: "cambio" }])).toBeGreaterThan(
      repairDuration([{ group: "suspensao" }]),
    );
    for (const group of [
      "motor",
      "cambio",
      "suspensao",
      "eletrica",
      "seguranca",
      "carroceria",
      "estrutura",
    ])
      for (const n of [1, 10, 40])
        for (const staff of [0, 1, 5]) {
          const ms = repairDuration(Array(n).fill({ group }), staff);
          expect(ms).toBeGreaterThanOrEqual(60000);
          expect(ms).toBeLessThanOrEqual(300000);
        }
  });
  it("diagnostica e repara todas as peças elegíveis em um contrato sem curar irreparáveis", () => {
    let g = deferLife(act(createGame(0), { type: "buy", carId: "v0" }, 1));
    g = act(g, { type: "diagnose", carId: "v0", choice: "all" }, 2);
    const diagnosis = g.cars[0].jobs![0];
    expect(diagnosis.keys.length).toBe(g.cars[0].components!.length);
    expect(diagnosis.ends).toBe(120002);
    tick(g, diagnosis.ends - 1);
    expect(g.cars[0].components!.some((p) => p.diagnosed)).toBe(false);
    tick(g, diagnosis.ends);
    const parts = g.cars[0].components!.filter(
      (p) => p.repairable && p.condition < PART_QUALITIES.aftermarket.condition,
    );
    g = act(
      g,
      {
        type: "repair-components",
        carId: "v0",
        choice: "aftermarket",
        componentIds: parts.map((p) => p.id),
      },
      diagnosis.ends + 1,
    );
    const end = g.cars[0].jobs![0].ends,
      expenses = g.cars[0].expenses;
    tick(g, end);
    tick(g, end + 1);
    expect(g.repairs).toBe(1);
    expect(g.cars[0].expenses).toBe(expenses);
    expect(
      g.cars[0]
        .components!.filter((p) => parts.some((x) => x.id === p.id))
        .every((p) => p.condition === 88),
    ).toBe(true);
  });
  it("despachante cobra uma vez, conclui offline e preserva novos gravames", () => {
    const store = new GameStore(":memory:");
    try {
      let g = createGame(0);
      let c = g.cars.find((c) => registryDebt(c) > 0 && c.price < 1500000)!;
      g = act(g, { type: "plate-query", carId: c.id }, 1);
      g = deferLife(
        act(g, { type: "buy", carId: c.id, choice: "accept-liabilities" }, 2),
      );
      c = g.cars.find((x) => x.id === c.id)!;
      const q = documentationQuote(c),
        cash = g.cash,
        expense = c.expenses;
      g = act(
        g,
        { type: "regularize-vehicle", carId: c.id, choice: "accept" },
        3,
      );
      c = g.cars.find((x) => x.id === c.id)!;
      expect(g.cash).toBe(cash - q.total);
      expect(c.expenses).toBe(expense + q.total);
      expect(registryDebt(c)).toBe(q.debt);
      expect(() =>
        act(
          g,
          { type: "regularize-vehicle", carId: c.id, choice: "accept" },
          4,
        ),
      ).toThrow();
      const end = c.documentationJob!.ends;
      c.loanLien = "new-bank-contract";
      c.auctionLien = "new-room-contract";
      const origin = c.origin;
      const session = store.request(undefined, undefined, 0);
      session.session.game = g;
      store.save(session.id, session.session, 3);
      store.processDue(end - 1);
      expect(
        store.load(session.id)!.game.cars.find((x) => x.id === c.id)!
          .documentationJob,
      ).toBeTruthy();
      store.processDue(end);
      store.processDue(end + 1);
      const final = store.load(session.id)!.game,
        car = final.cars.find((x) => x.id === c.id)!;
      expect(registryDebt(car)).toBe(0);
      expect(car.loanLien).toBe("new-bank-contract");
      expect(car.auctionLien).toBe("new-room-contract");
      expect(car.origin).toBe(origin);
      expect(final.cash).toBe(cash - q.total);
    } finally {
      store.close();
    }
  });
  it("oculta passivos e admite risco explícito; diálogo evasivo não altera cadastro", () => {
    let g = createGame(0);
    const c = g.cars.find((c) => registryDebt(c) > 0 && c.price < 1500000)!;
    c.seller!.honesty = "evasive";
    const debt = registryDebt(c);
    expect(gameView(g).cars.find((x) => x.id === c.id)!.documents).toBe(
      "Documentação não consultada",
    );
    g = act(g, { type: "chat-reply", carId: c.id, choice: "documents" }, 1);
    expect(registryDebt(g.cars.find((x) => x.id === c.id)!)).toBe(debt);
    expect(() => act(g, { type: "buy", carId: c.id }, 2)).toThrow();
    g = act(g, { type: "buy", carId: c.id, choice: "buy-unchecked" }, 2);
    expect(registryDebt(g.cars.find((x) => x.id === c.id)!)).toBe(debt);
  });
  it("tutorial não cria dinheiro; decisão é inesperada, única, obrigatória e tem saída gratuita", () => {
    let g = createGame(0);
    expect(g.guide!.completed).toBe(false);
    g = act(g, { type: "guide-complete" }, 1);
    expect(g.cash).toBe(3000000);
    g = act(g, { type: "buy", carId: "v0" }, 2);
    expect(g.life!.pending).toBeUndefined();
    const at = g.life!.nextAt!;
    expect(at - 2).toBeGreaterThanOrEqual(45000);
    tick(g, at - 1);
    expect(g.life!.pending).toBeUndefined();
    tick(g, at);
    const e = structuredClone(g.life!.pending!);
    expect(e).toBeTruthy();
    expect(gameView(g).life!.nextAt).toBeUndefined();
    for (const type of ["buy", "list", "guide-complete", "take-loan"])
      expect(() => act(g, { type, carId: "v0" }, at + 1)).toThrow(/decisão/);
    tick(g, at + 2);
    expect(g.life!.pending).toEqual(e);
    const option = e.choices.find((c) => c.goodCash >= 0 && c.badCash >= 0)!;
    g.cash = 0;
    g = act(
      g,
      { type: "life-choice", eventId: e.id, choice: option.id },
      at + 3,
    );
    expect(g.life!.pending).toBeUndefined();
    expect(g.cash).toBeGreaterThanOrEqual(0);
    tick(g, at + 4);
    expect(g.life!.pending).toBeUndefined();
    expect(g.life!.decisions).toBe(1);
  });
  it("não recalcula prazos de serviços já salvos", () => {
    let g = deferLife(act(createGame(0), { type: "buy", carId: "v0" }, 1));
    g = act(g, { type: "diagnose", carId: "v0", choice: "motor" }, 2);
    g.cars[0].jobs![0].ends = 5002;
    delete g.cars[0].jobs![0].started;
    tick(g, 5001);
    expect(g.cars[0].jobs).toHaveLength(1);
    tick(g, 5002);
    expect(g.cars[0].jobs).toHaveLength(0);
  });
});

it("decisão obrigatória bloqueia novos lances compartilhados e preserva replay/caução", async () => {
  const { roomRequest } = await import("../src/server/rooms");
  const store = new GameStore(":memory:");
  try {
    const session = store.request(undefined, undefined, 0);
    let room = roomRequest(store, session.id, undefined, 1);
    const command = {
      type: "join" as const,
      accepted: true,
      key: crypto.randomUUID(),
      revision: room.revision,
    };
    room = roomRequest(store, session.id, command, 2);
    const s = store.load(session.id)!;
    const lifeGame = act(createGame(0), { type: "buy", carId: "v0" }, 1);
    lifeGame.life!.nextAt = 2;
    tick(lifeGame, 2);
    s.game.life = lifeGame.life;
    const cash = s.game.cash;
    store.save(session.id, s, 2);
    expect(roomRequest(store, session.id, command, 3).id).toBe(room.id);
    expect(() =>
      roomRequest(
        store,
        session.id,
        { type: "bid", key: crypto.randomUUID(), revision: room.revision },
        3,
      ),
    ).toThrow(/decisão/);
    expect(store.load(session.id)!.game.cash).toBe(cash);
  } finally {
    store.close();
  }
});
