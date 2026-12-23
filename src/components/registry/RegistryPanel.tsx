"use client";
import { documentationQuote } from "@/game/registry-service";
import { durationLabel } from "@/game/v2/timing";
import ServiceProgress from "../ServiceProgress";
import { useState } from "react";
import type { Game, Action } from "@/game/engine";
import { modelOf, type Car } from "@/game/catalog";
import { money } from "@/game/config";
import { loanDebt } from "@/game/v2/bank";
import {
  normalizePlate,
  validPlate,
  registryBlocked,
  REGISTRY_QUERY_COST,
} from "@/game/registry-record";
export default function RegistryPanel({
  game,
  car,
  busy,
  run,
}: {
  game: Game;
  car?: Car;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
}) {
  const [plate, setPlate] = useState("");
  const [selected, setSelected] = useState("");
  const [consent, setConsent] = useState(false);
  const cars = [...game.cars, game.auction.car];
  const vehicle = car ?? cars.find((c) => c.registry?.plate === selected);
  const r = vehicle?.registry;
  const loan = game.simulation.loans.find((l) => l.id === vehicle?.loanLien);
  const quote = vehicle && r?.checked ? documentationQuote(vehicle) : undefined;
  const total = quote?.total ?? 0;
  return (
    <section className="registry-panel panel" aria-label="Relatório ME Check">
      <span className="eyebrow">ME CHECK • CADASTRO VEICULAR DO JOGO</span>
      {!car && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (validPlate(plate)) {
              setSelected(normalizePlate(plate));
              setConsent(false);
              await run({ type: "plate-query", choice: normalizePlate(plate) });
            }
          }}
        >
          <label className="input-label">
            Placa do veículo
            <input
              value={plate}
              maxLength={8}
              autoComplete="off"
              spellCheck={false}
              pattern="[A-Za-z]{3}-?[0-9][A-Za-z0-9][0-9]{2}"
              placeholder="ABC1D23"
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              required
            />
          </label>
          <p>
            Encontre a placa nos detalhes do veículo. Primeira consulta:{" "}
            {money(REGISTRY_QUERY_COST)}. Reconsultas sem custo nesta partida.
          </p>
          <button
            className="button primary"
            disabled={busy || !validPlate(plate)}
          >
            Consultar placa
          </button>
        </form>
      )}
      {vehicle?.documentationJob && (
        <div className="panel">
          <h3>ME Despachante · protocolo em andamento</h3>
          <p>
            Débitos reservados e serviço contratado. Conclusão prevista:{" "}
            {new Date(vehicle.documentationJob.ends).toLocaleTimeString(
              "pt-BR",
            )}
            . Restrições permanecem até a conclusão.
          </p>
          <ServiceProgress
            started={vehicle.documentationJob.started}
            ends={vehicle.documentationJob.ends}
          />
        </div>
      )}
      {vehicle && (
        <>
          <h3>
            {modelOf(vehicle).brand} {modelOf(vehicle).name} • {vehicle.year}
          </h3>
          <strong className="registry-plate">
            {r?.plate ?? "Cadastro em processamento"}
          </strong>
          {!r?.checked ? (
            <>
              <p>
                Verifique débitos e restrições antes de negociar. Obrigações
                reduzem a Tabela ME e impedem a revenda enquanto estiverem
                pendentes.
              </p>
              <button
                className="button subtle"
                disabled={busy || !r}
                onClick={() => run({ type: "plate-query", carId: vehicle.id })}
              >
                Consultar cadastro • {money(REGISTRY_QUERY_COST)}
              </button>
            </>
          ) : (
            <>
              <p>
                Registro da partida • atualizado com a situação atual do
                veículo.
              </p>
              <dl className="detail-grid">
                <div>
                  <dt>IPVA / tributos</dt>
                  <dd>{money(r.taxes)}</dd>
                </div>
                <div>
                  <dt>Licenciamento</dt>
                  <dd>{money(r.licensing)}</dd>
                </div>
                <div>
                  <dt>Financiamento anterior</dt>
                  <dd>{money(r.financing)}</dd>
                </div>
                <div>
                  <dt>Busca e apreensão do banco</dt>
                  <dd>{r.bankSearch ? "Restrição ativa" : "Sem restrição"}</dd>
                </div>
                <div>
                  <dt>Taxa de liberação</dt>
                  <dd>{money(r.bankSearch ? r.releaseFee : 0)}</dd>
                </div>
                <div>
                  <dt>Débitos + serviço do despachante</dt>
                  <dd>{money(total)}</dd>
                </div>
                <div>
                  <dt>Tabela ME após desvalorização</dt>
                  <dd>{money(vehicle.market)}</dd>
                </div>
                <div>
                  <dt>Documentação / origem</dt>
                  <dd>
                    {vehicle.documents} • {vehicle.origin}
                  </dd>
                </div>
              </dl>
              <h4>Multas</h4>
              {r.fines.length ? (
                r.fines.map((f) => (
                  <p key={f.id}>
                    {f.description} • {money(f.amount)} •{" "}
                    {f.paid ? "Quitada" : "Pendente"}
                  </p>
                ))
              ) : (
                <p>Nenhuma multa registrada.</p>
              )}
              {loan && (
                <p className="inline-error">
                  Garantia ativa no ME Bank: {money(loanDebt(loan))}. Quite o
                  contrato no banco para liberar o veículo.
                </p>
              )}
              {vehicle.auctionLien && (
                <p className="inline-error">
                  Bem penhorado como caução de leilão. Liberação conforme o
                  contrato do pregão.
                </p>
              )}
              {r.bankHistory && <p>{r.bankHistory}</p>}
              {vehicle.damageClass && vehicle.damageClass !== "normal" && (
                <p>
                  Sinistro:{" "}
                  {vehicle.damageClass === "media"
                    ? "média monta"
                    : vehicle.damageClass === "grande"
                      ? "grande monta"
                      : "pequena monta"}
                  . Reparos e restrições estruturais são tratados na oficina;
                  quitar débitos preserva a origem.
                </p>
              )}
              {vehicle.status === "garage" &&
                !vehicle.documentationJob &&
                registryBlocked(vehicle) &&
                !vehicle.loanLien &&
                !vehicle.auctionLien && (
                  <>
                    <label className="registry-consent">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                      />
                      Autorizo contratar o despachante por {money(total)}{" "}
                      (débitos + {money(quote?.fee ?? 0)} de serviço). Prazo:{" "}
                      {durationLabel(quote?.duration ?? 60000)}.
                    </label>
                    <button
                      className="button primary"
                      disabled={busy || !consent || game.cash < total}
                      onClick={() =>
                        run({
                          type: "regularize-vehicle",
                          carId: vehicle.id,
                          choice: "accept",
                        })
                      }
                    >
                      Contratar despachante • {money(total)}
                    </button>
                  </>
                )}
              <p className="muted">
                Despesas de regularização entram no custo do ativo. Os valores
                da compra e da transferência são cobrados separadamente.
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
