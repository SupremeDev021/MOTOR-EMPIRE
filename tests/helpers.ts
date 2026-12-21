import { act, createGame, tick, Game } from "../src/game/engine";
import { postLedger } from "../src/game/accounting";
import { V2_RULES } from "../src/game/v2/rules";
export function established(seed = 12345) {
  const g = createGame(0, seed);
  postLedger(
    g,
    10_000_000,
    "Cenário de teste: lojista estabelecido",
    0,
    "fixture",
  );
  return g;
}
export function repaired() {
  let g = act(createGame(0), { type: "buy", carId: "v0" }, 1);
  g = act(g, { type: "diagnose", carId: "v0", choice: "motor" }, 2);
  tick(g, V2_RULES.diagnosisMs + 2);
  const p = g.cars[0].components!.find(
    (p) => p.group === "motor" && p.condition < 88,
  )!;
  g = act(
    g,
    {
      type: "repair-components",
      carId: "v0",
      choice: "aftermarket",
      componentIds: [p.id],
    },
    V2_RULES.diagnosisMs + 3,
  );
  return { g, ends: V2_RULES.diagnosisMs + 3 + V2_RULES.repairMs };
}
export function fundedBid(g: Game = established()) {
  g = act(g, { type: "auction-join", choice: "accept" }, 1);
  return act(g, { type: "auto-bid", amount: g.auction.npcBudget + 20_000 }, 2);
}
