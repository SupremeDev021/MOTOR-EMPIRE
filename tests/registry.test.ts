import { DISPATCHER_FEE } from "../src/game/registry-service";
import { describe, it, expect } from "vitest";
import { createGame, act, tick } from "../src/game/engine";
import {
  registryDebt,
  registryBlocked,
  validPlate,
  REGISTRY_QUERY_COST,
} from "../src/game/registry-record";
import { gameView } from "../src/server/store";
import { recalculate, circulationBlocked } from "../src/game/v2/vehicles";
function risk() {
  const g = createGame(0);
  const c = g.cars.find((c) => registryDebt(c) > 0 && c.price < 2000000)!;
  expect(c).toBeTruthy();
  return { g, c };
}
describe("cadastro de placas e obrigações financeiras", () => {
  it("emite placas válidas, únicas e estáveis; oculta débitos até a consulta", () => {
    const g = createGame(0);
    tick(g, 0);
    const plates = [...g.cars, g.auction.car].map((c) => c.registry!.plate);
    expect(plates.every(validPlate)).toBe(true);
    expect(new Set(plates).size).toBe(plates.length);
    const r = gameView(g).cars.find((c) =>
      registryBlocked(g.cars.find((x) => x.id === c.id)!),
    )!.registry!;
    expect(Object.keys(r).sort()).toEqual(["checked", "plate"]);
    const before = structuredClone(plates);
    tick(g, 0);
    expect([...g.cars, g.auction.car].map((c) => c.registry!.plate)).toEqual(
      before,
    );
  });
  it("migra carros antigos sem inventar débitos", () => {
    const g = createGame(0);
    g.cars.forEach((c) => delete c.registry);
    tick(g, 0);
    expect(g.cars.every((c) => registryDebt(c) === 0)).toBe(true);
  });
  it("rejeita compra sem consulta e consentimento; consulta uma vez", () => {
    const fixture = risk();
    let g = fixture.g;
    const c = fixture.c;
    const original = structuredClone(g);
    expect(() =>
      act(g, { type: "buy", carId: c.id, choice: "accept-liabilities" }, 1),
    ).toThrow(/Consulte/);
    expect(g).toEqual(original);
    expect(() =>
      act(g, { type: "plate-query", carId: c.id, choice: "ABC!" }, 1),
    ).toThrow(/inválida/);
    g = act(
      g,
      { type: "plate-query", choice: c.registry!.plate.toLowerCase() },
      1,
    );
    expect(g.cash).toBe(original.cash - REGISTRY_QUERY_COST);
    const again = act(g, { type: "plate-query", carId: c.id }, 2);
    expect(again.cash).toBe(g.cash);
    expect(again.ledger.length).toBe(g.ledger.length);
    expect(() => act(g, { type: "buy", carId: c.id }, 3)).toThrow(/aceite/);
    g = act(g, { type: "buy", carId: c.id, choice: "accept-liabilities" }, 3);
    expect(circulationBlocked(g.cars.find((x) => x.id === c.id)!)).toBe(true);
    expect(() =>
      act(g, { type: "list", carId: c.id, amount: c.market }, 4),
    ).toThrow();
    expect(() => act(g, { type: "scrap", carId: c.id }, 4)).toThrow();
  });
  it("quita débitos pelo orçamento do servidor, restaura valor e preserva despesas", () => {
    let { g, c } = risk();
    g = act(g, { type: "plate-query", carId: c.id }, 1);
    g = act(g, { type: "buy", carId: c.id, choice: "accept-liabilities" }, 2);
    c = g.cars.find((x) => x.id === c.id)!;
    const debt = registryDebt(c),
      cash = g.cash,
      expense = c.expenses,
      value = c.market;
    expect(() =>
      act(g, { type: "regularize-vehicle", carId: c.id }, 3),
    ).toThrow(/aceite/);
    const done = act(
      g,
      { type: "regularize-vehicle", carId: c.id, choice: "accept", amount: 1 },
      3,
    );
    const n = done.cars.find((x) => x.id === c.id)!;
    expect(done.cash).toBe(cash - debt - DISPATCHER_FEE);
    expect(n.expenses).toBe(expense + debt + DISPATCHER_FEE);
    expect(registryDebt(n)).toBe(debt);
    tick(done, n.documentationJob!.ends);
    expect(registryDebt(n)).toBe(0);
    expect(n.market).toBeGreaterThan(value);
    const finalValue = n.market;
    recalculate(n);
    expect(n.market).toBe(finalValue);
    expect(() =>
      act(
        done,
        { type: "regularize-vehicle", carId: c.id, choice: "accept" },
        n.registry!.settledAt! + 1,
      ),
    ).toThrow();
    expect(c.registry!.fines.some((f) => !f.paid)).toBe(true);
  });
  it("não libera garantia ativa pelo despachante e não cobra com saldo insuficiente", () => {
    let { g, c } = risk();
    g = act(g, { type: "plate-query", carId: c.id }, 1);
    g = act(g, { type: "buy", carId: c.id, choice: "accept-liabilities" }, 2);
    c = g.cars.find((x) => x.id === c.id)!;
    c.loanLien = "contract";
    expect(() =>
      act(g, { type: "regularize-vehicle", carId: c.id, choice: "accept" }, 3),
    ).toThrow(/garantia/);
    delete c.loanLien;
    g.cash = 0;
    const before = structuredClone(g);
    expect(() =>
      act(g, { type: "regularize-vehicle", carId: c.id, choice: "accept" }, 3),
    ).toThrow(/Saldo/);
    expect(g).toEqual(before);
  });
  it("rejeita controles, caracteres invisíveis e markup em nomes de loja", () => {
    const g = createGame(0);
    for (const name of ["a", "Auto\u202eNorte", "Auto\nNorte", "<b>Auto</b>"])
      expect(() =>
        act(g, { type: "shop-settings", settings: { name } }, 1),
      ).toThrow();
    expect(
      act(
        g,
        { type: "shop-settings", settings: { name: "  Auto   Norte  " } },
        1,
      ).simulation.company.name,
    ).toBe("Auto Norte");
  });
});

it("impede usar documentação irregular como garantia de empréstimo ou caução", () => {
  const fixture = risk();
  let g = fixture.g;
  const c = fixture.c;
  g = act(g, { type: "plate-query", carId: c.id }, 1);
  g = act(g, { type: "buy", carId: c.id, choice: "accept-liabilities" }, 2);
  expect(() =>
    act(
      g,
      {
        type: "take-loan",
        carId: c.id,
        choice: "accept",
        amount: 100000,
        term: 3,
      },
      3,
    ),
  ).toThrow(/Garantia/);
  expect(() =>
    act(g, { type: "auction-join", carId: c.id, choice: "accept" }, 3),
  ).toThrow(/Bem/);
});
