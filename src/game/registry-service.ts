import type { Game, Action } from "./engine";
import { postLedger } from "./accounting";
import {
  createRegistry,
  registryDebt,
  normalizePlate,
  validPlate,
  REGISTRY_QUERY_COST,
  registryBlocked,
} from "./registry-record";
import { recalculate } from "./v2/vehicles";
export function ensureRegistries(g: Game) {
  const seen = new Map<string, string>();
  for (const c of [...g.cars, g.auction.car]) {
    // Existing assets receive clean records; obligations are never invented after acquisition.
    c.registry ??= createRegistry(c, g.simulation.seed, true);
    let salt = 1;
    while (seen.has(c.registry.plate) && seen.get(c.registry.plate) !== c.id)
      c.registry.plate = createRegistry(
        c,
        g.simulation.seed + salt++,
        true,
      ).plate;
    seen.set(c.registry.plate, c.id);
  }
}
export function registryAction(g: Game, a: Action, now: number) {
  if (!["plate-query", "regularize-vehicle"].includes(a.type)) return false;
  const cars = [...g.cars, g.auction.car];
  const c = a.carId
    ? cars.find((c) => c.id === a.carId)
    : cars.find((c) => c.registry?.plate === normalizePlate(a.choice ?? ""));
  if (!c || !c.registry)
    throw Error("Placa não encontrada no cadastro desta partida.");
  const r = c.registry;
  if (a.type === "plate-query") {
    if (
      a.choice &&
      (!validPlate(a.choice) || normalizePlate(a.choice) !== r.plate)
    )
      throw Error("Placa inválida para este veículo.");
    if (r.checked) return true;
    postLedger(
      g,
      -REGISTRY_QUERY_COST,
      `ME Check • consulta ${r.plate}`,
      now,
      "inspection",
    );
    if (c.cost > 0) c.expenses += REGISTRY_QUERY_COST;
    else g.simulation.operatingPaid += REGISTRY_QUERY_COST;
    r.checked = true;
    r.checkedAt = now;
    c.history.push(`Cadastro ${r.plate} consultado pelo ME Check`);
  } else {
    if (c.status !== "garage" || c.cost <= 0 || c.loanLien || c.auctionLien)
      throw Error(
        "Regularização exige veículo próprio disponível e sem garantia ativa.",
      );
    if (!r.checked || a.choice !== "accept")
      throw Error("Consulte a placa e aceite o orçamento de regularização.");
    if (!registryBlocked(c)) throw Error("Cadastro já regularizado.");
    const amount = registryDebt(c);
    postLedger(
      g,
      -amount,
      `ME Despachante • regularização ${r.plate}`,
      now,
      "documentation",
    );
    c.expenses += amount;
    r.taxes = 0;
    r.licensing = 0;
    r.financing = 0;
    r.fines = r.fines.map((f) => ({ ...f, paid: true }));
    r.bankSearch = false;
    r.settledAt = now;
    c.documents =
      c.damageClass === "media"
        ? "Regularização estrutural pendente"
        : c.damageClass === "grande"
          ? "Somente peças / descarte"
          : "Regular";
    c.history.push(
      `Débitos e restrição de banco regularizados; custo ${amount} centavos`,
    );
    recalculate(c);
  }
  return true;
}
