import type { Game } from "./engine";
import { V2_RULES } from "./v2/rules";
export function nextGameDue(g: Game) {
  const due = [
    g.simulation.lastMarket + V2_RULES.marketMs,
    g.simulation.lastDay + V2_RULES.dayMs,
    ...g.cars.flatMap((c) => (c.jobs ?? []).map((j) => j.ends)),
    ...g.cars.flatMap((c) =>
      c.documentationJob ? [c.documentationJob.ends] : [],
    ),
    ...g.cars.flatMap((c) =>
      c.status === "listed"
        ? [c.sale?.nextAt, c.sale?.active ? c.offerExpires : undefined]
        : [],
    ),
    ...g.cars.filter((c) => c.status === "transit").map((c) => c.transportEnd),
    ...(g.auction.closed ? [] : [g.auction.ends, g.auction.npcNext]),
    ...(g.life?.pending ||
    !g.life?.nextAt ||
    g.life.lastEventDay >= g.simulation.day
      ? []
      : [g.life.nextAt]),
  ];
  return Math.min(
    ...due.filter(
      (t): t is number => typeof t === "number" && Number.isFinite(t),
    ),
  );
}
