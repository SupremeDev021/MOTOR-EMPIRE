"use client";
import { Sparkles, Clock3 } from "lucide-react";
import type { Game, Action } from "@/game/engine";
import type { Car } from "@/game/catalog";
import { CARE_SERVICES, careQuote } from "@/game/v2/care";
import { money } from "@/game/config";
export default function CareServices({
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
  return (
    <section className="care-services">
      <span className="eyebrow">ESTÉTICA AUTOMOTIVA</span>
      <h3>Prepare para apresentar.</h3>
      <p>
        Serviços de acabamento com preço fechado. Danos e defeitos exigem
        diagnóstico e reparo abaixo.
      </p>
      {Object.entries(CARE_SERVICES).map(([id, s]) => {
        let reason = "";
        try {
          careQuote(car, id);
        } catch (e) {
          reason = (e as Error).message;
        }
        return (
          <article className="care-card" key={id}>
            <Sparkles size={20} />
            <div>
              <strong>{s.name}</strong>
              <p>{s.description}</p>
              <small>
                <Clock3 size={12} /> {s.ms / 1000}s · cobrança ao contratar
              </small>
              {reason && <small>{reason}</small>}
            </div>
            <button
              className="button care-price"
              disabled={busy || !!reason || g.cash < s.cost}
              aria-label={`Contratar ${s.name}`}
              onClick={() =>
                run({ type: "care-service", carId: car.id, choice: id })
              }
            >
              {money(s.cost)}
            </button>
          </article>
        );
      })}
    </section>
  );
}
