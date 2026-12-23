import type { Car } from "../catalog";
export const CARE_SERVICES = {
  wash: {
    name: "Lavagem completa",
    cost: 8000,
    ms: 60000,
    field: "cleanliness",
    target: 100,
    description: "Limpa o veículo. Não corrige danos físicos ou mecânicos.",
  },
  polish: {
    name: "Polimento",
    cost: 60000,
    ms: 120000,
    field: "paint",
    target: 85,
    description: "Melhora o acabamento da pintura até 85%. Não repara peças.",
  },
  interior: {
    name: "Higienização interna",
    cost: 63000,
    ms: 120000,
    field: "interior",
    target: 90,
    description:
      "Melhora a apresentação interna até 90%. Não corrige segurança.",
  },
} as const;
export type CareService = keyof typeof CARE_SERVICES;
export function careQuote(c: Car, id: string) {
  if (!Object.hasOwn(CARE_SERVICES, id)) throw Error("Serviço inválido.");
  const service = CARE_SERVICES[id as CareService];
  if (c.status !== "garage" || c.jobs?.length)
    throw Error("Veículo indisponível para serviço.");
  if ((c[service.field] ?? 40) >= service.target)
    throw Error("Veículo já atingiu o acabamento deste serviço.");
  return service;
}
