import { describe, it, expect } from "vitest";
import { act, createGame, tick } from "../src/game/engine";
import { gameView } from "../src/server/store";
import { publicLife } from "../src/game/life/engine";
import { score } from "../src/game/v2/bank";
import { V2_RULES } from "../src/game/v2/rules";
const start = (seed = 12345) => {
  const g = act(createGame(0, seed), { type: "buy", carId: "v0" }, 1);
  g.life!.nextAt = 1;
  tick(g, 1);
  return g;
};
describe("vida e negócios conectados", () => {
  it("inicia após primeira compra, guarda risco privado e não muda com refresh", () => {
    const empty = createGame(0);
    tick(empty, 0);
    expect(empty.life?.pending).toBeUndefined();
    const g = start(),
      pending = structuredClone(g.life!.pending);
    expect(pending).toBeTruthy();
    expect(pending!.choices.length).toBeGreaterThanOrEqual(3);
    expect(publicLife(g)!.pending!.roll).toBeUndefined();
    expect(gameView(g).life!.pending!.roll).toBeUndefined();
    tick(g, 3);
    tick(g, 4);
    expect(g.life!.pending).toEqual(pending);
  });
  it("registra uma consequência financeira e reputacional, sem replay nem novo evento no mesmo dia", () => {
    const g = start(),
      event = g.life!.pending!,
      c = event.choices[0];
    const good = event.roll! < c.chance,
      delta = good ? c.goodCash : c.badCash;
    const original = structuredClone(g);
    const done = act(
      g,
      { type: "life-choice", eventId: event.id, choice: c.id, amount: 9999999 },
      2,
    );
    expect(g).toEqual(original);
    expect(done.cash).toBe(g.cash + delta);
    expect(done.life!.netResult).toBe(delta);
    expect(done.ledger.reduce((sum, e) => sum + e.amount, 0)).toBe(done.cash);
    expect(done.life!.pending).toBeUndefined();
    expect(done.life!.decisions).toBe(1);
    expect(done.life!.history[0].id).toBe(event.id);
    expect(() =>
      act(done, { type: "life-choice", eventId: event.id, choice: c.id }, 3),
    ).toThrow(/resolvido/);
    expect(gameView(done).bankSummary.netProfit).toBe(
      done.profit -
        done.simulation.operatingPaid -
        done.simulation.interestPaid +
        delta,
    );
    tick(done, V2_RULES.dayMs + 1);
    expect(done.life!.pending?.id).not.toBe(event.id);
  });
  it("bloqueia escolhas inexistentes e exige reserva pelo pior cenário", () => {
    const g = start();
    const event = g.life!.pending!;
    expect(() =>
      act(
        g,
        { type: "life-choice", eventId: "fake", choice: event.choices[0].id },
        2,
      ),
    ).toThrow();
    expect(() =>
      act(g, { type: "life-choice", eventId: event.id, choice: "fake" }, 2),
    ).toThrow();
    const paid = event.choices.find((c) => Math.min(c.goodCash, c.badCash) < 0);
    expect(paid).toBeTruthy();
    g.cash = 0;
    expect(() =>
      act(g, { type: "life-choice", eventId: event.id, choice: paid!.id }, 2),
    ).toThrow(/Reserve saldo/);
  });
  it("sorteia resultados favoráveis e desfavoráveis, sem travar jogadores sem dinheiro", () => {
    let favorable = 0,
      unfavorable = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const g = start(seed * 991),
        event = g.life!.pending!;
      expect(event.choices.some((c) => c.goodCash >= 0 && c.badCash >= 0)).toBe(
        true,
      );
      const risky = event.choices.find((c) => c.chance < 100);
      if (!risky) continue;
      if (event.roll! < risky.chance) favorable++;
      else unfavorable++;
      const done = act(
        g,
        { type: "life-choice", eventId: event.id, choice: risky.id },
        2,
      );
      expect(done.cash).toBe(
        g.cash + (event.roll! < risky.chance ? risky.goodCash : risky.badCash),
      );
    }
    expect(favorable).toBeGreaterThan(0);
    expect(unfavorable).toBeGreaterThan(0);
  });
  it("carrega reputação para o banco e contatos para as fases futuras", () => {
    let found = false;
    for (let seed = 1; seed <= 30; seed++) {
      const g = start(seed * 991),
        event = g.life!.pending!;
      const option = event.choices.find((c) => c.contact && c.chance === 100);
      if (!option) continue;
      const before = score(g),
        done = act(
          g,
          { type: "life-choice", eventId: event.id, choice: option.id },
          2,
        );
      expect(done.life!.contacts).toContain(option.contact);
      expect(score(done)).toBeGreaterThanOrEqual(before - 1);
      tick(done, V2_RULES.dayMs + 1);
      expect(done.life!.contacts).toContain(option.contact);
      found = true;
      break;
    }
    expect(found).toBe(true);
    const baseline = createGame(0);
    const before = score(baseline);
    baseline.simulation.reputation = 80;
    expect(score(baseline)).toBe(before + 60);
  });
  it("estresse e reputação alteram riscos posteriores; salvar não rerrola o evento", () => {
    const g = start();
    const saved = JSON.parse(JSON.stringify(g));
    tick(saved, 2);
    expect(saved.life.pending).toEqual(g.life!.pending);
    for (const x of [g, saved]) {
      x.life!.pending = undefined;
      x.life!.lastEventDay = -1;
      x.life!.nextAt = 3;
    }
    saved.life.stress = 100;
    saved.simulation.reputation = 0;
    tick(g, 3);
    tick(saved, 3);
    expect(
      saved.life.pending.choices.find((c: { chance: number }) => c.chance < 100)
        ?.chance ?? 100,
    ).toBeLessThanOrEqual(
      g.life!.pending!.choices.find((c) => c.chance < 100)?.chance ?? 100,
    );
  });
});
