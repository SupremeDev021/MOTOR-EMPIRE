"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, useCallback } from "react";
import {
  LayoutDashboard,
  Store,
  Gavel,
  CarFront,
  Wrench,
  Trophy,
  Wallet,
  Target,
  Crown,
  ArrowUpRight,
  Search,
  Heart,
  X,
  ArrowDownLeft,
  Plus,
  Check,
  ChevronRight,
  Menu,
  Bell,
  TrendingUp,
  Building2,
  SlidersHorizontal,
  LoaderCircle,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { Brand } from "./Brand";
import Modal from "./Modal";
import NegotiationChat, { conversationKey } from "./NegotiationChat";
import { Game, Action } from "@/game/engine";
import { Car, catalog, modelOf } from "@/game/catalog";
import { money, level, title, RULES, PLANS } from "@/game/config";
const tabs = [
  ["Visão geral", LayoutDashboard],
  ["Marketplace", Store],
  ["Repasses", ArrowDownLeft],
  ["Leilões", Gavel],
  ["Minha garagem", CarFront],
  ["Oficina", Wrench],
  ["Minha loja", Building2],
  ["Missões", Target],
  ["Conquistas", Trophy],
  ["Financeiro", Wallet],
  ["Clube VIP", Crown],
] as const;
const tutorial = [
  "Boas-vindas! Você recebeu R$ 30.000 virtuais e duas vagas. Esta demonstração é temporária e independente.",
  "No Marketplace, pesquise um Fiat Uno. Compare preço, Tabela ME e despesas antes de agir.",
  "Abra os detalhes e faça uma proposta ao NPC. O desconto aceito já aparece no anúncio.",
  "Compre o veículo. O servidor desconta o preço e a taxa de transferência juntos.",
  "Na garagem, você pode revisar o carro. A revisão custa R$ 1.200 e leva 8 segundos nesta demonstração.",
  "Anuncie seu carro, receba uma proposta e faça uma contraproposta. A venda desconta 3% de taxa. Confira o lucro no Financeiro.",
];
export default function GameClient() {
  const [g, setG] = useState<Game | null>(null);
  const [tab, setTab] = useState("Visão geral");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [budget, setBudget] = useState(false);
  const [fav, setFav] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [mobile, setMobile] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [showNews, setShowNews] = useState(false);
  const [now, setNow] = useState(0);
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/game", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      setG((previous) =>
        !previous || data.revision >= previous.revision ? data : previous,
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    fetch("/api/game", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw Error(data.error);
        setG((previous) =>
          !previous || data.revision >= previous.revision ? data : previous,
        );
      })
      .catch((e) => setError(e.message));
    const i = setInterval(() => {
      setNow(Date.now());
      void refresh();
    }, 3000);
    return () => clearInterval(i);
  }, [refresh]);
  async function run(a: Action) {
    if (!g || busy) return false;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...a,
          key: crypto.randomUUID(),
          revision: g.revision,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      setG((previous) =>
        !previous || data.revision >= previous.revision ? data : previous,
      );
      if (a.type === "list") setChatOpen(true);
      setNotice(
        ["chat-open", "chat-reply", "negotiate", "counter"].includes(a.type)
          ? ""
          : "Operação concluída. Seu patrimônio foi atualizado.",
      );
      return true;
    } catch (e) {
      setError((e as Error).message);
      await refresh();
      return false;
    } finally {
      setBusy(false);
    }
  }
  function go(t: string) {
    setChatOpen(false);
    setError("");
    setTab(t);
    setMobile(false);
    setPage(0);
    setSelected(null);
    setNotice("");
  }
  function open(c: Car) {
    setChatOpen(false);
    setError("");
    setNotice("");
    setSelected(c.id);
    setAmount(
      String(
        Math.round((c.status === "market" ? c.price * 0.95 : c.market) / 100),
      ),
    );
  }
  if (!g)
    return (
      <main className="loading">
        <Brand />
        <LoaderCircle className="spin" />
        <p>{error || "Abrindo as portas da sua garagem…"}</p>
        {error && <button onClick={refresh}>Tentar novamente</button>}
      </main>
    );
  const owned = g.cars.filter((c) =>
    ["garage", "repair", "listed"].includes(c.status),
  );
  const stock = owned.reduce((s, c) => s + c.market, 0);
  const net = g.cash + stock + g.auction.reserved;
  const car = g.cars.find((c) => c.id === selected);
  const filtered = g.cars.filter(
    (c) =>
      c.status === "market" &&
      (tab !== "Repasses" || c.origin === "Repasse") &&
      (!query ||
        `${modelOf(c).brand} ${modelOf(c).name}`
          .toLowerCase()
          .includes(query.toLowerCase())) &&
      (category === "Todas" || modelOf(c).category === category) &&
      (!budget || c.price + RULES.transferFee <= g.cash) &&
      (!fav || g.favorites.includes(c.id)),
  );
  const countdown = Math.max(
    0,
    Math.ceil((g.auction.ends - (now || g.started)) / 1000),
  );
  function card(c: Car) {
    const m = modelOf(c);
    const margin = c.market - c.price - RULES.transferFee;
    return (
      <article className="car-card" key={c.id}>
        <div className={`car-art art-${Number(c.modelId.slice(1)) % 3}`}>
          <span className="pill">
            {c.status === "market"
              ? c.origin
              : c.status === "repair"
                ? "Em revisão"
                : c.status === "listed"
                  ? "Anunciado"
                  : "Na garagem"}
          </span>
          <button
            className="favorite icon-button"
            aria-label={
              g!.favorites.includes(c.id) ? "Remover favorito" : "Favoritar"
            }
            onClick={() => run({ type: "favorite", carId: c.id })}
            disabled={busy}
          >
            <Heart
              size={17}
              fill={g!.favorites.includes(c.id) ? "currentColor" : "none"}
            />
          </button>
          <img
            src={m.image}
            alt={`${m.brand} ${m.name}${m.photo ? ", fotografia ilustrativa" : ", ilustração temporária"}`}
          />
          <span className="car-category">
            {m.category} / {m.rarity}
          </span>
        </div>
        <div className="car-info">
          <small className="media-label">
            {m.photo
              ? "Foto ilustrativa · créditos nos detalhes"
              : "Ilustração temporária · foto pendente"}
          </small>
          <div className="car-title">
            <h3>
              {m.brand} {m.name}
            </h3>
            <span>{c.year}</span>
          </div>
          <p className="car-meta">
            {c.km.toLocaleString("pt-BR")} km <i /> {m.fuel} <i />{" "}
            {m.transmission}
          </p>
          <div className="car-price">
            <div>
              <small>
                {c.status === "market" ? "VALOR PEDIDO" : "TABELA ME"}
              </small>
              <strong>
                {money(c.status === "market" ? c.price : c.market)}
              </strong>
            </div>
            <span className="discount">
              <TrendingUp size={13} />
              {c.status === "market"
                ? `${Math.round((1 - c.price / c.market) * 100)}% abaixo`
                : `${c.condition}% condição`}
            </span>
          </div>
          <div className="car-bottom">
            <span>
              {c.status === "market" ? (
                <>
                  Margem bruta <b>{money(margin)}</b>
                </>
              ) : (
                <>
                  Investido <b>{money(c.cost + c.expenses)}</b>
                </>
              )}
            </span>
            <button
              onClick={() => open(c)}
              aria-label={`Detalhes ${m.brand} ${m.name}`}
            >
              <ArrowUpRight size={20} />
            </button>
          </div>
        </div>
      </article>
    );
  }
  return (
    <div className="game-shell">
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <Brand />
        <div className="workspace-label">
          SEU IMPÉRIO <span>DEMO</span>
        </div>
        <nav>
          {tabs.map(([label, Icon]) => (
            <button
              key={label}
              onClick={() => go(label)}
              className={tab === label ? "active" : ""}
            >
              <Icon size={18} />
              {label}
              {label === "Leilões" && !g.auction.closed && (
                <i className="live-dot" />
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="club-promo">
            <Crown size={21} />
            <strong>Um novo nível de estilo.</strong>
            <p>Conheça o Clube VIP.</p>
            <button onClick={() => go("Clube VIP")}>
              Explorar planos <ArrowUpRight size={15} />
            </button>
          </div>
          <button className="profile" onClick={() => setStep(0)}>
            <span className="avatar">ME</span>
            <span>
              Minha empresa<small>{title(g.xp)}</small>
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </aside>
      <div className="game-main">
        <header className="game-topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Abrir menu"
            onClick={() => setMobile(!mobile)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Meu império <ChevronRight size={13} />
            <span>{tab}</span>
          </div>
          <div className="topbar-right">
            <span className="demo-badge">
              <i /> DEMONSTRAÇÃO
            </span>
            <span className="balance">
              <small>SALDO DISPONÍVEL</small>
              {money(g.cash)}
            </span>
            <button
              className="icon-button notification"
              onClick={() => setShowNews(!showNews)}
              aria-label="Notificações"
            >
              <Bell size={19} />
              <i />
            </button>
            <span className="avatar small">ME</span>
          </div>
        </header>
        <main className="game-content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">
                MOTOR EMPIRE /{" "}
                {tab === "Marketplace"
                  ? "OPORTUNIDADES"
                  : tab === "Visão geral"
                    ? "SEU PRÓXIMO CAPÍTULO"
                    : "CENTRAL DO JOGADOR"}
              </span>
              <h1>
                {tab === "Visão geral" ? "Seu império começa aqui." : tab}
              </h1>
              <p>
                {tab === "Marketplace"
                  ? "Grandes negócios não esperam. Encontre o seu próximo movimento."
                  : tab === "Visão geral"
                    ? "O mercado está aberto. Qual será o seu próximo movimento?"
                    : "Cada decisão faz parte da sua história."}
              </p>
            </div>
            <button
              className="button subtle compact"
              onClick={() => setStep(0)}
            >
              <BookOpen size={16} /> Como jogar
            </button>
          </div>
          <div className="demo-note">
            Partida de demonstração · dinheiro virtual · progresso temporário ·
            NPCs identificados. <Link href="/">Sobre o jogo ↗</Link>
          </div>
          {(error || notice) && (
            <div
              className={`toast ${error ? "error" : ""}`}
              role={error ? "alert" : "status"}
            >
              {error || notice}
              <button
                onClick={() => {
                  setError("");
                  setNotice("");
                }}
                aria-label="Fechar aviso"
              >
                <X size={16} />
              </button>
            </div>
          )}
          {showNews && (
            <section className="panel notifications">
              <h3>Central de notificações</h3>
              {g.messages.slice(0, 8).map((m, i) => (
                <p key={i}>{m}</p>
              ))}
            </section>
          )}
          {tab === "Visão geral" && (
            <>
              <div className="stats-grid">
                {[
                  [
                    "Patrimônio líquido",
                    money(net),
                    "Saldo + estoque + reservas",
                  ],
                  [
                    "Saldo disponível",
                    money(g.cash),
                    "Pronto para o próximo negócio",
                  ],
                  [
                    "Lucro realizado",
                    money(g.profit),
                    "Todas as taxas incluídas",
                  ],
                  [
                    "Sua garagem",
                    `${owned.length} / ${g.capacity}`,
                    "Vagas ocupadas",
                  ],
                ].map(([name, value, caption]) => (
                  <div className="stat" key={name}>
                    <span>
                      {name}
                      <ArrowUpRight size={15} />
                    </span>
                    <strong>{value}</strong>
                    <small>{caption}</small>
                  </div>
                ))}
              </div>
              <section className="dashboard-banner">
                <div>
                  <span className="eyebrow">OLHE ALÉM DO PREÇO</span>
                  <h2>
                    Uma boa compra.
                    <br />
                    Infinitas possibilidades.
                  </h2>
                  <p>
                    Seu primeiro negócio está no mercado.
                    <br />
                    Negocie com um NPC e faça a sua margem.
                  </p>
                  <button
                    className="button primary"
                    onClick={() => go("Marketplace")}
                  >
                    Explorar marketplace <ArrowUpRight size={18} />
                  </button>
                </div>
                <img src="/cars/hero.svg" alt="Cupê conceitual Motor Empire" />
              </section>
              <div className="section-heading">
                <h2>
                  Oportunidades para começar <span>SELEÇÃO NPC</span>
                </h2>
                <button onClick={() => go("Marketplace")}>
                  Ver todas <ArrowUpRight size={16} />
                </button>
              </div>
              <div className="car-grid">
                {g.cars
                  .filter(
                    (c) =>
                      c.status === "market" &&
                      c.price + RULES.transferFee <= g.cash,
                  )
                  .slice(0, 3)
                  .map(card)}
              </div>
              <div className="two-columns">
                <section className="panel">
                  <span className="eyebrow">SUA EVOLUÇÃO</span>
                  <h2>{title(g.xp)}</h2>
                  <p>
                    Nível {level(g.xp)} · {g.xp} XP
                  </p>
                  <progress value={g.xp % 100} max={100} />
                  <p>
                    Compre, repare e venda para evoluir. Próximo nível:{" "}
                    {100 - (g.xp % 100)} XP.
                  </p>
                  <button className="text-button" onClick={() => go("Missões")}>
                    Ver missões <ArrowUpRight size={15} />
                  </button>
                </section>
                <section className="panel">
                  <span className="eyebrow">TABELA ME / BOLETIM</span>
                  <h2>O popular continua em alta.</h2>
                  <p>
                    Índice fictício da demonstração. Demanda e referência variam
                    entre modelos; eventos econômicos dinâmicos serão
                    adicionados em uma próxima etapa.
                  </p>
                  <small>
                    100 modelos reais · Valores e atributos simulados
                  </small>
                </section>
              </div>
            </>
          )}
          {(tab === "Marketplace" || tab === "Repasses") && (
            <>
              <div className="market-summary">
                <span>
                  <i className="live-dot" /> MERCADO NPC ABERTO
                </span>
                <span>{filtered.length} oportunidades disponíveis</span>
                <span>Transferência: {money(RULES.transferFee)}</span>
              </div>
              <section className="filters">
                <label className="search-box">
                  <Search size={18} />
                  <input
                    placeholder="Buscar marca ou modelo…"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(0);
                    }}
                    aria-label="Buscar marca ou modelo"
                  />
                </label>
                <label className="select-box">
                  <SlidersHorizontal size={16} />
                  <select
                    aria-label="Categoria"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setPage(0);
                    }}
                  >
                    {["Todas", ...new Set(catalog.map((m) => m.category))].map(
                      (c) => (
                        <option key={c}>{c}</option>
                      ),
                    )}
                  </select>
                </label>
                <button
                  className={`filter-chip ${budget ? "chosen" : ""}`}
                  onClick={() => {
                    setBudget(!budget);
                    setPage(0);
                  }}
                >
                  Cabe no meu saldo
                </button>
                <button
                  className={`filter-chip ${fav ? "chosen" : ""}`}
                  onClick={() => {
                    setFav(!fav);
                    setPage(0);
                  }}
                >
                  <Heart size={15} /> Favoritos
                </button>
              </section>
              <div className="section-heading">
                <h2>Encontre seu próximo negócio</h2>
                <span>
                  {page * 9 + 1}–{Math.min(page * 9 + 9, filtered.length)} de{" "}
                  {filtered.length}
                </span>
              </div>
              <div className="car-grid">
                {filtered.slice(page * 9, page * 9 + 9).map(card)}
              </div>
              {!filtered.length && (
                <div className="empty">
                  <Search />
                  <h2>Nenhum veículo por aqui.</h2>
                  <p>Experimente outra busca ou categoria.</p>
                </div>
              )}
              <div className="pagination">
                <button disabled={page === 0} onClick={() => setPage(page - 1)}>
                  Anterior
                </button>
                <span>Página {page + 1}</span>
                <button
                  disabled={(page + 1) * 9 >= filtered.length}
                  onClick={() => setPage(page + 1)}
                >
                  Próxima
                </button>
              </div>
            </>
          )}
          {(tab === "Minha garagem" || tab === "Oficina") && (
            <>
              <div className="section-heading">
                <h2>
                  {tab === "Oficina"
                    ? "Cuide do próximo negócio"
                    : "Seus veículos"}{" "}
                  <span>
                    {owned.length} / {g.capacity} VAGAS
                  </span>
                </h2>
                <button onClick={() => go("Marketplace")}>
                  Comprar veículo <Plus size={16} />
                </button>
              </div>
              {tab === "Oficina" && (
                <div className="panel">
                  <h3>Revisão geral • {money(RULES.repairCost)}</h3>
                  <p>
                    8 segundos na demonstração · +20 pontos de condição (até
                    100%) · valorização de 8%. O custo pode superar o retorno.
                    Abra um veículo disponível para iniciar.
                  </p>
                </div>
              )}
              <div className="car-grid">{owned.map(card)}</div>
              {!owned.length && (
                <div className="empty">
                  <CarFront size={44} />
                  <h2>Seu próximo capítulo tem quatro rodas.</h2>
                  <p>Encontre seu primeiro veículo no marketplace.</p>
                  <button
                    className="button primary"
                    onClick={() => go("Marketplace")}
                  >
                    Explorar oportunidades
                  </button>
                </div>
              )}
            </>
          )}
          {tab === "Leilões" && (
            <div className="auction-layout">
              <section className="auction-stage">
                <span className="pill">
                  {g.auction.closed ? "ENCERRADO" : "LEILÃO DEMONSTRAÇÃO"}
                </span>
                <img src={modelOf(g.auction.car).image} alt="Veículo do lote" />
                <h2>
                  {modelOf(g.auction.car).brand} {modelOf(g.auction.car).name}
                </h2>
                <p>
                  {g.auction.car.year} · {g.auction.car.condition}% de condição
                  · Documentação regular
                </p>
              </section>
              <section className="panel auction-bids">
                <span className="eyebrow">
                  LOTE {g.auction.id} / PREÇO ABERTO
                </span>
                <h2>
                  {g.auction.closed
                    ? "Resultado do lote"
                    : "O próximo lance é seu."}
                </h2>
                <p>
                  Encerramento em{" "}
                  <strong>
                    {g.auction.closed ? "Encerrado" : `${countdown}s`}
                  </strong>
                </p>
                <small>LANCE ATUAL</small>
                <strong className="big-money">{money(g.auction.bid)}</strong>
                <p>
                  Taxa de arrematação: {RULES.auctionFee}% · Transporte incluído
                  neste lote. Uma vaga será reservada.
                </p>
                <button
                  className="button primary"
                  disabled={busy || g.auction.closed}
                  onClick={() => run({ type: "bid" })}
                >
                  Dar lance de {money(g.auction.bid + RULES.bidStep)}{" "}
                  <Gavel size={18} />
                </button>
                {g.auction.reserved > 0 && (
                  <p className="green">
                    Você lidera · {money(g.auction.reserved)} reservados com a
                    taxa.
                  </p>
                )}
                {g.auction.closed && (
                  <>
                    <p>
                      {g.auction.won
                        ? "Arrematado! Confira a garagem."
                        : "Você não arrematou este lote."}
                    </p>
                    <button
                      className="button subtle"
                      onClick={() => run({ type: "new-auction" })}
                      disabled={busy}
                    >
                      Abrir próximo lote
                    </button>
                  </>
                )}
                <p className="muted">
                  Augusto • NPC pode cobrir seu lance após 6 segundos, até seu
                  orçamento secreto. Reservas são devolvidas ao ser superado.
                  Sem lance automático ou Realtime nesta versão. O servidor
                  liquida o lote no primeiro acesso após o prazo.
                </p>
                <details>
                  <summary>Histórico de lances</summary>
                  {g.auction.history.map((h, i) => (
                    <p key={i}>{h}</p>
                  ))}
                </details>
              </section>
            </div>
          )}
          {tab === "Minha loja" && (
            <section className="panel shop-panel">
              <Building2 size={50} />
              <span className="eyebrow">SEU ENDEREÇO NO MERCADO</span>
              <h2>
                {g.capacity === 2
                  ? "Revendedor autônomo"
                  : g.capacity < 8
                    ? "Pequeno pátio"
                    : "Loja de veículos"}
              </h2>
              <p>
                {g.capacity} vagas · {owned.length} ocupadas · {g.sales} vendas
                concluídas
              </p>
              <p>
                Uma expansão adiciona duas vagas por {money(RULES.upgradeCost)}.
                A demonstração não cobra aluguel ou salários.
              </p>
              <button
                className="button primary"
                disabled={busy || g.capacity >= 20}
                onClick={() => run({ type: "upgrade" })}
              >
                Ampliar meu pátio <Plus size={18} />
              </button>
              <p className="muted">
                Equipe e concessionárias avançadas: futuras atualizações.
              </p>
            </section>
          )}
          {(tab === "Missões" || tab === "Conquistas") && (
            <div className="mission-grid">
              {[
                [
                  "buy",
                  "Primeiro movimento",
                  "Compre seu primeiro veículo.",
                  g.buys > 0,
                ],
                [
                  "repair",
                  "Nova vida",
                  "Conclua uma revisão na oficina.",
                  g.repairs > 0,
                ],
                [
                  "sale",
                  "Negócio fechado",
                  "Conclua sua primeira venda.",
                  g.sales > 0,
                ],
              ].map(([id, name, desc, done]) => (
                <section className="panel mission" key={String(id)}>
                  <span className={`mission-icon ${done ? "complete" : ""}`}>
                    {done ? <Check /> : <Target />}
                  </span>
                  <h2>{String(name)}</h2>
                  <p>{String(desc)}</p>
                  <small>+30 XP · {money(RULES.missionReward)} virtuais</small>
                  <button
                    className="button subtle"
                    disabled={busy || !done || g.claimed.includes(String(id))}
                    onClick={() => run({ type: "claim", choice: String(id) })}
                  >
                    {g.claimed.includes(String(id))
                      ? "Resgatada"
                      : done
                        ? "Resgatar recompensa"
                        : "Em andamento"}
                  </button>
                </section>
              ))}
            </div>
          )}
          {tab === "Financeiro" && (
            <>
              <div className="stats-grid">
                {[
                  ["Saldo", g.cash],
                  ["Estoque estimado", stock],
                  ["Lucro realizado", g.profit],
                  ["Reservado em leilão", g.auction.reserved],
                ].map(([n, v]) => (
                  <div className="stat" key={n}>
                    <span>{n}</span>
                    <strong>{money(Number(v))}</strong>
                  </div>
                ))}
              </div>
              <section className="panel">
                <h2>Evolução do saldo</h2>
                <div className="chart" aria-label="Histórico do saldo">
                  {g.ledger
                    .slice(0, 20)
                    .reverse()
                    .map((l) => (
                      <div
                        key={l.id}
                        title={`${l.description}: ${money(l.balance)}`}
                        style={{
                          height: `${Math.max(3, (l.balance / Math.max(...g.ledger.map((x) => x.balance))) * 100)}%`,
                        }}
                      />
                    ))}
                </div>
                <p className="muted">
                  Saldo após cada operação. Patrimônio = saldo + Tabela ME dos
                  veículos em estoque + reservas.
                </p>
              </section>
              <section className="panel ledger">
                <h2>Seu dinheiro, movimento por movimento.</h2>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Operação</th>
                        <th>Horário</th>
                        <th>Valor</th>
                        <th>Saldo após</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.ledger.map((l) => (
                        <tr key={l.id}>
                          <td>{l.description}</td>
                          <td>{new Date(l.at).toLocaleTimeString("pt-BR")}</td>
                          <td className={l.amount > 0 ? "green" : "muted"}>
                            {l.amount > 0 ? "+" : ""}
                            {money(l.amount)}
                          </td>
                          <td>{money(l.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
          {tab === "Clube VIP" && (
            <>
              <div className="panel vip-intro">
                <Crown size={35} />
                <h2>Estilo é seu. O mérito também.</h2>
                <p>
                  Planos cosméticos, sem saldo extra ou prioridade em leilões.
                  Simule a aparência de um plano nesta partida independente.
                  Nenhuma assinatura ou cobrança será criada.
                </p>
                <p>
                  Plano simulado: <b className="gold">{g.plan}</b>
                </p>
                <Link href="/planos" className="text-button">
                  Ver apresentação dos planos ↗
                </Link>
              </div>
              <div className="plans">
                {PLANS.map((p) => (
                  <section className="panel" key={p.name}>
                    <span className="eyebrow">MOTOR EMPIRE</span>
                    <h2>{p.name}</h2>
                    <strong className="plan-price">
                      {money(p.price)}
                      <small>/mês</small>
                    </strong>
                    <ul>
                      {p.benefits.map((b) => (
                        <li key={b}>
                          <Check size={15} />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <button
                      className="button subtle"
                      disabled={!g.demoTools || busy || g.plan === p.name}
                      onClick={() => run({ type: "demo-plan", choice: p.name })}
                    >
                      {g.plan === p.name
                        ? "Plano simulado ativo"
                        : g.demoTools
                          ? "Simular plano"
                          : "Simulação só em desenvolvimento"}
                    </button>
                  </section>
                ))}
              </div>
            </>
          )}
          <div className="game-footer">
            <span>SUPREME TECH © {new Date().getFullYear()}</span>
            <span>ME / DEMONSTRAÇÃO 0.1 · SOMENTE MOEDA VIRTUAL</span>
            <Link href="/creditos">Créditos das imagens</Link>
            <Link href="/privacidade">Privacidade</Link>
          </div>
        </main>
      </div>
      <nav className="bottom-nav">
        {tabs
          .filter(([t]) =>
            ["Visão geral", "Marketplace", "Leilões", "Minha garagem"].includes(
              t,
            ),
          )
          .map(([t, Icon]) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => go(t)}
            >
              <Icon size={20} />
              <small>
                {t === "Visão geral"
                  ? "Início"
                  : t === "Minha garagem"
                    ? "Garagem"
                    : t}
              </small>
            </button>
          ))}
      </nav>
      {car && (
        <Modal
          label={chatOpen ? "Negociação do veículo" : "Detalhes do veículo"}
          className={chatOpen ? "negotiation-modal" : ""}
          onClose={() => {
            if (!busy) setSelected(null);
          }}
        >
          {chatOpen ? (
            <NegotiationChat
              key={`${car.id}:${car.listingRound ?? 0}:${car.status === "market" ? "buy" : "owned"}`}
              car={car}
              cash={g.cash}
              chat={
                g.conversations?.[
                  conversationKey(
                    car,
                    car.status === "market" || car.status === "garage"
                      ? "buy"
                      : "sell",
                  )
                ]
              }
              busy={busy}
              error={error}
              onAction={run}
              onBack={() => {
                setChatOpen(false);
                setError("");
              }}
              onClose={() => {
                if (!busy) setSelected(null);
              }}
              onFinance={() => go("Financeiro")}
            />
          ) : (
            <>
              <button
                className="modal-close icon-button"
                disabled={busy}
                aria-label="Fechar detalhes"
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
              <div className="modal-art">
                <img src={modelOf(car).image} alt={modelOf(car).name} />
              </div>
              <div className="modal-content">
                <span className="eyebrow">
                  {car.origin} / IDENTIDADE {car.id}
                </span>
                <p className="muted">
                  Modelo real. Preços, potência, condição e histórico são
                  simulados; não representam cotação FIPE ou dados de um veículo
                  à venda.
                </p>
                <h2 id="vehicle-title">
                  {modelOf(car).brand} {modelOf(car).name}
                </h2>
                <p>
                  {car.year} · {car.km.toLocaleString("pt-BR")} km ·{" "}
                  {modelOf(car).power} cv · {car.location}
                </p>
                <div className="detail-grid">
                  <div>
                    <small>Preço / investido</small>
                    <strong>
                      {money(
                        car.status === "market"
                          ? car.price
                          : car.cost + car.expenses,
                      )}
                    </strong>
                  </div>
                  <div>
                    <small>Tabela ME</small>
                    <strong>{money(car.market)}</strong>
                  </div>
                  <div>
                    <small>Condição mecânica</small>
                    <strong>{car.condition}%</strong>
                  </div>
                  <div>
                    <small>Demanda / prazo estimado</small>
                    <strong>
                      {car.demand}% / {car.daysToSell} dias
                    </strong>
                  </div>
                </div>
                <details>
                  <summary>Vistoria e histórico virtual</summary>
                  {modelOf(car).photo ? (
                    <p>
                      Foto ilustrativa: {modelOf(car).photo!.author} ·{" "}
                      <a
                        href={modelOf(car).photo!.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {modelOf(car).photo!.license}
                      </a>{" "}
                      ·{" "}
                      <a
                        href={modelOf(car).photo!.source}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Fonte e créditos
                      </a>
                    </p>
                  ) : (
                    <p>
                      Ilustração genérica temporária. A foto real deste modelo
                      ainda não foi importada.
                    </p>
                  )}
                  <p>
                    {car.color} · {car.owners} proprietário(s) · {car.documents}
                  </p>
                  <p>
                    Carroceria {car.body}% · Pintura {car.paint}% · Interior{" "}
                    {car.interior}% · Pneus {car.tires}%
                  </p>
                  {car.history.map((h, i) => (
                    <p key={i}>• {h}</p>
                  ))}
                </details>
                {car.status === "market" && (
                  <section className="negotiation-entry">
                    <h3>Converse com Marina • Vendedora NPC</h3>
                    <button
                      className="button primary full"
                      disabled={busy}
                      onClick={async () => {
                        if (await run({ type: "chat-open", carId: car.id }))
                          setChatOpen(true);
                      }}
                    >
                      {car.origin === "Repasse"
                        ? "Negociar repasse"
                        : "Conversar com vendedor"}{" "}
                      <ArrowUpRight size={18} />
                    </button>
                    <p>
                      Transferência: {money(RULES.transferFee)} · Total atual:{" "}
                      {money(car.price + RULES.transferFee)}. Confirme a compra
                      dentro da conversa.
                    </p>
                  </section>
                )}
                {car.status === "garage" && (
                  <>
                    <button
                      className="button subtle full"
                      disabled={busy}
                      onClick={() => run({ type: "repair", carId: car.id })}
                    >
                      Revisão geral · {money(RULES.repairCost)}
                    </button>
                    <label className="input-label">
                      Preço do anúncio (R$)
                      <input
                        type="number"
                        min="1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </label>
                    <p className="muted">
                      Publicação: {money(RULES.listingFee)} · Venda:{" "}
                      {RULES.saleFee}%
                    </p>
                    <button
                      className="button primary full"
                      disabled={busy}
                      onClick={() =>
                        run({
                          type: "list",
                          carId: car.id,
                          amount: Math.round(Number(amount) * 100),
                        })
                      }
                    >
                      Anunciar veículo <ArrowUpRight size={18} />
                    </button>
                  </>
                )}
                {car.status === "repair" && (
                  <div className="panel">
                    <Wrench />
                    <h3>Seu veículo está na oficina.</h3>
                    <p>
                      Conclusão em{" "}
                      {Math.max(
                        0,
                        Math.ceil((car.repairEnd! - (now || g.started)) / 1000),
                      )}{" "}
                      segundos. O servidor confirma o resultado.
                    </p>
                    <progress
                      max={RULES.repairMs}
                      value={Math.max(
                        0,
                        RULES.repairMs - (car.repairEnd! - (now || g.started)),
                      )}
                    />
                  </div>
                )}
                {car.status === "listed" && (
                  <section className="negotiation-entry">
                    <h3>Rafael • Comprador NPC</h3>
                    <p>
                      Você recebeu uma proposta de {money(car.offer!)}. Abra a
                      conversa para negociar ou concluir a venda.
                    </p>
                    <button
                      className="button primary full"
                      disabled={busy}
                      onClick={async () => {
                        if (await run({ type: "chat-open", carId: car.id }))
                          setChatOpen(true);
                      }}
                    >
                      Conversar com comprador <ArrowUpRight size={18} />
                    </button>
                    <button
                      className="text-button"
                      disabled={busy}
                      onClick={() => run({ type: "unlist", carId: car.id })}
                    >
                      Retirar anúncio
                    </button>
                  </section>
                )}
                {car.status === "sold" && (
                  <div className="panel">
                    <Check />
                    <h3>Negócio fechado!</h3>
                    <p>
                      O saldo, a experiência e o histórico financeiro foram
                      atualizados.
                    </p>
                    <button
                      onClick={() => {
                        setSelected(null);
                        go("Financeiro");
                      }}
                    >
                      Consultar financeiro ↗
                    </button>
                  </div>
                )}
                {error && (
                  <p role="alert" className="inline-error">
                    {error}
                  </p>
                )}
                {notice && (
                  <p role="status" className="green">
                    {notice}
                  </p>
                )}
              </div>
            </>
          )}
        </Modal>
      )}
      {step !== null && (
        <Modal
          label="Tutorial"
          className="tutorial"
          onClose={() => setStep(null)}
        >
          <span className="eyebrow">
            PRIMEIROS NEGÓCIOS / {step + 1} DE {tutorial.length}
          </span>
          <BookOpen size={42} />
          <h2>
            {step === 0
              ? "Sua jornada começa agora."
              : "Um passo para o próximo negócio."}
          </h2>
          <p>{tutorial[step]}</p>
          <div className="hero-actions">
            <button
              className="button primary"
              onClick={() =>
                step < tutorial.length - 1 ? setStep(step + 1) : setStep(null)
              }
            >
              {step === tutorial.length - 1 ? "Vamos jogar" : "Próximo"}{" "}
              <ChevronRight size={16} />
            </button>
            <button className="text-button" onClick={() => setStep(null)}>
              Pular tutorial
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
