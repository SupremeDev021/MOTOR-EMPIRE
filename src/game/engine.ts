import {
  ensureConversation,
  addMessage,
  talk,
  Conversation,
} from "./negotiation";
import { money } from "./config";
import { RULES } from "./config";
import { Car, makeCar } from "./catalog";
export type Entry = {
  id: number;
  at: number;
  description: string;
  amount: number;
  balance: number;
};
export type Auction = {
  id: string;
  car: Car;
  ends: number;
  bid: number;
  reserved: number;
  won: boolean;
  closed: boolean;
  participants: number;
  npcBudget: number;
  npcNext: number;
  history: string[];
};
export type Game = {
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
  plan: string;
  revision: number;
};
export function createGame(now = Date.now()): Game {
  return {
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
      makeCar((i % 10) * 10 + Math.floor(i / 10), `v${i}`),
    ),
    ledger: [
      {
        id: 1,
        at: now,
        description: "Capital inicial • demonstração",
        amount: RULES.startingCash,
        balance: RULES.startingCash,
      },
    ],
    conversations: {},
    messages: ["Bem-vindo! Seu capital inicial já está disponível."],
    favorites: [],
    auction: {
      id: "a1",
      car: makeCar(10, "lot1"),
      ends: now + RULES.auctionMs,
      bid: 900_000,
      reserved: 0,
      won: false,
      closed: false,
      participants: 4,
      npcBudget: 980_000,
      npcNext: 0,
      history: ["Lote aberto por R$ 9.000"],
    },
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
  g.cars.filter((c) => ["garage", "repair", "listed"].includes(c.status));
function entry(g: Game, amount: number, description: string, now: number) {
  check(Number.isSafeInteger(amount), "Valor inválido.");
  check(g.cash + amount >= 0, "Saldo insuficiente.");
  g.cash += amount;
  g.ledger.unshift({
    id: g.ledger.length + 1,
    at: now,
    description,
    amount,
    balance: g.cash,
  });
}
export function tick(g: Game, now = Date.now()) {
  for (const c of g.cars)
    if (c.status === "repair" && c.repairEnd! <= now) {
      c.status = "garage";
      c.condition = Math.min(100, c.condition + 20);
      c.market = Math.round(c.market * 1.08);
      c.history.push("Revisão concluída");
      g.repairs++;
      g.xp += 25;
      g.messages.unshift("Oficina: revisão concluída.");
    }
  const a = g.auction;
  if (
    !a.closed &&
    a.reserved &&
    a.npcNext > 0 &&
    a.npcNext < a.ends &&
    now >= a.npcNext &&
    a.bid < a.npcBudget
  ) {
    a.bid += RULES.bidStep;
    entry(g, a.reserved, "Liberação de reserva: lance superado por NPC", now);
    a.reserved = 0;
    a.npcNext = 0;
    a.history.push("Augusto • NPC: novo lance de " + a.bid / 100 + " reais");
    g.messages.unshift(
      "Seu lance foi superado por Augusto • NPC. A reserva foi devolvida.",
    );
  }
  if (!a.closed && a.ends <= now) {
    a.closed = true;
    if (a.reserved) {
      a.won = true;
      const c = {
        ...a.car,
        status: "garage" as const,
        cost: a.bid,
        expenses: Math.ceil((a.bid * RULES.auctionFee) / 100),
        history: [...a.car.history, "Arrematado na demonstração"],
      };
      g.cars.push(c);
      g.wins++;
      g.buys++;
      g.xp += 40;
      g.messages.unshift(
        "Leilão arrematado! Veículo transferido para a garagem.",
      );
      a.reserved = 0;
    } else g.messages.unshift("Leilão encerrado sem lances seus.");
  }
}
export type Action = {
  type: string;
  carId?: string;
  amount?: number;
  choice?: string;
};
// Mutate a private copy; callers commit only on success. All prices derive from server state.
export function act(original: Game, a: Action, now = Date.now()): Game {
  const g = structuredClone(original);
  tick(g, now);
  const c = g.cars.find((c) => c.id === a.carId);
  const amount = a.amount;
  const space = () =>
    garage(g).length + (g.auction.reserved ? 1 : 0) < g.capacity;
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
      check(Number.isSafeInteger(amount) && amount! > 0, "Proposta inválida.");
      if (amount! >= c!.negotiationFloor) {
        c!.price = Math.min(c!.price, amount!);
        g.messages.unshift(
          "Marina • NPC: Fechado! Atualizei o anúncio com o preço combinado.",
        );
      } else
        g.messages.unshift(
          `Marina • NPC: Já considerei o estado do carro. Aceito a partir de ${c!.negotiationFloor / 100} reais. Sem pressa: analise sua margem.`,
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
          g.messages[0].replace("Marina • NPC: ", ""),
          now,
        );
      }
      break;
    case "buy":
      check(c?.status === "market", "Anúncio indisponível.");
      check(space(), "Garagem cheia. Inclua o espaço reservado no leilão.");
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
      check(c?.status === "garage", "Veículo indisponível para reparo.");
      check(c!.condition < 100, "Veículo já revisado.");
      entry(g, -RULES.repairCost, "Revisão geral", now);
      c!.expenses += RULES.repairCost;
      c!.status = "repair";
      c!.repairEnd = now + RULES.repairMs;
      c!.history.push("Entrada na oficina");
      break;
    case "list":
      check(c?.status === "garage", "Veículo indisponível para anúncio.");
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
      c!.offer = Math.min(amount!, Math.round(c!.market * 0.97));
      c!.status = "listed";
      ensureConversation(g, c!, "sell", now);
      g.messages.unshift(
        "Rafael • NPC: Gostei do veículo! Minha proposta já está na sua garagem.",
      );
      break;
    case "counter":
      check(c?.status === "listed", "Não há negociação ativa.");
      if (amount !== undefined)
        check(
          Number.isSafeInteger(amount) && amount > 0,
          "Contraproposta inválida.",
        );
      c!.offer = Math.max(
        c!.offer!,
        Math.min(
          c!.asking!,
          amount ?? Math.round(c!.market * 0.99),
          Math.round(c!.market * 0.99),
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
        "Rafael • NPC: Consigo melhorar a oferta. Esse é meu limite, já considerando o mercado.",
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
      {
        const fee = Math.ceil((c!.offer! * RULES.saleFee) / 100);
        entry(g, c!.offer! - fee, "Venda para NPC (líquida de taxa)", now);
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
        c!.status = "sold";
        c!.history.push("Transferido para Rafael • NPC");
        g.sales++;
        g.xp += 65;
      }
      break;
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
    case "bid": {
      const lot = g.auction;
      check(!lot.closed, "Leilão encerrado.");
      check(lot.reserved || space(), "Garagem cheia.");
      const bid = lot.bid + RULES.bidStep;
      const reserved = bid + Math.ceil((bid * RULES.auctionFee) / 100);
      entry(
        g,
        -(reserved - lot.reserved),
        "Reserva de lance e taxa de arrematação",
        now,
      );
      lot.bid = bid;
      lot.reserved = reserved;
      lot.npcNext = now + RULES.npcBidDelayMs;
      lot.history.push(`Seu lance: ${bid / 100} reais`);
      break;
    }
    case "new-auction":
      check(g.auction.closed, "Aguarde o encerramento atual.");
      {
        const i = g.wins + g.buys + 1;
        g.auction = {
          id: `a${now}`,
          car: makeCar((i % 10) * 10, `lot${now}`),
          ends: now + RULES.auctionMs,
          bid: 900_000 + i * 20_000,
          reserved: 0,
          won: false,
          closed: false,
          participants: 3 + (i % 5),
          npcBudget: 980_000 + i * 20_000,
          npcNext: 0,
          history: ["Novo lote aberto"],
        };
      }
      break;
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
  g.revision++;
  return g;
}
