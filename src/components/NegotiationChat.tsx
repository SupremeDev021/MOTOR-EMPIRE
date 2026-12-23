"use client";
/* eslint-disable @next/next/no-img-element */
import GuidedOffer from "./fusion/GuidedOffer";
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
import { offerBounds } from "@/game/offers";
import RegistryPanel from "./registry/RegistryPanel";
import type { Game } from "@/game/engine";
import { registryBlocked } from "@/game/registry-record";
import { money, RULES } from "@/game/config";
export default function NegotiationChat({
  game,
  car,
  cash,
  chat,
  busy,
  error,
  onAction,
  onBack,
  onClose,
  onFinance,
}: {
  game: Game;
  car: Car;
  cash: number;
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
  const contact =
    chat?.contactName ??
    (buying
      ? (car.seller?.name ?? "Marina")
      : (car.sale?.active?.name ?? "Seu anúncio"));
  const buyer = car.sale?.active;
  const waiting = !buying && !car.offer;
  const [unchecked, setUnchecked] = useState(false);
  const submitAction = (a: Action) =>
    onAction({ ...a, contactId: !buying ? buyer?.id : undefined });
  const replies = buying ? BUY_REPLIES : SELL_REPLIES;
  const completed = buying
    ? ["garage", "repair", "listed", "sold", "transit"].includes(car.status)
    : car.status === "sold";
  const ended =
    (buying ? car.status !== "market" : car.status !== "listed") ||
    (!!chat && chat.id !== conversationKey(car, buying ? "buy" : "sell"));
  const [offerOpen, setOfferOpen] = useState(false);
  const bounds = offerBounds(car, buying ? "buy" : "sell", cash);
  const [amount, setAmount] = useState(() =>
    Math.min(
      bounds.max,
      Math.max(
        bounds.min,
        buying ? Math.round(car.price * 0.95) : (car.asking ?? car.market),
      ),
    ),
  );
  const cents = amount;
  const [acceptLiabilities, setAcceptLiabilities] = useState(false);
  const validAmount =
    cents !== null &&
    cents >= bounds.min &&
    cents <= bounds.max &&
    bounds.max >= bounds.min;
  const [reply, setReply] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const last = chat?.messages.at(-1)?.id;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [last, busy]);
  async function propose() {
    if (!validAmount || cents === null) return;
    const ok = await submitAction({
      type: buying ? "negotiate" : "counter",
      carId: car.id,
      amount: cents,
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
        <span className="chat-avatar">
          {contact
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className="chat-contact">
          <strong>{contact}</strong>
          <small>
            {buying
              ? car.origin === "Repasse"
                ? "Lojista • Repasse"
                : "Vendedora"
              : "Comprador"}{" "}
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
                ·{" "}
                {car.offer ? (
                  <>
                    Oferta <strong>{money(car.offer)}</strong>
                  </>
                ) : (
                  "Aguardando interessados"
                )}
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
                  <CheckCheck size={14} aria-label="Enviada ao vendedor" />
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
        <details className="chat-registry">
          <summary>Consultar placa {car.registry?.plate} • ME Check</summary>
          <RegistryPanel game={game} car={car} busy={busy} run={submitAction} />
        </details>
        {buying && car.registry?.checked && registryBlocked(car) && (
          <label className="registry-consent">
            <input
              type="checkbox"
              checked={acceptLiabilities}
              onChange={(e) => setAcceptLiabilities(e.target.checked)}
            />
            Aceito assumir os débitos e a regularização exibidos no ME Check.
          </label>
        )}

        {!ended &&
          ((buying && !car.registry?.checked) ||
            (!buying && buyer && !buyer.checked)) && (
            <label className="registry-consent">
              <input
                type="checkbox"
                checked={unchecked}
                onChange={(e) => setUnchecked(e.target.checked)}
              />
              {buying
                ? "Aceito comprar sem consulta e assumir possíveis débitos e restrições ainda desconhecidos."
                : "Aceito liberar o veículo sem conferir o pagamento e assumo o risco de perder o bem neste jogo."}
            </label>
          )}
        {!buying && buyer && !ended && (
          <div className="hero-actions">
            <button
              className="button subtle"
              disabled={busy || buyer.checked}
              onClick={() =>
                submitAction({ type: "buyer-check", carId: car.id })
              }
            >
              Conferir pagamento no banco
            </button>
            <button
              className="text-button"
              disabled={busy}
              onClick={() =>
                submitAction({ type: "buyer-decline", carId: car.id })
              }
            >
              Recusar proposta e aguardar outro interessado
            </button>
            {buyer.checked && (
              <p>
                {buyer.checkResult === "cleared"
                  ? "Pagador conferido. Crédito ocorre na transferência."
                  : "Pagamento não confirmado. Não libere o veículo."}
              </p>
            )}
          </div>
        )}
        {waiting && !ended ? (
          <div className="panel">
            <h3>Anúncio publicado</h3>
            <p>
              Os interessados chegam com o tempo. Você receberá uma mensagem
              quando houver proposta.
            </p>
          </div>
        ) : ended ? (
          <section className="chat-result">
            <Handshake size={26} />
            <h3>
              {completed
                ? buying
                  ? "Compra concluída!"
                  : "Negócio fechado!"
                : car.status === "lost"
                  ? "Pagamento não confirmado"
                  : "Conversa encerrada"}
            </h3>
            <p>
              {completed
                ? buying
                  ? "O veículo já está na sua garagem."
                  : "Pagamento virtual e experiência registrados no servidor."
                : car.status === "lost"
                  ? "O pagamento não foi liquidado. O veículo saiu do estoque sem recebimento. Consulte o financeiro e confira o banco antes das próximas entregas."
                  : "Este anúncio ou rodada já terminou. O histórico foi preservado."}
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
                    await submitAction({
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
                disabled={
                  busy ||
                  (buying && !car.registry?.checked && !unchecked) ||
                  (!buying && !buyer?.checked && !unchecked) ||
                  (!buying && buyer?.checkResult === "pending") ||
                  (buying &&
                    !!car.registry?.checked &&
                    registryBlocked(car) &&
                    !acceptLiabilities)
                }
                onClick={() =>
                  submitAction({
                    type: buying ? "buy" : "sell",
                    carId: car.id,
                    choice: buying
                      ? car.registry?.checked
                        ? acceptLiabilities
                          ? "accept-liabilities"
                          : undefined
                        : "buy-unchecked"
                      : unchecked
                        ? "release-unverified"
                        : undefined,
                  })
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
                <p
                  id="proposal-limits"
                  className={`proposal-limits ${validAmount ? "" : "invalid"}`}
                >
                  {bounds.max < bounds.min ? (
                    "Saldo insuficiente para propor e pagar a transferência."
                  ) : (
                    <>
                      Mínimo <strong>{money(bounds.min)}</strong> · Máximo{" "}
                      <strong>{money(bounds.max)}</strong>
                    </>
                  )}
                </p>
                <GuidedOffer
                  car={car}
                  buying={buying}
                  cash={cash}
                  value={cents}
                  min={bounds.min}
                  max={bounds.max}
                  onChange={setAmount}
                />
                <button
                  className="button primary"
                  disabled={busy || !validAmount}
                >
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
                      submitAction({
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
                  onClick={() =>
                    submitAction({ type: "counter", carId: car.id })
                  }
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
