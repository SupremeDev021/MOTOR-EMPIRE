"use client";
import { useEffect, useState } from "react";
export default function ServiceProgress({
  started,
  ends,
}: {
  started?: number;
  ends: number;
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds =
    now === null ? null : Math.max(0, Math.ceil((ends - now) / 1000));
  const total = started === undefined ? undefined : Math.max(1, ends - started);
  const elapsed =
    total === undefined || now === null
      ? undefined
      : Math.max(0, Math.min(total, now - started!));
  return (
    <div className="service-progress">
      <progress aria-label="Progresso do serviço" max={total} value={elapsed} />
      <small>
        {seconds === null
          ? "Prazo contratado em andamento"
          : seconds === 0
            ? "Aguardando confirmação da conclusão"
            : `Faltam ${Math.floor(seconds / 60)}min ${String(seconds % 60).padStart(2, "0")}s`}
      </small>
    </div>
  );
}
