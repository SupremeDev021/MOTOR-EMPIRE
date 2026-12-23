"use client";
import Modal from "../Modal";
import type { Game, Action } from "@/game/engine";
import { money } from "@/game/config";
export default function DecisionDialog({
  g,
  busy,
  run,
  error,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
  error: string;
}) {
  const event = g.life?.pending;
  if (!event) return null;
  return (
    <Modal
      label="Decisão da trajetória"
      className="mandatory-decision"
      onClose={() => {}}
      dismissible={false}
    >
      <span className="eyebrow">UM ACONTECIMENTO NO SEU CAMINHO</span>
      <h2>{event.title}</h2>
      <p>{event.text}</p>
      <p className="muted">
        Escolha como agir para continuar sua história. A decisão fica salva se
        você sair do jogo.
      </p>
      <div className="life-choices">
        {event.choices.map((c) => {
          const required = Math.max(0, -c.goodCash, -c.badCash);
          return (
            <button
              className="life-choice"
              key={c.id}
              disabled={busy || g.cash < required}
              onClick={() =>
                run({ type: "life-choice", eventId: event.id, choice: c.id })
              }
            >
              <strong>{c.label}</strong>
              <span>{c.description}</span>
              <small>
                {required
                  ? `Reserva necessária: ${money(required)}`
                  : "Sem desembolso obrigatório"}{" "}
                ·{" "}
                {c.chance === 100
                  ? "Resultado definido"
                  : `Resultado favorável: ${c.chance}%`}
              </small>
            </button>
          );
        })}
      </div>
      {error && <p role="alert">{error}</p>}
    </Modal>
  );
}
