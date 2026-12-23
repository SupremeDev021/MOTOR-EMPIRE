import { describe, it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import { RULES } from "../src/game/config";
import {
  established,
  repaired,
  fundedBid,
  readyBuyer,
  saleAct,
} from "./helpers";
import { V2_RULES } from "../src/game/v2/rules";
import { auctionTotal } from "../src/game/v2/auctions";
import { catalog } from "../src/game/catalog";
const buy = (g = createGame(0)) => act(g, { type: "buy", carId: "v0" }, 1);
describe("economia controlada no servidor", () => {
  it("tem 100 modelos distintos e oportunidades acessíveis", () => {
    expect(new Set(catalog.map((m) => m.id)).size).toBe(100);
    expect(
      createGame(0).cars.filter(
        (c) => c.price + RULES.transferFee < RULES.startingCash,
      ).length,
    ).toBeGreaterThan(2);
  });
  it("debita preço e taxa juntos e não altera o estado anterior", () => {
    const g = createGame(0);
    const n = buy(g);
    expect(n.cash).toBe(g.cash - g.cars[0].price - RULES.transferFee);
    expect(g.cars[0].status).toBe("market");
    expect(n.cars[0].status).toBe("garage");
  });
  it("rejeita compra duplicada e saldo insuficiente sem efeitos parciais", () => {
    const g = buy();
    expect(() => act(g, { type: "buy", carId: "v0" }, 2)).toThrow(
      "indisponível",
    );
    const poor = createGame(0);
    poor.cash = 0;
    expect(() => buy(poor)).toThrow("Saldo");
    expect(poor.cars[0].status).toBe("market");
  });
  it("impede compra quando garagem cheia", () => {
    let g = buy(established());
    g = act(g, { type: "buy", carId: "v1" }, 2);
    expect(() => act(g, { type: "buy", carId: "v2" }, 3)).toThrow("Garagem");
  });
  it("não permite reduzir preço indefinidamente por repetição de propostas", () => {
    let g = createGame(0);
    const floor = g.cars[0].negotiationFloor;
    g = act(g, { type: "negotiate", carId: "v0", amount: floor }, 1);
    for (let i = 0; i < 30; i++)
      g = act(
        g,
        {
          type: "negotiate",
          carId: "v0",
          amount: Math.floor(g.cars[0].price * 0.94),
        },
        i + 2,
      );
    expect(g.cars[0].price).toBe(floor);
  });
  it("diagnóstico e reparo respeitam relógio e concluem uma vez", () => {
    const { g, ends } = repaired();
    const expenses = g.cars[0].expenses;
    expect(() =>
      act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, ends - 1),
    ).toThrow();
    tick(g, ends - 1);
    expect(g.repairs).toBe(0);
    tick(g, ends);
    tick(g, ends + 1);
    expect(g.repairs).toBe(1);
    expect(g.cars[0].expenses).toBe(expenses);
    expect(expenses).toBeGreaterThan(
      RULES.transferFee + V2_RULES.diagnosisCost,
    );
  });
  it("completa compra, diagnóstico, reparo e venda com lucro ou prejuízo exato", () => {
    const result = repaired();
    let g = result.g;
    const ends = result.ends;
    tick(g, ends);
    g = act(
      g,
      { type: "list", carId: "v0", amount: g.cars[0].market },
      ends + 1,
    );
    g = readyBuyer(g, "v0", ends + 2);
    g = saleAct(g, { type: "counter", carId: "v0" }, ends + 2);
    const c = g.cars[0],
      sale = c.offer!;
    g = saleAct(g, { type: "sell", carId: "v0" }, ends + 3);
    expect(g.profit).toBe(
      sale - c.cost - c.expenses - Math.ceil((sale * RULES.saleFee) / 100),
    );
    expect(g.cash).toBe(RULES.startingCash + g.profit);
    expect(g.sales).toBe(1);
    expect(() => act(g, { type: "sell", carId: "v0" }, ends + 4)).toThrow();
    expect(g.ledger.reduce((sum, e) => sum + e.amount, 0)).toBe(g.cash);
  });
  it("valida preços e tipos de operação", () => {
    const g = buy();
    for (const amount of [1, -1, Infinity, NaN, 2.5, 1e12])
      expect(() => act(g, { type: "list", carId: "v0", amount }, 2)).toThrow();
    expect(() => act(g, { type: "hack" }, 2)).toThrow();
  });
  it("não duplica recompensas", () => {
    const g = act(buy(), { type: "claim", choice: "buy" }, 2);
    expect(() => act(g, { type: "claim", choice: "buy" }, 3)).toThrow(
      "resgatada",
    );
    expect(() =>
      act(createGame(0), { type: "claim", choice: "sale" }, 1),
    ).toThrow("concluída");
  });
  it("reserva custo total e vaga, liquida uma vez e exige transporte", () => {
    let g = fundedBid();
    const initial = established().cash;
    expect(g.cash + g.auction.reserved).toBe(initial);
    g = buy(g);
    expect(() => act(g, { type: "buy", carId: "v1" }, 3)).toThrow("Garagem");
    const ends = g.auction.ends;
    tick(g, ends + 1);
    tick(g, ends + 2);
    expect(g.wins).toBe(1);
    expect(g.auction.reserved).toBe(0);
    expect(g.simulation.auctionContracts[0].total).toBe(
      auctionTotal(g.auction, g.auction.bid),
    );
    expect(g.cars.some((c) => c.id === g.auction.car.id)).toBe(false);
    g = act(g, { type: "collect-auction" }, ends + 3);
    expect(g.cars.find((c) => c.id === g.auction.car.id)?.status).toBe(
      "transit",
    );
    tick(g, ends + 3 + V2_RULES.transportMs);
    expect(g.cars.filter((c) => c.id === g.auction.car.id)).toHaveLength(1);
    expect(() =>
      act(g, { type: "collect-auction" }, ends + 4 + V2_RULES.transportMs),
    ).toThrow();
  });
  it("NPC supera lance; apenas caução permanece até fim e depois libera tudo", () => {
    let g = act(createGame(0), { type: "auction-join", choice: "accept" }, 1);
    g = act(g, { type: "bid" }, 2);
    tick(g, 6002);
    expect(g.auction.leading).toBe(false);
    expect(g.auction.reserved).toBe(V2_RULES.auctionDeposit);
    expect(g.cash + g.auction.reserved).toBe(RULES.startingCash);
    const n = g.ledger.length;
    tick(g, 6003);
    expect(g.ledger).toHaveLength(n);
    tick(g, g.auction.opened + V2_RULES.maxAuctionMs + 1);
    expect(g.auction.reserved).toBe(0);
    expect(g.cash).toBe(RULES.startingCash);
    expect(g.wins).toBe(0);
  });
  it("exige aceite e caução, reserva diferença e impede saldo negativo", () => {
    let g = createGame(0);
    expect(() => act(g, { type: "bid" }, 1)).toThrow("edital");
    g = act(g, { type: "auction-join", choice: "accept" }, 1);
    g = act(g, { type: "bid" }, 2);
    g = act(g, { type: "bid" }, 3);
    expect(g.cash + g.auction.reserved).toBe(RULES.startingCash);
    g.cash = 0;
    expect(() => act(g, { type: "bid" }, 4)).toThrow("Saldo");
  });
  it("expansão exige saldo e plano demo não altera a economia", () => {
    const g = createGame(0);
    expect(act(g, { type: "upgrade" }, 1).capacity).toBe(4);
    expect(() => act(g, { type: "demo-plan", choice: "Black" }, 1)).toThrow(
      "desenvolvimento",
    );
    g.demoTools = true;
    expect(act(g, { type: "demo-plan", choice: "Black" }, 1).cash).toBe(g.cash);
  });
});

describe("catálogo de modelos reais", () => {
  it("identifica marcas/modelos reais e mantém anos dentro da geração", () => {
    expect(catalog[0].brand + " " + catalog[0].name).toBe("Fiat Uno");
    expect(new Set(catalog.map((m) => m.brand + " " + m.name)).size).toBe(100);
    for (const car of createGame(0).cars) {
      const model = catalog.find((m) => m.id === car.modelId)!;
      expect(car.year).toBeGreaterThanOrEqual(model.yearFrom);
      expect(car.year).toBeLessThanOrEqual(model.yearTo);
    }
  });
});
