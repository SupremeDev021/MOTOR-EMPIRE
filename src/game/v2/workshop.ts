import { recordCareer } from "../career/engine";
import { careQuote, CARE_SERVICES, type CareService } from "./care";
import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
import { PART_QUALITIES, Quality, V2_RULES, staffLevel } from "./rules";
import { COMPONENT_GROUPS, recalculate, circulationBlocked } from "./vehicles";
export function workshopAction(g: Game, a: Action, now: number) {
  if (a.type === "care-service") {
    const car = g.cars.find((c) => c.id === a.carId);
    if (!car) throw Error("Veículo indisponível.");
    const service = careQuote(car, a.choice ?? "");
    postLedger(g, -service.cost, `Oficina • ${service.name}`, now, "care");
    car.expenses += service.cost;
    car.jobs = [
      {
        id: `job-${++g.simulation.jobSequence}`,
        kind: "care",
        keys: [],
        cost: service.cost,
        ends: now + service.ms,
        service: a.choice as CareService,
      },
    ];
    car.status = "repair";
    car.history.push(`${service.name} contratado`);
    return true;
  }
  if (!["diagnose", "repair-components"].includes(a.type)) return false;
  const c = g.cars.find((c) => c.id === a.carId);
  if (!c || !["market", "garage"].includes(c.status) || c.jobs?.length)
    throw Error("Veículo indisponível ou com serviço em andamento.");
  const s = g.simulation;
  let keys: string[], cost: number, ends: number;
  if (a.type === "diagnose") {
    const group = a.choice ?? "all";
    if (group !== "all" && !COMPONENT_GROUPS.includes(group))
      throw Error("Escopo inválido.");
    keys = c
      .components!.filter(
        (x) => !x.diagnosed && (group === "all" || x.group === group),
      )
      .map((x) => x.id);
    if (!keys.length) throw Error("Escopo já diagnosticado.");
    cost = V2_RULES.diagnosisCost * (group === "all" ? 5 : 1);
    const appraiser = staffLevel(s.company.employees, "appraiser");
    if (appraiser)
      cost = Math.ceil(cost * (1 - Math.min(0.4, 0.15 + appraiser * 0.05)));
    ends = now + V2_RULES.diagnosisMs;
  } else {
    if (c.status !== "garage")
      throw Error("Apenas veículos próprios podem ser reparados.");
    const quality = a.choice as Quality;
    if (!quality || !Object.hasOwn(PART_QUALITIES, quality))
      throw Error("Qualidade de peça inválida.");
    keys = [...new Set(a.componentIds ?? [])];
    if (!keys.length || keys.length > 40)
      throw Error("Selecione componentes diagnosticados.");
    const components = keys.map((id) => c.components!.find((x) => x.id === id));
    if (
      components.some(
        (x) =>
          !x ||
          !x.diagnosed ||
          !x.repairable ||
          x.condition >= PART_QUALITIES[quality].condition,
      )
    )
      throw Error(
        "Componente não diagnosticado, irreparável ou sem melhoria para esta peça.",
      );
    cost = components.reduce(
      (sum, x) =>
        sum + Math.ceil((x!.baseCost * PART_QUALITIES[quality].cost) / 100),
      0,
    );
    ends =
      now +
      Math.ceil(
        V2_RULES.repairMs *
          (1 -
            Math.min(
              0.5,
              staffLevel(s.company.employees, "mechanic")
                ? 0.2 + staffLevel(s.company.employees, "mechanic") * 0.05
                : 0,
            )),
      );
    c.status = "repair";
  }
  postLedger(
    g,
    -cost,
    a.type === "diagnose"
      ? "ME Check • diagnóstico"
      : "Oficina • peças e mão de obra",
    now,
    a.type === "diagnose" ? "inspection" : "repair",
  );
  if (c.cost > 0) c.expenses += cost;
  else s.operatingPaid += cost;
  c.jobs = [
    {
      id: `job-${++s.jobSequence}`,
      kind: a.type === "diagnose" ? "diagnosis" : "repair",
      keys,
      cost,
      ends,
      quality:
        a.type === "repair-components" ? (a.choice as Quality) : undefined,
    },
  ];
  c.history.push(
    `${a.type === "diagnose" ? "Diagnóstico" : "Reparo"} contratado (${keys.length} componentes)`,
  );
  return true;
}
export function workshopTick(g: Game, now: number) {
  for (const c of g.cars) {
    for (const job of c.jobs ?? []) {
      if (job.ends > now) continue;
      if (g.simulation.completedJobs.includes(job.id)) continue;
      for (const key of job.keys) {
        const part = c.components!.find((x) => x.id === key)!;
        part.diagnosed = true;
        if (job.kind === "repair") {
          const q = PART_QUALITIES[job.quality!];
          part.condition = q.condition;
          part.defect = "Serviço concluído";
          part.severity = "leve";
          part.quality = job.quality;
          part.warrantyUntil = g.simulation.day + q.warranty;
          part.recurrenceChecked = false;
        }
      }
      if (job.kind === "repair") {
        g.repairs++;
        g.xp += 25;
        c.status = "garage";
        recalculate(c);
      }
      if (job.kind === "care" && job.service) {
        const service = CARE_SERVICES[job.service];
        c[service.field] = Math.max(c[service.field] ?? 40, service.target);
        c.status = "garage";
        g.xp += 5;
      }
      const label =
        job.kind === "care"
          ? CARE_SERVICES[job.service!].name
          : job.kind === "repair"
            ? "Reparo"
            : "Diagnóstico";
      if (job.kind === "diagnosis")
        recordCareer(g, "inspect", job.ends, job.id);
      if (job.kind === "repair") recordCareer(g, "repair", job.ends, job.id);
      g.simulation.completedJobs.push(job.id);
      c.history.push(
        `${label} concluído${job.kind === "care" ? "" : `: ${job.keys.length} componentes`}`,
      );
      g.messages.unshift(
        `Oficina: ${label.toLowerCase()} concluído em ${c.id}.`,
      );
    }
    c.jobs = (c.jobs ?? []).filter((j) => j.ends > now);
    for (const p of c.components ?? []) {
      if (
        p.quality &&
        p.warrantyUntil !== undefined &&
        !p.recurrenceChecked &&
        g.simulation.day > p.warrantyUntil
      ) {
        p.recurrenceChecked = true;
        if (
          (p.durabilityRoll ?? 100) < PART_QUALITIES[p.quality].failurePercent
        ) {
          p.condition = Math.max(20, p.condition - 25);
          p.defect = "Reincidência após vida útil/garantia da peça";
          p.severity = "moderado";
          c.history.push(
            `Desgaste/reincidência em ${p.label} após garantia ${p.quality}`,
          );
          recalculate(c);
          if (c.status === "listed" && circulationBlocked(c)) {
            c.status = "garage";
            c.offer = undefined;
            g.messages.unshift(
              `Anúncio ${c.id} suspenso por restrição de segurança após desgaste.`,
            );
          }
        }
      }
    }

    if (c.status === "transit" && c.transportEnd! <= now) {
      c.status = "garage";
      c.history.push("Transporte/guincho concluído");
    }
  }
}
