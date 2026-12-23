import {
  registryDiscount,
  registryBlocked,
  publicRegistry,
} from "../registry-record";
import { publicSale } from "../sales";
import type { Car } from "../catalog";
import { modelOf } from "../catalog";
import type { Component } from "./types";
import { random } from "./random";
const GROUPS: Record<string, string[]> = {
  motor: [
    "Cabeçote",
    "Junta",
    "Pistões",
    "Bloco",
    "Turbina",
    "Correias",
    "Lubrificação",
    "Injeção",
  ],
  cambio: ["Embreagem", "Engrenagens", "Conversor", "Mecatrônica"],
  suspensao: ["Amortecedores", "Molas", "Bandejas", "Buchas", "Pivôs"],
  seguranca: ["Freios", "Direção", "Airbags", "Cintos", "Pneus"],
  eletrica: ["Bateria", "Alternador", "Sensores", "Arrefecimento"],
  carroceria: [
    "Capô",
    "Para-choques",
    "Portas",
    "Faróis",
    "Para-lamas",
    "Vidros",
    "Teto",
    "Porta-malas",
    "Interior",
  ],
  estrutura: ["Longarinas", "Colunas", "Assoalho", "Chassi"],
};
export const COMPONENT_GROUPS = Object.keys(GROUPS);
export function generateComponents(
  c: Car,
  seed: number,
  damage: "normal" | "pequena" | "media" | "grande" = "normal",
) {
  const rng = random(seed);
  const ref = modelOf(c).reference;
  c.damageClass = damage;
  c.components = Object.entries(GROUPS).flatMap(([group, labels]) =>
    labels.map((label, i) => {
      let condition = Math.floor(48 + rng() * 53);
      if (group === "motor" && i === 0) condition = Math.min(85, condition);
      if (
        damage !== "normal" &&
        ["carroceria", "estrutura", "seguranca"].includes(group)
      )
        condition = Math.floor(
          (damage === "pequena" ? 55 : damage === "media" ? 20 : 0) +
            rng() * 30,
        );
      const irreparable =
        damage === "grande" && group === "estrutura" && i === 3;
      return {
        id: `${group}-${i}`,
        label,
        group,
        condition: irreparable ? 0 : condition,
        defect: irreparable
          ? "Dano estrutural irrecuperável"
          : condition < 45
            ? "Falha importante / substituição necessária"
            : condition < 70
              ? "Desgaste e funcionamento irregular"
              : "Sem defeito relevante",
        severity: irreparable
          ? "irreparável"
          : condition < 45
            ? "grave"
            : condition < 70
              ? "moderado"
              : "leve",
        diagnosed: false,
        repairable: !irreparable,
        durabilityRoll: Math.floor(rng() * 100),
        baseCost: Math.max(
          6_000,
          Math.round(
            ref *
              (group === "estrutura"
                ? 0.035
                : group === "motor"
                  ? 0.018
                  : 0.009) *
              (1 - condition / 110),
          ),
        ),
      } satisfies Component;
    }),
  );
  c.jobs = [];
  c.permanentDiscount =
    damage === "media"
      ? 20
      : damage === "grande"
        ? 65
        : damage === "pequena"
          ? 8
          : 0;
  if (damage !== "normal") {
    c.origin = "Leilão";
    c.history.push(
      `Origem de leilão: ${damage === "media" ? "média monta" : damage === "grande" ? "grande monta" : "pequena monta"} (classificação fictícia)`,
    );
    c.documents =
      damage === "grande"
        ? "Somente peças / descarte virtual"
        : damage === "media"
          ? "Regularização estrutural virtual pendente"
          : "Regular";
  }
  recalculate(c);
}
export function recalculate(c: Car) {
  if (!c.components?.length) return;
  const average = (group: string) => {
    const items = c.components!.filter((x) => x.group === group);
    return Math.round(
      items.reduce((s, x) => s + x.condition, 0) / items.length,
    );
  };
  c.condition = Math.round(
    (average("motor") + average("cambio") + average("suspensao")) / 3,
  );
  c.body = average("carroceria");
  c.paint ??= c.body;
  c.interior ??= c.body;
  c.tires = c.components.find((x) => x.label === "Pneus")!.condition;
  const condition = (c.condition + c.body + average("estrutura")) / 3;
  const base = Math.round(
    (modelOf(c).reference *
      (0.55 + condition / 210) *
      (100 - (c.permanentDiscount ?? 0))) /
      100,
  );
  c.market = Math.max(10000, base - registryDiscount(c, base));
  c.documents = registryBlocked(c)
    ? "Regularização documental pendente"
    : c.damageClass === "grande"
      ? "Somente peças / descarte"
      : circulationBlocked(c)
        ? "Regularização estrutural pendente"
        : "Regular";
}
export function circulationBlocked(c: Car) {
  return (
    registryBlocked(c) ||
    c.damageClass === "grande" ||
    (c.damageClass === "media" &&
      c.components?.some(
        (x) =>
          ["estrutura", "seguranca"].includes(x.group) &&
          (!x.diagnosed || x.condition < 70),
      ))
  );
}
export function publicCar(c: Car) {
  return {
    ...c,
    documents: c.registry?.checked
      ? c.documents
      : "Documentação não consultada",
    sale: publicSale(c.sale),
    seller: c.seller
      ? {
          ...c.seller,
          honesty: undefined,
          wealth: undefined,
          debt: undefined,
          patience: undefined,
        }
      : undefined,
    registry: publicRegistry(c),
    negotiationFloor: undefined,
    saleCeiling: undefined,
    components: c.components?.map((x) =>
      x.diagnosed
        ? { ...x, durabilityRoll: undefined }
        : { id: x.id, label: x.label, group: x.group, diagnosed: false },
    ),
    jobs: c.jobs,
  };
}
