import { circulationBlocked } from "./vehicles";
import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
import { V2_RULES } from "./rules";
import type { Loan } from "./types";
import { money } from "../config";
export const loanDebt = (l: Loan) =>
  l.installments
    .filter((i) => !i.paid)
    .reduce((sum, i) => sum + i.principal + i.interest + i.penalty, 0);
export const debt = (g: Game) =>
  g.simulation.loans.reduce((sum, l) => sum + loanDebt(l), 0) +
  g.simulation.bills
    .filter((b) => !b.paid)
    .reduce((sum, b) => sum + b.amount, 0);
export function score(g: Game) {
  const overdue = g.simulation.loans.reduce(
    (sum, l) =>
      sum +
      l.installments.filter((i) => !i.paid && i.due <= g.simulation.day).length,
    0,
  );
  const assets =
    g.cash +
    g.cars
      .filter((c) =>
        ["garage", "listed", "repair", "transit"].includes(c.status),
      )
      .reduce((sum, c) => sum + c.market, 0);
  return Math.max(
    0,
    Math.min(
      1000,
      Math.round(
        480 +
          (g.simulation.reputation - 50) * 2 +
          g.sales * 18 +
          g.simulation.loans.filter((l) => l.status === "paid").length * 35 +
          Math.min(150, assets / 20000) -
          debt(g) / 30000 -
          overdue * 65,
      ),
    ),
  );
}
export function creditLimit(g: Game) {
  const overdue = g.simulation.loans.some((l) =>
    l.installments.some((i) => !i.paid && i.due <= g.simulation.day),
  );
  if (
    overdue ||
    g.simulation.bills.some((b) => !b.paid && b.due < g.simulation.day) ||
    score(g) < 350
  )
    return 0;
  const assets =
    g.cash +
    g.cars
      .filter((c) => ["garage", "listed", "repair"].includes(c.status))
      .reduce((sum, c) => sum + c.market, 0);
  return Math.max(
    0,
    Math.floor(
      Math.min(
        V2_RULES.maxCredit,
        V2_RULES.baseCredit + assets * 0.3 + g.simulation.revenue * 0.15,
      ) - debt(g),
    ),
  );
}
export function quoteLoan(
  g: Game,
  principal: number,
  term: number,
  collateral?: string,
) {
  if (
    !Number.isSafeInteger(principal) ||
    principal < V2_RULES.loanMin ||
    principal > creditLimit(g)
  )
    throw Error(
      `Crédito disponível: ${money(creditLimit(g))}. Valor mínimo: ${money(V2_RULES.loanMin)}.`,
    );
  if (![3, 6, 12].includes(term))
    throw Error("Prazo permitido: 3, 6 ou 12 dias econômicos.");
  const car = collateral ? g.cars.find((c) => c.id === collateral) : undefined;
  if (
    collateral &&
    (!car ||
      car.status !== "garage" ||
      car.loanLien ||
      car.auctionLien ||
      circulationBlocked(car))
  )
    throw Error(
      "Garantia indisponível: verifique vínculos, documentação e restrições.",
    );
  if (car && principal > Math.floor(car.market * 0.6))
    throw Error("Crédito com garantia limitado a 60% da avaliação do veículo.");
  const rateBps = V2_RULES.interestBps + (car ? -50 : 100);
  const interest = Math.ceil((principal * rateBps * term) / 10000);
  return {
    principal,
    term,
    rateBps,
    interest,
    fee: Math.ceil((principal * V2_RULES.originationBps) / 10000),
    total: principal + interest,
    installment: Math.ceil((principal + interest) / term),
    collateral: car?.id,
  };
}
function closePaid(g: Game, l: Loan) {
  if (loanDebt(l) === 0) {
    l.status = "paid";
    const car = g.cars.find((c) => c.loanLien === l.id);
    if (car) {
      car.loanLien = undefined;
      car.history.push(`Garantia liberada após quitação de ${l.id}`);
    }
  }
}
export function bankAction(g: Game, a: Action, now: number) {
  const s = g.simulation;
  switch (a.type) {
    case "credit-review": {
      const requested = a.amount ?? 0;
      const approved = Math.max(0, Math.min(requested, creditLimit(g)));
      s.creditDecision = {
        requested,
        approved,
        reason:
          approved === 0
            ? "Crédito recusado: score, atraso ou comprometimento acima do limite."
            : approved < requested
              ? "Aprovação parcial. Ajuste o valor antes de contratar."
              : "Crédito elegível, sujeito à contratação e às condições exibidas.",
      };
      s.bankMessages.unshift({ at: now, text: s.creditDecision.reason });
      break;
    }
    case "bank-talk": {
      const messages: Record<string, string> = {
        limit: `Seu score é ${score(g)}/1000. Limite disponível ${money(creditLimit(g))}. Débitos em atraso impedem novas contratações.`,
        terms:
          "Cada dia econômico equivale a 10 minutos reais. Juros são fixados no contrato; não mudam retroativamente. Consulte custo total antes de contratar.",
        arrears:
          "Você pode pagar a parcela mais antiga, amortizar principal ou renegociar uma vez com taxa de 2%. Atrasos reduzem score e podem executar garantias.",
        collateral:
          "Um veículo disponível e sem outro vínculo pode garantir crédito de até 60% da avaliação. A garantia bloqueia anúncio, venda e novo penhor até a quitação.",
      };
      if (!a.choice || !Object.hasOwn(messages, a.choice))
        throw Error("Consulta bancária inválida.");
      s.bankMessages.unshift({ at: now, text: messages[a.choice] });
      s.bankMessages = s.bankMessages.slice(0, 20);
      break;
    }
    case "take-loan": {
      if (a.choice !== "accept")
        throw Error("Aceite explicitamente as condições do contrato.");
      if (
        s.loans.filter((l) => l.status !== "paid").length >= V2_RULES.maxLoans
      )
        throw Error("Máximo de dois contratos ativos.");
      const q = quoteLoan(g, a.amount ?? 0, a.term ?? 0, a.carId);
      const id = `ME-${++s.loanSequence}`;
      const l: Loan = {
        id,
        kind: q.collateral ? "secured" : "working",
        principal: q.principal,
        rateBps: q.rateBps,
        created: now,
        term: q.term,
        collateral: q.collateral,
        renegotiations: 0,
        status: "active",
        installments: Array.from({ length: q.term }, (_, i) => ({
          id: i + 1,
          due: s.day + i + 1,
          principal:
            Math.floor(q.principal / q.term) +
            (i === q.term - 1 ? q.principal % q.term : 0),
          interest:
            Math.floor(q.interest / q.term) +
            (i === q.term - 1 ? q.interest % q.term : 0),
          penalty: 0,
          paid: false,
        })),
      };
      postLedger(g, q.principal, `ME Bank • crédito ${id}`, now, "loan");
      postLedger(
        g,
        -q.fee,
        `ME Bank • tarifa de contratação ${id}`,
        now,
        "bank-fee",
      );
      s.interestPaid += q.fee;
      s.loans.push(l);
      const c = g.cars.find((c) => c.id === q.collateral);
      if (c) {
        c.loanLien = id;
        c.history.push(`Garantia financeira vinculada a ${id}`);
      }
      break;
    }
    case "pay-installment": {
      const l = s.loans.find((l) => l.id === a.choice);
      const i = l?.installments.find((i) => !i.paid);
      if (!l || !i) throw Error("Parcela inexistente ou já quitada.");
      postLedger(
        g,
        -(i.principal + i.interest + i.penalty),
        `ME Bank • parcela ${i.id} de ${l.id}`,
        now,
        "repayment",
      );
      s.interestPaid += i.interest + i.penalty;
      i.paid = true;
      closePaid(g, l);
      break;
    }
    case "settle-loan": {
      const l = s.loans.find((l) => l.id === a.choice);
      if (!l || l.status === "paid") throw Error("Contrato indisponível.");
      const unpaid = l.installments.filter((i) => !i.paid);
      const interest = unpaid.reduce(
        (sum, i) => sum + (i.due <= s.day ? i.interest + i.penalty : 0),
        0,
      );
      const total = unpaid.reduce((sum, i) => sum + i.principal, 0) + interest;
      postLedger(
        g,
        -total,
        `ME Bank • quitação antecipada ${l.id}`,
        now,
        "repayment",
      );
      s.interestPaid += interest;
      for (const i of unpaid) i.paid = true;
      closePaid(g, l);
      break;
    }
    case "amortize": {
      const l = s.loans.find((l) => l.id === a.choice);
      const principal =
        l?.installments
          .filter((i) => !i.paid)
          .reduce((sum, i) => sum + i.principal, 0) ?? 0;
      if (
        !l ||
        !Number.isSafeInteger(a.amount) ||
        a.amount! <= 0 ||
        a.amount! > principal
      )
        throw Error("Amortização inválida.");
      postLedger(
        g,
        -a.amount!,
        `ME Bank • amortização ${l.id}`,
        now,
        "repayment",
      );
      let remaining = a.amount!;
      for (const i of [...l.installments].reverse()) {
        if (i.paid || remaining <= 0) continue;
        const paid = Math.min(remaining, i.principal);
        const old = i.principal;
        i.principal -= paid;
        if (i.due > s.day && old > 0)
          i.interest = Math.floor((i.interest * i.principal) / old);
        remaining -= paid;
        if (i.principal + i.interest + i.penalty === 0) i.paid = true;
      }
      closePaid(g, l);
      break;
    }
    case "renegotiate": {
      const l = s.loans.find((l) => l.id === a.choice);
      if (!l || l.status === "paid" || l.renegotiations >= 1)
        throw Error("Renegociação indisponível.");
      const old = loanDebt(l),
        total = old + Math.ceil(old * 0.02);
      l.installments = Array.from({ length: 6 }, (_, i) => ({
        id: i + 1,
        due: s.day + i + 1,
        principal: Math.floor(old / 6) + (i === 5 ? old % 6 : 0),
        interest:
          Math.floor((total - old) / 6) + (i === 5 ? (total - old) % 6 : 0),
        penalty: 0,
        paid: false,
      }));
      l.renegotiations++;
      l.status = "active";
      postLedger(
        g,
        0,
        `ME Bank • renegociação auditada ${l.id} (2% sobre saldo)`,
        now,
        "contract",
      );
      break;
    }
    case "pay-bill": {
      const b = s.bills.find((b) => b.id === a.choice);
      if (!b || b.paid) throw Error("Conta inexistente ou já paga.");
      postLedger(g, -b.amount, b.description, now, "operating");
      s.operatingPaid += b.amount;
      b.paid = true;
      break;
    }
    case "recovery-work": {
      if (g.cash >= V2_RULES.loanMin || s.lastRecoveryDay === s.day)
        throw Error(
          "Apoio disponível uma vez por dia econômico apenas com caixa abaixo de R$ 1.000.",
        );
      s.lastRecoveryDay = s.day;
      postLedger(
        g,
        35_000,
        "ME Recuperação • serviço de avaliação para o cliente",
        now,
        "recovery",
      );
      g.xp += 10;
      break;
    }
    default:
      return false;
  }
  return true;
}
export function bankTick(g: Game, now: number) {
  const s = g.simulation;
  for (const l of s.loans) {
    if (l.status === "paid") continue;
    for (const i of l.installments) {
      if (!i.paid && i.due < s.day && !i.lateCharged) {
        i.penalty = Math.ceil((i.principal * V2_RULES.lateFeeBps) / 10000);
        i.lateCharged = true;
        g.messages.unshift(`ME Bank: parcela ${i.id} de ${l.id} em atraso.`);
      }
    }
    const oldest = l.installments.find((i) => !i.paid);
    if (oldest && s.day - oldest.due >= 4) {
      l.status = "defaulted";
      const c = g.cars.find((c) => c.loanLien === l.id);
      if (c) {
        c.loanLien = undefined;
        c.status = "withdrawn";
        if (c.registry) {
          c.registry.bankHistory = `Retomado pelo ME Bank por inadimplência (${l.id})`;
          c.registry.bankSearch = true;
        }
        c.history.push(`Retomado pelo ME Bank por inadimplência (${l.id})`);
        const disposal = Math.floor(c.market * 0.6);
        let recovery = disposal;
        let charges = 0;
        for (const i of l.installments) {
          if (i.paid) continue;
          for (const key of ["penalty", "interest", "principal"] as const) {
            const cut = Math.min(recovery, i[key]);
            i[key] -= cut;
            recovery -= cut;
            if (key !== "principal") charges += cut;
          }
          if (i.principal + i.interest + i.penalty === 0) i.paid = true;
          if (recovery === 0) break;
        }
        s.interestPaid += charges;
        g.profit += disposal - c.cost - c.expenses;
        c.saleProceeds = disposal;
        postLedger(
          g,
          recovery,
          `ME Bank • execução ${c.id}; abatimento ${disposal - recovery}; excedente devolvido`,
          now,
          "collateral",
        );
        closePaid(g, l);
      }
    }
  }
}
