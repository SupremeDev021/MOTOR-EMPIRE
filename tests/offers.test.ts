import { readyBuyer, saleAct } from "./helpers";
import { describe, it, expect } from "vitest";
import { parseBRL, maskBRL } from "../src/game/currency";
import { money, RULES } from "../src/game/config";
import { offerBounds } from "../src/game/offers";
import { act, createGame } from "../src/game/engine";
describe("entrada de reais com centavos", () => {
  it.each([
    ["R$ 23.873,50", 2387350],
    ["23873,5", 2387350],
    ["12860", 1286000],
    ["0,01", 1],
    ["R$\u00a01.234,56", 123456],
  ])("converte %s sem arredondar centavos", (input, expected) =>
    expect(parseBRL(input)).toBe(expected),
  );
  it.each([
    "",
    "-100",
    "1e6",
    "NaN",
    "1.5",
    "1,234",
    "12.34,56",
    "abc",
    "999999999999999999999",
  ])("rejeita formato inválido %s", (input) =>
    expect(parseBRL(input)).toBeNull(),
  );
  it("agrupa milhares, preserva vírgula durante digitação e exibe centavos", () => {
    expect(maskBRL("23873,5")).toBe("R$ 23.873,5");
    expect(maskBRL("12,")).toBe("R$ 12,");
    expect(money(2387350).replaceAll("\u00a0", " ")).toBe("R$ 23.873,50");
  });
});
describe("limites de proposta no servidor", () => {
  it("compra vai de 70% ao anúncio e nunca ultrapassa saldo com taxa", () => {
    const g = createGame(0),
      c = g.cars[0];
    const bounds = offerBounds(c, "buy", g.cash);
    expect(bounds.min).toBe(Math.ceil(c.price * 0.7));
    expect(bounds.max).toBe(c.price);
    const limited = offerBounds(c, "buy", bounds.min + RULES.transferFee);
    expect(limited.max).toBe(bounds.min);
  });
  it("recusa valores fora da faixa sem mudar saldo, anúncio ou histórico", () => {
    const g = createGame(0),
      c = g.cars[0],
      b = offerBounds(c, "buy", g.cash);
    for (const amount of [b.min - 1, b.max + 1, NaN, Infinity, 1.5])
      expect(() =>
        act(g, { type: "negotiate", carId: c.id, amount }, 1),
      ).toThrow("Proposta permitida");
    expect(g.cash).toBe(RULES.startingCash);
    expect(g.conversations).toEqual({});
    expect(g.cars[0].price).toBe(c.price);
  });
  it("limites inclusivos aceitam proposta sem garantir aceitação pelo NPC", () => {
    const g = createGame(0),
      c = g.cars[0],
      b = offerBounds(c, "buy", g.cash);
    expect(() =>
      act(g, { type: "negotiate", carId: c.id, amount: b.min }, 1),
    ).not.toThrow();
    expect(() =>
      act(g, { type: "negotiate", carId: c.id, amount: b.max }, 1),
    ).not.toThrow();
  });
  it("sem saldo para mínimo e transferência não permite propor", () => {
    const g = createGame(0);
    g.cash = RULES.transferFee;
    expect(() =>
      act(g, { type: "negotiate", carId: "v0", amount: 100 }, 1),
    ).toThrow("Saldo insuficiente");
  });
  it("venda não aceita contraproposta abaixo da oferta atual nem acima do anúncio", () => {
    let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
    g = act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 2);
    g = readyBuyer(g);
    const b = offerBounds(g.cars[0], "sell", g.cash);
    for (const amount of [b.min - 1, b.max + 1])
      expect(() =>
        saleAct(g, { type: "counter", carId: "v0", amount }, 3),
      ).toThrow("Proposta permitida");
    const n = saleAct(g, { type: "counter", carId: "v0", amount: b.max }, 3);
    expect(n.cash).toBe(g.cash);
    expect(n.cars[0].offer).toBeLessThanOrEqual(
      Math.round(g.cars[0].market * 0.99),
    );
  });
});
