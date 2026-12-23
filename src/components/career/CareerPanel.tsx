"use client";
import {
  Flag,
  Gift,
  Check,
  Award,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";
import type { Game, Action } from "@/game/engine";
import {
  chapters,
  COSMETICS,
  periodStart,
  objectives,
  REAL_DAY,
} from "@/game/career/engine";
import { level, title } from "@/game/config";
type Props = {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
  navigate: (s: string) => void;
  now: number;
};
export function CareerPrompt({
  g,
  navigate,
}: {
  g: Game;
  navigate: (s: string) => void;
}) {
  const next = chapters(g).find(
    (c) =>
      !g.career?.awards.some(
        (a) => a.id === `chapter:${c.id}` && a.claimedAt !== undefined,
      ),
  );
  return (
    <section className="career-prompt">
      <Flag size={28} />
      <div>
        <span className="eyebrow">SEU PRÓXIMO OBJETIVO</span>
        <h3>{next?.title ?? "Sua coleção ainda pode crescer."}</h3>
        <p>
          {next?.description ??
            "Continue com os desafios e suas especializações."}
        </p>
      </div>
      <button className="button primary" onClick={() => navigate("Carreira")}>
        Ver carreira <ArrowUpRight size={16} />
      </button>
    </section>
  );
}
export default function CareerPanel({ g, busy, run, navigate, now }: Props) {
  const s = g.career,
    pending = s?.awards.filter((a) => a.claimedAt === undefined) ?? [],
    day = periodStart(now, "daily");
  const equipped = COSMETICS.find((c) => c.id === s?.equipped);
  return (
    <div className="career-hub">
      <section className="career-hero">
        <div>
          <span className="eyebrow">CARREIRA MOTOR EMPIRE</span>
          <h2>Seu próximo capítulo começa aqui.</h2>
          <p>
            Nível {level(g.xp)} · {title(g.xp)} · {g.xp} XP
          </p>
          <p>
            Metas, domínio do negócio e coleção. Conquistas concluídas ficam
            guardadas para quando você voltar.
          </p>
        </div>
        <Flag size={64} />
      </section>
      {equipped && (
        <div
          className="equipped-badge"
          style={{ borderColor: equipped.color, color: equipped.color }}
        >
          <Award size={22} />
          {equipped.name}
        </div>
      )}
      <div className="career-summary">
        <section className="panel">
          <CalendarDays />
          <h3>Diário de presença</h3>
          <p>
            {s?.visits ?? 0} visitas premiadas · sequência {s?.streak ?? 0}/7.
          </p>
          <p>
            Uma vez por dia UTC: +10 XP e +1 crédito de estilo. Sem dinheiro
            gratuito ou multa por ausência.
          </p>
          <button
            className="button primary"
            disabled={busy || s?.checkinDay === day}
            onClick={() => run({ type: "career-checkin" })}
          >
            {s?.checkinDay === day
              ? "Presença de hoje registrada"
              : "Registrar presença"}
          </button>
        </section>
        <section className="panel">
          <Gift />
          <h3>{pending.length} recompensas disponíveis</h3>
          <p>
            {s?.credits ?? 0} créditos de estilo. Use apenas para emblemas; não
            alteram preço, crédito bancário ou leilões.
          </p>
          <button className="button subtle" onClick={() => navigate("Eventos")}>
            Objetivos do dia e da semana <ArrowUpRight size={16} />
          </button>
        </section>
      </div>
      {pending.length > 0 && (
        <section className="panel">
          <h3>Conquistas guardadas para você</h3>
          {pending.map((a) => (
            <div key={a.id} className="award-row">
              <div>
                <strong>{a.title}</strong>
                <small>
                  {a.kind === "chapter"
                    ? "Carreira"
                    : a.kind === "daily"
                      ? "Objetivo diário"
                      : "Objetivo semanal"}{" "}
                  · {a.xp} XP · {a.credits} crédito(s)
                </small>
              </div>
              <button
                className="button primary"
                disabled={busy}
                onClick={() => run({ type: "career-claim", choice: a.id })}
              >
                Resgatar
              </button>
            </div>
          ))}
        </section>
      )}
      <section className="panel">
        <span className="eyebrow">JORNADA EMPRESARIAL</span>
        <h2>Do primeiro carro ao seu império.</h2>
        <div className="career-chapters">
          {chapters(g).map((c, i) => {
            const award = s?.awards.find((a) => a.id === `chapter:${c.id}`),
              done = award?.claimedAt !== undefined;
            return (
              <article key={c.id} className={done ? "chapter done" : "chapter"}>
                <span className="chapter-number">
                  {done ? <Check size={18} /> : String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                  <progress
                    max={c.target}
                    value={Math.min(c.target, c.value)}
                  />
                  <small>
                    {Math.min(c.target, c.value)} / {c.target} · {c.xp} XP ·{" "}
                    {c.credits} crédito(s)
                  </small>
                </div>
                <button
                  className="button subtle"
                  onClick={() => navigate(c.route)}
                >
                  Continuar <ArrowUpRight size={15} />
                </button>
              </article>
            );
          })}
        </div>
      </section>
      <section className="panel">
        <span className="eyebrow">VITRINE DE EMBLEMAS</span>
        <h2>Um estilo conquistado jogando.</h2>
        <p>
          Saldo: {s?.credits ?? 0} créditos. Cada emblema pode ser adquirido uma
          vez.
        </p>
        <div className="cosmetic-grid">
          {COSMETICS.map((c) => {
            const owned = s?.ownedCosmetics.includes(c.id);
            return (
              <article className="cosmetic-card" key={c.id}>
                <Award size={36} color={c.color} />
                <h3>{c.name}</h3>
                <p>{c.cost} créditos · cosmético</p>
                <button
                  className="button subtle"
                  disabled={
                    busy ||
                    (owned ? s?.equipped === c.id : (s?.credits ?? 0) < c.cost)
                  }
                  onClick={() =>
                    run({
                      type: owned ? "career-equip" : "career-cosmetic",
                      choice: c.id,
                    })
                  }
                >
                  {s?.equipped === c.id
                    ? "Equipado"
                    : owned
                      ? "Equipar"
                      : "Adquirir emblema"}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
export function EventsPanel({ g, busy, run, navigate, now }: Props) {
  return (
    <div className="events-hub">
      <section className="career-hero">
        <div>
          <span className="eyebrow">AGENDA / OBJETIVOS PESSOAIS</span>
          <h2>Novas metas. O mesmo patrimônio.</h2>
          <p>
            Progresso registrado por ações reais do servidor. Recompensas
            concluídas ficam guardadas. Ainda não há competição global de
            jogadores.
          </p>
        </div>
        <CalendarDays size={58} />
      </section>
      {(["daily", "weekly"] as const).map((period) => (
        <section className="panel" key={period}>
          <div className="fusion-section-title">
            <h2>
              {period === "daily" ? "Desafios de hoje" : "Projeto da semana"}
            </h2>
            <small>
              Renova em{" "}
              {new Date(
                periodStart(now, period) +
                  (period === "daily" ? 1 : 7) * REAL_DAY,
              ).toLocaleString("pt-BR", { timeZone: "UTC" })}{" "}
              · UTC
            </small>
          </div>
          <div className="objective-grid">
            {objectives(g, now, period).map((o) => {
              const a = g.career?.awards.find((a) => a.id === o.id);
              return (
                <article className="objective-card" key={o.id}>
                  <span className="pill">
                    {period === "daily" ? "DIÁRIO" : "SEMANAL"}
                  </span>
                  <h3>{o.title}</h3>
                  <progress
                    value={Math.min(o.target, Math.max(0, o.value))}
                    max={o.target}
                  />
                  <p>
                    {o.key === "margin"
                      ? `R$ ${(o.value / 100).toLocaleString("pt-BR")} / R$ 5.000`
                      : `${Math.min(o.target, o.value)} / ${o.target}`}{" "}
                    · {o.xp} XP
                  </p>
                  <small>+{o.credits} crédito(s) de estilo</small>
                  {a ? (
                    <button
                      className="button primary"
                      disabled={busy || a.claimedAt !== undefined}
                      onClick={() =>
                        run({ type: "career-claim", choice: a.id })
                      }
                    >
                      {a.claimedAt !== undefined
                        ? "Resgatado"
                        : "Resgatar objetivo"}
                    </button>
                  ) : (
                    <button
                      className="button subtle"
                      onClick={() => navigate(o.route)}
                    >
                      Ir para atividade <ArrowUpRight size={15} />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <p className="muted">
        O calendário de objetivos usa tempo real UTC. O calendário de contas
        continua econômico. Fechar o jogo não remove conquistas já concluídas.
      </p>
    </div>
  );
}
