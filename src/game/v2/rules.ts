export const V2_RULES = {
  version: 2,
  dayMs: 600_000,
  offlineDayCap: 7,
  marketMs: 60_000,
  maxMarketCatchup: 12,
  diagnosisMs: 60_000,
  repairMs: 180_000,
  diagnosisCost: 10_000,
  loanMin: 100_000,
  baseCredit: 500_000,
  maxCredit: 3_000_000,
  interestBps: 250,
  originationBps: 100,
  lateFeeBps: 200,
  maxLoans: 2,
  auctionDeposit: 100_000,
  auctionDuration: 20_000,
  roomCooldownMs: 3_000,
  antiSnipeMs: 8_000,
  extensionMs: 8_000,
  maxAuctionMs: 40_000,
  transportCost: 45_000,
  documentCost: 20_000,
  transportMs: 8_000,
  stockDaily: 1_500,
  baseDaily: 5_000,
} as const;
export const PART_QUALITIES = {
  used: {
    label: "Usada",
    cost: 65,
    condition: 72,
    failurePercent: 35,
    warranty: 2,
  },
  aftermarket: {
    label: "Paralela",
    cost: 90,
    condition: 88,
    failurePercent: 15,
    warranty: 5,
  },
  original: {
    label: "Original",
    cost: 120,
    condition: 97,
    failurePercent: 3,
    warranty: 10,
  },
  premium: {
    label: "Premium",
    cost: 155,
    condition: 100,
    failurePercent: 1,
    warranty: 15,
  },
} as const;
export type Quality = keyof typeof PART_QUALITIES;
export const EMPLOYEES = {
  seller: {
    name: "Vendedor",
    salary: 7_000,
    benefit: "Aumenta a procura em até 5 pontos na avaliação de novos anúncios",
  },
  mechanic: {
    name: "Mecânico",
    salary: 10_000,
    benefit: "Reduz prazo da oficina em 25%",
  },
  appraiser: {
    name: "Avaliador",
    salary: 8_000,
    benefit: "Reduz custo do diagnóstico em 20%",
  },
  manager: {
    name: "Gerente",
    salary: 13_000,
    benefit: "Reduz o custo fixo do imóvel em 5%",
  },
} as const;
export const PREMISES = [
  {
    id: "autonomous",
    name: "Revendedor autônomo",
    cost: 0,
    daily: 5_000,
    capacity: 2,
  },
  {
    id: "yard",
    name: "Pátio alugado",
    cost: 400_000,
    daily: 18_000,
    capacity: 6,
  },
  {
    id: "store",
    name: "Loja de bairro",
    cost: 2_500_000,
    daily: 35_000,
    capacity: 12,
  },
  {
    id: "dealer",
    name: "Concessionária",
    cost: 9_000_000,
    daily: 90_000,
    capacity: 24,
  },
] as const;

export function staffLevel(
  employees: { role: string; level: number }[],
  role: string,
) {
  return Math.max(
    0,
    ...employees.filter((e) => e.role === role).map((e) => e.level),
  );
}
