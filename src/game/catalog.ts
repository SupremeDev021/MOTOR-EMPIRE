import type { Component, WorkshopJob } from "./v2/types";
import realModels from "./real-models.json";
import photos from "./photos.json";
export type PhotoCredit = {
  yearFrom: number;
  yearTo: number;
  variant: string;
  image: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
  fileTitle: string;
  sha256: string;
};
const credits: Record<string, PhotoCredit> = photos;
export type Model = {
  id: string;
  brand: string;
  name: string;
  category: string;
  reference: number;
  power?: number;
  rarity: string;
  fuel?: string;
  transmission?: string;
  image: string;
  photo?: PhotoCredit;
  yearFrom: number;
  yearTo: number;
};
export const catalog: Model[] = realModels.map((model, i) => ({
  ...model,
  rarity:
    model.category === "Superesportivo"
      ? "Raro"
      : model.category === "Esportivo"
        ? "Incomum"
        : "Comum",
  image: credits[model.id]?.image || `/cars/${i % 3}.svg`,
  photo: credits[model.id],
}));
export type Car = {
  documentationJob?: {
    id: string;
    started: number;
    ends: number;
    cost: number;
    taxes: number;
    licensing: number;
    financing: number;
    fines: string[];
    bankSearch: boolean;
  };
  sale?: import("./sales").SaleCampaign;
  registry?: import("./registry-record").VehicleRegistry;
  id: string;
  modelId: string;
  year: number;
  color: string;
  km: number;
  condition: number;
  body: number;
  paint: number;
  cleanliness?: number;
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
  status:
    | "market"
    | "garage"
    | "repair"
    | "listed"
    | "sold"
    | "withdrawn"
    | "transit"
    | "scrapped"
    | "lost";
  components?: Component[];
  jobs?: WorkshopJob[];
  damageClass?: "normal" | "pequena" | "media" | "grande";
  permanentDiscount?: number;
  createdAt?: number;
  saleCeiling?: number;
  offerExpires?: number;
  loanLien?: string;
  auctionLien?: string;
  transportEnd?: number;
  saleProceeds?: number;
  seller?: {
    honesty?: "direct" | "evasive";
    name: string;
    profile: string;
    urgency: number;
    wealth: number;
    debt: number;
    patience: number;
  };
  repairEnd?: number;
  listingRound?: number;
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
    year: m.yearFrom + (index % (m.yearTo - m.yearFrom + 1)),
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
      "Vistoria de cadastro: documentação regular",
    ],
  };
}
export const modelOf = (
  car: Pick<Car, "modelId"> & Partial<Pick<Car, "year">>,
) => {
  const model = catalog.find((m) => m.id === car.modelId)!;
  if (
    model.photo &&
    car.year !== undefined &&
    (car.year < model.photo.yearFrom || car.year > model.photo.yearTo)
  )
    return {
      ...model,
      photo: undefined,
      image: `/cars/${catalog.indexOf(model) % 3}.svg`,
    };
  return model;
};
