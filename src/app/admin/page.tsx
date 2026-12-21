"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { getSupabase } from "@/services/supabase";
import { money } from "@/game/config";
type Summary = {
  players: number;
  circulation: number;
  settings: { startingCash: number; transferFee: number };
};
export default function Admin() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const client = getSupabase();
  async function load() {
    if (!client) return;
    setBusy(true);
    const { data, error } = await client.rpc("admin_summary");
    setMessage(
      error ? error.message : "Acesso administrativo validado pelo banco.",
    );
    setSummary(error ? null : data);
    setBusy(false);
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!client) return;
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { error } = await client.rpc("admin_set_economy", {
      new_settings: {
        startingCash: Math.round(Number(f.get("initial")) * 100),
        transferFee: summary!.settings.transferFee,
      },
    });
    setMessage(
      error
        ? error.message
        : "Configuração registrada com auditoria. O saldo de contas existentes não foi alterado.",
    );
    setBusy(false);
  }
  return (
    <main className="legal">
      <Brand />
      <span className="eyebrow">ADMINISTRAÇÃO / ACESSO RESTRITO</span>
      <h1>Central do operador.</h1>
      <p>
        O banco valida o papel de administrador em cada operação. O modo
        demonstração não concede acesso administrativo.
      </p>
      {!client ? (
        <div className="panel">
          <h2>Supabase não configurado</h2>
          <p>
            Aplique as migrations e atribua o primeiro administrador pelo SQL
            Editor com o UUID de uma conta confirmada. Não há senha
            administrativa fixa.
          </p>
        </div>
      ) : (
        <>
          <Link className="text-button" href="/conta">
            Entrar com uma conta ↗
          </Link>
          <button className="button subtle" onClick={load} disabled={busy}>
            Validar acesso administrativo
          </button>
          {summary && (
            <section className="panel">
              <h2>Economia persistente</h2>
              <p>
                {summary.players} jogadores · {money(summary.circulation)}{" "}
                virtuais em circulação
              </p>
              <form onSubmit={save}>
                <label className="input-label">
                  Capital para novas contas (R$)
                  <input
                    name="initial"
                    type="number"
                    min="0"
                    max="1000000"
                    step=".01"
                    defaultValue={summary.settings.startingCash / 100}
                    required
                  />
                </label>
                <button className="button primary" disabled={busy}>
                  Salvar com registro de auditoria
                </button>
              </form>
              <p>
                Esta configuração afeta novas contas persistentes. A
                demonstração usa regras independentes. Taxa de transferência da
                RPC permanece em R$ 250 nesta fundação.
              </p>
            </section>
          )}
        </>
      )}
      <p role="status">{message}</p>
      <p>
        Suspensões, edição de catálogo, moderação, planos e painéis avançados
        ainda estão no roadmap.
      </p>
    </main>
  );
}
