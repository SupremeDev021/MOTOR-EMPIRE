import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
import { bankAction } from "./bank";
import { shopAction } from "./shop";
import { DEMO_SCENARIOS } from "./scenario-labels";
export function scenarioAction(g: Game, a: Action, now: number) {
  if (a.type !== "demo-scenario") return false;
  if (!g.scenarioTools || g.ledger.length !== 1 || g.simulation.scenarioName)
    throw Error(
      "Cenário disponível apenas em sessão demo nova de homologação.",
    );
  const scenario = DEMO_SCENARIOS.find(([id]) => id === a.choice);
  if (!scenario) throw Error("Cenário inválido.");
  g.simulation.scenarioName = scenario[1];
  const capital =
    a.choice === "premium"
      ? 47_000_000
      : a.choice === "beginner"
        ? 0
        : 10_000_000;
  postLedger(
    g,
    capital,
    `Capital de homologação • ${scenario[1]} • sem transferência para produção`,
    now,
    "fixture",
  );
  if (a.choice === "indebted") {
    bankAction(
      g,
      { type: "take-loan", choice: "accept", amount: 2_000_000, term: 3 },
      now,
    );
    // Um contrato real do motor, já em atraso no calendário desta sessão.
    for (const i of g.simulation.loans[0].installments) i.due -= 2;
  }
  if (["established", "premium"].includes(a.choice!)) {
    shopAction(g, { type: "lease-premise", choice: "yard" }, now);
    if (a.choice === "premium")
      shopAction(g, { type: "lease-premise", choice: "store" }, now);
    shopAction(
      g,
      { type: "hire", choice: a.choice === "premium" ? "seller" : "mechanic" },
      now,
    );
  }
  if (a.choice === "auction") g.capacity = 6;
  g.messages.unshift(
    `Cenário ${scenario[1]} aplicado somente nesta demonstração.`,
  );
  return true;
}
