import type { Game } from "./engine";
export function postLedger(
  g: Game,
  amount: number,
  description: string,
  now: number,
  category = "general",
) {
  if (
    !Number.isSafeInteger(amount) ||
    !Number.isSafeInteger(g.cash + amount) ||
    g.cash + amount < 0
  )
    throw Error("Saldo insuficiente ou valor inválido.");
  g.cash += amount;
  g.ledger.unshift({
    id: (g.ledger[0]?.id ?? 0) + 1,
    at: now,
    description,
    amount,
    balance: g.cash,
    category,
  });
}
