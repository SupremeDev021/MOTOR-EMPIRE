import type { Game } from "./engine";
import type { Car } from "./catalog";
import { modelOf } from "./catalog";
import { money } from "./config";
export type ChatMessage = {
  id: number;
  speaker: "player" | "npc" | "system";
  text: string;
  at: number;
};
export type Conversation = {
  id: string;
  carId: string;
  direction: "buy" | "sell";
  messages: ChatMessage[];
};
export const BUY_REPLIES = {
  condition: "Está tudo funcionando?",
  reason: "Por que está vendendo?",
  owners: "Quantos donos teve?",
  documents: "Como está a documentação?",
  cash: "Pago à vista e busco hoje",
} as const;
export const SELL_REPLIES = {
  interest: "O que achou do veículo?",
  collection: "Quando você pode buscar?",
  condition: "O carro está revisado",
  payment: "Como será o pagamento?",
} as const;
export function conversationKey(car: Car, direction: "buy" | "sell") {
  return `${car.id}:${direction}:${direction === "sell" ? (car.listingRound ?? 0) : 0}`;
}
export function addMessage(
  chat: Conversation,
  speaker: ChatMessage["speaker"],
  text: string,
  now: number,
) {
  chat.messages.push({
    id: (chat.messages.at(-1)?.id ?? 0) + 1,
    speaker,
    text,
    at: now,
  });
  if (chat.messages.length > 120)
    chat.messages.splice(0, chat.messages.length - 120);
}
export function ensureConversation(
  g: Game,
  c: Car,
  direction: "buy" | "sell",
  now: number,
) {
  g.conversations ??= {};
  const key = conversationKey(c, direction);
  if (!g.conversations[key]) {
    const chat: Conversation = {
      id: key,
      carId: c.id,
      direction,
      messages: [],
    };
    const m = modelOf(c);
    if (direction === "buy") {
      addMessage(
        chat,
        "player",
        `Olá! Tenho interesse no ${m.brand} ${m.name}. Ainda está disponível?`,
        now,
      );
      addMessage(
        chat,
        "npc",
        `Oi! Está disponível, sim. Estou pedindo ${money(c.price)}. Podemos conversar sobre o veículo e sua proposta.`,
        now,
      );
    } else {
      addMessage(
        chat,
        "npc",
        `Olá! Vi seu ${m.brand} ${m.name} e tenho interesse. Posso oferecer ${money(c.offer!)}. O que acha?`,
        now,
      );
    }
    g.conversations[key] = chat;
  }
  return g.conversations[key];
}
export function talk(g: Game, c: Car, choice: string, now: number) {
  const direction = c.status === "market" ? "buy" : "sell";
  const allowed = direction === "buy" ? BUY_REPLIES : SELL_REPLIES;
  if (!Object.hasOwn(allowed, choice))
    throw Error("Resposta de negociação inválida.");
  const chat = ensureConversation(g, c, direction, now);
  addMessage(chat, "player", (allowed as Record<string, string>)[choice], now);
  const replies: Record<string, string> =
    direction === "buy"
      ? {
          condition: `A condição mecânica está em ${c.condition}%. Pneus em ${c.tires}% e carroceria em ${c.body}%. Prefiro ser transparente: considere esses pontos e o custo de reparo antes de fechar.`,
          reason:
            c.origin === "Repasse"
              ? "Sou lojista e preciso girar o estoque. Estou oferecendo este veículo no repasse, já considerando sua condição."
              : "Estou renovando os veículos disponíveis. Analise com calma o estado e a Tabela ME antes de decidir.",
          owners: `O histórico virtual registra ${c.owners} proprietário(s) e ${c.km.toLocaleString("pt-BR")} km. Você também pode consultar os detalhes do anúncio.`,
          documents: `A situação documental é: ${c.documents}. Consulte a placa ${c.registry?.plate ?? "no cadastro"} no ME Check para verificar débitos, multas, financiamento e restrições do banco. A transferência custa R$ 250.`,
          cash: "Pagamento à vista ajuda! Me envie uma proposta em reais virtuais. O veículo só é transferido quando você confirma a compra.",
        }
      : {
          interest: `Gostei do modelo. Estou considerando o estado de ${c.condition}% e a referência da Tabela ME. Minha oferta atual é ${money(c.offer!)}.`,
          collection:
            "Na simulação, a transferência é imediata quando você aceita minha oferta. Não há retirada física ou espera por outro jogador.",
          condition: `Obrigado pelas informações! Estou considerando a condição atual de ${c.condition}%. Podemos conversar sobre o valor, mas preciso respeitar meu orçamento.`,
          payment: `Pagamento integral em moeda virtual pelo jogo. Ao aceitar ${money(c.offer!)}, você recebe o valor menos a taxa de venda. Não existe pagamento ou saque em dinheiro real.`,
        };
  addMessage(chat, "npc", replies[choice], now);
}
