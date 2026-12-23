export const RULES = {
  startingCash: 3_000_000,
  capacity: 2,
  transferFee: 25_000,
  minimumOfferPercent: 70,
  repairCost: 120_000,
  repairMs: 8_000,
  npcBidDelayMs: 6_000,
  auctionMs: 45_000,
  auctionFee: 5,
  bidStep: 10_000,
  upgradeCost: 500_000,
  listingFee: 5_000,
  saleFee: 3,
  missionReward: 50_000,
  maxLevel: 100,
  sessionMs: 30 * 86_400_000,
} as const;
export const money = (cents: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
export const level = (xp: number) => Math.min(100, 1 + Math.floor(xp / 100));
export const title = (xp: number) =>
  [
    "Revendedor Iniciante",
    "Revendedor Autônomo",
    "Revendedor Profissional",
    "Lojista",
    "Comerciante Premium",
    "Concessionário",
    "Empresário Automotivo",
    "Investidor Automotivo",
    "Magnata",
    "Imperador Automotivo",
  ][Math.min(9, Math.floor((level(xp) - 1) / 10))];
export const PLANS = [
  {
    name: "Gratuito",
    price: 0,
    benefits: [
      "Todas as mecânicas essenciais",
      "Progressão e leilões sem prioridade paga",
    ],
  },
  {
    name: "Silver",
    price: 1490,
    benefits: [
      "Avatares e temas exclusivos",
      "Relatórios financeiros ampliados",
    ],
  },
  {
    name: "Gold",
    price: 2990,
    benefits: [
      "Todos os cosméticos Silver",
      "Molduras e personalização de loja",
    ],
  },
  {
    name: "Black",
    price: 4990,
    benefits: ["Todos os cosméticos Gold", "Identidade e garagem Black"],
  },
];
