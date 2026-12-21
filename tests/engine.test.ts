import { describe, it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import { RULES } from "../src/game/config";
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
    let g = buy();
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
  it("reparo respeita relógio e só conclui uma vez", () => {
    const g = act(buy(), { type: "repair", carId: "v0" }, 2);
    expect(() => act(g, { type: "list", carId: "v0", amount: 1 }, 3)).toThrow();
    tick(g, 3);
    expect(g.repairs).toBe(0);
    tick(g, 8002);
    tick(g, 9000);
    expect(g.repairs).toBe(1);
    expect(g.cars[0].expenses).toBe(RULES.transferFee + RULES.repairCost);
  });
  it("completa compra, reparo, anúncio, contraproposta e venda com lucro exato", () => {
    let g = act(buy(), { type: "repair", carId: "v0" }, 2);
    tick(g, 8002);
    g = act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 8003);
    g = act(g, { type: "counter", carId: "v0" }, 8004);
    const c = g.cars[0];
    const sale = c.offer!;
    g = act(g, { type: "sell", carId: "v0" }, 8005);
    expect(g.profit).toBe(
      sale - c.cost - c.expenses - Math.ceil((sale * RULES.saleFee) / 100),
    );
    expect(g.cash).toBe(RULES.startingCash + g.profit);
    expect(g.sales).toBe(1);
    expect(() => act(g, { type: "sell", carId: "v0" }, 8006)).toThrow();
    expect(g.ledger.reduce((sum, l) => sum + l.amount, 0)).toBe(g.cash);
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
  it("reserva lance e taxa, impede excesso de vagas e liquida uma única vez", () => {
    let g = createGame(0);
    for (let i = 0; i < 9; i++) g = act(g, { type: "bid" }, i + 1);
    expect(g.cash + g.auction.reserved).toBe(RULES.startingCash);
    g = buy(g);
    expect(() => act(g, { type: "buy", carId: "v1" }, 2)).toThrow("Garagem");
    tick(g, 45000);
    tick(g, 45001);
    expect(g.wins).toBe(1);
    expect(g.cars.filter((c) => c.id === "lot1")).toHaveLength(1);
    expect(g.auction.reserved).toBe(0);
    expect(() => act(g, { type: "bid" }, 45002)).toThrow("encerrado");
  });
  it("NPC supera um lance e libera toda a reserva uma única vez", () => {
    let g = createGame(0);
    g = act(g, { type: "bid" }, 1);
    tick(g, 6001);
    expect(g.cash).toBe(RULES.startingCash);
    expect(g.auction.reserved).toBe(0);
    const count = g.ledger.length;
    tick(g, 6002);
    expect(g.ledger).toHaveLength(count);
    tick(g, 45001);
    expect(g.wins).toBe(0);
  });
  it("lances subsequentes descontam apenas a diferença e sem saldo negativo", () => {
    let g = createGame(0);
    g = act(g, { type: "bid" }, 1);
    g = act(g, { type: "bid" }, 2);
    expect(g.cash + g.auction.reserved).toBe(RULES.startingCash);
    g.cash = 0;
    expect(() => act(g, { type: "bid" }, 3)).toThrow("Saldo");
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
