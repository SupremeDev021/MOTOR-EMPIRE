"use client";
import type { Game, Action } from "@/game/engine";
import { lifeStage } from "@/game/life/engine";
import { money } from "@/game/config";
export default function LifePanel({
  g,
  busy,
  run,
  compact = false,
  navigate,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
  compact?: boolean;
  navigate?: (s: string) => void;
}) {
  const s = g.life,
    event = s?.pending;
  if (compact && navigate)
    return (
      <section className={`life-preview ${event ? "has-decision" : ""}`}>
        <span className="eyebrow">VIDA & NEGÓCIOS</span>
        <h3>{event ? "Uma escolha pode mudar o caminho." : lifeStage(g)}</h3>
        <p>
          {event?.title ?? "Sua reputação e suas escolhas seguem com você."}
        </p>
        <div className="life-preview-metrics">
          <span>
            Reputação <b>{g.simulation.reputation}/100</b>
          </span>
          <span>
            Estresse <b>{s?.stress ?? 25}/100</b>
          </span>
        </div>
        <button
          className="button subtle"
          onClick={() => navigate("Minha trajetória")}
        >
          {event ? "Tomar uma decisão" : "Ver minha história ↗"}
        </button>
      </section>
    );
  return (
    <div className="life-panel">
      <section className="career-hero">
        <div>
          <span className="eyebrow">VIDA & NEGÓCIOS • UMA SÓ TRAJETÓRIA</span>
          <h2>{lifeStage(g)}</h2>
          <p>
            Idade do personagem: {18 + Math.floor(g.simulation.day / 365)} anos
            • Dia {g.simulation.day + 1} da jornada • {s?.decisions ?? 0}{" "}
            decisões tomadas
          </p>
          <p>
            Seu caixa, dívidas e reputação acompanham a evolução da garagem para
            os próximos mercados.
          </p>
        </div>
        {compact && navigate && (
          <button
            className="button subtle"
            onClick={() => navigate("Minha trajetória")}
          >
            Ver minha história ↗
          </button>
        )}
      </section>
      <div className="stats-grid life-stats">
        <div className="stat">
          <span>Reputação</span>
          <strong>{g.simulation.reputation}/100</strong>
          <small>Afeta a análise do banco e as próximas ofertas</small>
        </div>
        <div className="stat">
          <span>Estresse</span>
          <strong>{s?.stress ?? 25}/100</strong>
          <small>Afeta os riscos dos próximos acontecimentos</small>
        </div>
        <div className="stat">
          <span>Resultado das decisões</span>
          <strong>{money(s?.netResult ?? 0)}</strong>
          <small>Já integrado ao caixa e ao resultado líquido</small>
        </div>
      </div>
      {event ? (
        <section
          className="panel life-event"
          aria-label="Acontecimento da trajetória"
        >
          <span className="eyebrow">UMA DECISÃO NO SEU CAMINHO</span>
          <h3>{event.title}</h3>
          <p>{event.text}</p>
          <div className="life-choices">
            {event.choices.map((c) => {
              const worst = Math.max(0, -c.goodCash, -c.badCash);
              return (
                <button
                  className="life-choice"
                  disabled={busy || g.cash < worst}
                  key={c.id}
                  onClick={() =>
                    run({
                      type: "life-choice",
                      eventId: event.id,
                      choice: c.id,
                    })
                  }
                >
                  <strong>{c.label}</strong>
                  <span>{c.description}</span>
                  <small>
                    {c.chance === 100
                      ? `Caixa: ${money(c.goodCash)} • Reputação: ${c.goodReputation > 0 ? "+" : ""}${c.goodReputation}`
                      : `Favorável (${c.chance}%): ${money(c.goodCash)}, reputação ${c.goodReputation > 0 ? "+" : ""}${c.goodReputation} • Desfavorável: ${money(c.badCash)}, reputação ${c.badReputation}`}
                  </small>
                  <small>
                    Estresse: {c.stress > 0 ? "+" : ""}
                    {c.stress}
                    {g.cash < worst
                      ? " • Saldo insuficiente para cobrir o risco"
                      : ""}
                  </small>
                </button>
              );
            })}
          </div>
          <p className="muted">
            O risco fica definido quando o acontecimento surge. Reabrir a tela
            preserva a situação; cada acontecimento permite uma única decisão.
            Novos acontecimentos surgem após sua primeira compra, no máximo um
            por dia econômico.
          </p>
        </section>
      ) : (
        <section className="panel">
          <h3>
            {g.buys
              ? "A vida continua entre um negócio e outro."
              : "Sua história começa com o primeiro veículo."}
          </h3>
          <p>
            {g.buys
              ? "O próximo dia econômico pode trazer uma nova situação. Consulte o mercado, cuide da loja e acompanhe seus contratos."
              : "Compre seu primeiro carro para começar a receber acontecimentos da vida e dos negócios."}
          </p>
        </section>
      )}
      {!compact && (
        <>
          <section className="panel">
            <h3>Relações para o futuro</h3>
            <p>
              Imóveis:{" "}
              {s?.contacts.includes("property")
                ? "contato estabelecido"
                : "rede a construir"}{" "}
              • Náutica:{" "}
              {s?.contacts.includes("marine")
                ? "contato estabelecido"
                : "rede a construir"}{" "}
              • Empresas:{" "}
              {s?.contacts.includes("business")
                ? "contato estabelecido"
                : "rede a construir"}
              .
            </p>
            <p>
              Esses contatos e sua reputação ficam na trajetória. As operações
              de imóveis, embarcações e empresas são as próximas fases, com as
              mesmas dívidas, recursos e histórico; ainda não estão disponíveis
              para compra.
            </p>
          </section>
          <section className="panel">
            <h3>Seu diário</h3>
            {s?.history.length ? (
              s.history.map((h) => (
                <article className="life-history" key={h.id}>
                  <small>
                    DIA {h.day + 1} •{" "}
                    {new Date(h.at).toLocaleDateString("pt-BR")}
                  </small>
                  <h4>{h.title}</h4>
                  <p>
                    {h.choice} • {h.text}
                  </p>
                  <p>
                    Caixa: {money(h.cash)} • Reputação:{" "}
                    {h.reputation > 0 ? "+" : ""}
                    {h.reputation}
                  </p>
                </article>
              ))
            ) : (
              <p>Suas decisões e consequências aparecerão aqui.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
