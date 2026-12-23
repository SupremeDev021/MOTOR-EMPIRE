export type AssetKind = "vehicle" | "property" | "boat" | "business";
// Domain contract for future adapters. No non-vehicle purchase endpoint is enabled.
export type EmpireAsset = {
  id: string;
  kind: AssetKind;
  ownerId: string;
  acquiredAt: number;
  costCents: number;
  expensesCents: number;
  condition: number;
  liens: string[];
  history: { at: number; description: string }[];
};
export const EXPANSIONS = [
  {
    id: "automotive",
    phase: "Agora",
    name: "Império automotivo",
    kind: "vehicle" as AssetKind,
    status: "live",
    description:
      "Pesquisar, negociar, diagnosticar, recuperar e revender. Carreira e objetivos pessoais conectam o ciclo.",
  },
  {
    id: "property",
    phase: "Fase 2",
    name: "Imóveis e leilões de casas",
    kind: "property" as AssetKind,
    status: "planned",
    description:
      "Casas, apartamentos, terrenos e galpões; matrícula fictícia, ocupação, reforma, condomínio, impostos, locação e reserva para obras.",
  },
  {
    id: "marine",
    phase: "Fase 3",
    name: "Náutica e embarcações",
    kind: "boat" as AssetKind,
    status: "planned",
    description:
      "Barcos e lanchas; casco, motor, vistoria náutica, marina, seguro, transporte e sazonalidade da procura.",
  },
  {
    id: "companies",
    phase: "Fase 4",
    name: "Empresas e participações",
    kind: "business" as AssetKind,
    status: "planned",
    description:
      "Oficinas, transportadoras e revendas; avaliação de passivos, fluxo de caixa, folha, estoque, aquisição e gestão operacional.",
  },
  {
    id: "holding",
    phase: "Fase 5",
    name: "Holding e legado empresarial",
    kind: "business" as AssetKind,
    status: "planned",
    description:
      "Gestão consolidada, filiais, contratos entre empresas, temporadas e conquistas de longo prazo, sem apagar patrimônio a cada temporada.",
  },
] as const;
