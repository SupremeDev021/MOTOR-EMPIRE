"use client";
import { ShieldCheck } from "lucide-react";
import type { Car } from "@/game/catalog";
import { money, RULES } from "@/game/config";
export default function GuidedOffer({
  car,
  buying,
  cash,
  value,
  min,
  max,
  onChange,
}: {
  car: Car;
  buying: boolean;
  cash: number;
  value: number | null;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const valid = value !== null && value >= min && value <= max;
  const ratio = Math.round(
    ((value ?? min) / (buying ? car.price : (car.asking ?? car.market))) * 100,
  );
  const cost = valid
    ? buying
      ? value + RULES.transferFee
      : value - Math.ceil((value * RULES.saleFee) / 100)
    : 0;
  return (
    <aside className="guided-offer">
      <div className="guided-heading">
        <span>
          <ShieldCheck size={16} /> NEGOCIAÇÃO GUIADA
        </span>
        <b>
          {ratio}% <small>do pedido</small>
        </b>
      </div>
      <output className="proposal-value" aria-label="Valor da proposta">
        {money(value ?? min)}
      </output>
      <label htmlFor="offer-slider">Ajustar valor da proposta</label>
      <input
        id="offer-slider"
        aria-label="Ajustar valor da proposta"
        type="range"
        aria-valuetext={money(value ?? min)}
        min={min}
        max={Math.max(min, max)}
        step={1}
        value={Math.max(min, Math.min(max, value ?? min))}
        disabled={max < min}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="slider-labels">
        <span>{money(min)}</span>
        <span>{money(Math.max(min, max))}</span>
      </div>
      <dl>
        <div>
          <dt>
            {buying
              ? "Total com transferência"
              : "Recebimento após taxa de venda"}
          </dt>
          <dd>{valid ? money(cost) : "Ajuste a proposta"}</dd>
        </div>
        <div>
          <dt>
            {buying ? "Saldo após aceite" : "Resultado estimado se aceita"}
          </dt>
          <dd>
            {valid
              ? money(buying ? cash - cost : cost - car.cost - car.expenses)
              : "—"}
          </dd>
        </div>
      </dl>
      <small>
        O percentual compara sua proposta ao pedido. O aceite depende do
        orçamento e das regras do comprador; não representa probabilidade de
        sucesso.
      </small>
    </aside>
  );
}
