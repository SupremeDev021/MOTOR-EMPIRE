import { migratePresentation } from "./presentation";
import { lifeTick, lifeAction, type LifeState } from "./life/engine";
import { ensureRegistries, registryAction } from "./registry-service";
import { registryBlocked } from "./registry-record";
import {
  careerAction,
  advanceCareer,
  recordCareer,
  type CareerState,
} from "./career/engine";
import { inboxAction, type InboxState } from "./inbox";
import { staffLevel } from "./v2/rules";
import { scenarioAction } from "./v2/scenarios";
import { postLedger } from "./accounting";
import type { Simulation } from "./v2/types";
import {
  createSimulation,
  simulationAction,
  simulationTick,
} from "./v2/simulation";
import { proceduralCar } from "./v2/market";
import { circulationBlocked } from "./v2/vehicles";
import {
  auctionFactory,
  auctionAction,
  auctionTick,
  AuctionV2,
} from "./v2/auctions";
import { validateOffer } from "./offers";
import {
  ensureConversation,
  addMessage,
  talk,
  Conversation,
} from "./negotiation";
import { money } from "./config";
import { RULES } from "./config";
import { Car } from "./catalog";
export type Entry = {
  id: number;
  at: number;
  description: string;
  amount: number;
  balance: number;
  category?: string;
};
export type Auction = AuctionV2;
export type Game = {
  life?: LifeState;
  copyVersion?: 1;
  career?: CareerState;
  inbox?: Record<string, InboxState>;
  onlineReserved?: number;
  onlineSlot?: boolean;
  simulation: Simulation;
  cash: number;
  xp: number;
  capacity: number;
  sales: number;
  buys: number;
  profit: number;
  repairs: number;
  wins: number;
  claimed: string[];
  cars: Car[];
  ledger: Entry[];
  conversations: Record<string, Conversation>;
  messages: string[];
  favorites: string[];
  auction: Auction;
  started: number;
  demoTools: boolean;
  scenarioTools?: boolean;
  plan: string;
  revision: number;
};
export function createGame(now = Date.now(), seed = 12345): Game {
  return {
    simulation: createSimulation(seed, now),
    cash: RULES.startingCash,
    xp: 0,
    capacity: RULES.capacity,
    sales: 0,
    buys: 0,
    profit: 0,
    repairs: 0,
    wins: 0,
    claimed: [],
    cars: Array.from({ length: 100 }, (_, i) =>
      proceduralCar(
        (i % 10) * 10 + Math.floor(i / 10),
        `v${i}`,
        seed + i * 997,
        now,
      ),
    ),
    ledger: [
      {
        id: 1,
        at: now,
        description: "Capital inicial • Motor Empire",
        amount: RULES.startingCash,
        balance: RULES.startingCash,
      },
    ],
    conversations: {},
    messages: ["Bem-vindo! Seu capital inicial já está disponível."],
    favorites: [],
    auction: auctionFactory(seed, now),
    started: now,
    demoTools: false,
    plan: "Gratuito",
    revision: 0,
  };
}
const check = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
const garage = (g: Game) =>
  g.cars.filter((c) =>
    ["garage", "repair", "listed", "transit"].includes(c.status),
  );
const entry = postLedger;
export function tick(g: Game, now = Date.now()) {
  const stamp = () =>
    [
      g.cash,
      g.simulation.day,
      g.simulation.lastMarket,
      g.simulation.completedJobs.length,
      g.cars.filter((c) => c.status === "transit").length,
      g.auction.reserved,
      g.auction.closed,
      g.auction.bid,
      g.auction.ends,
      g.auction.leading,
    ].join("|");
  migratePresentation(g);
  ensureRegistries(g);
  const oldWins = g.wins;
  const before = stamp();
  simulationTick(g, now);
  auctionTick(g, now);
  ensureRegistries(g);
  if (g.wins > oldWins) recordCareer(g, "auction", now, g.auction.id);
  const careerChanged = advanceCareer(g, now);
  const lifeChanged = lifeTick(g, now);
  g.messages = g.messages.slice(0, 60);
  if (stamp() !== before || careerChanged || lifeChanged) g.revision++;
}
export type Action = {
  type: string;
  carId?: string;
  eventId?: string;
  amount?: number;
  choice?: string;
  term?: number;
  componentIds?: string[];
  inboxMode?: "read" | "archive" | "unarchive" | "mute";
  settings?: {
    name?: string;
    city?: string;
    specialty?: string;
    accent?: string;
    targetMargin?: number;
    discountLimit?: number;
    marketing?: number;
  };
};
// Mutate a private copy; callers commit only on success. All prices derive from server state.
export function act(original: Game, a: Action, now = Date.now()): Game {
  const g = structuredClone(original);
  tick(g, now);
  const c = g.cars.find((c) => c.id === a.carId);
  const amount = a.amount;
  const space = () =>
    garage(g).length +
      (g.onlineSlot ? 1 : 0) +
      (g.auction.leading && !g.auction.collected ? 1 : 0) <
    g.capacity;
  if (
    lifeAction(g, a, now) ||
    registryAction(g, a, now) ||
    careerAction(g, a, now) ||
    inboxAction(g, a) ||
    scenarioAction(g, a, now) ||
    simulationAction(g, a, now) ||
    auctionAction(g, a, now)
  ) {
    advanceCareer(g, now);
    lifeTick(g, now);
    g.revision++;
    return g;
  }
  switch (a.type) {
    case "favorite":
      check(c, "Veículo inexistente.");
      g.favorites = g.favorites.includes(c!.id)
        ? g.favorites.filter((id) => id !== c!.id)
        : [...g.favorites, c!.id];
      break;
    case "chat-open":
      check(
        c?.status === "market" || c?.status === "listed",
        "Veículo indisponível para negociação.",
      );
      ensureConversation(g, c!, c!.status === "market" ? "buy" : "sell", now);
      break;
    case "chat-reply":
      check(
        c?.status === "market" || c?.status === "listed",
        "Negociação encerrada.",
      );
      talk(g, c!, a.choice ?? "", now);
      break;
    case "negotiate":
      check(c?.status === "market", "Anúncio indisponível.");
      validateOffer(c!, "buy", g.cash, amount);
      if (amount! >= c!.negotiationFloor) {
        c!.price = Math.min(c!.price, amount!);
        g.messages.unshift(
          `${c!.seller?.name ?? "Marina"}: Fechado! Atualizei o anúncio com o preço combinado.`,
        );
      } else
        g.messages.unshift(
          `${c!.seller?.name ?? "Marina"}: Essa proposta não atende à minha margem. Considere a procura pelo modelo e os custos antes de insistir. Não posso garantir desconto.`,
        );
      {
        const chat = ensureConversation(g, c!, "buy", now);
        addMessage(
          chat,
          "player",
          `Minha proposta é ${money(amount!)}. Podemos fechar nesse valor?`,
          now,
        );
        addMessage(
          chat,
          "npc",
          g.messages[0].replace(`${c!.seller?.name ?? "Marina"}: `, ""),
          now,
        );
      }
      break;
    case "buy":
      check(c?.status === "market", "Anúncio indisponível.");
      check(space(), "Garagem cheia. Inclua o espaço reservado no leilão.");
      check(
        !registryBlocked(c!) ||
          (!!c!.registry?.checked && a.choice === "accept-liabilities"),
        "Consulte a placa no ME Check e aceite os débitos vinculados antes de comprar.",
      );
      entry(g, -(c!.price + RULES.transferFee), "Compra + transferência", now);
      {
        const chat = ensureConversation(g, c!, "buy", now);
        addMessage(
          chat,
          "player",
          `Fechado. Vou comprar por ${money(c!.price)}.`,
          now,
        );
        addMessage(
          chat,
          "system",
          `Compra concluída. ${money(c!.price + RULES.transferFee)} debitados com transferência; veículo enviado para sua garagem.`,
          now,
        );
      }
      c!.cost = c!.price;
      c!.expenses = RULES.transferFee;
      c!.status = "garage";
      c!.history.push("Transferido para sua empresa");
      g.buys++;
      g.xp += 20;
      break;
    case "repair":
      throw Error(
        "Use a oficina: diagnostique os componentes e selecione os reparos.",
      );
    case "list":
      check(c?.status === "garage", "Veículo indisponível para anúncio.");
      check(
        !c!.loanLien && !c!.auctionLien,
        "Veículo vinculado a garantia ou penhor. Quite/libere o vínculo.",
      );
      check(
        !circulationBlocked(c!),
        "Restrições documentais, estruturais ou de segurança impedem anúncio. Consulte o ME Check e a oficina.",
      );
      check(
        Number.isSafeInteger(amount) &&
          amount! >= c!.market * 0.5 &&
          amount! <= c!.market * 1.5,
        "Preço deve ficar entre 50% e 150% da Tabela ME.",
      );
      entry(g, -RULES.listingFee, "Publicação do anúncio", now);
      c!.expenses += RULES.listingFee;
      c!.listingRound = (c!.listingRound ?? 0) + 1;
      c!.asking = amount;
      const saleDemand = Math.min(
        100,
        c!.demand +
          Math.min(
            15,
            staffLevel(g.simulation.company.employees, "seller") * 5,
          ) +
          (g.simulation.company.city === c!.location ? 3 : 0) +
          (g.simulation.company.specialty === "Populares" &&
          c!.modelId.endsWith("0")
            ? 2
            : 0),
      );
      c!.saleCeiling = Math.round(
        c!.market * (0.8 + (saleDemand / 100) * 0.16) +
          g.simulation.company.marketing * 0.2 +
          (c!.market * (g.simulation.reputation - 50)) / 2500,
      );
      c!.offer = Math.min(amount!, Math.round(c!.saleCeiling * 0.96));
      c!.offerExpires = now + 180_000;
      c!.status = "listed";
      ensureConversation(g, c!, "sell", now);
      g.messages.unshift(
        "Rafael • Atendimento: Gostei do veículo! Minha proposta já está na sua garagem.",
      );
      break;
    case "counter":
      check(c?.status === "listed", "Não há negociação ativa.");
      if (amount !== undefined) validateOffer(c!, "sell", g.cash, amount);
      c!.offer = Math.max(
        c!.offer!,
        Math.min(
          c!.asking!,
          amount ?? c!.saleCeiling ?? Math.round(c!.market * 0.94),
          c!.saleCeiling ?? Math.round(c!.market * 0.94),
        ),
      );
      {
        const chat = ensureConversation(g, c!, "sell", now);
        addMessage(
          chat,
          "player",
          amount
            ? `Você consegue chegar a ${money(amount)}?`
            : "Consegue melhorar a oferta? O veículo tem potencial.",
          now,
        );
        addMessage(
          chat,
          "npc",
          `Revisei os números. Consigo oferecer ${money(c!.offer)}; esse valor respeita meu orçamento. Você pode aceitar ou continuar analisando.`,
          now,
        );
      }
      g.messages.unshift(
        "Rafael • Atendimento: Consigo melhorar a oferta. Esse é meu limite, já considerando o mercado.",
      );
      break;
    case "unlist":
      check(c?.status === "listed", "Anúncio indisponível.");
      addMessage(
        ensureConversation(g, c!, "sell", now),
        "system",
        "Anúncio retirado. Esta negociação foi encerrada sem venda.",
        now,
      );
      c!.status = "garage";
      c!.offer = undefined;
      break;
    case "sell":
      check(c?.status === "listed" && c!.offer, "Não há proposta disponível.");
      check(!c!.loanLien && !c!.auctionLien, "Garantia impede a venda.");
      check(
        !circulationBlocked(c!),
        "Débito ou restrição de segurança/estrutura impede concluir a venda.",
      );
      check(
        !c!.offerExpires || c!.offerExpires > now,
        "Proposta expirada. Retire e republique para receber novo cliente.",
      );
      {
        const fee = Math.ceil((c!.offer! * RULES.saleFee) / 100);
        entry(
          g,
          c!.offer! - fee,
          "Venda para o cliente (líquida de taxa)",
          now,
        );
        {
          const chat = ensureConversation(g, c!, "sell", now);
          addMessage(
            chat,
            "player",
            `Aceito sua proposta de ${money(c!.offer!)}. Negócio fechado!`,
            now,
          );
          addMessage(
            chat,
            "npc",
            "Combinado! A transferência e o pagamento são feitos pelo jogo.",
            now,
          );
          addMessage(
            chat,
            "system",
            `Venda concluída. ${money(c!.offer! - fee)} creditados após a taxa de venda.`,
            now,
          );
        }
        c!.expenses += fee;
        g.profit += c!.offer! - c!.cost - c!.expenses;
        c!.saleProceeds = c!.offer!;
        g.simulation.revenue += c!.offer!;
        c!.status = "sold";
        c!.history.push("Transferido para Rafael");
        g.sales++;
        g.xp += 65;
      }
      break;
    case "scrap": {
      check(c?.status === "garage", "Veículo indisponível.");
      check(
        !c!.loanLien && !c!.auctionLien && !registryBlocked(c!),
        "Garantia ou débito impede destinação.",
      );
      check(
        c!.damageClass === "grande",
        "Descarte restrito a veículos de grande monta nesta etapa.",
      );
      const proceeds = Math.floor(c!.market * 0.35);
      entry(g, proceeds, "ME Peças • destinação de salvado", now, "salvage");
      g.profit += proceeds - c!.cost - c!.expenses;
      c!.saleProceeds = proceeds;
      c!.status = "scrapped";
      c!.history.push(
        "Destinação para peças/descarte virtual, sem apagar origem",
      );
      g.xp += 15;
      break;
    }
    case "upgrade":
      check(g.capacity < 20, "Capacidade máxima atingida.");
      entry(g, -RULES.upgradeCost, "Ampliação do pátio (+2 vagas)", now);
      g.capacity += 2;
      g.xp += 30;
      break;
    case "claim": {
      const id = a.choice;
      check(
        id === "sale" || id === "repair" || id === "buy",
        "Missão inválida.",
      );
      check(!g.claimed.includes(id!), "Recompensa já resgatada.");
      check(
        id === "sale"
          ? g.sales > 0
          : id === "repair"
            ? g.repairs > 0
            : g.buys > 0,
        "Missão ainda não concluída.",
      );
      entry(g, RULES.missionReward, "Missão concluída", now);
      g.claimed.push(id!);
      g.xp += 30;
      break;
    }
    case "demo-plan":
      check(
        g.demoTools,
        "Simulação de plano disponível somente em desenvolvimento.",
      );
      check(
        ["Gratuito", "Silver", "Gold", "Black"].includes(a.choice!),
        "Plano inválido.",
      );
      g.plan = a.choice!;
      break;
    default:
      throw Error("Ação desconhecida.");
  }
  if (a.type === "chat-open") {
    for (const [key, chat] of Object.entries(g.conversations))
      if (!original.conversations[key] && chat.direction === "buy")
        recordCareer(g, "talk", now, key);
  }
  if (a.type === "sell" && c)
    recordCareer(
      g,
      "sale",
      now,
      c.id,
      (c.saleProceeds ?? 0) - c.cost - c.expenses,
    );
  advanceCareer(g, now);
  lifeTick(g, now);
  g.revision++;
  return g;
}
