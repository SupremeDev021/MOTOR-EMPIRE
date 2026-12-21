"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Send,
  CheckCheck,
  Handshake,
  MessageCircle,
  Wallet,
  ChevronDown,
  CarFront,
  Users,
  FileCheck,
  Wrench,
  ArrowUpRight,
} from "lucide-react";
import type { Car } from "@/game/catalog";
import { modelOf } from "@/game/catalog";
import type { Action } from "@/game/engine";
import {
  BUY_REPLIES,
  SELL_REPLIES,
  conversationKey,
  Conversation,
} from "@/game/negotiation";
import { money, RULES } from "@/game/config";
export default function NegotiationChat({
  car,
  chat,
  busy,
  error,
  onAction,
  onBack,
  onClose,
  onFinance,
}: {
  car: Car;
  chat?: Conversation;
  busy: boolean;
  error: string;
  onAction: (a: Action) => Promise<boolean>;
  onBack: () => void;
  onClose: () => void;
  onFinance: () => void;
}) {
  const buying = chat?.direction === "buy";
  const model = modelOf(car);
  const contact = buying ? "Marina" : "Rafael";
  const replies = buying ? BUY_REPLIES : SELL_REPLIES;
  const ended = buying ? car.status !== "market" : car.status !== "listed";
  const [offerOpen, setOfferOpen] = useState(false);
  const [amount, setAmount] = useState(
    String(
      Math.round(
        (buying ? car.price * 0.95 : (car.asking ?? car.market)) / 100,
      ),
    ),
  );
  const [reply, setReply] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const last = chat?.messages.at(-1)?.id;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [last, busy]);
  async function propose() {
    const ok = await onAction({
      type: buying ? "negotiate" : "counter",
      carId: car.id,
      amount: Math.round(Number(amount) * 100),
    });
    if (ok) setOfferOpen(false);
  }
  const icons: Record<string, typeof Users> = {
    condition: Wrench,
    reason: MessageCircle,
    owners: Users,
    documents: FileCheck,
    cash: Wallet,
    interest: CarFront,
    collection: CarFront,
    payment: Wallet,
  };
  return (
    <div className="negotiation-chat">
      <header className="chat-header">
        <button
          className="icon-button"
          disabled={busy}
          aria-label="Voltar aos detalhes"
          onClick={onBack}
        >
          <ArrowLeft size={22} />
        </button>
        <span className="chat-avatar">{buying ? "MN" : "RF"}</span>
        <div className="chat-contact">
          <strong>
            {contact} <span>NPC</span>
          </strong>
          <small>
            {buying
              ? car.origin === "Repasse"
                ? "Lojista • Repasse"
                : "Vendedora virtual"
              : "Comprador virtual"}{" "}
            · {model.brand} {model.name} {car.year}
          </small>
        </div>
        <button
          className="icon-button"
          disabled={busy}
          aria-label="Fechar conversa"
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <section className="chat-vehicle" aria-label="Resumo da negociação">
        <img
          src={model.image}
          alt={`${model.brand} ${model.name}, ${model.photo ? "foto ilustrativa" : "ilustração temporária"}`}
        />
        <div>
          <h2>
            {model.brand} {model.name} <span>{car.year}</span>
          </h2>
          <p>
            {buying ? "Pedindo" : "Seu anúncio"}{" "}
            <strong>
              {money(buying ? car.price : (car.asking ?? car.market))}
            </strong>
          </p>
          <p>
            Tabela ME <b>{money(car.market)}</b>
            {!buying && (
              <>
                {" "}
                · Oferta <strong>{money(car.offer ?? 0)}</strong>
              </>
            )}
          </p>
        </div>
      </section>
      <div
        className="chat-log"
        role="log"
        aria-label="Histórico da negociação"
        aria-live="polite"
        aria-relevant="additions text"
        ref={log}
      >
        <span className="chat-day">
          CONVERSA VIRTUAL · SOMENTE MOEDA DO JOGO
        </span>
        {chat?.messages.map((m) => (
          <div key={m.id} className={`message-row ${m.speaker}`}>
            <div className="message-bubble">
              <p>{m.text}</p>
              <span className="message-meta">
                <time dateTime={new Date(m.at).toISOString()}>
                  {new Date(m.at).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
                {m.speaker === "player" && (
                  <CheckCheck size={14} aria-label="Enviada ao NPC" />
                )}
              </span>
            </div>
          </div>
        ))}
        {busy && (
          <span className="chat-pending" role="status">
            Processando sua ação…
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="chat-error">
          {error}
        </p>
      )}
      <footer className="chat-controls">
        {ended ? (
          <section className="chat-result">
            <Handshake size={26} />
            <h3>{buying ? "Compra concluída!" : "Negócio fechado!"}</h3>
            <p>
              {buying
                ? "O veículo já está na sua garagem."
                : "Pagamento virtual e experiência registrados no servidor."}
            </p>
            <button
              className="button primary full"
              onClick={buying ? onBack : onFinance}
            >
              {buying ? "Ver veículo na garagem" : "Consultar financeiro"}{" "}
              <ArrowUpRight size={17} />
            </button>
          </section>
        ) : (
          <>
            <div className="chat-composer">
              <MessageCircle size={20} />
              <label className="sr-only" htmlFor="chat-reply">
                Escolha uma resposta
              </label>
              <select
                id="chat-reply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                disabled={busy}
              >
                <option value="">Escolha uma resposta…</option>
                {Object.entries(replies).map(([key, text]) => (
                  <option value={key} key={key}>
                    {text}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
              <button
                className="chat-send"
                disabled={busy || !reply}
                aria-label="Enviar resposta"
                onClick={async () => {
                  if (
                    await onAction({
                      type: "chat-reply",
                      carId: car.id,
                      choice: reply,
                    })
                  )
                    setReply("");
                }}
              >
                <Send size={18} />
              </button>
            </div>
            <div className="chat-actions">
              <button
                className="chat-action offer"
                onClick={() => setOfferOpen(!offerOpen)}
                disabled={busy}
                aria-expanded={offerOpen}
              >
                <Wallet size={20} />
                <span>
                  {buying ? "Fazer proposta" : "Fazer contraproposta"}
                </span>
              </button>
              <button
                className="chat-action accept"
                aria-label={
                  buying ? "Comprar veículo" : "Aceitar e concluir venda"
                }
                disabled={busy}
                onClick={() =>
                  onAction({ type: buying ? "buy" : "sell", carId: car.id })
                }
              >
                <Handshake size={20} />
                <span>
                  Aceitar {money(buying ? car.price : (car.offer ?? 0))}
                </span>
              </button>
            </div>
            {offerOpen && (
              <form
                className="chat-offer-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void propose();
                }}
              >
                <label className="input-label">
                  {buying ? "Sua proposta (R$)" : "Sua contraproposta (R$)"}
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    disabled={busy}
                  />
                </label>
                <button className="button primary" disabled={busy}>
                  Enviar proposta <Send size={16} />
                </button>
              </form>
            )}
            <div className="chat-quick-replies">
              {Object.entries(replies).map(([key, text]) => {
                const Icon = icons[key] ?? MessageCircle;
                return (
                  <button
                    key={key}
                    className="chat-action"
                    disabled={busy}
                    onClick={() =>
                      onAction({
                        type: "chat-reply",
                        carId: car.id,
                        choice: key,
                      })
                    }
                  >
                    <Icon size={18} />
                    <span>{text}</span>
                  </button>
                );
              })}
              {!buying && (
                <button
                  className="chat-action"
                  disabled={busy}
                  onClick={() => onAction({ type: "counter", carId: car.id })}
                >
                  <ArrowUpRight size={18} />
                  <span>Pedir uma oferta melhor</span>
                </button>
              )}
            </div>
            <div className="chat-financial">
              <span>
                {buying
                  ? `Transferência: ${money(RULES.transferFee)} · Total: ${money(car.price + RULES.transferFee)}`
                  : `Taxa de venda: ${RULES.saleFee}% · Líquido: ${money((car.offer ?? 0) - Math.ceil(((car.offer ?? 0) * RULES.saleFee) / 100))}`}
              </span>
              <button onClick={onBack} disabled={busy}>
                Sair da conversa
              </button>
            </div>
          </>
        )}
      </footer>
    </div>
  );
}
export { conversationKey };
