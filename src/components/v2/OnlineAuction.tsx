"use client";
/* eslint-disable @next/next/no-img-element */
import { gameFetch } from "@/services/game-transport";
import { useEffect, useState } from "react";
import type { RoomView } from "@/server/rooms";
import { modelOf } from "@/game/catalog";
import { V2_RULES } from "@/game/v2/rules";
import { money } from "@/game/config";
export default function OnlineAuction({
  refresh,
}: {
  refresh: () => Promise<void>;
}) {
  const [room, setRoom] = useState<RoomView | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [agree, setAgree] = useState(false),
    [now, setNow] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await gameFetch("/api/auction-room", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw Error(data.error);
        if (active) {
          setRoom(data);
          setNow(Date.now());
        }
      } catch (e) {
        if (active) setError((e as Error).message);
      }
    }
    void load();
    const timer = setInterval(load, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  async function action(type: "join" | "bid" | "leave") {
    if (!room || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await gameFetch("/api/auction-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          accepted: agree,
          key: crypto.randomUUID(),
          revision: room.revision,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      setRoom(data);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!room)
    return (
      <section className="panel">
        <h2>Conectando à sala online…</h2>
        {error && <p role="alert">{error}</p>}
      </section>
    );
  return (
    <div className="online-auction">
      <div className="auction-layout">
        <section className="panel">
          <span className="eyebrow">
            JOGADORES DA SALA / ATUALIZAÇÃO A CADA 2s
          </span>
          <h2>
            {modelOf(room.car).brand} {modelOf(room.car).name}
          </h2>
          <img
            src={modelOf(room.car).image}
            alt="Ilustração do lote compartilhado"
          />
          <p>
            Sala compartilhada exclusivamente por jogadores conectados a este
            servidor.
          </p>
          <h3>{room.online.length} membro(s) online</h3>
          {room.online.map((p) => (
            <p key={p.id}>
              {p.name} · {p.joined ? "habilitado com caução" : "visitante"}
            </p>
          ))}
          <p className="muted">
            A lista mostra as sessões com presença recente nesta sala. Confira o
            edital e os custos antes de participar.
          </p>
        </section>
        <section className="panel auction-bids">
          <h2>{room.closed ? "Sala encerrada" : "Disputa ao vivo"}</h2>
          <div className="auction-clock">
            {room.closed
              ? "Encerrado"
              : `${Math.max(0, Math.ceil((room.ends - now) / 1000))}s`}
          </div>
          <strong className="big-money">{money(room.bid)}</strong>
          <p>Líder: {room.leader ?? "sem lances"}</p>
          <p>
            Comissão {room.feePercent}% · Transporte {money(room.transport)} ·
            Documentação {money(room.documents)}.
          </p>
          <p>
            Caução reembolsável: {money(room.deposit)}. Total da próxima
            arrematação: <strong>{money(room.totalNext)}</strong>. O transporte
            é iniciado automaticamente após liquidação, como previsto neste
            edital.
          </p>
          {!room.closed && !room.joined && (
            <>
              <label className="v2-checkbox">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />{" "}
                Aceito caução, comissão, custos, reserva de vaga, transporte
                automático e prorrogação até {room.timing.extension / 1000}s nos
                últimos {room.timing.antiSnipe / 1000}s (máximo{" "}
                {room.timing.maximum / 1000}
                segundos por lote).
              </label>
              <button
                className="button primary"
                disabled={busy || !agree}
                onClick={() => action("join")}
              >
                Habilitar participação online
              </button>
            </>
          )}
          {room.joined && !room.closed && (
            <>
              <button
                className="button primary"
                disabled={busy || room.leading}
                onClick={() => action("bid")}
              >
                {room.leading
                  ? "Você lidera"
                  : `Lance online de ${money(room.nextBid)}`}
              </button>
              <button
                className="button subtle"
                disabled={busy || room.leading}
                onClick={() => action("leave")}
              >
                Sair e liberar caução
              </button>
            </>
          )}
          {room.closed && (
            <p>
              Liquidação e devoluções registradas. Confira contrato e garagem no
              ME Bank. Uma nova sala será aberta após{" "}
              {V2_RULES.roomCooldownMs / 1000} segundos.
            </p>
          )}
          {error && (
            <p role="alert" className="inline-error">
              {error}
            </p>
          )}
        </section>
      </div>
      <section className="panel">
        <h2>Histórico da sala compartilhada</h2>
        {room.history.map((e, i) => (
          <p key={i}>
            {new Date(e.at).toLocaleTimeString("pt-BR")} · {e.text}
          </p>
        ))}
      </section>
    </div>
  );
}
