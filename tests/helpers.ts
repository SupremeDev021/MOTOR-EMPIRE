import { ensureLife } from "../src/game/life/engine";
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
  return deferLife(g);
}
export function repaired() {
  let g = deferLife(act(createGame(0), { type: "buy", carId: "v0" }, 1));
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
// Isolate workshop/economic contracts from the separately tested life scheduler.
export function deferLife(g: Game) {
  ensureLife(g).nextAt = Number.MAX_SAFE_INTEGER;
  return g;
}
// Controlled arrival fixture; production arrival deadlines are tested separately.
export function readyBuyer(g: Game, carId = "v0", now = 3) {
  deferLife(g);
  for (let i = 0; i < 80; i++) {
    g.cars.find((c) => c.id === carId)!.sale!.nextAt = now;
    tick(g, now);
    const contactId = g.cars.find((c) => c.id === carId)!.sale!.active!.id;
    g = act(g, { type: "buyer-check", carId, contactId }, now);
    if (
      g.cars.find((c) => c.id === carId)!.sale!.active!.checkResult ===
      "cleared"
    )
      return g;
    g = act(g, { type: "buyer-decline", carId, contactId }, now);
  }
  throw Error("Fixture did not find an honest buyer");
}
export function saleAct(
  g: Game,
  a: import("../src/game/engine").Action,
  now: number,
) {
  return act(
    g,
    { ...a, contactId: g.cars.find((c) => c.id === a.carId)?.sale?.active?.id },
    now,
  );
}
