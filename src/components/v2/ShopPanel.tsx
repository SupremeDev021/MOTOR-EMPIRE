"use client";
import { FormEvent } from "react";
import { Building2, Users, TrendingUp } from "lucide-react";
import type { Game, Action } from "@/game/engine";
import { EMPLOYEES, PREMISES, V2_RULES } from "@/game/v2/rules";
import { dailyCost } from "@/game/v2/shop";
import { money } from "@/game/config";
export default function ShopPanel({
  g,
  busy,
  run,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
}) {
  const c = g.simulation.company;
  const index = PREMISES.findIndex((p) => p.id === c.premise);
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void run({
      type: "shop-settings",
      settings: {
        name: String(f.get("name")),
        city: String(f.get("city")),
        specialty: String(f.get("specialty")),
        accent: String(f.get("accent")),
        targetMargin: Number(f.get("margin")),
        discountLimit: Number(f.get("discount")),
        marketing: Number(f.get("marketing")),
      },
    });
  }
  return (
    <div className="v2-panel">
      <section className={`shop-hero accent-${c.accent}`}>
        <Building2 size={42} />
        <div>
          <span className="eyebrow">MINHA LOJA / {PREMISES[index]?.name}</span>
          <h2>{c.name}</h2>
          <p>
            {c.city} · Especialidade: {c.specialty} · Reputação{" "}
            {g.simulation.reputation}/100
          </p>
        </div>
        <span className="shop-monogram">
          {c.name.slice(0, 2).toUpperCase()}
        </span>
      </section>
      <div className="stats-grid">
        {[
          [
            "Capacidade",
            `${g.cars.filter((c) => ["garage", "listed", "repair", "transit"].includes(c.status)).length}/${g.capacity}`,
          ],
          ["Faturamento", money(g.simulation.revenue)],
          ["Despesa por dia", money(dailyCost(g))],
          ["Equipe", `${c.employees.length}/5`],
        ].map(([label, value]) => (
          <div className="stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="v2-columns">
        <form className="panel" onSubmit={save}>
          <h2>Identidade e política comercial</h2>
          <label className="input-label">
            Nome da loja
            <input
              name="name"
              defaultValue={c.name}
              minLength={2}
              maxLength={40}
              required
            />
          </label>
          <div className="v2-form-row">
            <label className="input-label">
              Localização
              <select name="city" defaultValue={c.city}>
                {["Curitiba", "São Paulo", "Belo Horizonte"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="input-label">
              Especialização
              <select name="specialty" defaultValue={c.specialty}>
                {["Populares", "SUVs", "Recuperação", "Colecionáveis"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          <label className="input-label">
            Identidade visual
            <select name="accent" defaultValue={c.accent}>
              <option value="emerald">Esmeralda</option>
              <option value="gold">Dourado</option>
              <option value="blue">Azul</option>
            </select>
          </label>
          <div className="v2-form-row">
            <label className="input-label">
              Margem desejada (%)
              <input
                name="margin"
                type="number"
                min="3"
                max="35"
                defaultValue={c.targetMargin}
              />
            </label>
            <label className="input-label">
              Diretriz de desconto (%)
              <input
                name="discount"
                type="number"
                min="0"
                max="15"
                defaultValue={c.discountLimit}
              />
            </label>
          </div>
          <label className="input-label">
            Marketing por dia econômico
            <select name="marketing" defaultValue={c.marketing}>
              <option value="0">Sem campanha</option>
              <option value="5000">Campanha local · R$ 50/dia</option>
              <option value="15000">Campanha regional · R$ 150/dia</option>
            </select>
          </label>
          <p className="muted">
            A margem define a sugestão de anúncio e não garante venda. Cidade,
            especialização e marketing influenciam compradores. Descontos
            manuais continuam sob sua decisão; automação de funcionários ainda
            não está habilitada.
          </p>
          <button className="button primary" disabled={busy}>
            Salvar configurações da loja
          </button>
        </form>
        <section className="panel">
          <h2>Custos e estrutura</h2>
          <dl className="financial-dl">
            <div>
              <dt>Imóvel e serviços</dt>
              <dd>{money(PREMISES[index]?.daily ?? 0)}/dia</dd>
            </div>
            <div>
              <dt>Estoque</dt>
              <dd>{money(V2_RULES.stockDaily)}/veículo/dia</dd>
            </div>
            <div>
              <dt>Salários</dt>
              <dd>
                {money(c.employees.reduce((s, e) => s + e.salary, 0))}/dia
              </dd>
            </div>
            <div>
              <dt>Marketing</dt>
              <dd>{money(c.marketing)}/dia</dd>
            </div>
          </dl>
          <p>
            As contas surgem no ME Bank a cada dia econômico de 10 minutos
            reais. Valores não são descontados silenciosamente.
          </p>
          {PREMISES[index + 1] ? (
            <div className="premise-card">
              <Building2 />
              <h3>Próximo endereço: {PREMISES[index + 1].name}</h3>
              <p>
                Entrada/aquisição {money(PREMISES[index + 1].cost)} ·{" "}
                {PREMISES[index + 1].capacity} vagas · custo diário{" "}
                {money(PREMISES[index + 1].daily)}.
              </p>
              <button
                className="button subtle"
                disabled={busy}
                onClick={() =>
                  run({ type: "lease-premise", choice: PREMISES[index + 1].id })
                }
              >
                Contratar próximo imóvel
              </button>
            </div>
          ) : (
            <p>Maior imóvel desta etapa alcançado.</p>
          )}
          <button
            className="button subtle"
            disabled={busy || g.capacity >= 20}
            onClick={() => run({ type: "upgrade" })}
          >
            Ampliar pátio +2 vagas · {money(500000)}
          </button>
          <p className="muted">
            Filiais, seguros e fachadas adicionais ainda não estão habilitados.
          </p>
        </section>
      </div>
      <section className="panel">
        <h2>
          <Users size={24} /> Equipe e folha de pagamento
        </h2>
        <div className="employee-grid">
          {Object.entries(EMPLOYEES).map(([key, e]) => (
            <article className="employee-card" key={key}>
              <span className="eyebrow">MINHA EQUIPE</span>
              <h3>{e.name}</h3>
              <p>{e.benefit}</p>
              <strong>{money(e.salary)}/dia econômico</strong>
              <p>
                Admissão: um salário. Rescisão: um salário. Não há compras ou
                despesas autônomas ilimitadas.
              </p>
              <button
                className="button subtle"
                disabled={busy || c.employees.length >= 5}
                onClick={() => run({ type: "hire", choice: key })}
              >
                Contratar {e.name.toLowerCase()}
              </button>
            </article>
          ))}
        </div>
        {c.employees.map((e) => (
          <article className="employee-row" key={e.id}>
            <div>
              <strong>
                {e.name} · nível {e.level}
              </strong>
              <p>
                {money(e.salary)}/dia ·{" "}
                {e.trained ? "Treinado" : "Treinamento disponível"}
              </p>
            </div>
            <button
              className="button subtle"
              disabled={busy || e.trained}
              onClick={() => run({ type: "train", choice: e.id })}
            >
              <TrendingUp size={14} /> Treinar · R$ 150
            </button>
            <button
              className="button subtle"
              disabled={busy}
              onClick={() => run({ type: "fire", choice: e.id })}
            >
              Demitir ({money(e.salary)})
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
