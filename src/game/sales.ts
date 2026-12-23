import type { Game, Action } from "./engine";
import type { Car } from "./catalog";
import { money } from "./config";
import { staffLevel } from "./v2/rules";
import { random } from "./v2/random";
import { postLedger } from "./accounting";
import { ensureConversation, addMessage } from "./negotiation";
export type BuyerKind =
  | "lowball"
  | "bargain"
  | "fair"
  | "premium"
  | "pix-scam"
  | "cheque-scam"
  | "intermediary-scam";
export type BuyerContact = {
  id: string;
  name: string;
  kind: BuyerKind;
  payment: "pix" | "cheque" | "intermediario";
  ceiling: number;
  checked: boolean;
  checkResult?: "cleared" | "pending";
  legacy?: boolean;
  chatKey?: string;
  counterCount: number;
};
export type SaleCampaign = {
  round: number;
  sequence: number;
  nextAt?: number;
  active?: BuyerContact;
  past: { id: string; name: string; outcome: string }[];
};
const names = [
  "André Lima",
  "Camila Duarte",
  "Thiago Souza",
  "Bruna Martins",
  "Diego Freitas",
  "Luciana Prado",
  "Paulo Nogueira",
  "Renata Lopes",
  "Victor Almeida",
  "Juliana Costa",
  "Henrique Santos",
  "Cláudia Reis",
  "Daniel Ribeiro",
  "Isabela Moreira",
  "Marcelo Teixeira",
  "Patrícia Melo",
];
export const isScam = (buyer: BuyerContact) => buyer.kind.endsWith("-scam");
function rngFor(g: Game, c: Car, sequence: number) {
  let hash = 0;
  for (const x of c.id) hash = (hash * 31 + x.charCodeAt(0)) % 10000000;
  return random(
    g.simulation.seed + hash + (c.listingRound ?? 1) * 7907 + sequence * 104729,
  );
}
export function scheduleBuyer(g: Game, c: Car, now: number) {
  const rng = rngFor(g, c, (c.sale?.sequence ?? 0) + 1);
  c.sale ??= { round: c.listingRound ?? 1, sequence: 0, past: [] };
  c.sale.nextAt = now + 20000 + Math.floor(rng() * 45000);
  c.sale.active = undefined;
  c.offer = undefined;
  c.offerExpires = undefined;
  c.saleCeiling = undefined;
}
export function migrateSales(g: Game, now: number) {
  for (const c of g.cars) {
    if (c.status !== "listed" || c.sale) continue;
    if (c.offer) {
      c.sale = {
        round: c.listingRound ?? 0,
        sequence: 1,
        past: [],
        active: {
          id: `legacy-${c.id}-${c.listingRound ?? 0}`,
          name: "Rafael",
          kind: "fair",
          payment: "pix",
          ceiling: c.saleCeiling ?? c.offer,
          checked: true,
          checkResult: "cleared",
          legacy: true,
          chatKey: `${c.id}:sell:${c.listingRound ?? 0}`,
          counterCount: 0,
        },
      };
    } else scheduleBuyer(g, c, now);
  }
}
export function closeBuyer(g: Game, c: Car, now: number, outcome: string) {
  const s = c.sale!,
    buyer = s.active;
  if (buyer) s.past.push({ id: buyer.id, name: buyer.name, outcome });
  s.past = s.past.slice(-20);
  scheduleBuyer(g, c, now);
}
export function salesTick(g: Game, now: number) {
  let changed = false;
  migrateSales(g, now);
  for (const c of g.cars) {
    if (c.status !== "listed" || !c.sale) continue;
    const s = c.sale;
    if (s.active && c.offerExpires !== undefined && c.offerExpires <= now) {
      const chat = ensureConversation(g, c, "sell", now);
      addMessage(
        chat,
        "npc",
        "Acabei resolvendo por aqui. Vou deixar passar por enquanto, obrigado!",
        now,
      );
      closeBuyer(g, c, now, "Prazo da proposta encerrado");
      changed = true;
      continue;
    }
    if (s.active || s.nextAt === undefined || s.nextAt > now) continue;
    const rng = rngFor(g, c, ++s.sequence),
      roll = rng() * 100;
    const kind: BuyerKind =
      roll < 20
        ? "lowball"
        : roll < 40
          ? "bargain"
          : roll < 68
            ? "fair"
            : roll < 80
              ? "premium"
              : roll < 89
                ? "pix-scam"
                : roll < 96
                  ? "cheque-scam"
                  : "intermediary-scam";
    const base = {
      lowball: 0.5,
      bargain: 0.7,
      fair: 0.86,
      premium: 1.01,
      "pix-scam": 1.14,
      "cheque-scam": 1.18,
      "intermediary-scam": 1.12,
    }[kind];
    const ceiling = Math.round(
      c.market * (base + rng() * 0.12) +
        ((g.simulation.reputation - 50) * c.market) / 5000 +
        g.simulation.company.marketing * 0.15 +
        c.market *
          Math.min(
            0.04,
            staffLevel(g.simulation.company.employees, "seller") * 0.01,
          ),
    );
    const offer = isScam({ kind } as BuyerContact)
      ? Math.max(c.asking ?? 0, ceiling)
      : Math.min(
          c.asking ?? c.market,
          Math.round(ceiling * (0.9 + rng() * 0.06)),
        );
    s.active = {
      id: `buyer-${c.id}-${s.round}-${s.sequence}`,
      name: names[Math.floor(rng() * names.length)],
      kind,
      payment:
        kind === "cheque-scam"
          ? "cheque"
          : kind === "intermediary-scam"
            ? "intermediario"
            : "pix",
      ceiling: Math.max(ceiling, offer),
      checked: false,
      counterCount: 0,
    };
    s.nextAt = undefined;
    c.offer = Math.max(100, offer);
    c.saleCeiling = s.active.ceiling;
    c.offerExpires = now + 180000;
    ensureConversation(g, c, "sell", now);
    g.messages.unshift(
      `${s.active.name}: chegou uma proposta de ${money(c.offer)} pelo seu anúncio.`,
    );
    changed = true;
  }
  return changed;
}
export function requireBuyer(c: Car, a: Action) {
  const buyer = c.sale?.active;
  if (!buyer || c.status !== "listed" || !c.offer)
    throw Error("Seu anúncio ainda aguarda um interessado.");
  if (!buyer.legacy && a.contactId !== buyer.id)
    throw Error("Este contato mudou. Abra a conversa atual antes de negociar.");
  return buyer;
}
export function buyerAction(g: Game, a: Action, now: number) {
  if (!["buyer-check", "buyer-decline"].includes(a.type)) return false;
  const c = g.cars.find((c) => c.id === a.carId);
  if (!c) throw Error("Veículo indisponível.");
  const b = requireBuyer(c, a),
    chat = ensureConversation(g, c, "sell", now);
  if (a.type === "buyer-check") {
    if (b.checked) return true;
    b.checked = true;
    b.checkResult = isScam(b) ? "pending" : "cleared";
    addMessage(
      chat,
      "player",
      "Vou conferir os dados do pagamento no banco antes de liberar o carro.",
      now,
    );
    addMessage(
      chat,
      "system",
      b.checkResult === "cleared"
        ? "ME Bank: pagador conferido. A liquidação virtual será feita junto da transferência, quando você aceitar a venda."
        : "ME Bank: pagamento NÃO confirmado. Comprovante, cheque pendente ou promessa de terceiro não liberam o valor. Não entregue o veículo.",
      now,
    );
    addMessage(
      chat,
      "npc",
      isScam(b)
        ? "Mas dá pra adiantar essa parte? Depois a gente acerta o que falta."
        : "Combinado. Confere com calma, eu prefiro fazer tudo certinho também.",
      now,
    );
  } else {
    addMessage(
      chat,
      "player",
      "Obrigado pelo interesse, mas não vou seguir com essa proposta.",
      now,
    );
    addMessage(
      chat,
      "npc",
      "Tudo bem. Se mudar de ideia, a gente conversa em outra oportunidade.",
      now,
    );
    closeBuyer(g, c, now, "Proposta recusada");
  }
  return true;
}
export function recordFraudLoss(g: Game, c: Car, now: number) {
  const b = c.sale!.active!,
    loss = c.cost + c.expenses,
    chat = ensureConversation(g, c, "sell", now);
  if (b.checked)
    throw Error(
      "A conferência identificou pagamento pendente. Recuse este contato.",
    );
  c.status = "lost";
  c.saleProceeds = 0;
  g.profit -= loss;
  g.simulation.reputation = Math.max(0, g.simulation.reputation - 2);
  postLedger(
    g,
    0,
    "Venda frustrada • veículo liberado sem pagamento confirmado",
    now,
    "fraud",
  );
  c.history.push(
    `Veículo liberado a ${b.name} sem conferência; pagamento virtual não confirmado. Perda contábil de ${loss} centavos.`,
  );
  addMessage(
    chat,
    "system",
    "O valor não foi liquidado. O veículo saiu do seu estoque sem recebimento. O prejuízo foi registrado uma única vez, sem novo débito de caixa.",
    now,
  );
  g.messages.unshift(
    "ME Bank: o pagamento da venda não foi confirmado. Confira o registro da negociação.",
  );
}
export function publicSale(s: SaleCampaign | undefined) {
  if (!s) return undefined;
  return {
    ...s,
    nextAt: undefined,
    active: s.active
      ? { ...s.active, kind: undefined, ceiling: undefined }
      : undefined,
  };
}
