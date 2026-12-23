"use client";
import { useState } from "react";
import type { Game, Action } from "@/game/engine";
import { modelOf } from "@/game/catalog";
import RegistryPanel from "./RegistryPanel";
export default function DispatcherDesk({
  g,
  busy,
  run,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
}) {
  const [id, setId] = useState("");
  const owned = g.cars.filter((c) =>
    ["garage", "repair", "listed"].includes(c.status),
  );
  const selected = owned.find((c) => c.id === id);
  return (
    <>
      <section className="panel">
        <span className="eyebrow">DOCUMENTAÇÃO E REGULARIZAÇÃO</span>
        <h2>Lígia · ME Despachante</h2>
        <p>
          Consulte a placa e contrate o protocolo de regularização. Débitos e
          serviço são pagos na contratação; a liberação ocorre no prazo de 1 a 5
          minutos. Origem de leilão, sinistro e garantias próprias não
          desaparecem.
        </p>
        <label className="input-label">
          Veículo do despachante
          <select value={id} onChange={(e) => setId(e.target.value)}>
            <option value="">Consultar uma placa</option>
            {owned.map((c) => (
              <option value={c.id} key={c.id}>
                {modelOf(c).brand} {modelOf(c).name} · {c.registry?.plate}
                {c.documentationJob ? " · em atendimento" : ""}
              </option>
            ))}
          </select>
        </label>
      </section>
      <RegistryPanel key={id} game={g} car={selected} busy={busy} run={run} />
    </>
  );
}
