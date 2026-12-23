"use client";
import { useState } from "react";
import {
  Search,
  Archive,
  BellOff,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { inboxThreads, type InboxThread } from "@/game/inbox";
import type { Game, Action } from "@/game/engine";
export default function InboxPanel({
  g,
  busy,
  run,
  onOpen,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
  onOpen: (t: InboxThread) => void;
}) {
  const [query, setQuery] = useState(""),
    [archived, setArchived] = useState(false);
  const threads = inboxThreads(g).filter(
    (t) =>
      t.archived === archived &&
      `${t.name} ${t.subtitle} ${t.text}`
        .toLocaleLowerCase("pt-BR")
        .includes(query.toLocaleLowerCase("pt-BR")),
  );
  return (
    <section className="inbox-panel">
      <div className="fusion-section-title">
        <div>
          <span className="eyebrow">SEU CELULAR / MOTOR EMPIRE</span>
          <h2>Mensagens</h2>
          <p>Negociações e serviços, no mesmo lugar.</p>
        </div>
        <MessageCircle size={30} />
      </div>
      <label className="search-box">
        <Search size={18} />
        <input
          aria-label="Pesquisar mensagens"
          placeholder="Pesquisar contato, veículo ou mensagem"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="fusion-segments">
        <button
          className={!archived ? "selected" : ""}
          onClick={() => setArchived(false)}
        >
          Conversas
        </button>
        <button
          className={archived ? "selected" : ""}
          onClick={() => setArchived(true)}
        >
          Arquivadas{" "}
          <span>{inboxThreads(g).filter((t) => t.archived).length}</span>
        </button>
      </div>
      <div className="inbox-list">
        {threads.map((t) => (
          <article
            key={t.id}
            className={`inbox-row ${t.unread ? "unread" : ""}`}
          >
            <button
              className="inbox-open"
              onClick={async () => {
                if (
                  await run({
                    type: "inbox-update",
                    choice: t.id,
                    inboxMode: "read",
                  })
                )
                  onOpen(t);
              }}
              disabled={busy}
              aria-label={`Abrir conversa ${t.name}`}
            >
              <span className="inbox-avatar">
                {t.name
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")}
              </span>
              <span className="inbox-copy">
                <strong>{t.name}</strong>
                <small>{t.subtitle}</small>
                <span>{t.text}</span>
              </span>
              <span className="inbox-meta">
                <time>
                  {new Date(t.at).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
                {t.unread && !t.muted && (
                  <b aria-label="Mensagem não lida">1</b>
                )}
                <ChevronRight size={16} />
              </span>
            </button>
            <div className="inbox-tools">
              <button
                disabled={busy}
                onClick={() =>
                  run({ type: "inbox-update", choice: t.id, inboxMode: "mute" })
                }
              >
                <BellOff size={14} />
                {t.muted ? "Reativar avisos" : "Silenciar"}
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  run({
                    type: "inbox-update",
                    choice: t.id,
                    inboxMode: archived ? "unarchive" : "archive",
                  })
                }
              >
                <Archive size={14} />
                {archived ? "Desarquivar" : "Arquivar"}
              </button>
            </div>
          </article>
        ))}
      </div>
      {!threads.length && (
        <div className="empty">
          <MessageCircle />
          <h3>Nenhuma conversa por aqui.</h3>
          <p>Busque outro termo ou volte para as conversas.</p>
        </div>
      )}
      <p className="muted">
        Conversas com personagens do jogo. Silenciar remove o contador; arquivar
        preserva o histórico.
      </p>
    </section>
  );
}
