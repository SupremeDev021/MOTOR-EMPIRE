import { deferLife } from "./helpers";
import { describe, it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import { V2_RULES } from "../src/game/v2/rules";
import { creditLimit, debt, score, loanDebt } from "../src/game/v2/bank";
import {
  circulationBlocked,
  generateComponents,
  publicCar,
} from "../src/game/v2/vehicles";
import { GameStore, gameView } from "../src/server/store";
import { roomRequest, processRoomTick } from "../src/server/rooms";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { established, fundedBid } from "./helpers";
const loan = (g = createGame(0), extra = {}) =>
  act(
    g,
    { type: "take-loan", choice: "accept", amount: 300000, term: 3, ...extra },
    1,
  );
describe("V2 marketplace e oficina", () => {
  it("semente varia preços/defeitos e refresh não regenera nem altera após compra", () => {
    const a = createGame(0, 11),
      b = createGame(0, 22);
    expect(a.cars[0].price).not.toBe(b.cars[0].price);
    expect(JSON.stringify(a.cars[0].components)).not.toBe(
      JSON.stringify(b.cars[0].components),
    );
    const before = structuredClone(a.cars[0].components);
    const bought = act(a, { type: "buy", carId: "v0" }, 1);
    expect(bought.cars[0].components).toEqual(before);
    tick(bought, 2);
    expect(bought.cars[0].components).toEqual(before);
  });
  it("omite semente, defeitos, custos e orçamentos ainda desconhecidos da API", () => {
    const g = createGame(0),
      view = gameView(g);
    expect(view.simulation.seed).toBeUndefined();
    expect(view.cars[0].components![0]).not.toHaveProperty("condition");
    expect(view.cars[0].components![0]).not.toHaveProperty("baseCost");
    expect(view.auction.npcs[0]).not.toHaveProperty("budget");
  });
  it("diagnóstico tem escopo e prazo; não permite consertar sistema não diagnosticado", () => {
    let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
    expect(() =>
      act(
        g,
        {
          type: "repair-components",
          carId: "v0",
          choice: "original",
          componentIds: ["motor-0"],
        },
        2,
      ),
    ).toThrow("diagnosticado");
    g = act(g, { type: "diagnose", carId: "v0", choice: "motor" }, 2);
    expect(g.cars[0].components![0].diagnosed).toBe(false);
    tick(g, V2_RULES.diagnosisMs + 2);
    expect(
      g.cars[0]
        .components!.filter((p) => p.group === "motor")
        .every((p) => p.diagnosed),
    ).toBe(true);
    expect(
      g.cars[0].components!.find((p) => p.group === "cambio")!.diagnosed,
    ).toBe(false);
  });
  it("média/grande monta mantém origem e restrições estruturais", () => {
    const g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
    generateComponents(g.cars[0], 11, "media");
    expect(circulationBlocked(g.cars[0])).toBe(true);
    expect(() =>
      act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 2),
    ).toThrow("Restrições");
    generateComponents(g.cars[0], 12, "grande");
    expect(g.cars[0].components!.some((p) => !p.repairable)).toBe(true);
    expect(g.cars[0].history.join()).toContain("grande monta");
  });
  it("concorrência troca anúncios por tempo, sem criar oportunidades a cada request", () => {
    const g = createGame(0);
    tick(g, 1000);
    expect(g.cars).toHaveLength(100);
    tick(g, V2_RULES.marketMs + 1);
    expect(g.cars.some((c) => c.status === "withdrawn")).toBe(true);
    const ids = g.cars.map((c) => c.id);
    tick(g, V2_RULES.marketMs + 2);
    expect(g.cars.map((c) => c.id)).toEqual(ids);
  });
});
describe("ME Bank e empresa", () => {
  it("exige aceite, recusa crédito excessivo e revisão não concede dinheiro", () => {
    const g = createGame(0);
    expect(() =>
      act(g, { type: "take-loan", amount: 300000, term: 3 }, 1),
    ).toThrow("Aceite");
    expect(() => loan(g, { amount: creditLimit(g) + 1 })).toThrow("Crédito");
    const review = act(g, { type: "credit-review", amount: 999999999 }, 1);
    expect(review.cash).toBe(g.cash);
    expect(review.simulation.creditDecision!.approved).toBe(creditLimit(g));
  });
  it("contrato conserva principal, juros e parcelas em centavos e bloqueia repetir quitação", () => {
    let g = loan();
    const l = g.simulation.loans[0];
    expect(l.installments.reduce((s, i) => s + i.principal, 0)).toBe(
      l.principal,
    );
    expect(debt(g)).toBeGreaterThan(l.principal);
    expect(g.cash).toBe(3000000 + 300000 - 3000);
    g = act(g, { type: "settle-loan", choice: l.id }, 2);
    expect(loanDebt(g.simulation.loans[0])).toBe(0);
    expect(g.cash).toBe(3000000 - 3000);
    expect(() => act(g, { type: "settle-loan", choice: l.id }, 3)).toThrow();
  });
  it("garantia bloqueia anúncio e penhor simultâneo até a quitação", () => {
    let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
    g = loan(g, { carId: "v0", amount: 100000 });
    expect(g.cars[0].loanLien).toBe("ME-1");
    expect(() =>
      act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 3),
    ).toThrow("garantia");
    expect(() =>
      act(g, { type: "auction-join", choice: "accept", carId: "v0" }, 3),
    ).toThrow("Bem");
    g = act(g, { type: "settle-loan", choice: "ME-1" }, 3);
    expect(g.cars[0].loanLien).toBeUndefined();
  });
  it("atraso aplica multa uma vez, reduz score e impede novo crédito", () => {
    const g = loan();
    const initial = score(g);
    tick(g, V2_RULES.dayMs * 3 + 1);
    const penalty = g.simulation.loans[0].installments[0].penalty;
    expect(penalty).toBeGreaterThan(0);
    tick(g, V2_RULES.dayMs * 3 + 2);
    expect(g.simulation.loans[0].installments[0].penalty).toBe(penalty);
    expect(score(g)).toBeLessThan(initial);
    expect(creditLimit(g)).toBe(0);
  });
  it("amortização reduz principal e juros futuros sem criar saldo", () => {
    let g = loan();
    const before = debt(g),
      cash = g.cash;
    g = act(g, { type: "amortize", choice: "ME-1", amount: 100000 }, 2);
    expect(g.cash).toBe(cash - 100000);
    expect(debt(g)).toBeLessThan(before - 100000);
  });
  it("renegociação custa 2%, é limitada e não credita caixa", () => {
    let g = loan();
    const cash = g.cash,
      old = debt(g);
    g = act(g, { type: "renegotiate", choice: "ME-1" }, 2);
    expect(g.cash).toBe(cash);
    expect(debt(g)).toBe(old + Math.ceil(old * 0.02));
    expect(() => act(g, { type: "renegotiate", choice: "ME-1" }, 3)).toThrow();
  });
  it("ausência gera no máximo sete dias de contas e pagamento não duplica", () => {
    let g = createGame(0);
    tick(g, V2_RULES.dayMs * 100);
    expect(g.simulation.bills).toHaveLength(7);
    const bill = g.simulation.bills[0];
    g = act(g, { type: "pay-bill", choice: bill.id }, V2_RULES.dayMs * 100 + 1);
    expect(g.simulation.operatingPaid).toBe(bill.amount);
    expect(() =>
      act(g, { type: "pay-bill", choice: bill.id }, V2_RULES.dayMs * 100 + 2),
    ).toThrow();
  });
  it("loja, contratação e treinamento geram custos e não permitem cargos fictícios", () => {
    let g = established();
    g = act(
      g,
      {
        type: "shop-settings",
        settings: { name: "Auto Norte", city: "São Paulo", targetMargin: 18 },
      },
      1,
    );
    g = act(g, { type: "hire", choice: "mechanic" }, 2);
    expect(g.simulation.company.employees).toHaveLength(1);
    const e = g.simulation.company.employees[0];
    g = act(g, { type: "train", choice: e.id }, 3);
    expect(g.simulation.company.employees[0].level).toBe(2);
    expect(() => act(g, { type: "hire", choice: "__proto__" }, 4)).toThrow();
  });
});
describe("persistência e sala compartilhada", () => {
  it("persiste atomicamente, preserva idempotência e recusa revisão antiga", () => {
    const store = new GameStore(":memory:");
    try {
      const first = store.request(undefined, undefined, 0);
      const req = {
        type: "buy",
        carId: "v0",
        key: crypto.randomUUID(),
        revision: first.session.game.revision,
      };
      const bought = store.request(first.id, req, 1);
      expect(bought.error).toBeUndefined();
      const cash = bought.session.game.cash;
      expect(store.request(first.id, req, 2).session.game.cash).toBe(cash);
      expect(
        store.request(first.id, { ...req, key: crypto.randomUUID() }, 3).status,
      ).toBe(409);
      expect(store.load(first.id)!.game.cars[0].status).toBe("garage");
    } finally {
      store.close();
    }
  });
  it("scheduler conclui diagnóstico sem navegador e não cobra outra vez", () => {
    const store = new GameStore(":memory:");
    try {
      let r = store.request(undefined, undefined, 0);
      r = store.request(
        r.id,
        {
          type: "diagnose",
          carId: "v0",
          choice: "motor",
          key: crypto.randomUUID(),
          revision: r.session.game.revision,
        },
        1,
      );
      const cash = r.session.game.cash;
      store.processDue(V2_RULES.diagnosisMs + 2);
      expect(store.load(r.id)!.game.cars[0].components![0].diagnosed).toBe(
        true,
      );
      store.processDue(V2_RULES.diagnosisMs + 3);
      expect(store.load(r.id)!.game.cash).toBe(cash);
    } finally {
      store.close();
    }
  });
  it("dois membros competem; outbid libera excedente e encerramento liquida uma vez", () => {
    const store = new GameStore(":memory:");
    try {
      const a = store.request(undefined, undefined, 0),
        b = store.request(undefined, undefined, 0);
      let ra = roomRequest(store, a.id, undefined, 1);
      let rb = roomRequest(store, b.id, undefined, 1);
      expect(rb.online).toHaveLength(2);
      ra = roomRequest(
        store,
        a.id,
        {
          type: "join",
          accepted: true,
          key: crypto.randomUUID(),
          revision: ra.revision,
        },
        2,
      );
      rb = roomRequest(store, b.id, undefined, 2);
      rb = roomRequest(
        store,
        b.id,
        {
          type: "join",
          accepted: true,
          key: crypto.randomUUID(),
          revision: rb.revision,
        },
        3,
      );
      ra = roomRequest(store, a.id, undefined, 3);
      roomRequest(
        store,
        a.id,
        { type: "bid", key: crypto.randomUUID(), revision: ra.revision },
        4,
      );
      rb = roomRequest(store, b.id, undefined, 4);
      rb = roomRequest(
        store,
        b.id,
        { type: "bid", key: crypto.randomUUID(), revision: rb.revision },
        5,
      );
      expect(store.load(a.id)!.game.onlineReserved).toBe(
        V2_RULES.auctionDeposit,
      );
      expect(store.load(a.id)!.game.onlineSlot).toBe(false);
      store.transaction(() => processRoomTick(store, rb.ends + 1));
      expect(store.load(b.id)!.game.wins).toBe(1);
      expect(store.load(a.id)!.game.onlineReserved).toBe(0);
      const cash = store.load(b.id)!.game.cash;
      store.transaction(() => processRoomTick(store, rb.ends + 2));
      expect(store.load(b.id)!.game.cash).toBe(cash);
      expect(
        store.load(b.id)!.game.cars.filter((c) => c.status === "transit"),
      ).toHaveLength(1);
    } finally {
      store.close();
    }
  });
});

it("reincidência predefinida só ocorre depois da garantia e não expõe sorteio", () => {
  const g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  const p = g.cars[0].components![0];
  Object.assign(p, {
    diagnosed: true,
    quality: "used",
    condition: 72,
    warrantyUntil: 2,
    durabilityRoll: 0,
  });
  expect(publicCar(g.cars[0]).components![0]).not.toHaveProperty(
    "durabilityRoll",
    0,
  );
  tick(g, V2_RULES.dayMs * 2);
  expect(p.condition).toBe(72);
  tick(g, V2_RULES.dayMs * 3);
  expect(p.condition).toBe(47);
  tick(g, V2_RULES.dayMs * 4);
  expect(p.condition).toBe(47);
});
it("sucata grande monta gera recuperação única e preserva histórico", () => {
  let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  generateComponents(g.cars[0], 11, "grande");
  const cash = g.cash,
    value = Math.floor(g.cars[0].market * 0.35);
  g = act(g, { type: "scrap", carId: "v0" }, 2);
  expect(g.cash).toBe(cash + value);
  expect(g.cars[0].status).toBe("scrapped");
  expect(g.cars[0].history.join()).toContain("grande monta");
  expect(() => act(g, { type: "scrap", carId: "v0" }, 3)).toThrow();
});
it("execução de garantia abate dívida, devolve excedente e não se repete", () => {
  let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  g = loan(g, { carId: "v0", amount: 100000 });
  const cash = g.cash,
    disposal = Math.floor(g.cars[0].market * 0.6);
  tick(g, V2_RULES.dayMs * 6);
  const l = g.simulation.loans[0];
  expect(l.status).toBe("paid");
  expect(g.cash).toBeGreaterThan(cash);
  expect(g.cash).toBeLessThan(cash + disposal);
  expect(g.cars[0].status).toBe("withdrawn");
  const recovered = g.cash;
  tick(g, V2_RULES.dayMs * 6 + 1);
  expect(g.cash).toBe(recovered);
});
it("reinício e duas conexões SQLite preservam progresso e recusam compra concorrente", () => {
  const dir = mkdtempSync(join(tmpdir(), "motor-restart-"));
  const file = join(dir, "game.sqlite");
  let a = new GameStore(file);
  try {
    const first = a.request(undefined, undefined, 0);
    a.close();
    a = new GameStore(file);
    const b = new GameStore(file);
    try {
      const request = {
        type: "buy",
        carId: "v0",
        revision: first.session.game.revision,
        key: crypto.randomUUID(),
      };
      const paid = a.request(first.id, request, 1);
      expect(paid.status).toBeUndefined();
      expect(
        b.request(first.id, { ...request, key: crypto.randomUUID() }, 2).status,
      ).toBe(409);
      expect(b.load(first.id)!.game.cash).toBe(paid.session.game.cash);
      expect(b.request(first.id, request, 3).session.game.cash).toBe(
        paid.session.game.cash,
      );
    } finally {
      b.close();
    }
  } finally {
    a.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

it("cenários só funcionam em homologação e uma única vez por sessão nova", () => {
  const fresh = createGame(0);
  expect(() =>
    act(fresh, { type: "demo-scenario", choice: "premium" }, 1),
  ).toThrow("homologação");
  for (const choice of [
    "beginner",
    "indebted",
    "established",
    "auction",
    "premium",
  ]) {
    const g = act(
      { ...fresh, scenarioTools: true },
      { type: "demo-scenario", choice },
      1,
    );
    expect(g.simulation.scenarioName).toBeTruthy();
    expect(g.ledger.reduce((sum, e) => sum + e.amount, 0)).toBe(g.cash);
    expect(() => act(g, { type: "demo-scenario", choice }, 2)).toThrow();
  }
});

it("worker respeita teto total de sete dias por ausência, mesmo rodando continuamente", () => {
  const store = new GameStore(":memory:");
  try {
    const r = store.request(undefined, undefined, 0);
    for (let day = 1; day <= 20; day++) store.processDue(day * V2_RULES.dayMs);
    expect(store.load(r.id)!.game.simulation.bills).toHaveLength(7);
    store.request(r.id, undefined, 20 * V2_RULES.dayMs + 1);
    store.processDue(21 * V2_RULES.dayMs + 1);
    expect(store.load(r.id)!.game.simulation.bills).toHaveLength(8);
  } finally {
    store.close();
  }
});

it("treinamento melhora prazo mecânico e mantém custo salarial", () => {
  let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  g = act(g, { type: "hire", choice: "mechanic" }, 2);
  g = act(g, { type: "diagnose", carId: "v0", choice: "motor" }, 3);
  deferLife(g);
  tick(g, 60003);
  const p = g.cars[0].components!.find(
    (p) => p.group === "motor" && p.condition < 88,
  )!;
  const action = {
    type: "repair-components",
    carId: "v0",
    choice: "aftermarket",
    componentIds: [p.id],
  };
  const normal = act(g, action, 60004);
  const e = g.simulation.company.employees[0];
  g = act(g, { type: "train", choice: e.id }, 60004);
  const trained = act(g, action, 60004);
  expect(trained.cars[0].jobs![0].ends).toBeLessThan(
    normal.cars[0].jobs![0].ends,
  );
  expect(trained.simulation.company.employees[0].salary).toBeGreaterThan(
    e.salary,
  );
});

it("vistoria pré-leilão cobra uma vez e acompanha o mesmo veículo até a garagem", () => {
  let g = established();
  expect(gameView(g).auction.car.components![0]).not.toHaveProperty(
    "condition",
  );
  const cash = g.cash;
  g = act(g, { type: "auction-inspect" }, 1);
  expect(g.cash).toBe(cash - 30000);
  expect(() => act(g, { type: "auction-inspect" }, 2)).toThrow("já disponível");
  const parts = structuredClone(g.auction.car.components);
  g = fundedBid(g);
  tick(g, g.auction.ends + 1);
  g = act(g, { type: "collect-auction" }, g.auction.ends + 2);
  const c = g.cars.find((c) => c.id === g.auction.car.id)!;
  expect(c.components).toEqual(parts);
  expect(
    gameView(g).cars.find((x) => x.id === c.id)!.components![0],
  ).toHaveProperty("condition");
});
