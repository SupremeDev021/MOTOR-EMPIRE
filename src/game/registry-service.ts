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
    if (
      c.status !== "garage" ||
      c.cost <= 0 ||
      c.loanLien ||
      c.auctionLien ||
      c.documentationJob
    )
      throw Error(
        "Regularização exige veículo próprio disponível e sem garantia ativa.",
      );
    if (!r.checked || a.choice !== "accept")
      throw Error("Consulte a placa e aceite o orçamento de regularização.");
    if (!registryBlocked(c)) throw Error("Cadastro já regularizado.");
    const quote = documentationQuote(c);
    postLedger(
      g,
      -quote.total,
      `ME Despachante • débitos e serviço ${r.plate}`,
      now,
      "documentation",
    );
    c.expenses += quote.total;
    c.documentationJob = {
      id: `docs-${++g.simulation.jobSequence}`,
      started: now,
      ends: now + quote.duration,
      cost: quote.total,
      taxes: r.taxes,
      licensing: r.licensing,
      financing: r.financing,
      fines: r.fines.filter((f) => !f.paid).map((f) => f.id),
      bankSearch: r.bankSearch,
    };
    c.history.push(
      "ME Despachante contratado: débitos reservados e protocolo em andamento.",
    );
  }
  return true;
}

export const DISPATCHER_FEE = 18000;
export function documentationQuote(
  c: Pick<import("./catalog").Car, "registry">,
) {
  const r = c.registry;
  const debt = registryDebt(c);
  const duration = Math.min(
    300000,
    60000 +
      (r?.financing ? 60000 : 0) +
      (r?.bankSearch ? 60000 : 0) +
      (r?.fines?.filter((fine) => !fine.paid).length ?? 0) * 15000 +
      (r?.licensing ? 30000 : 0),
  );
  const fee = debt > 0 ? DISPATCHER_FEE : 0;
  return { debt, fee, total: debt + fee, duration };
}
export function documentationTick(g: Game, now: number) {
  let changed = false;
  for (const c of g.cars) {
    const job = c.documentationJob,
      r = c.registry;
    if (!job || !r || job.ends > now) continue;
    r.taxes = Math.max(0, r.taxes - job.taxes);
    r.licensing = Math.max(0, r.licensing - job.licensing);
    r.financing = Math.max(0, r.financing - job.financing);
    r.fines = r.fines.map((f) =>
      job.fines.includes(f.id) ? { ...f, paid: true } : f,
    );
    if (job.bankSearch) r.bankSearch = false;
    r.settledAt = now;
    c.documentationJob = undefined;
    recalculate(c);
    c.history.push(
      "ME Despachante: serviço concluído; origem e garantias próprias preservadas.",
    );
    g.messages.unshift(`ME Despachante: documentação de ${r.plate} concluída.`);
    changed = true;
  }
  return changed;
}
