"use client";
import CareServices from "../fusion/CareServices";
import { useState } from "react";
import type { Game, Action } from "@/game/engine";
import { modelOf } from "@/game/catalog";
import WorkshopPanel from "./WorkshopPanel";
export default function WorkshopHub({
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
    ["garage", "repair", "listed", "transit"].includes(c.status),
  );
  const car = owned.find((c) => c.id === id) ?? owned[0];
  return (
    <section className="panel">
      <h2>Diagnóstico antes do reparo.</h2>
      <p>
        Selecione um veículo para examinar motor, câmbio, suspensão, elétrica,
        segurança e danos físicos. Serviços cobram peças e mão de obra da mesma
        carteira.
      </p>
      {!car ? (
        <p>
          Sua oficina está vazia. Você também pode contratar vistoria antes da
          compra nos detalhes do marketplace.
        </p>
      ) : (
        <>
          <label className="input-label">
            Veículo na oficina
            <select value={car.id} onChange={(e) => setId(e.target.value)}>
              {owned.map((c) => (
                <option key={c.id} value={c.id}>
                  {modelOf(c).brand} {modelOf(c).name} · {c.id} · {c.status}
                </option>
              ))}
            </select>
          </label>
          <CareServices g={g} car={car} busy={busy} run={run} />
          <WorkshopPanel key={car.id} g={g} car={car} busy={busy} run={run} />
        </>
      )}
    </section>
  );
}
