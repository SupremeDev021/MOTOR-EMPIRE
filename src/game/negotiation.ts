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
  contactName?: string;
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
  if (direction === "sell" && car.sale?.active?.chatKey)
    return car.sale.active.chatKey;
  return `${car.id}:${direction}:${direction === "sell" ? (car.listingRound ?? 0) : 0}${direction === "sell" && car.sale ? ":" + (car.sale.active?.id ?? "waiting") : ""}`;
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
      contactName:
        direction === "buy"
          ? c.seller?.name
          : (c.sale?.active?.name ?? "Seu anúncio"),
      messages: [],
    };
    const m = modelOf(c);
    if (direction === "buy") {
      addMessage(
        chat,
        "player",
        `Oi! Vi o anúncio do ${m.name}. Ainda tá com ele?`,
        now,
      );
      addMessage(
        chat,
        "npc",
        [
          `Opa, tá sim! Tô pedindo ${money(c.price)}. Quer saber alguma coisa dele?`,
          `Oi! Ainda não fechei com ninguém. O ${m.name} tá disponível, pode perguntar.`,
          `Tudo bem? Tá comigo ainda. Anunciei por ${money(c.price)}, mas vamos conversar.`,
        ][(g.simulation.seed + chat.id.length) % 3],
        now,
      );
    } else {
      const buyer = c.sale?.active;
      if (!buyer)
        addMessage(
          chat,
          "system",
          "Anúncio no ar. Vamos avisar quando alguém chamar; nenhuma proposta chegou ainda.",
          now,
        );
      else {
        const openings = [
          `Oi! Vi seu ${m.name}. Sou ${buyer.name.split(" ")[0]}. Tenho ${money(c.offer!)} pra fechar, dá negócio?`,
          `Boa! Gostei do ${m.name}. Se estiver disponível, consigo oferecer ${money(c.offer!)}.`,
          `Tudo bem? Tô procurando um carro assim. Chega em ${money(c.offer!)} pra eu ir olhar?`,
        ];
        addMessage(
          chat,
          "npc",
          openings[(g.simulation.seed + chat.id.length) % openings.length],
          now,
        );
        if (buyer.kind === "pix-scam")
          addMessage(
            chat,
            "npc",
            "O Pix fica agendado. Posso te mostrar um comprovante, aí você já libera o carro pra mim?",
            now,
          );
        if (buyer.kind === "cheque-scam")
          addMessage(
            chat,
            "npc",
            "Posso pagar em cheque e buscar hoje? A compensação fica pra depois, mas pode confiar.",
            now,
          );
        if (buyer.kind === "intermediary-scam")
          addMessage(
            chat,
            "npc",
            "Quem vai buscar é outra pessoa. O pagamento fica com um terceiro, vamos acertando por mensagem.",
            now,
          );
      }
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
  const checked = !!c.registry?.checked,
    evasive = c.seller?.honesty === "evasive";
  const choose = (lines: string[]) =>
    lines[
      (g.simulation.seed + chat.messages.length + c.id.length) % lines.length
    ];
  const replies: Record<string, string> =
    direction === "buy"
      ? {
          condition: evasive
            ? choose([
                "Pra mim tá normal. Tô usando direto, sabe? Melhor você dar uma olhada quando vier.",
                "Não fiz revisão detalhada. Pelo que eu percebo, tá andando bem.",
              ])
            : choose([
                "Uso no dia a dia, mas carro usado sempre merece uma olhada na oficina. Pode levar pra diagnosticar.",
                "Prefiro que você confira os sistemas. Não quero prometer revisão sem um laudo.",
              ]),
          reason:
            c.origin === "Repasse"
              ? "Preciso girar o estoque. Se fechar logo e fizer sentido nos valores, a gente resolve."
              : choose([
                  "Tô mudando os planos por aqui, por isso anunciei.",
                  "Quero trocar de carro. Já apareceram interessados, mas ainda não fechei.",
                ]),
          owners: `Pelo histórico que tenho, foram ${c.owners} donos. A quilometragem anunciada é ${c.km.toLocaleString("pt-BR")} km. Pode conferir com calma.`,
          documents: checked
            ? `Agora você tem o relatório do ME Check. Vamos considerar o que apareceu ali antes de fechar.`
            : evasive
              ? choose([
                  "Até onde sei tá tranquilo, é só transferir. Essa parte eu deixo pra resolver depois.",
                  "O antigo dono disse que tava tudo certo. Nunca fui atrás de consultar, não.",
                ])
              : "Ainda não tenho a consulta atualizada. Confere a placa no ME Check antes de bater o martelo.",
          cash: choose([
            "À vista ajuda. Me diz quanto você consegue e a gente vê se fecha.",
            "Se vier buscar e o valor fizer sentido, podemos resolver. Qual sua proposta?",
          ]),
        }
      : {
          interest: choose([
            `Gostei, mas tô comparando com outros. Minha proposta é ${money(c.offer ?? 0)}.`,
            `O carro me atende. Só preciso encaixar o preço no meu orçamento.`,
          ]),
          collection:
            "Se acertarmos o pagamento e a transferência, combino a retirada com você.",
          condition:
            "Entendi. Tem diagnóstico e histórico dos serviços? Quero saber o que já foi feito.",
          payment:
            c.sale?.active?.payment === "cheque"
              ? "Seria em cheque, com compensação depois da retirada. Consegue fazer assim?"
              : c.sale?.active?.payment === "intermediario"
                ? "Tem um terceiro no meio da negociação. Eu queria adiantar a retirada antes de ele liquidar."
                : c.sale?.active?.kind === "pix-scam"
                  ? "Tenho um comprovante, só falta cair. Dá pra liberar antes da confirmação?"
                  : "Fazemos a liquidação junto da transferência pelo banco do jogo. Pode conferir os dados antes.",
        };
  addMessage(chat, "npc", replies[choice], now);
}
