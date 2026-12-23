"use client";
import {
  ArrowUpRight,
  CheckCircle2,
  FileSearch,
  Wallet,
  Wrench,
  MessageCircle,
  CarFront,
} from "lucide-react";
import type { Game } from "@/game/engine";
import { money } from "@/game/config";
export default function TodayPanel({
  game: g,
  navigate,
  now,
}: {
  game: Game;
  navigate: (s: string) => void;
  now: number;
}) {
  const owned = g.cars.filter((c) =>
    ["garage", "repair", "listed", "transit"].includes(c.status),
  );
  const bills = g.simulation.bills.filter((b) => !b.paid);
  const installments = g.simulation.loans.flatMap((l) =>
    l.installments.filter((i) => !i.paid && i.due <= g.simulation.day),
  );
  const jobs = owned.flatMap((c) => c.jobs ?? []);
  const offers = owned.filter(
    (c) =>
      c.status === "listed" && c.offer && (c.offerExpires ?? Infinity) > now,
  );
  const items = [
    ...(installments.length
      ? [
          {
            icon: Wallet,
            label: `${installments.length} parcela(s) vencida(s) ou para hoje`,
            detail: money(
              installments.reduce(
                (sum, i) => sum + i.principal + i.interest + i.penalty,
                0,
              ),
            ),
            route: "Financeiro",
          },
        ]
      : []),
    ...(bills.length
      ? [
          {
            icon: Wallet,
            label: `${bills.length} conta(s) para acompanhar`,
            detail: money(bills.reduce((s, b) => s + b.amount, 0)),
            route: "Financeiro",
          },
        ]
      : []),
    ...(g.life?.pending
      ? [
          {
            icon: MessageCircle,
            label: "Uma decisão no seu caminho",
            detail: g.life.pending.title,
            route: "Minha trajetória",
          },
        ]
      : []),
    ...(offers.length
      ? [
          {
            icon: MessageCircle,
            label: `${offers.length} proposta(s) no estoque`,
            detail: "Confira o valor e continue a conversa",
            route: "Minha garagem",
          },
        ]
      : []),
    ...(owned.some((c) => c.documentationJob)
      ? [
          {
            icon: FileSearch,
            label: "Despachante em andamento",
            detail: "Acompanhe os protocolos de documentação",
            route: "ME Check",
          },
        ]
      : []),
    ...(jobs.length
      ? [
          {
            icon: Wrench,
            label: `${jobs.length} serviço(s) em andamento`,
            detail: "Acompanhe diagnóstico e reparos",
            route: "Oficina",
          },
        ]
      : []),
    ...(!g.buys
      ? [
          {
            icon: CarFront,
            label: "Encontre o primeiro veículo",
            detail: "Compare preço e custo total",
            route: "Marketplace",
          },
          {
            icon: FileSearch,
            label: "Consulte antes de fechar",
            detail: "Placa e documentação no ME Check",
            route: "ME Check",
          },
        ]
      : []),
  ];
  return (
    <section className="today-panel" aria-label="Agenda do negócio">
      <div className="section-heading">
        <div>
          <span className="eyebrow">SEU FOCO AGORA</span>
          <h2>Um passo de cada vez.</h2>
        </div>
        <span className="today-day">Dia {g.simulation.day + 1}</span>
      </div>
      <div className="today-list">
        {items.length ? (
          items.slice(0, 4).map((item, i) => {
            const Icon = item.icon;
            return (
              <button
                className="today-item"
                key={i}
                onClick={() => navigate(item.route)}
              >
                <span className="today-icon">
                  <Icon size={20} />
                </span>
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.detail}</small>
                </span>
                <ArrowUpRight size={17} />
              </button>
            );
          })
        ) : (
          <div className="today-clear">
            <CheckCircle2 size={24} />
            <div>
              <strong>Tudo acompanhado por aqui.</strong>
              <p>Seu próximo movimento pode estar no mercado.</p>
            </div>
            <button
              className="text-button"
              onClick={() => navigate("Marketplace")}
            >
              Ver oportunidades ↗
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
