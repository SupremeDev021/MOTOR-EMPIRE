import type { Car } from "./catalog";
import { RULES, money } from "./config";
export function offerBounds(car: Car, direction: "buy" | "sell", cash: number) {
  if (direction === "buy")
    return {
      min: Math.ceil((car.price * RULES.minimumOfferPercent) / 100),
      max: Math.min(car.price, Math.max(0, cash - RULES.transferFee)),
    };
  return {
    min: car.offer ?? 0,
    max: Math.max(car.asking ?? car.market, car.offer ?? 0),
  };
}
export function validateOffer(
  car: Car,
  direction: "buy" | "sell",
  cash: number,
  amount: number | undefined,
) {
  const { min, max } = offerBounds(car, direction, cash);
  if (max < min)
    throw Error(
      "Saldo insuficiente para enviar uma proposta com a transferência.",
    );
  if (!Number.isSafeInteger(amount) || amount! < min || amount! > max)
    throw Error(`Proposta permitida entre ${money(min)} e ${money(max)}.`);
}
