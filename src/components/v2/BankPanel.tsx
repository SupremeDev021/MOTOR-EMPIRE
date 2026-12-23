"use client";
import { circulationBlocked } from "@/game/v2/vehicles";
import { useState } from "react";
import {
  Landmark,
  ShieldCheck,
  MessageCircle,
  ArrowUpRight,
  Wallet,
} from "lucide-react";
import type { Game, Action } from "@/game/engine";
import { creditLimit, debt, score, loanDebt, quoteLoan } from "@/game/v2/bank";
import { dailyCost } from "@/game/v2/shop";
import { V2_RULES } from "@/game/v2/rules";
import { money } from "@/game/config";
import { parseBRL, maskBRL } from "@/game/currency";
export default function BankPanel({
  g,
  busy,
  run,
}: {
  g: Game;
  busy: boolean;
  run: (a: Action) => Promise<boolean>;
}) {
  const [amount, setAmount] = useState("R$ 3.000,00"),
    [term, setTerm] = useState(3),
    [collateral, setCollateral] = useState(""),
    [agree, setAgree] = useState(false),
    [amortization, setAmortization] = useState("R$ 500,00");
  const principal = parseBRL(amount);
  let quote: ReturnType<typeof quoteLoan> | undefined,
    reason = "Digite um valor válido.";
  try {
    quote = quoteLoan(g, principal ?? 0, term, collateral || undefined);
  } catch (e) {
    reason = (e as Error).message;
  }
  const s = g.simulation;
  const assets = g.cars
    .filter((c) => ["garage", "repair", "listed", "transit"].includes(c.status))
    .reduce((sum, c) => sum + c.market, 0);
  const reserved = g.auction.reserved + (g.onlineReserved ?? 0);
  const net = g.cash + assets + reserved - debt(g);
  const profit =
    g.profit - s.operatingPaid - s.interestPaid + (g.life?.netResult ?? 0);
  return (
    <div className="v2-panel bank-panel">
      <section className="bank-hero">
        <div>
          <span className="eyebrow">ME BANK / CONTA EMPRESARIAL VIRTUAL</span>
          <h2>Seu caixa precisa de estratégia.</h2>
          <p>
            Dia econômico {s.day} · 1 dia = 10 minutos reais · juros e despesas
            em moeda virtual.
          </p>
        </div>
        <Landmark size={48} />
      </section>
      <div className="stats-grid">
        {[
          ["Saldo livre", money(g.cash)],
          ["Reservas", money(reserved)],
          ["Dívidas + contas", money(debt(g))],
          ["Patrimônio líquido", money(net)],
        ].map(([n, v]) => (
          <div className="stat" key={n}>
            <span>{n}</span>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="v2-columns">
        <section className="panel">
          <span className="eyebrow">CRÉDITO COM REGRAS</span>
          <h2>
            Score {score(g)} <small>/ 1.000</small>
          </h2>
          <progress max={1000} value={score(g)} />
          <p>
            Limite disponível <strong>{money(creditLimit(g))}</strong>. Atrasos,
            reputação, exposição e patrimônio influenciam a análise. Até dois
            contratos ativos.
          </p>
          <label className="input-label">
            Valor solicitado (R$)
            <input
              inputMode="decimal"
              maxLength={24}
              value={amount}
              onChange={(e) => setAmount(maskBRL(e.target.value))}
            />
          </label>
          <div className="v2-form-row">
            <label className="input-label">
              Prazo
              <select
                value={term}
                onChange={(e) => setTerm(Number(e.target.value))}
              >
                {[3, 6, 12].map((n) => (
                  <option key={n} value={n}>
                    {n} dias econômicos
                  </option>
                ))}
              </select>
            </label>
            <label className="input-label">
              Garantia opcional
              <select
                value={collateral}
                onChange={(e) => setCollateral(e.target.value)}
              >
                <option value="">Sem garantia</option>
                {g.cars
                  .filter(
                    (c) =>
                      c.status === "garage" &&
                      !c.loanLien &&
                      !c.auctionLien &&
                      !circulationBlocked(c),
                  )
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} · avaliação {money(c.market)}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <button
            className="button subtle"
            disabled={busy || !principal}
            onClick={() => run({ type: "credit-review", amount: principal! })}
          >
            Solicitar análise
          </button>
          {s.creditDecision && (
            <p role="status">
              {s.creditDecision.reason} · Elegível:{" "}
              {money(s.creditDecision.approved)}
            </p>
          )}
          {quote ? (
            <div className="contract-quote">
              <h3>Proposta de contrato</h3>
              <dl>
                <div>
                  <dt>Principal</dt>
                  <dd>{money(quote.principal)}</dd>
                </div>
                <div>
                  <dt>Juros por dia econômico</dt>
                  <dd>{(quote.rateBps / 100).toLocaleString("pt-BR")}%</dd>
                </div>
                <div>
                  <dt>Parcelas</dt>
                  <dd>
                    {quote.term} × até {money(quote.installment)}
                  </dd>
                </div>
                <div>
                  <dt>Total com tarifa</dt>
                  <dd>{money(quote.total + quote.fee)}</dd>
                </div>
              </dl>
              <p>
                Tarifa de contratação retida no crédito: {money(quote.fee)}.
                Valor líquido recebido: {money(quote.principal - quote.fee)}. A
                tarifa não é devolvida ao quitar antecipadamente.
              </p>
              <p>
                Multa única de 2% do principal da parcela em atraso. Garantia
                pode ser executada após 4 dias econômicos de inadimplência.
                Quitação antecipada dispensa juros futuros. Sem débito
                automático.
              </p>
              <label className="v2-checkbox">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />{" "}
                Li o custo total, os vencimentos e as regras do contrato.
              </label>
              <button
                className="button primary full"
                disabled={busy || !agree}
                onClick={() =>
                  run({
                    type: "take-loan",
                    amount: quote.principal,
                    term: quote.term,
                    carId: collateral || undefined,
                    choice: "accept",
                  })
                }
              >
                Contratar crédito virtual <ArrowUpRight size={17} />
              </button>
            </div>
          ) : (
            <p className="inline-error">{reason}</p>
          )}
        </section>
        <section className="panel">
          <MessageCircle size={26} />
          <span className="eyebrow"> LÍVIA / SUA GERENTE</span>
          <h2>Antes de assumir uma dívida.</h2>
          <div className="manager-messages">
            {s.bankMessages
              .slice(0, 5)
              .reverse()
              .map((m, i) => (
                <p key={i}>{m.text}</p>
              ))}
          </div>
          <div className="v2-actions">
            {[
              ["limit", "Analisar meu limite"],
              ["terms", "Entender juros e prazos"],
              ["arrears", "Como renegociar?"],
              ["collateral", "Oferecer garantia"],
            ].map(([choice, label]) => (
              <button
                className="button subtle"
                key={choice}
                disabled={busy}
                onClick={() => run({ type: "bank-talk", choice })}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="muted">
            O gerente informa as regras. Nenhuma mensagem concede crédito sem
            contratação validada.
          </p>
          <hr />
          <h3>Recuperação empresarial</h3>
          <p>
            Com caixa abaixo de R$ 1.000, um serviço de avaliação para o cliente
            pode render R$ 350 uma vez por dia econômico. As dívidas permanecem.
          </p>
          <button
            className="button subtle"
            disabled={busy || g.cash >= 100000 || s.lastRecoveryDay === s.day}
            onClick={() => run({ type: "recovery-work" })}
          >
            Realizar serviço de recuperação
          </button>
        </section>
      </div>
      <section className="panel">
        <h2>Contratos e vencimentos</h2>
        {!s.loans.length && (
          <p>
            Nenhum empréstimo contratado. Compare o custo total antes de usar
            capital de terceiros.
          </p>
        )}
        <label className="input-label">
          Valor para amortizar principal (R$)
          <input
            inputMode="decimal"
            maxLength={24}
            value={amortization}
            onChange={(e) => setAmortization(maskBRL(e.target.value))}
          />
        </label>
        {s.loans.map((l) => (
          <article className="loan-card" key={l.id}>
            <div className="section-heading">
              <h3>
                {l.id} ·{" "}
                {l.kind === "secured"
                  ? "Crédito com garantia"
                  : "Capital de giro"}
              </h3>
              <span className="pill-inline">
                {l.status === "paid"
                  ? "Quitado"
                  : l.status === "defaulted"
                    ? "Inadimplente"
                    : "Ativo"}
              </span>
            </div>
            <p>
              Saldo contratual <strong>{money(loanDebt(l))}</strong> · Taxa fixa{" "}
              {(l.rateBps / 100).toLocaleString("pt-BR")}%/dia econômico ·
              Garantia: {l.collateral ?? "sem bem vinculado"}
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Parcela</th>
                    <th>Vencimento econômico</th>
                    <th>Previsão real</th>
                    <th>Total</th>
                    <th>Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {l.installments.map((i) => (
                    <tr key={i.id}>
                      <td>{i.id}</td>
                      <td>Dia {i.due}</td>
                      <td>
                        {new Date(
                          s.lastDay + (i.due - s.day) * V2_RULES.dayMs,
                        ).toLocaleString("pt-BR")}{" "}
                        (estimativa)
                      </td>
                      <td>{money(i.principal + i.interest + i.penalty)}</td>
                      <td>
                        {i.paid
                          ? "Paga"
                          : i.due < s.day
                            ? "Em atraso"
                            : "A vencer"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {l.status !== "paid" && (
              <div className="v2-actions">
                <button
                  className="button primary"
                  disabled={busy}
                  onClick={() => run({ type: "pay-installment", choice: l.id })}
                >
                  Pagar próxima parcela
                </button>
                <button
                  className="button subtle"
                  disabled={busy}
                  onClick={() => run({ type: "settle-loan", choice: l.id })}
                >
                  Quitar com desconto de juros futuros
                </button>
                <button
                  className="button subtle"
                  disabled={busy || !parseBRL(amortization)}
                  onClick={() =>
                    run({
                      type: "amortize",
                      choice: l.id,
                      amount: parseBRL(amortization)!,
                    })
                  }
                >
                  Amortizar principal
                </button>
                <button
                  className="button subtle"
                  disabled={busy || l.renegotiations >= 1}
                  onClick={() => run({ type: "renegotiate", choice: l.id })}
                >
                  Renegociar (+2% sobre saldo)
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
      <div className="v2-columns">
        <section className="panel">
          <h2>Contas a pagar</h2>
          <p>
            Despesa projetada por dia: {money(dailyCost(g))}. Projeção não é
            débito realizado. Ausência limitada a 7 dias econômicos de custos
            por retorno.
          </p>
          {s.bills
            .filter((b) => !b.paid)
            .map((b) => (
              <div className="bill-row" key={b.id}>
                <span>
                  {b.description}
                  <small>Vencimento: dia {b.due}</small>
                </span>
                <strong>{money(b.amount)}</strong>
                <button
                  className="button subtle"
                  disabled={busy}
                  onClick={() => run({ type: "pay-bill", choice: b.id })}
                >
                  Pagar
                </button>
              </div>
            ))}
          {!s.bills.some((b) => !b.paid) && <p>Nenhuma conta pendente.</p>}
        </section>
        <section className="panel">
          <h2>Resultado e balanço</h2>
          <dl className="financial-dl">
            {[
              ["Faturamento realizado", s.revenue],
              ["Margem de negócios realizados", g.profit],
              ["Despesas operacionais pagas", s.operatingPaid],
              ["Juros e multas pagos", s.interestPaid],
              ["Resultado líquido realizado", profit],
              ["Caixa + reservas + estoque", g.cash + reserved + assets],
              ["Dívidas e obrigações", debt(g)],
              ["Patrimônio líquido", net],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{money(Number(value))}</dd>
              </div>
            ))}
          </dl>
          <p className="muted">
            Estoques são avaliados pela Tabela ME; valor de venda não é
            garantido. Contas a receber: propostas ainda não aceitas não são
            receitas.
          </p>
        </section>
      </div>
      <section className="panel">
        <h2>
          <Wallet size={22} /> Extrato ME Bank
        </h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Operação</th>
                <th>Data real</th>
                <th>Categoria</th>
                <th>Valor</th>
                <th>Saldo após</th>
              </tr>
            </thead>
            <tbody>
              {g.ledger.slice(0, 150).map((e) => (
                <tr key={e.id}>
                  <td>{e.description}</td>
                  <td>{new Date(e.at).toLocaleString("pt-BR")}</td>
                  <td>{e.category ?? "negócio"}</td>
                  <td className={e.amount > 0 ? "green" : ""}>
                    {money(e.amount)}
                  </td>
                  <td>{money(e.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          <ShieldCheck size={12} /> Contratos, despesas e extrato usam a mesma
          carteira no servidor.
        </p>
      </section>
    </div>
  );
}
