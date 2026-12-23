"use client";
import ServiceProgress from "../ServiceProgress";
import { useState } from "react";
import { Wrench, ScanLine, ShieldAlert } from "lucide-react";
import type { Car } from "@/game/catalog";
import type { Game, Action } from "@/game/engine";
import { modelOf } from "@/game/catalog";
import { COMPONENT_GROUPS } from "@/game/v2/vehicles";
import { PART_QUALITIES, Quality, V2_RULES } from "@/game/v2/rules";
import {
  repairDuration,
  diagnosisDuration,
  durationLabel,
} from "@/game/v2/timing";
import { staffLevel } from "@/game/v2/rules";
import { money } from "@/game/config";
export default function WorkshopPanel({
  g,
  car,
  busy,
  run,
}: {
  g: Game;
  car: Car;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
}) {
  const [group, setGroup] = useState("motor"),
    [quality, setQuality] = useState<Quality>("aftermarket"),
    [selected, setSelected] = useState<string[]>([]);
  const components =
    car.components?.filter((c) => group === "all" || c.group === group) ?? [];
  const eligible = (car.components ?? []).filter(
    (p) =>
      p.diagnosed &&
      p.repairable &&
      p.condition < PART_QUALITIES[quality].condition,
  );
  const parts = car.components?.filter((c) => selected.includes(c.id)) ?? [];
  const cost = parts.reduce(
    (sum, p) =>
      sum + Math.ceil((p.baseCost * PART_QUALITIES[quality].cost) / 100),
    0,
  );
  const appraiser = staffLevel(g.simulation.company.employees, "appraiser");
  const diagnosisDiscount = appraiser
    ? 1 - Math.min(0.4, 0.15 + appraiser * 0.05)
    : 1;
  const working = !!car.jobs?.length;
  const model = modelOf(car);
  return (
    <section className="workshop-panel">
      <div className="v2-section-title">
        <Wrench />
        <div>
          <span className="eyebrow">OFICINA / ME CHECK</span>
          <h2>
            {model.brand} {model.name}
          </h2>
        </div>
      </div>
      <p>
        Confira cada sistema antes de investir. O diagnóstico revela os
        problemas; selecione os reparos, compare o custo e acompanhe o prazo do
        serviço.
      </p>
      {car.damageClass && car.damageClass !== "normal" && (
        <div className="damage-warning">
          <ShieldAlert />
          <div>
            <strong>
              Origem:{" "}
              {car.damageClass === "media"
                ? "média monta"
                : car.damageClass === "grande"
                  ? "grande monta"
                  : "pequena monta"}{" "}
              virtual
            </strong>
            <p>
              {car.damageClass === "grande"
                ? "Veículo restrito a peças/descarte virtual; danos estruturais podem ser irreparáveis."
                : "Componentes estruturais e de segurança precisam de diagnóstico e recuperação. Há desvalorização permanente."}{" "}
              Classificação fictícia, sem valor jurídico.
            </p>
          </div>
        </div>
      )}
      <div
        className="vehicle-diagram"
        aria-label="Mapa selecionável dos sistemas do veículo"
      >
        <svg
          viewBox="0 0 420 230"
          role="img"
          aria-label="Vista superior de um veículo"
        >
          <path
            d="M105 45 Q110 20 145 18 H275 Q310 20 315 45 L330 190 Q325 213 290 215 H130 Q95 213 90 190Z"
            fill="#17372d"
            stroke="#6caa8a"
            strokeWidth="3"
          />
          <path d="M130 65H290L278 125H142Z" fill="#254c4b" stroke="#6caa8a" />
          <path d="M140 139H280L290 184H130Z" fill="#254c4b" />
          <path
            d="M90 55H105V95H85Z M315 55H330V95H315Z M85 155H100V193H85Z M320 155H335V193H320Z"
            fill="#050c0a"
            stroke="#678675"
          />
        </svg>
        <div className="diagram-buttons">
          {["all", ...COMPONENT_GROUPS].map((key) => (
            <button
              className={group === key ? "selected" : ""}
              onClick={() => {
                setGroup(key);
                setSelected([]);
              }}
              key={key}
            >
              {key === "all"
                ? "Todos os sistemas"
                : key === "cambio"
                  ? "Câmbio"
                  : key === "suspensao"
                    ? "Suspensão"
                    : key === "seguranca"
                      ? "Segurança"
                      : key === "eletrica"
                        ? "Elétrica"
                        : key === "carroceria"
                          ? "Danos físicos"
                          : key === "estrutura"
                            ? "Estrutura"
                            : "Motor"}
            </button>
          ))}
        </div>
      </div>
      <div className="diagnosis-controls">
        <button
          className="button subtle"
          disabled={
            busy || working || !["market", "garage"].includes(car.status)
          }
          onClick={() =>
            run({ type: "diagnose", carId: car.id, choice: group })
          }
        >
          <ScanLine size={17} /> Diagnosticar{" "}
          {group === "all" ? "todos os sistemas" : group} ·{" "}
          {money(
            Math.ceil(
              V2_RULES.diagnosisCost *
                (group === "all" ? 5 : 1) *
                diagnosisDiscount,
            ),
          )}
        </button>
        <button
          className="button subtle"
          disabled={
            busy || working || !["market", "garage"].includes(car.status)
          }
          onClick={() =>
            run({ type: "diagnose", carId: car.id, choice: "all" })
          }
        >
          Diagnosticar todas as peças ·{" "}
          {money(Math.ceil(V2_RULES.diagnosisCost * 5 * diagnosisDiscount))}
        </button>
      </div>
      <p className="muted">
        Diagnóstico do sistema: {durationLabel(diagnosisDuration(false))}. Laudo
        de todos os sistemas: {durationLabel(diagnosisDuration(true))}.
      </p>
      {car.jobs?.map((j) => (
        <div className="panel" key={j.id}>
          <strong>
            {j.kind === "diagnosis"
              ? "Diagnóstico"
              : j.kind === "care"
                ? "Estética"
                : "Reparo"}{" "}
            em andamento
          </strong>
          <p>
            Conclusão no servidor:{" "}
            {new Date(j.ends).toLocaleTimeString("pt-BR")}. Custo contratado{" "}
            {money(j.cost)}.
          </p>
          <ServiceProgress started={j.started} ends={j.ends} />
        </div>
      ))}
      <div className="hero-actions">
        <button
          className="button subtle"
          disabled={
            busy || working || car.status !== "garage" || !eligible.length
          }
          onClick={() => {
            setGroup("all");
            setSelected(eligible.map((p) => p.id));
          }}
        >
          Selecionar todas as peças reparáveis ({eligible.length})
        </button>
        <button
          className="text-button"
          disabled={!selected.length}
          onClick={() => setSelected([])}
        >
          Limpar seleção
        </button>
      </div>
      <div className="component-list">
        {components.map((p) => (
          <article className="component-row" key={p.id}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(p.id)}
                disabled={
                  busy ||
                  working ||
                  car.status !== "garage" ||
                  !p.diagnosed ||
                  !p.repairable ||
                  p.condition >= PART_QUALITIES[quality].condition
                }
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, p.id]
                      : selected.filter((x) => x !== p.id),
                  )
                }
              />
              <span>
                <strong>{p.label}</strong>
                <small>
                  {p.diagnosed
                    ? `${p.condition}% · ${p.defect} · ${p.severity}`
                    : "Não diagnosticado • condição e custo desconhecidos"}
                </small>
                {p.diagnosed && p.warrantyUntil !== undefined && (
                  <small>
                    Garantia virtual até o dia econômico {p.warrantyUntil}
                  </small>
                )}
              </span>
            </label>
            <span>
              {p.diagnosed
                ? p.repairable
                  ? money(
                      Math.ceil(
                        (p.baseCost * PART_QUALITIES[quality].cost) / 100,
                      ),
                    )
                  : "Irreparável"
                : "Diagnóstico necessário"}
            </span>
          </article>
        ))}
      </div>
      <div className="repair-quote">
        <label className="input-label">
          Qualidade das peças
          <select
            value={quality}
            onChange={(e) => {
              setQuality(e.target.value as Quality);
              setSelected([]);
            }}
          >
            {Object.entries(PART_QUALITIES).map(([key, q]) => (
              <option value={key} key={key}>
                {q.label} · condição {q.condition}% · garantia {q.warranty} dias
              </option>
            ))}
          </select>
        </label>
        <p>
          Peças + mão de obra: <strong>{money(cost)}</strong>. Prazo:{" "}
          {durationLabel(
            repairDuration(
              parts,
              staffLevel(g.simulation.company.employees, "mechanic"),
            ),
          )}
          . Cada sistema tem seu tempo; a equipe reduz o prazo dentro do limite
          de 1 a 5 minutos.
        </p>
        <button
          className="button primary full"
          disabled={busy || working || car.status !== "garage" || !parts.length}
          onClick={async () => {
            if (
              await run({
                type: "repair-components",
                carId: car.id,
                componentIds: selected,
                choice: quality,
              })
            )
              setSelected([]);
          }}
        >
          Contratar reparos selecionados
        </button>
      </div>
      {car.damageClass === "grande" && (
        <button
          className="button subtle full"
          disabled={
            busy ||
            car.status !== "garage" ||
            !!car.loanLien ||
            !!car.auctionLien
          }
          onClick={() => run({ type: "scrap", carId: car.id })}
        >
          Destinar a peças/descarte virtual · recebe{" "}
          {money(Math.floor(car.market * 0.35))}
        </button>
      )}
      <details>
        <summary>Histórico ME Check e vínculos</summary>
        {car.history.map((h, i) => (
          <p key={i}>{h}</p>
        ))}
        <p>
          Garantia bancária: {car.loanLien ?? "nenhuma"} · Penhor de leilão:{" "}
          {car.auctionLien ?? "nenhum"}.
        </p>
      </details>
    </section>
  );
}
