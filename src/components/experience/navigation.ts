import {
  LayoutDashboard,
  Store,
  ArrowDownLeft,
  Gavel,
  CarFront,
  Wrench,
  Search,
  Building2,
  Wallet,
  MessageCircle,
  Flag,
  BookOpen,
  CalendarDays,
  Layers,
  Compass,
  Target,
  Trophy,
  Crown,
} from "lucide-react";
export const NAVIGATION = [
  {
    label: "Visão geral",
    slug: "inicio",
    group: "Seu negócio",
    icon: LayoutDashboard,
    description: "Seu caixa, pendências e próximos movimentos em um só lugar.",
  },
  {
    label: "Marketplace",
    slug: "mercado",
    group: "Seu negócio",
    icon: Store,
    description:
      "Compare veículos, consulte a documentação e encontre seu próximo negócio.",
  },
  {
    label: "Repasses",
    slug: "repasses",
    group: "Seu negócio",
    icon: ArrowDownLeft,
    description:
      "Negocie com lojistas e calcule o custo completo antes de comprar.",
  },
  {
    label: "Leilões",
    slug: "leiloes",
    group: "Seu negócio",
    icon: Gavel,
    description: "Estude o lote, acompanhe os lances e respeite seu limite.",
  },
  {
    label: "Minha garagem",
    slug: "garagem",
    group: "Operação",
    icon: CarFront,
    description:
      "Do investimento à venda: acompanhe cada veículo do seu estoque.",
  },
  {
    label: "Oficina",
    slug: "oficina",
    group: "Operação",
    icon: Wrench,
    description: "Diagnostique, escolha os reparos e acompanhe os serviços.",
  },
  {
    label: "ME Check",
    slug: "documentacao",
    group: "Operação",
    icon: Search,
    description:
      "Consulte placas da partida, débitos e restrições antes de fechar.",
  },
  {
    label: "Minha loja",
    slug: "loja",
    group: "Operação",
    icon: Building2,
    description:
      "Sua identidade, equipe e políticas comerciais, no mesmo lugar.",
  },
  {
    label: "Financeiro",
    slug: "banco",
    group: "Operação",
    icon: Wallet,
    description: "Saldo, despesas e crédito: conheça o custo de cada decisão.",
  },
  {
    label: "Mensagens",
    slug: "mensagens",
    group: "Sua jornada",
    icon: MessageCircle,
    description: "Continue negociações e acompanhe os contatos da sua partida.",
  },
  {
    label: "Minha trajetória",
    slug: "trajetoria",
    group: "Sua jornada",
    icon: BookOpen,
    description: "Decisões, riscos e consequências que constroem sua história.",
  },
  {
    label: "Carreira",
    slug: "carreira",
    group: "Sua jornada",
    icon: Flag,
    description:
      "Avance por capítulos e resgate as conquistas do seu trabalho.",
  },
  {
    label: "Eventos",
    slug: "eventos",
    group: "Sua jornada",
    icon: CalendarDays,
    description: "Desafios diários e semanais com objetivos claros.",
  },
  {
    label: "Coleção",
    slug: "colecao",
    group: "Sua jornada",
    icon: Layers,
    description: "Os modelos que já fizeram parte da sua história.",
  },
  {
    label: "Missões",
    slug: "missoes",
    group: "Explore",
    icon: Target,
    description: "Pequenos passos para evoluir o seu negócio.",
  },
  {
    label: "Conquistas",
    slug: "conquistas",
    group: "Explore",
    icon: Trophy,
    description: "Marcos conquistados ao longo da sua jornada.",
  },
  {
    label: "Expansões",
    slug: "expansoes",
    group: "Explore",
    icon: Compass,
    description: "Conheça as próximas fases do seu império.",
  },
  {
    label: "Clube VIP",
    slug: "clube",
    group: "Explore",
    icon: Crown,
    description:
      "O futuro do seu estilo no Motor Empire. Planos ainda em preparação.",
  },
] as const;
export const tabs = NAVIGATION.map((n) => [n.label, n.icon] as const);
export const NAV_GROUPS = ["Seu negócio", "Operação", "Sua jornada", "Explore"];
export function tabFromHash(hash: string) {
  return NAVIGATION.find((n) => `#${n.slug}` === hash)?.label ?? "Visão geral";
}
