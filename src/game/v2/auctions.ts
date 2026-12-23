import { createRegistry } from "../registry-record";
import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
import { proceduralCar } from "./market";
import { circulationBlocked, generateComponents } from "./vehicles";
import { V2_RULES } from "./rules";
import { RULES, money } from "../config";
export type NpcBidder = {
  name: string;
  profile: string;
  budget: number;
  lastBid: number;
};
export type AuctionV2 = {
  id: string;
  timing?: {
    duration: number;
    antiSnipe: number;
    extension: number;
    maximum: number;
  };
  bids?: { bidder: string; amount: number; at: number }[];
  car: ReturnType<typeof proceduralCar>;
  ends: number;
  opened: number;
  bid: number;
  reserved: number;
  won: boolean;
  closed: boolean;
  participants: number;
  npcBudget: number;
  npcNext: number;
  history: string[];
  joined: boolean;
  deposit: number;
  leading: boolean;
  autoLimit: number;
  collateral?: string;
  transport: number;
  documents: number;
  reservePrice: number;
  npcs: NpcBidder[];
  collected: boolean;
  feePercent: number;
};
export function auctionFactory(seed: number, now: number): AuctionV2 {
  const car = proceduralCar(
    (seed % 10) * 10,
    `lot-${seed}-${now}`,
    seed + 701,
    now,
  );
  const damage = (["pequena", "media", "normal", "media", "grande"] as const)[
    seed % 5
  ];
  car.registry = createRegistry(car, seed + 701, true);
  car.registry.bankHistory =
    "Título disponibilizado pela casa de leilões sem débitos financeiros anteriores";
  generateComponents(car, seed + 701, damage);
  car.origin = "Leilão";
  const repairs = car
    .components!.filter((p) => p.condition < 65 && p.repairable)
    .reduce((sum, p) => sum + p.baseCost, 0);
  const budget = Math.max(
    200_000,
    Math.round(
      car.market * 0.9 -
        repairs * 0.5 -
        V2_RULES.transportCost -
        V2_RULES.documentCost,
    ),
  );
  const bid = Math.max(150_000, Math.round((budget * 0.7) / 10000) * 10000);
  return {
    id: `ME-A${now}-${seed}`,
    car,
    timing: {
      duration: V2_RULES.auctionDuration,
      antiSnipe: V2_RULES.antiSnipeMs,
      extension: V2_RULES.extensionMs,
      maximum: V2_RULES.maxAuctionMs,
    },
    bids: [],
    ends: now + V2_RULES.auctionDuration,
    opened: now,
    bid,
    reserved: 0,
    won: false,
    closed: false,
    participants: 3,
    npcBudget: budget,
    npcNext: now + 6000,
    history: [
      "Casa Vértice • edital aberto. Participantes da sala individual com orçamento limitado.",
    ],
    joined: false,
    deposit: 0,
    leading: false,
    autoLimit: 0,
    transport: V2_RULES.transportCost,
    documents: V2_RULES.documentCost,
    reservePrice: bid,
    npcs: [
      {
        name: "Augusto Auto Center",
        profile: "Mecânico recuperador",
        budget,
        lastBid: 0,
      },
      {
        name: "Helena Multimarcas",
        profile: "Investidora conservadora",
        budget: Math.round(budget * 0.9),
        lastBid: 0,
      },
      {
        name: "Breno Motors",
        profile: "Revendedor experiente",
        budget: Math.round(budget * 0.96),
        lastBid: 0,
      },
    ],
    collected: false,
    feePercent: RULES.auctionFee,
  };
}
export function auctionTotal(a: AuctionV2, bid: number) {
  return (
    bid + Math.ceil((bid * a.feePercent) / 100) + a.transport + a.documents
  );
}
const spaces = (g: Game) =>
  g.cars.filter((c) =>
    ["garage", "repair", "listed", "transit"].includes(c.status),
  ).length;
export function auctionTiming(a: AuctionV2) {
  return (
    a.timing ?? {
      duration: 45000,
      antiSnipe: 12000,
      extension: 12000,
      maximum: 90000,
    }
  );
}
function extend(a: AuctionV2, now: number) {
  const timing = auctionTiming(a);
  if (a.ends - now <= timing.antiSnipe)
    a.ends = Math.min(
      a.opened + timing.maximum,
      Math.max(a.ends, now + timing.extension),
    );
}
function reserve(g: Game, amount: number, now: number) {
  const a = g.auction;
  postLedger(
    g,
    -(amount - a.reserved),
    "Leilão • ajuste de reserva (não é taxa)",
    now,
    "reservation",
  );
  a.reserved = amount;
}
export function auctionAction(g: Game, a: Action, now: number) {
  const lot = g.auction;
  if (
    ![
      "auction-inspect",
      "auction-join",
      "bid",
      "auto-bid",
      "new-auction",
      "collect-auction",
      "leave-auction",
    ].includes(a.type)
  )
    return false;
  if (a.type === "new-auction") {
    if (!lot.closed || (lot.won && !lot.collected))
      throw Error("Conclua ou aguarde o lote atual.");
    g.auction = auctionFactory(
      g.simulation.seed + ++g.simulation.jobSequence,
      now,
    );
    return true;
  }
  if (a.type === "collect-auction") {
    if (!lot.won || lot.collected) throw Error("Retirada indisponível.");
    const c = {
      ...structuredClone(lot.car),
      status: "transit" as const,
      cost: lot.bid,
      expenses: auctionTotal(lot, lot.bid) - lot.bid,
      transportEnd: now + V2_RULES.transportMs,
    };
    c.history.push(
      "Arrematado; transporte/guincho contratado com valor incluído no contrato",
    );
    g.cars.push(c);
    lot.collected = true;
    return true;
  }
  if (lot.closed) throw Error("Leilão encerrado.");
  if (a.type === "auction-inspect") {
    if (lot.car.components?.every((p) => p.diagnosed))
      throw Error("Laudo já disponível.");
    postLedger(
      g,
      -V2_RULES.diagnosisCost * 3,
      "Vistoria digital pré-leilão",
      now,
      "inspection",
    );
    g.simulation.operatingPaid += V2_RULES.diagnosisCost * 3;
    for (const p of lot.car.components ?? []) p.diagnosed = true;
    lot.history.push("Você contratou vistoria digital pré-leilão.");
    return true;
  }
  if (a.type === "auction-join") {
    if (a.choice !== "accept")
      throw Error("Aceite o edital e os custos antes de entrar.");
    if (lot.joined) throw Error("Participação já confirmada.");
    const car = a.carId ? g.cars.find((c) => c.id === a.carId) : undefined;
    if (
      a.carId &&
      (!car ||
        car.status !== "garage" ||
        car.loanLien ||
        car.auctionLien ||
        circulationBlocked(car) ||
        car.market * 0.5 < V2_RULES.auctionDeposit)
    )
      throw Error("Bem indisponível ou avaliação insuficiente para caução.");
    if (car) {
      car.auctionLien = lot.id;
      lot.collateral = car.id;
      car.history.push(`Penhor de participação no leilão ${lot.id}`);
    } else {
      reserve(g, V2_RULES.auctionDeposit, now);
      lot.deposit = V2_RULES.auctionDeposit;
    }
    lot.joined = true;
    lot.history.push(
      "Você aceitou o edital; caução em dinheiro ou bem vinculada.",
    );
    return true;
  }
  if (!lot.joined)
    throw Error("É necessário aceitar o edital e prestar caução.");
  if (a.type === "leave-auction") {
    if (lot.leading)
      throw Error("Não é permitido desistir de um lance líder válido.");
    reserve(g, 0, now);
    lot.deposit = 0;
    lot.joined = false;
    lot.autoLimit = 0;
    const c = g.cars.find((c) => c.auctionLien === lot.id);
    if (c) c.auctionLien = undefined;
    lot.collateral = undefined;
    return true;
  }
  if (!lot.leading && spaces(g) >= g.capacity) throw Error("Garagem cheia.");
  if (g.onlineSlot && !lot.leading && spaces(g) + 1 >= g.capacity)
    throw Error("Vaga reservada em leilão online.");
  const minimum = lot.bid + RULES.bidStep;
  const next = a.type === "bid" && a.amount !== undefined ? a.amount : minimum;
  if (
    !Number.isSafeInteger(next) ||
    next < minimum ||
    next > 1e12 ||
    (next - lot.bid) % RULES.bidStep !== 0
  )
    throw Error(
      "Lance deve respeitar o incremento mínimo e os centavos inteiros.",
    );
  if (a.type === "auto-bid") {
    if (!Number.isSafeInteger(a.amount) || a.amount! < next)
      throw Error("Limite automático abaixo do próximo lance.");
    lot.autoLimit = a.amount!;
  }
  const financialLimit = Math.max(next, lot.autoLimit);
  reserve(g, auctionTotal(lot, financialLimit), now);
  lot.bid = next;
  lot.leading = true;
  (lot.bids ??= []).push({ bidder: "Você", amount: next, at: now });
  lot.history.push(
    `Você: ${money(next)}${lot.autoLimit ? ` • automático até ${money(lot.autoLimit)}` : ""}`,
  );
  extend(lot, now);
  lot.npcNext = now + 6000;
  return true;
}
export function auctionTick(g: Game, now: number) {
  const a = g.auction;
  const timing = auctionTiming(a);
  if (a.closed) return;
  a.ends = Math.min(a.ends, a.opened + timing.maximum);
  if (a.npcNext < a.ends && now >= a.npcNext) {
    const eligible = a.npcs.filter((n) => n.budget >= a.bid + RULES.bidStep);
    if (eligible.length) {
      const n =
        eligible[(a.history.length + g.simulation.seed) % eligible.length];
      a.bid += RULES.bidStep;
      n.lastBid = a.bid;
      (a.bids ??= []).push({ bidder: n.name, amount: a.bid, at: now });
      a.history.push(`${n.name}: ${money(a.bid)}`);
      if (a.leading && a.autoLimit >= a.bid + RULES.bidStep) {
        a.bid += RULES.bidStep;
        (a.bids ??= []).push({ bidder: "Você", amount: a.bid, at: now });
        a.history.push(`Você • lance automático: ${money(a.bid)}`);
      } else if (a.leading) {
        a.leading = false;
        reserve(g, a.deposit, now);
        g.messages.unshift(
          "Seu lance foi superado por outro participante. Reserva excedente devolvida; caução mantida até o encerramento.",
        );
      }
      extend(a, Math.min(now, a.npcNext));
    }
    a.npcNext = now + 6000;
  }
  if (a.ends <= now) {
    a.closed = true;
    const pledge = g.cars.find((c) => c.auctionLien === a.id);
    if (pledge) {
      pledge.auctionLien = undefined;
      pledge.history.push("Penhor de participação liberado após encerramento");
    }
    if (a.leading && a.bid >= a.reservePrice) {
      const cost = auctionTotal(a, a.bid);
      if (a.reserved > cost)
        postLedger(
          g,
          a.reserved - cost,
          "Leilão • liberação de reserva excedente",
          now,
          "reservation",
        );
      a.reserved = 0;
      a.deposit = 0;
      a.won = true;
      g.wins++;
      g.buys++;
      g.xp += 40;
      g.simulation.auctionContracts.push({
        id: a.id,
        carId: a.car.id,
        bid: a.bid,
        fee: Math.ceil((a.bid * a.feePercent) / 100),
        transport: a.transport,
        documents: a.documents,
        total: cost,
        at: now,
      });
      g.messages.unshift(
        "Arrematação confirmada. Consulte o contrato e solicite transporte.",
      );
    } else {
      if (a.reserved)
        postLedger(
          g,
          a.reserved,
          "Leilão • caução e reservas liberadas",
          now,
          "reservation",
        );
      a.reserved = 0;
      a.deposit = 0;
      g.messages.unshift(
        "Leilão encerrado; valores sem obrigação contratual liberados.",
      );
    }
  }
}
