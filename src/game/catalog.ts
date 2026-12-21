export type Model = {
  id: string;
  brand: string;
  name: string;
  category: string;
  reference: number;
  power: number;
  rarity: string;
  fuel: string;
  transmission: string;
  image: string;
};
const brands = [
  "Aurora",
  "Vértice",
  "Nômade",
  "Altiva",
  "Ímpeto",
  "Soberana",
  "Brava",
  "Orion",
  "Lúmen",
  "Ápice",
];
const names = [
  "Unoa",
  "Vento",
  "Arco",
  "Serra",
  "Atlas",
  "Traço",
  "Sprint",
  "Sólis",
  "Legado",
  "Éter",
];
const categories = [
  "Popular",
  "Hatchback",
  "Sedã",
  "SUV",
  "Picape",
  "Utilitário",
  "Esportivo",
  "Luxo",
  "Clássico",
  "Superesportivo",
];
export const catalog: Model[] = brands.flatMap((brand, b) =>
  names.map((name, i) => ({
    id: `m${b * 10 + i}`,
    brand,
    name: `${name} ${b + 1}`,
    category: categories[i],
    reference: Math.round((18000 + i * i * 6500 + b * 2100) * 100),
    power: 75 + i * 40 + b * 3,
    rarity: i > 7 ? "Raro" : i > 5 ? "Incomum" : "Comum",
    fuel: i % 3 === 0 ? "Flex" : "Gasolina",
    transmission: i > 3 ? "Automático" : "Manual",
    image: `/cars/${i % 3}.svg`,
  })),
);
export type Car = {
  id: string;
  modelId: string;
  year: number;
  color: string;
  km: number;
  condition: number;
  body: number;
  paint: number;
  interior: number;
  tires: number;
  documents: string;
  owners: number;
  origin: string;
  location: string;
  demand: number;
  daysToSell: number;
  market: number;
  price: number;
  negotiationFloor: number;
  cost: number;
  expenses: number;
  status: "market" | "garage" | "repair" | "listed" | "sold";
  repairEnd?: number;
  asking?: number;
  offer?: number;
  history: string[];
};
export function makeCar(index: number, id: string): Car {
  const m = catalog[index % 100];
  const condition = 58 + ((index * 7) % 33);
  return {
    id,
    modelId: m.id,
    year: 2014 + (index % 11),
    color: ["Grafite", "Esmeralda", "Prata", "Branco"][index % 4],
    km: 18000 + index * 1713,
    condition,
    body: condition + 2,
    paint: condition,
    interior: condition + 3,
    tires: condition - 4,
    documents: "Regular",
    owners: 1 + (index % 3),
    origin: ["Particular", "Repasse", "Frota"][index % 3],
    location: ["Curitiba", "São Paulo", "Belo Horizonte"][index % 3],
    demand: 60 + (index % 35),
    daysToSell: 1 + (index % 5),
    market: Math.round(m.reference * (0.75 + condition / 400)),
    price: Math.round(m.reference * (0.6 + condition / 500)),
    negotiationFloor: Math.ceil(m.reference * (0.6 + condition / 500) * 0.94),
    cost: 0,
    expenses: 0,
    status: "market",
    history: [
      "Identidade virtual emitida",
      "Vistoria NPC: documentação regular",
    ],
  };
}
export const modelOf = (car: Car) => catalog.find((m) => m.id === car.modelId)!;
