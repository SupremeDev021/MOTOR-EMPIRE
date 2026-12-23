import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
export const REAL_DAY = 86_400_000;
export type CareerEventKind =
  "talk" | "inspect" | "repair" | "sale" | "auction";
export type CareerEvent = {
  kind: CareerEventKind;
  at: number;
  value: number;
  entity: string;
};
export type CareerAward = {
  id: string;
  title: string;
  xp: number;
  credits: number;
  at: number;
  claimedAt?: number;
  kind: "chapter" | "daily" | "weekly";
};
export type CareerState = {
  version: 1;
  events: CareerEvent[];
  awards: CareerAward[];
  inspections: number;
  credits: number;
  checkinDay?: number;
  streak: number;
  visits: number;
  ownedCosmetics: string[];
  equipped?: string;
};
export const COSMETICS = [
  {
    id: "founder",
    name: "Emblema: Fundador da garagem",
    cost: 3,
    color: "#60cf9a",
  },
  {
    id: "collector",
    name: "Emblema: Curador de clássicos",
    cost: 6,
    color: "#d5b67b",
  },
  {
    id: "navigator",
    name: "Emblema: Horizonte náutico",
    cost: 8,
    color: "#74b8ee",
  },
  {
    id: "builder",
    name: "Emblema: Construtor de impérios",
    cost: 10,
    color: "#c0a1f5",
  },
] as const;
export function periodStart(now: number, period: "daily" | "weekly") {
  const day = Math.floor(now / REAL_DAY) * REAL_DAY;
  if (period === "daily") return day;
  const weekday = (new Date(day).getUTCDay() + 6) % 7;
  return day - weekday * REAL_DAY;
}
export function ensureCareer(g: Game): CareerState {
  return (g.career ??= {
    version: 1,
    events: [],
    awards: [],
    inspections: 0,
    credits: 0,
    streak: 0,
    visits: 0,
    ownedCosmetics: [],
  });
}
export function recordCareer(
  g: Game,
  kind: CareerEventKind,
  at: number,
  entity: string,
  value = 1,
) {
  const s = ensureCareer(g);
  // A conversation/job/vehicle has one event per kind; requests do not manufacture activity.
  if (s.events.some((e) => e.kind === kind && e.entity === entity)) return;
  s.events.push({ kind, at, entity, value });
  if (kind === "inspect") s.inspections++;
  advanceCareer(g, at);
}
export function collection(g: Game) {
  return [...new Set(g.cars.filter((c) => c.cost > 0).map((c) => c.modelId))];
}
export function chapters(g: Game) {
  return [
    {
      id: "first-car",
      title: "As chaves do começo",
      description: "Compre seu primeiro veículo.",
      value: g.buys,
      target: 1,
      xp: 25,
      credits: 1,
      route: "Marketplace",
    },
    {
      id: "first-check",
      title: "Conheça antes de investir",
      description: "Conclua um diagnóstico de componentes.",
      value: g.career?.inspections ?? 0,
      target: 1,
      xp: 35,
      credits: 1,
      route: "Oficina",
    },
    {
      id: "first-sale",
      title: "Seu primeiro cliente",
      description: "Conclua uma venda para um comprador NPC.",
      value: g.sales,
      target: 1,
      xp: 50,
      credits: 2,
      route: "Minha garagem",
    },
    {
      id: "three-sales",
      title: "Revenda com método",
      description: "Conclua três vendas.",
      value: g.sales,
      target: 3,
      xp: 100,
      credits: 2,
      route: "Marketplace",
    },
    {
      id: "recovery",
      title: "Recuperador de oportunidades",
      description: "Conclua três reparos de componentes.",
      value: g.repairs,
      target: 3,
      xp: 100,
      credits: 2,
      route: "Oficina",
    },
    {
      id: "auction",
      title: "O martelo é seu",
      description: "Arremate um lote em leilão.",
      value: g.wins,
      target: 1,
      xp: 100,
      credits: 2,
      route: "Leilões",
    },
    {
      id: "company",
      title: "Uma empresa de verdade",
      description: "Evolua do autônomo para um imóvel empresarial.",
      value: g.simulation.company.premise !== "autonomous" ? 1 : 0,
      target: 1,
      xp: 150,
      credits: 3,
      route: "Minha loja",
    },
    {
      id: "curator",
      title: "Sua história sobre rodas",
      description: "Negocie a aquisição de dez modelos diferentes.",
      value: collection(g).length,
      target: 10,
      xp: 200,
      credits: 3,
      route: "Coleção",
    },
    {
      id: "ten-sales",
      title: "Construindo um império",
      description: "Conclua dez vendas.",
      value: g.sales,
      target: 10,
      xp: 250,
      credits: 4,
      route: "Marketplace",
    },
  ];
}
export function objectives(g: Game, now: number, period: "daily" | "weekly") {
  const start = periodStart(now, period),
    end = start + (period === "daily" ? 1 : 7) * REAL_DAY;
  const events = (g.career?.events ?? []).filter(
    (e) => e.at >= start && e.at < end,
  );
  const count = (kind: CareerEventKind) =>
    events.filter((e) => e.kind === kind).length;
  const profit = events
    .filter((e) => e.kind === "sale")
    .reduce((sum, e) => sum + e.value, 0);
  const defs =
    period === "daily"
      ? [
          {
            key: "contacts",
            title: "Converse com dois vendedores",
            value: count("talk"),
            target: 2,
            route: "Marketplace",
          },
          {
            key: "inspection",
            title: "Conheça um veículo por dentro",
            value: count("inspect"),
            target: 1,
            route: "Oficina",
          },
          {
            key: "sale",
            title: "Feche um negócio",
            value: count("sale"),
            target: 1,
            route: "Minha garagem",
          },
        ]
      : [
          {
            key: "sales",
            title: "Cinco negócios na semana",
            value: count("sale"),
            target: 5,
            route: "Marketplace",
          },
          {
            key: "repairs",
            title: "Especialista em recuperação",
            value: count("repair"),
            target: 3,
            route: "Oficina",
          },
          {
            key: "margin",
            title: "R$ 5.000 de margem realizada",
            value: profit,
            target: 500000,
            route: "Financeiro",
          },
        ];
  return defs.map((d) => ({
    ...d,
    id: `${period}:${start}:${d.key}`,
    period,
    start,
    end,
    xp: period === "daily" ? 40 : 150,
    credits: period === "daily" ? 1 : 3,
  }));
}
export function advanceCareer(g: Game, now: number) {
  const s = ensureCareer(g),
    before = s.awards.length;
  for (const c of chapters(g))
    if (
      c.value >= c.target &&
      !s.awards.some((a) => a.id === `chapter:${c.id}`)
    )
      s.awards.push({
        id: `chapter:${c.id}`,
        title: c.title,
        xp: c.xp,
        credits: c.credits,
        at: now,
        kind: "chapter",
      });
  for (const period of ["daily", "weekly"] as const)
    for (const o of objectives(g, now, period))
      if (o.value >= o.target && !s.awards.some((a) => a.id === o.id))
        s.awards.push({
          id: o.id,
          title: o.title,
          xp: o.xp,
          credits: o.credits,
          at: now,
          kind: period,
        });
  s.events = s.events.filter((e) => e.at >= now - 14 * REAL_DAY);
  if (s.awards.length > before)
    g.messages.unshift(
      "Carreira: objetivo concluído. Sua recompensa está guardada para resgate.",
    );
  return s.awards.length !== before;
}
export function careerAction(g: Game, a: Action, now: number) {
  if (
    ![
      "career-checkin",
      "career-claim",
      "career-cosmetic",
      "career-equip",
    ].includes(a.type)
  )
    return false;
  const s = ensureCareer(g);
  if (a.type === "career-checkin") {
    const today = periodStart(now, "daily");
    if (s.checkinDay !== undefined && s.checkinDay >= today)
      throw Error("Presença de hoje já registrada.");
    s.streak =
      s.checkinDay === today - REAL_DAY ? Math.min(7, s.streak + 1) : 1;
    s.checkinDay = today;
    s.visits++;
    s.credits++;
    g.xp += 10;
    postLedger(
      g,
      0,
      "Carreira • presença registrada (+10 XP, +1 crédito cosmético)",
      now,
      "career",
    );
  } else if (a.type === "career-claim") {
    advanceCareer(g, now);
    const award = s.awards.find((a2) => a2.id === a.choice);
    if (!award || award.claimedAt !== undefined)
      throw Error("Recompensa indisponível ou já resgatada.");
    award.claimedAt = now;
    g.xp += award.xp;
    s.credits += award.credits;
    postLedger(
      g,
      0,
      `Carreira • ${award.title} (+${award.xp} XP)`,
      now,
      "career",
    );
  } else {
    const cosmetic = COSMETICS.find((c) => c.id === a.choice);
    if (!cosmetic) throw Error("Cosmético inválido.");
    if (a.type === "career-cosmetic") {
      if (s.ownedCosmetics.includes(cosmetic.id) || s.credits < cosmetic.cost)
        throw Error("Créditos insuficientes ou emblema já adquirido.");
      s.credits -= cosmetic.cost;
      s.ownedCosmetics.push(cosmetic.id);
    } else if (!s.ownedCosmetics.includes(cosmetic.id))
      throw Error("Emblema não adquirido.");
    s.equipped = cosmetic.id;
  }
  return true;
}
