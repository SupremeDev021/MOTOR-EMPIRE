import { DISPATCHER_FEE } from "../src/game/registry-service";
import { describe, expect, it } from "vitest";
import { act, createGame, tick, type Game } from "../src/game/engine";
import { postLedger } from "../src/game/accounting";
import { V2_RULES } from "../src/game/v2/rules";
import { debt } from "../src/game/v2/bank";
import { modelOf } from "../src/game/catalog";
import { registryDebt, REGISTRY_QUERY_COST } from "../src/game/registry-record";
const profiles = [
  "conservador",
  "agressivo",
  "endividado",
  "leiloeiro",
  "popular",
  "premium",
] as const;
describe("simulações reproduzíveis de balanceamento, não previsão da economia de produção", () => {
  for (const profile of profiles)
    it(
      profile,
      () => {
        let profitable = 0,
          losses = 0,
          trades = 0;
        const outcomes: number[] = [];
        for (let seed = 1; seed <= 10; seed++) {
          let g: Game = createGame(0, seed * 997);
          if (profile === "premium" || profile === "leiloeiro")
            postLedger(
              g,
              20_000_000,
              "Capital de cenário exclusivo de teste",
              0,
              "fixture",
            );
          const initial = g.cash;
          if (profile === "endividado" || profile === "agressivo")
            g = act(
              g,
              {
                type: "take-loan",
                choice: "accept",
                amount: 1_000_000,
                term: 6,
              },
              1,
            );
          const advance = (at: number) => {
            tick(g, at);
            if (g.life?.pending) {
              const e = g.life.pending;
              const c = e.choices.find(
                (c) => c.goodCash >= 0 && c.badCash >= 0,
              )!;
              g = act(
                g,
                { type: "life-choice", eventId: e.id, choice: c.id },
                at,
              );
            }
          };
          for (let day = 0; day < 10; day++) {
            let now = day * V2_RULES.dayMs + 2;
            advance(now);
            if (
              profile === "leiloeiro" &&
              !g.auction.closed &&
              !g.auction.joined
            ) {
              g = act(g, { type: "auction-inspect" }, now);
              g = act(g, { type: "auction-join", choice: "accept" }, now);
              const limit = Math.floor(g.auction.car.market * 0.45);
              if (
                limit >= g.auction.bid + 10000 &&
                g.cash > limit * 1.1 + 65000
              )
                g = act(g, { type: "auto-bid", amount: limit }, now);
            }
            for (const bill of g.simulation.bills.filter((b) => !b.paid))
              if (g.cash >= bill.amount)
                g = act(g, { type: "pay-bill", choice: bill.id }, now);
            if (profile !== "endividado")
              for (const l of g.simulation.loans.filter(
                (l) => l.status !== "paid",
              )) {
                const i = l.installments.find((i) => !i.paid);
                if (
                  i &&
                  i.due <= g.simulation.day &&
                  g.cash >= i.principal + i.interest + i.penalty
                )
                  g = act(g, { type: "pay-installment", choice: l.id }, now);
              }
            const candidates = g.cars.filter(
              (c) =>
                c.status === "market" &&
                c.price +
                  25000 +
                  5000 +
                  registryDebt(c) +
                  DISPATCHER_FEE +
                  REGISTRY_QUERY_COST <
                  g.cash &&
                (!["popular", "premium"].includes(profile) ||
                  (profile === "popular"
                    ? modelOf(c).reference < 5_000_000
                    : modelOf(c).reference >= 8_000_000)),
            );
            const selective =
              profile === "conservador" || profile === "popular";
            const c = candidates
              .filter((c) => !selective || c.price < c.market * 0.82)
              .sort((a, b) =>
                selective
                  ? a.price / a.market - b.price / b.market
                  : a.price - b.price,
              )[0];
            const slots =
              g.cars.filter((c) =>
                ["garage", "listed", "repair", "transit"].includes(c.status),
              ).length +
              (g.auction.leading && !g.auction.collected ? 1 : 0) +
              (g.onlineSlot ? 1 : 0);
            if (c && slots < g.capacity) {
              g = act(g, { type: "plate-query", carId: c.id }, now);
              g = act(
                g,
                { type: "buy", carId: c.id, choice: "accept-liabilities" },
                now,
              );
              if (registryDebt(g.cars.find((x) => x.id === c.id)!))
                g = act(
                  g,
                  { type: "regularize-vehicle", carId: c.id, choice: "accept" },
                  now,
                );
              const docs = g.cars.find((x) => x.id === c.id)!.documentationJob;
              if (docs) {
                now = docs.ends;
                advance(now);
              }
              g = act(
                g,
                {
                  type: "list",
                  carId: c.id,
                  amount: g.cars.find((x) => x.id === c.id)!.market,
                },
                now,
              );
              now = g.cars.find((x) => x.id === c.id)!.sale!.nextAt!;
              advance(now);
              const contactId = g.cars.find((x) => x.id === c.id)!.sale!.active!
                .id;
              g = act(g, { type: "buyer-check", carId: c.id, contactId }, now);
              if (
                g.cars.find((x) => x.id === c.id)!.sale!.active!.checkResult ===
                "pending"
              ) {
                g = act(
                  g,
                  { type: "buyer-decline", carId: c.id, contactId },
                  now,
                );
                g = act(g, { type: "unlist", carId: c.id }, now);
                continue;
              }
              g = act(g, { type: "counter", carId: c.id, contactId }, now);
              const before = g.profit;
              g = act(g, { type: "sell", carId: c.id, contactId }, now);
              if (g.profit > before) profitable++;
              else losses++;
              trades++;
            }
            expect(Number.isSafeInteger(g.cash)).toBe(true);
            expect(g.cash).toBeGreaterThanOrEqual(0);
            expect(g.ledger.reduce((sum, e) => sum + e.amount, 0)).toBe(g.cash);
          }
          outcomes.push(
            g.profit - g.simulation.operatingPaid - g.simulation.interestPaid,
          );
          // Saldo creditado por empréstimo continua representado por obrigação contratual.
          expect(
            g.cash - initial - g.profit - (g.life?.netResult ?? 0),
          ).toBeLessThanOrEqual(debt(g) + (g.auction.reserved ?? 0) + 1);
        }
        if (profile === "conservador") expect(profitable).toBeGreaterThan(0);
        console.info(
          JSON.stringify({
            profile,
            trades,
            profitable,
            losses,
            minNet: Math.min(...outcomes),
            maxNet: Math.max(...outcomes),
          }),
        );
      },
      30_000,
    );
  it("ciclos imediatos de crédito e quitação sempre custam a tarifa", () => {
    let g = createGame(0);
    const initial = g.cash;
    for (let i = 0; i < 20; i++) {
      g = act(
        g,
        { type: "take-loan", choice: "accept", amount: 100000, term: 3 },
        i * 2 + 1,
      );
      g = act(
        g,
        { type: "settle-loan", choice: g.simulation.loans.at(-1)!.id },
        i * 2 + 2,
      );
    }
    expect(g.cash).toBe(initial - 20 * 1000);
    expect(debt(g)).toBe(0);
  });
});
