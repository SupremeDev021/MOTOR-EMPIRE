import { createRegistry, registryBlocked } from "../registry-record";
import type { Game } from "../engine";
import { makeCar } from "../catalog";
import { random } from "./random";
import { generateComponents, recalculate } from "./vehicles";
import { V2_RULES } from "./rules";
export function proceduralCar(
  index: number,
  id: string,
  seed: number,
  at: number,
) {
  const c = makeCar(index, id),
    rng = random(seed);
  generateComponents(c, seed);
  c.registry = createRegistry(c, seed, id === "v0" || id === "v1");
  if (registryBlocked(c)) c.documents = "Regularização documental pendente";
  recalculate(c);
  c.createdAt = at;
  c.seller = {
    name: ["Marina", "Paulo", "Helena", "Roberto", "Camila"][
      Math.floor(rng() * 5)
    ],
    profile: [
      "Particular",
      "Lojista",
      "Locadora",
      "Concessionária",
      "Colecionador",
    ][Math.floor(rng() * 5)],
    urgency: Math.floor(rng() * 100),
    wealth: Math.floor(50_000_00 + rng() * 500_000_00),
    debt: Math.floor(rng() * 100_000_00),
    patience: 2 + Math.floor(rng() * 5),
    honesty: rng() < 0.35 ? "evasive" : "direct",
  };
  c.demand = 35 + Math.floor(rng() * 61);
  c.km = 10000 + Math.floor(rng() * 240000);
  const ratio = 0.77 + rng() * 0.48;
  const urgency = (c.seller.urgency - 50) / 1500;
  c.price = Math.round(c.market * (ratio - urgency));
  c.negotiationFloor = Math.round(c.price * (0.89 + rng() * 0.09));
  c.saleCeiling = Math.round(c.market * (0.78 + rng() * 0.21));
  c.origin = ["Particular", "Repasse", "Frota", "Importado", "Colecionável"][
    Math.floor(rng() * 5)
  ];
  if (id === "v0") c.origin = "Particular";
  if (id === "v1") c.origin = "Repasse";
  c.history = [
    "Identidade virtual emitida",
    "Componentes definidos na geração; diagnóstico ainda não realizado",
  ];
  return c;
}
export function marketTick(g: Game, now: number) {
  const s = g.simulation;
  const elapsed = Math.floor((now - s.lastMarket) / V2_RULES.marketMs);
  if (elapsed <= 0) return;
  const steps = Math.min(elapsed, V2_RULES.maxMarketCatchup);
  for (let i = 0; i < steps; i++) {
    const slot = Math.floor(s.lastMarket / V2_RULES.marketMs) + i + 1;
    const rng = random(s.seed + slot);
    const active = g.cars.filter((c) => c.status === "market");
    if (active.length) {
      const c = active[Math.floor(rng() * active.length)];
      c.status = "withdrawn";
      c.history.push("Anúncio encerrado: negociado com outro lojista");
    }
    const index = Math.floor(rng() * 100);
    g.cars.push(
      proceduralCar(
        index,
        `market-${slot}`,
        s.seed + slot * 17,
        s.lastMarket + (i + 1) * V2_RULES.marketMs,
      ),
    );
  }
  s.lastMarket = now;
  s.marketEvents.unshift(
    `${steps} anúncios negociados com outros lojistas e novas ofertas geradas pelo relógio do servidor.`,
  );
  s.marketEvents = s.marketEvents.slice(0, 10);
  g.cars = g.cars.filter(
    (c) =>
      c.status !== "withdrawn" ||
      c.cost > 0 ||
      (c.createdAt ?? 0) > now - 86_400_000,
  );
}
