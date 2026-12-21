import type { Game, Action } from "../engine";
import type { Simulation } from "./types";
import { bankAction, bankTick } from "./bank";
import { calendarTick, shopAction } from "./shop";
import { workshopAction, workshopTick } from "./workshop";
import { marketTick } from "./market";
export function createSimulation(seed: number, now: number): Simulation {
  return {
    version: 2,
    seed,
    lastMarket: now,
    lastDay: now,
    absenceDaysCharged: 0,
    day: 0,
    loans: [],
    bills: [],
    bankMessages: [
      {
        at: now,
        text: "Bem-vindo ao ME Bank. Crédito exige análise e todo contrato tem custos. Um dia econômico equivale a 10 minutos reais.",
      },
    ],
    company: {
      name: "Minha empresa",
      city: "Curitiba",
      specialty: "Populares",
      premise: "autonomous",
      accent: "emerald",
      targetMargin: 12,
      discountLimit: 6,
      marketing: 0,
      employees: [],
    },
    operatingPaid: 0,
    interestPaid: 0,
    marketEvents: [],
    completedJobs: [],
    loanSequence: 0,
    jobSequence: 0,
    reputation: 50,
    revenue: 0,
    auctionContracts: [],
  };
}
export function simulationAction(g: Game, a: Action, now: number) {
  return (
    bankAction(g, a, now) || shopAction(g, a, now) || workshopAction(g, a, now)
  );
}
export function simulationTick(g: Game, now: number) {
  calendarTick(g, now);
  bankTick(g, now);
  workshopTick(g, now);
  marketTick(g, now);
}
