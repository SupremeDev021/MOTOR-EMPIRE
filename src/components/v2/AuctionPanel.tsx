"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { Gavel, ShieldAlert, Truck, FileText, Users } from "lucide-react";
import type { Game, Action } from "@/game/engine";
import { modelOf } from "@/game/catalog";
import { auctionTotal } from "@/game/v2/auctions";
import { V2_RULES } from "@/game/v2/rules";
import { RULES, money } from "@/game/config";
import { parseBRL, maskBRL } from "@/game/currency";
import OnlineAuction from "./OnlineAuction";
export default function AuctionPanel({
  g,
  busy,
  run,
  now,
  refresh,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
  now: number;
  refresh: () => Promise<void>;
}) {
  const [mode, setMode] = useState<"npc" | "online">("npc"),
    [agree, setAgree] = useState(false),
    [pledge, setPledge] = useState(""),
    [limit, setLimit] = useState("R$ 10.000,00");
  const a = g.auction;
  const next = a.bid + RULES.bidStep;
  const countdown = Math.max(
    0,
    Math.ceil((a.ends - (now || g.started)) / 1000),
  );
  return (
    <div className="v2-panel">
      <section className="auction-patio">
        <div>
          <span className="eyebrow">PÁTIO MOTOR EMPIRE / CASA VÉRTICE</span>
          <h2>Estude o lote. Defina seu limite.</h2>
          <p>Origem, vistoria, comissão e transporte fazem parte do negócio.</p>
        </div>
        <div>
          <span className="pill">
            {a.closed ? "PREGÃO ENCERRADO" : "PREGÃO ABERTO"}
          </span>
          <strong>
            {a.closed ? "Consulte o resultado" : `${countdown}s para encerrar`}
          </strong>
          <small>1 lote pessoal · horário do servidor</small>
        </div>
      </section>
      <div className="auction-mode">
        <button
          className={mode === "npc" ? "selected" : ""}
          onClick={() => setMode("npc")}
        >
          <Gavel size={18} /> Sala individual com NPCs
        </button>
        <button
          className={mode === "online" ? "selected" : ""}
          onClick={() => setMode("online")}
        >
          <Users size={18} /> Sala com membros online
        </button>
      </div>
      {mode === "online" ? (
        <OnlineAuction refresh={refresh} />
      ) : (
        <>
          <div className="auction-layout">
            <section className="auction-stage v2-auction">
              <span className="pill">
                CASA VÉRTICE /{" "}
                {a.closed
                  ? "ENCERRADO"
                  : a.joined
                    ? "AO VIVO • NPCs"
                    : "SALA DE ESPERA"}
              </span>
              <img
                src={modelOf(a.car).image}
                alt="Ilustração do veículo do lote"
              />
              <h2>
                {modelOf(a.car).brand} {modelOf(a.car).name}
              </h2>
              <p>
                {a.car.year} · {a.car.km.toLocaleString("pt-BR")} km ·{" "}
                {a.car.damageClass === "normal"
                  ? "Sem classificação de sinistro informada"
                  : `${a.car.damageClass === "media" ? "Média monta" : a.car.damageClass === "grande" ? "Grande monta" : "Pequena monta"} virtual`}
              </p>
              <div className="damage-warning">
                <ShieldAlert />
                <p>
                  Condição parcialmente desconhecida. Componentes foram
                  definidos antes da abertura. Não há lucro garantido. Origem e
                  eventuais restrições permanecem no ME Check.
                </p>
              </div>
              <button
                className="button subtle"
                disabled={
                  busy ||
                  a.closed ||
                  !!a.car.components?.every((p) => p.diagnosed)
                }
                onClick={() => run({ type: "auction-inspect" })}
              >
                Vistoria digital pré-leilão · R$ 300
              </button>
              {a.car.components?.every((p) => p.diagnosed) && (
                <details>
                  <summary>Laudo dos componentes e danos físicos</summary>
                  {a.car.components.map((p) => (
                    <p key={p.id}>
                      {p.group} / {p.label}: {p.condition}% · {p.defect} ·{" "}
                      {p.repairable ? "Recuperável" : "Irreparável"}
                    </p>
                  ))}
                </details>
              )}
              <div className="bidder-list">
                {a.npcs.map((n) => (
                  <div key={n.name}>
                    <span className="avatar">{n.name.slice(0, 1)}</span>
                    <span>
                      {n.name}
                      <small>NPC • {n.profile}</small>
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel auction-bids">
              <span className="eyebrow">EDITAL {a.id}</span>
              <h2>
                {a.closed ? "Resultado e contrato" : "Analise o custo total."}
              </h2>
              <div className="auction-clock">
                {a.closed ? "Encerrado" : `${countdown}s`}{" "}
                <small>relógio do servidor</small>
              </div>
              <small>LANCE ATUAL</small>
              <strong className="big-money">{money(a.bid)}</strong>
              <dl className="financial-dl">
                <div>
                  <dt>Comissão</dt>
                  <dd>{a.feePercent}%</dd>
                </div>
                <div>
                  <dt>Transporte / guincho</dt>
                  <dd>{money(a.transport)}</dd>
                </div>
                <div>
                  <dt>Documentação</dt>
                  <dd>{money(a.documents)}</dd>
                </div>
                <div>
                  <dt>Total no próximo lance</dt>
                  <dd>{money(auctionTotal(a, next))}</dd>
                </div>
                <div>
                  <dt>Reservado na sua carteira</dt>
                  <dd>{money(a.reserved)}</dd>
                </div>
              </dl>
              <p>
                Caução: {money(V2_RULES.auctionDeposit)}, devolvida sem
                obrigação ou aplicada ao pagamento; não é taxa adicional. A
                garantia de participação não substitui o saldo para arrematar.
              </p>
              {!a.joined && !a.closed && (
                <>
                  <label className="input-label">
                    Forma de caução
                    <select
                      value={pledge}
                      onChange={(e) => setPledge(e.target.value)}
                    >
                      <option value="">Dinheiro virtual</option>
                      {g.cars
                        .filter(
                          (c) =>
                            c.status === "garage" &&
                            !c.loanLien &&
                            !c.auctionLien &&
                            c.market * 0.5 >= V2_RULES.auctionDeposit,
                        )
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            Penhor: {modelOf(c).brand} {modelOf(c).name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="v2-checkbox">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                    />{" "}
                    Aceito o edital, comissão, transporte, documentação, penhor
                    e regras de retirada.
                  </label>
                  <button
                    className="button primary"
                    disabled={busy || !agree}
                    onClick={() =>
                      run({
                        type: "auction-join",
                        choice: "accept",
                        carId: pledge || undefined,
                      })
                    }
                  >
                    Entrar e prestar caução
                  </button>
                </>
              )}
              {a.joined && !a.closed && (
                <>
                  <button
                    className="button primary"
                    disabled={busy}
                    onClick={() => run({ type: "bid" })}
                  >
                    Dar lance de {money(next)} <Gavel size={18} />
                  </button>
                  <label className="input-label">
                    Limite de lance automático (R$)
                    <input
                      value={limit}
                      inputMode="decimal"
                      onChange={(e) => setLimit(maskBRL(e.target.value))}
                    />
                  </label>
                  <button
                    className="button subtle"
                    disabled={busy || !parseBRL(limit)}
                    onClick={() =>
                      run({ type: "auto-bid", amount: parseBRL(limit)! })
                    }
                  >
                    Ativar limite automático
                  </button>
                  <p className="muted">
                    O valor total do limite, incluindo custos, fica reservado. O
                    excesso é devolvido ao encerrar. Lance nos últimos 10
                    segundos prorroga 15 segundos, com limite de 5 minutos por
                    lote.
                  </p>
                  {a.leading && (
                    <p className="green">
                      Você lidera. Uma vaga da garagem está reservada.
                    </p>
                  )}
                  <button
                    className="text-button"
                    disabled={busy || a.leading}
                    onClick={() => run({ type: "leave-auction" })}
                  >
                    Sair e liberar caução (sem lance líder)
                  </button>
                </>
              )}
              {a.closed && (
                <>
                  {a.won ? (
                    <>
                      <p className="green">
                        Arrematação confirmada. Total{" "}
                        {money(auctionTotal(a, a.bid))}.
                      </p>
                      <button
                        className="button primary"
                        disabled={busy || a.collected}
                        onClick={() => run({ type: "collect-auction" })}
                      >
                        <Truck size={18} />
                        {a.collected
                          ? "Transporte solicitado"
                          : "Contratar transporte e retirar lote"}
                      </button>
                    </>
                  ) : (
                    <p>
                      Você não arrematou. Caução e reservas sem obrigação foram
                      liberadas.
                    </p>
                  )}
                  <button
                    className="button subtle"
                    disabled={busy || (a.won && !a.collected)}
                    onClick={() => {
                      setAgree(false);
                      void run({ type: "new-auction" });
                    }}
                  >
                    Abrir próximo lote
                  </button>
                </>
              )}
              <details>
                <summary>
                  <FileText size={14} /> Regulamento e custos
                </summary>
                <p>
                  Comissão e custos são cobrados somente na arrematação. Lances
                  válidos do líder não podem ser cancelados. Vagas e saldo são
                  reservados pelo servidor. Retirada usa transporte virtual e
                  pode levar 8 segundos. Defeitos conhecidos e desconhecidos
                  seguem com o veículo; veículos de grande monta ficam restritos
                  a peças. Caução por penhor bloqueia venda/crédito do bem e é
                  liberada ao encerrar. Orçamentos NPC são finitos, com
                  critérios de margem e risco.
                </p>
              </details>
            </section>
          </div>
          <section className="panel">
            <h2>Histórico oficial de lances</h2>
            <div className="auction-history">
              {a.history.slice(-30).map((h, i) => (
                <p key={i}>{h}</p>
              ))}
            </div>
          </section>
          {g.simulation.auctionContracts.map((c) => (
            <section className="panel" key={c.id}>
              <h3>Contrato de arrematação {c.id}</h3>
              <p>
                Lance {money(c.bid)} · Comissão {money(c.fee)} · Transporte{" "}
                {money(c.transport)} · Documentação {money(c.documents)} · Total{" "}
                {money(c.total)}
              </p>
              <small>
                Registrado em {new Date(c.at).toLocaleString("pt-BR")} · origem
                preservada no ME Check.
              </small>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
