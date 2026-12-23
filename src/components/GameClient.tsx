"use client";
import {
  gameFetch,
  identityOf,
  type PlayerGame,
} from "@/services/game-transport";
import { getSupabase } from "@/services/supabase";
import CommandSearch from "./experience/CommandSearch";
import TodayPanel from "./experience/TodayPanel";
import {
  NAVIGATION,
  NAV_GROUPS,
  tabs,
  tabFromHash,
} from "./experience/navigation";
import DecisionDialog from "./life/DecisionDialog";
import DispatcherDesk from "./registry/DispatcherDesk";
import LifePanel from "./life/LifePanel";
import { COSMETICS } from "@/game/career/engine";
import CareerPanel, { CareerPrompt, EventsPanel } from "./career/CareerPanel";
import { CollectionPanel, ExpansionsPanel } from "./career/EmpirePanel";
import RegistryPanel from "./registry/RegistryPanel";
import InboxPanel from "./fusion/InboxPanel";
import MarketChannels from "./fusion/MarketChannels";
import { inboxThreads, type InboxThread } from "@/game/inbox";
import { DEMO_SCENARIOS } from "@/game/v2/scenario-labels";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, useCallback, useRef } from "react";
import {
  MessageCircle,
  Sun,
  Moon,
  LayoutGrid,
  List,
  CarFront,
  Target,
  Crown,
  ArrowUpRight,
  Search,
  Heart,
  X,
  Plus,
  Check,
  ChevronRight,
  Menu,
  Bell,
  TrendingUp,
  SlidersHorizontal,
  LoaderCircle,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { Brand } from "./Brand";
import Modal from "./Modal";
import BankPanel from "./v2/BankPanel";
import AuctionPanel from "./v2/AuctionPanel";
import ShopPanel from "./v2/ShopPanel";
import WorkshopPanel from "./v2/WorkshopPanel";
import WorkshopHub from "./v2/WorkshopHub";
import { debt } from "@/game/v2/bank";
import { circulationBlocked } from "@/game/v2/vehicles";
import { parseBRL, maskBRL } from "@/game/currency";
import NegotiationChat, { conversationKey } from "./NegotiationChat";
import { Action } from "@/game/engine";
import { Car, catalog, modelOf } from "@/game/catalog";
import { money, level, title, RULES, PLANS } from "@/game/config";
const tutorial = [
  "Você começa com R$ 30.000 virtuais e duas vagas. Esse é o capital da sua partida: taxas, diagnósticos, serviços e compras saem desse mesmo saldo.",
  "No Marketplace, compare preço pedido e Tabela ME. O vendedor pode omitir problemas: promessa na conversa não substitui checagem.",
  "Abra o ME Check e consulte a placa. Débitos, multas e restrições só aparecem na consulta. Na oficina, use Diagnosticar todas as peças para conhecer os sistemas.",
  "Negocie pela barra de proposta e confirme a compra. Comprar sem consulta exige aceitar o risco de obrigações desconhecidas. Reserve caixa para transferência e reparos.",
  "Na garagem, selecione as peças diagnosticadas ou use Selecionar todas as peças reparáveis. Os serviços levam de 1 a 5 minutos e continuam com o jogo fechado. O despachante cuida da documentação.",
  "Publique o anúncio e aguarde as mensagens. Compare os interessados, recuse ofertas ruins e confira o pagamento no banco. Um comprovante ou promessa de cheque não garante recebimento.",
  "Acompanhe o ME Bank, os prazos e sua loja. Acontecimentos surgem ao longo da jornada: escolha uma resposta para continuar. O progresso fica vinculado à sua conta.",
];
export default function GameClient() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [layout, setLayout] = useState("auto");
  const [channel, setChannel] = useState("sale");
  const [chatId, setChatId] = useState<string | null>(null);
  const [g, setG] = useState<PlayerGame | null>(null);
  const [tab, setTab] = useState("Visão geral");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [minYear, setMinYear] = useState(0),
    [maxKm, setMaxKm] = useState(0),
    [maxPrice, setMaxPrice] = useState(""),
    [marketOrigin, setMarketOrigin] = useState("Todas"),
    [order, setOrder] = useState("recent");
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
  const epoch = useRef(0);
  const account = useRef<string | undefined>(undefined);
  const refresh = useCallback(async () => {
    const started = epoch.current;
    try {
      const res = await gameFetch("/api/game");
      const data = await res.json();
      if (started !== epoch.current) return;
      if (!res.ok) {
        if (res.status === 401) setG(null);
        throw Error(data.error);
      }
      setNow(Date.now());
      setG((previous) =>
        !previous ||
        identityOf(data) !== identityOf(previous) ||
        data.revision >= previous.revision
          ? data
          : previous,
      );
    } catch (e) {
      if (started === epoch.current) setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    let active = true;
    const preferences = setTimeout(() => {
      if (!active) return;
      try {
        const storedTheme = localStorage.getItem("me-theme");
        const storedLayout = localStorage.getItem("me-market-layout");
        setTheme(storedTheme === "light" ? "light" : "dark");
        setLayout(
          ["auto", "grid", "list"].includes(storedLayout ?? "")
            ? storedLayout!
            : "auto",
        );
      } catch {
        /* Preferences are optional. */
      }
    }, 0);
    const invalidate = () => {
      epoch.current++;
    };
    const client = getSupabase();
    const subscription = client?.auth.onAuthStateChange((_event, session) => {
      const next = session?.user.id ?? "guest";
      if (account.current === next) return;
      account.current = next;
      epoch.current++;
      setG(null);
      setSelected(null);
      setChatOpen(false);
      setChatId(null);
      setBusy(false);
      setError("");
      setNotice("");
      setTimeout(() => {
        if (active) void refresh();
      }, 0);
    }).data.subscription;
    const initial = setTimeout(() => {
      if (!client && active) void refresh();
    }, 0);
    const i = setInterval(() => {
      setNow(Date.now());
      void refresh();
    }, 3000);
    return () => {
      active = false;
      account.current = undefined;
      invalidate();
      clearTimeout(preferences);
      clearTimeout(initial);
      subscription?.unsubscribe();
      clearInterval(i);
    };
  }, [refresh]);
  useEffect(() => {
    function route() {
      setTab(tabFromHash(window.location.hash));
      setMobile(false);
      setSelected(null);
      setChatOpen(false);
    }
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !selected
      ) {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
      if (e.key === "Escape") setMobile(false);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [selected]);
  useEffect(() => {
    if (!mobile) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [mobile]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 6500);
    return () => clearTimeout(timer);
  }, [notice]);
  async function run(a: Action) {
    if (!g || busy) return false;
    const started = epoch.current;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await gameFetch(
        "/api/game",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...a,
            key: crypto.randomUUID(),
            revision: g.revision,
          }),
        },
        identityOf(g),
      );
      const data = await res.json();
      if (started !== epoch.current) return false;
      if (!res.ok) throw Error(data.error);
      setG((previous) =>
        !previous ||
        identityOf(data) !== identityOf(previous) ||
        data.revision >= previous.revision
          ? data
          : previous,
      );
      if (a.type === "list") setChatOpen(true);
      setNotice(
        [
          "chat-open",
          "chat-reply",
          "negotiate",
          "counter",
          "inbox-update",
        ].includes(a.type)
          ? ""
          : a.type === "career-checkin"
            ? "Presença registrada. Você recebeu XP e crédito de estilo."
            : a.type === "career-claim"
              ? "Recompensa resgatada: XP e créditos de estilo."
              : ["career-cosmetic", "career-equip"].includes(a.type)
                ? "Emblema atualizado na sua carreira."
                : ((
                    {
                      buy: "Veículo comprado. As chaves já estão na sua garagem.",
                      list: "Anúncio publicado. Aguarde os interessados nas mensagens.",
                      sell: "Venda concluída. O recebimento já está no extrato.",
                      "plate-query":
                        "Consulta concluída. Seu relatório está disponível.",
                      "regularize-vehicle":
                        "Documentação regularizada. O custo foi registrado no veículo.",
                      "life-choice":
                        "Decisão registrada. Veja a consequência no seu diário.",
                      "shop-settings": "Configurações da loja salvas.",
                      "credit-review":
                        "Análise concluída. Confira as condições do crédito.",
                      "take-loan":
                        "Contrato criado. Consulte parcelas e vencimentos.",
                      "auction-join":
                        "Participação habilitada. Defina seu limite de lance.",
                      bid: "Lance registrado. Acompanhe a disputa.",
                      diagnose:
                        "Diagnóstico contratado. Acompanhe o prazo na oficina.",
                      "repair-components":
                        "Reparo contratado. O serviço está em andamento.",
                    } as Record<string, string>
                  )[a.type] ?? "Ação concluída. Seus dados foram salvos."),
      );
      return true;
    } catch (e) {
      if (started !== epoch.current) return false;
      setError((e as Error).message);
      await refresh();
      return false;
    } finally {
      if (started === epoch.current) setBusy(false);
    }
  }
  function go(t: string) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      document
        .getElementById("game-page-title")
        ?.focus({ preventScroll: true });
    });
    setChatOpen(false);
    setChatId(null);
    setError("");
    setTab(t);
    const destination = NAVIGATION.find((n) => n.label === t);
    if (destination && window.location.hash !== `#${destination.slug}`)
      window.history.pushState(null, "", `#${destination.slug}`);
    setMobile(false);
    setPage(0);
    setSelected(null);
    setNotice("");
  }
  function open(c: Car) {
    setChatId(null);
    setChatOpen(false);
    setError("");
    setNotice("");
    setSelected(c.id);
    setAmount(
      money(
        Math.round(
          c.status === "market"
            ? c.price * 0.95
            : ((c.cost + c.expenses) *
                (100 + (g?.simulation.company.targetMargin ?? 12))) /
                100,
        ),
      ),
    );
  }
  function openInbox(t: InboxThread) {
    if (t.target !== "conversation") {
      go(t.target);
      return;
    }
    setSelected(t.carId ?? null);
    setChatId(t.conversationId ?? null);
    setChatOpen(true);
  }
  if (!g)
    return (
      <main className="loading">
        <Brand />
        <LoaderCircle className="spin" />
        <p>{error || "Abrindo as portas da sua garagem…"}</p>
        {error && (
          <>
            <button onClick={refresh}>Tentar novamente</button>
            <Link href="/conta">Entrar na conta</Link>
          </>
        )}
      </main>
    );
  const owned = g.cars.filter((c) =>
    ["garage", "repair", "listed", "transit"].includes(c.status),
  );
  const stock = owned.reduce((s, c) => s + c.market, 0);
  const net =
    g.cash + stock + g.auction.reserved + (g.onlineReserved ?? 0) - debt(g);
  const car = g.cars.find((c) => c.id === selected);
  const guideStep = step ?? (g.guide && !g.guide.completed ? 0 : null);
  async function finishGuide() {
    if (g?.guide && !g.guide.completed) {
      if (!(await run({ type: "guide-complete" }))) return;
    }
    setStep(null);
  }
  const filtered = g.cars
    .filter(
      (c) =>
        (c.status === "market" || (fav && c.status === "withdrawn")) &&
        (!minYear || c.year >= minYear) &&
        (!maxKm || c.km <= maxKm) &&
        (!parseBRL(maxPrice) || c.price <= parseBRL(maxPrice)!) &&
        (marketOrigin === "Todas" || c.origin === marketOrigin) &&
        (tab !== "Repasses" || c.origin === "Repasse") &&
        (!query ||
          `${modelOf(c).brand} ${modelOf(c).name}`
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        (category === "Todas" || modelOf(c).category === category) &&
        (!budget || c.price + RULES.transferFee <= g.cash) &&
        (!fav || g.favorites.includes(c.id)),
    )
    .sort((a, b) =>
      order === "price"
        ? a.price - b.price
        : (b.createdAt ?? 0) - (a.createdAt ?? 0),
    );
  function card(c: Car) {
    const m = modelOf(c);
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
            <span>{c.location}</span> · {c.km.toLocaleString("pt-BR")} km <i />{" "}
            {c.owners} proprietário(s)
          </p>
          <div className="vehicle-tags">
            <span>{c.origin}</span>
            <span>
              {c.documents === "Regular"
                ? "Documentação regular"
                : "Consulte restrições"}
            </span>
          </div>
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
                ? "Analise o histórico"
                : `${c.condition}% condição`}
            </span>
          </div>
          <div className="car-bottom">
            <span>
              {c.status === "market" ? (
                <>
                  Vendedor{" "}
                  <b>{c.seller?.name ?? c.seller?.profile ?? c.origin}</b>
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
              Ver veículo <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </article>
    );
  }
  return (
    <div
      className={`game-shell fusion-shell experience-shell theme-${theme}`}
      data-theme={theme}
      data-section={tab}
    >
      <a
        className="skip-link"
        href="#game-main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("game-main-content")?.focus();
        }}
      >
        Ir para o conteúdo
      </a>
      {mobile && (
        <button
          className="menu-scrim"
          aria-label="Fechar área de navegação"
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        aria-label="Menu principal"
        className={`sidebar ${mobile ? "mobile-open" : ""}`}
      >
        <Brand />
        <Link className="text-button" href="/conta">
          {g.identity?.kind === "account"
            ? "Salvo na sua conta"
            : "Entrar e salvar na conta"}
        </Link>
        <button
          className="sidebar-close icon-button"
          aria-label="Fechar menu"
          onClick={() => setMobile(false)}
        >
          <X size={20} />
        </button>
        <button
          className="nav-search"
          onClick={() => {
            setMobile(false);
            setCommandOpen(true);
          }}
        >
          <Search size={17} />
          <span>Buscar no império</span>
          <kbd>⌘ K</kbd>
        </button>
        <nav aria-label="Áreas do jogo">
          {NAV_GROUPS.map((group) => (
            <div className="nav-group" key={group}>
              <span className="nav-group-label">{group}</span>
              {NAVIGATION.filter((n) => n.group === group).map((n) => {
                const Icon = n.icon;
                return (
                  <button
                    key={n.slug}
                    aria-label={n.label === "Financeiro" ? "ME Bank" : n.label}
                    aria-description={
                      n.label === "Minha trajetória" && g.life?.pending
                        ? "Uma decisão aguarda sua escolha"
                        : undefined
                    }
                    onClick={() => go(n.label)}
                    className={tab === n.label ? "active" : ""}
                    aria-current={tab === n.label ? "page" : undefined}
                  >
                    <Icon size={18} />
                    <span>
                      {n.label === "Financeiro" ? "ME Bank" : n.label}
                    </span>
                    {n.label === "Mensagens" &&
                      inboxThreads(g).some(
                        (t) => t.unread && !t.muted && !t.archived,
                      ) && <i className="live-dot" />}
                    {n.label === "Minha trajetória" && g.life?.pending && (
                      <span className="nav-count">1</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className="sidebar-notifications"
            onClick={() => {
              go("Visão geral");
              setShowNews(true);
            }}
          >
            <Bell size={16} />
            Notificações
          </button>
          <button className="profile" onClick={() => go("Minha loja")}>
            <span className="avatar">ME</span>
            <span>
              {g.simulation.company.name}
              <small>
                {COSMETICS.find((c) => c.id === g.career?.equipped)?.name ??
                  title(g.xp)}
              </small>
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </aside>
      <div className="game-main">
        <header className="game-topbar">
          <button
            className="mobile-menu icon-button"
            aria-label={mobile ? "Fechar menu de navegação" : "Abrir menu"}
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Meu império <ChevronRight size={13} />
            <span>{tab}</span>
          </div>
          <button
            className="topbar-search"
            aria-label="Abrir busca rápida"
            onClick={() => setCommandOpen(true)}
          >
            <Search size={18} />
            <span>Buscar no império</span>
            <kbd>⌘ K</kbd>
          </button>
          <div className="topbar-right">
            <button
              className="icon-button theme-toggle"
              aria-label={
                theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
              }
              onClick={() => {
                const next = theme === "dark" ? "light" : "dark";
                setTheme(next);
                localStorage.setItem("me-theme", next);
              }}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="icon-button inbox-shortcut"
              aria-label="Abrir mensagens"
              onClick={() => go("Mensagens")}
            >
              <MessageCircle size={20} />
              <b>
                {
                  inboxThreads(g).filter(
                    (t) => t.unread && !t.muted && !t.archived,
                  ).length
                }
              </b>
            </button>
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
        <main className="game-content" id="game-main-content" tabIndex={-1}>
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
              <h1 id="game-page-title" tabIndex={-1}>
                {tab === "Visão geral"
                  ? "Seu império começa aqui."
                  : tab === "Financeiro"
                    ? "ME Bank"
                    : tab}
              </h1>
              <p>{NAVIGATION.find((n) => n.label === tab)?.description}</p>
            </div>
            <button
              className="button subtle compact"
              onClick={() => setStep(0)}
            >
              <BookOpen size={16} /> Como jogar
            </button>
          </div>
          {!car && !commandOpen && (error || notice) && (
            <div
              className={`toast ${error ? "error" : ""}`}
              role={error ? "alert" : "status"}
              aria-live={error ? "assertive" : "polite"}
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
              {g.scenarioTools && (
                <section className="panel">
                  <h3>Cenários de homologação</h3>
                  <p>
                    {g.simulation.scenarioName ??
                      "Escolha uma vez, antes da primeira operação. Capital exclusivo deste cenário; não é transferido para contas reais."}
                  </p>
                  {!g.simulation.scenarioName && (
                    <div className="filter-row">
                      {DEMO_SCENARIOS.map(([id, label]) => (
                        <button
                          key={id}
                          className="button subtle"
                          disabled={busy || g.ledger.length !== 1}
                          onClick={() =>
                            run({ type: "demo-scenario", choice: id })
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}
              <div className="stats-grid">
                {[
                  [
                    "Patrimônio líquido",
                    money(net),
                    "Saldo + estoque + reservas − dívidas",
                  ],
                  [
                    "Saldo disponível",
                    money(g.cash),
                    "Pronto para o próximo negócio",
                  ],
                  [
                    "Resultado líquido",
                    money(
                      g.profit -
                        g.simulation.operatingPaid -
                        g.simulation.interestPaid +
                        (g.life?.netResult ?? 0),
                    ),
                    "Taxas e decisões da trajetória incluídas",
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
              <TodayPanel game={g} navigate={go} now={now || g.started} />
              <div className="dashboard-progress">
                <CareerPrompt g={g} navigate={go} />
                <LifePanel g={g} busy={busy} run={run} compact navigate={go} />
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
                    Negocie com o vendedor e faça a sua margem.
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
                  Oportunidades para começar <span>SELEÇÃO DO MERCADO</span>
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
                    Índice econômico do jogo. Preço pedido não garante margem.
                    Demanda e referência variam entre modelos; eventos
                    econômicos dinâmicos serão adicionados em uma próxima etapa.
                  </p>
                  <small>
                    100 modelos reais · Defeitos predefinidos, preços variáveis
                    e concorrência
                  </small>
                </section>
              </div>
            </>
          )}
          {tab === "Carreira" && (
            <CareerPanel
              g={g}
              busy={busy}
              run={run}
              navigate={go}
              now={now || g.started}
            />
          )}
          {tab === "Eventos" && (
            <EventsPanel
              g={g}
              busy={busy}
              run={run}
              navigate={go}
              now={now || g.started}
            />
          )}
          {tab === "Coleção" && <CollectionPanel g={g} />}
          {tab === "Expansões" && <ExpansionsPanel g={g} />}
          {tab === "Mensagens" && (
            <InboxPanel g={g} busy={busy} run={run} onOpen={openInbox} />
          )}
          {(tab === "Marketplace" || tab === "Repasses") && (
            <>
              <div className="classifieds-heading">
                <div>
                  <span className="eyebrow">MERCADO DE VEÍCULOS</span>
                  <h2>Classificados</h2>
                  <p>
                    {filtered.length} anúncios · ciclo em{" "}
                    {Math.max(
                      0,
                      Math.ceil(
                        (g.simulation.lastMarket + 60000 - (now || g.started)) /
                          1000,
                      ),
                    )}
                    s
                  </p>
                </div>
                <div
                  className="layout-switch"
                  aria-label="Visualização dos classificados"
                >
                  {[
                    ["auto", "Automático"],
                    ["grid", "Grade"],
                    ["list", "Lista"],
                  ].map(([v, label]) => (
                    <button
                      key={v}
                      className={layout === v ? "selected" : ""}
                      aria-label={`Visualização ${label}`}
                      aria-pressed={layout === v}
                      onClick={() => {
                        setLayout(v);
                        localStorage.setItem("me-market-layout", v);
                      }}
                    >
                      {v === "list" ? (
                        <List size={16} />
                      ) : (
                        <LayoutGrid size={16} />
                      )}
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <MarketChannels
                now={now || g.started}
                g={g}
                channel={channel}
                setChannel={setChannel}
                run={run}
                onCar={(id) => {
                  setSelected(id);
                  setChatId(null);
                  setChatOpen(true);
                }}
                onNavigate={go}
              />
              {channel === "sale" && (
                <>
                  <div className="market-summary">
                    <span>
                      <i className="live-dot" /> MERCADO ABERTO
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
                        {[
                          "Todas",
                          ...new Set(catalog.map((m) => m.category)),
                        ].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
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
                  <details className="fusion-extra-filters">
                    <summary>Filtros avançados</summary>
                    <div className="advanced-filters">
                      <label>
                        Origem
                        <select
                          value={marketOrigin}
                          onChange={(e) => {
                            setMarketOrigin(e.target.value);
                            setPage(0);
                          }}
                        >
                          {[
                            "Todas",
                            "Particular",
                            "Repasse",
                            "Frota",
                            "Importado",
                            "Colecionável",
                          ].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Preço máximo
                        <input
                          aria-label="Preço máximo"
                          inputMode="decimal"
                          placeholder="R$ sem limite"
                          value={maxPrice}
                          onChange={(e) => {
                            setMaxPrice(maskBRL(e.target.value));
                            setPage(0);
                          }}
                        />
                      </label>
                      <label>
                        Ano mínimo
                        <input
                          type="number"
                          min="1950"
                          max={new Date().getFullYear()}
                          value={minYear || ""}
                          onChange={(e) => {
                            setMinYear(Number(e.target.value));
                            setPage(0);
                          }}
                        />
                      </label>
                      <label>
                        Km máximo
                        <input
                          type="number"
                          min="0"
                          value={maxKm || ""}
                          onChange={(e) => {
                            setMaxKm(Number(e.target.value));
                            setPage(0);
                          }}
                        />
                      </label>
                      <label>
                        Ordenar
                        <select
                          value={order}
                          onChange={(e) => setOrder(e.target.value)}
                        >
                          <option value="recent">Mais recentes</option>
                          <option value="price">Menor preço</option>
                        </select>
                      </label>
                    </div>
                  </details>
                  <div className="market-events">
                    <strong>Mercado em movimento</strong>
                    <p>
                      {g.simulation.marketEvents[0] ??
                        "Anúncios gerados no servidor. Outros lojistas podem comprar; atualizar a página não recria as ofertas."}
                    </p>
                  </div>
                  <div className="section-heading">
                    <h2>Encontre seu próximo negócio</h2>
                    <span>
                      {filtered.length ? page * 9 + 1 : 0}–
                      {Math.min(page * 9 + 9, filtered.length)} de{" "}
                      {filtered.length}
                    </span>
                  </div>
                  <div className={`car-grid fusion-market layout-${layout}`}>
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
                    <button
                      disabled={page === 0}
                      onClick={() => setPage(page - 1)}
                    >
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
            </>
          )}
          {tab === "Minha garagem" && (
            <>
              <div className="section-heading">
                <h2>
                  Seus veículos{" "}
                  <span>
                    {owned.length} / {g.capacity} VAGAS
                  </span>
                </h2>
                <button onClick={() => go("Marketplace")}>
                  Comprar veículo <Plus size={16} />
                </button>
              </div>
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
          {tab === "Minha trajetória" && (
            <LifePanel g={g} busy={busy} run={run} />
          )}
          {tab === "ME Check" && <DispatcherDesk g={g} busy={busy} run={run} />}
          {tab === "Oficina" && <WorkshopHub g={g} busy={busy} run={run} />}
          {tab === "Leilões" && (
            <AuctionPanel
              g={g}
              busy={busy}
              run={run}
              now={now}
              refresh={refresh}
            />
          )}
          {tab === "Minha loja" && <ShopPanel g={g} busy={busy} run={run} />}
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
          {tab === "Financeiro" && <BankPanel g={g} busy={busy} run={run} />}
          {tab === "Clube VIP" && (
            <>
              <div className="panel vip-intro">
                <Crown size={35} />
                <h2>Estilo é seu. O mérito também.</h2>
                <p>
                  Planos cosméticos, sem saldo extra ou prioridade em leilões.
                  Valores e benefícios serão definidos após a validação final.
                  Nenhuma assinatura ou cobrança será criada.
                </p>
                <p>
                  Estilo atual: <b className="gold">{g.plan}</b>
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
                    <strong className="plan-price">Em preparação</strong>
                    <ul>
                      {p.benefits.map((b) => (
                        <li key={b}>
                          <Check size={15} />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <p>Disponível após validação dos planos e pagamentos.</p>
                  </section>
                ))}
              </div>
            </>
          )}
          <div className="game-footer">
            <span>SUPREME TECH © {new Date().getFullYear()}</span>
            <span>ME / 0.6 · SOMENTE MOEDA VIRTUAL</span>
            <Link href="/creditos">Créditos das imagens</Link>
            <Link href="/privacidade">Privacidade</Link>
          </div>
        </main>
      </div>
      <nav className="bottom-nav">
        {tabs
          .filter(([t]) =>
            [
              "Visão geral",
              "Marketplace",
              "Mensagens",
              "Leilões",
              "Minha garagem",
            ].includes(t),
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
      {commandOpen && (
        <CommandSearch
          game={g}
          onNavigate={go}
          onClose={() => setCommandOpen(false)}
          onCar={(c) => {
            setCommandOpen(false);
            go(c.status === "market" ? "Marketplace" : "Minha garagem");
            open(c);
          }}
        />
      )}
      {car && !g.life?.pending && (
        <Modal
          label={chatOpen ? "Negociação do veículo" : "Detalhes do veículo"}
          className={chatOpen ? "negotiation-modal" : ""}
          onClose={() => {
            if (!busy) setSelected(null);
          }}
        >
          {chatOpen ? (
            <NegotiationChat
              key={`${car.id}:${car.listingRound ?? 0}:${car.sale?.active?.id ?? "waiting"}:${car.status === "market" ? "buy" : "owned"}`}
              game={g}
              car={car}
              cash={g.cash}
              chat={
                g.conversations?.[
                  chatId ??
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
                {(error || notice) && (
                  <p
                    className={`modal-feedback ${error ? "error" : ""}`}
                    role={error ? "alert" : "status"}
                  >
                    {error || notice}
                  </p>
                )}
                <span className="eyebrow">
                  {car.origin} / IDENTIDADE {car.id}
                </span>
                <p className="muted">
                  Modelo real. Preços, condição e histórico são simulados; não
                  representam cotação FIPE ou dados de um veículo à venda.
                </p>
                <h2 id="vehicle-title">
                  {modelOf(car).brand} {modelOf(car).name}
                </h2>
                <p>
                  {car.year} · {car.km.toLocaleString("pt-BR")} km ·{" "}
                  {car.location}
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
                <RegistryPanel game={g} car={car} busy={busy} run={run} />
                {car.status === "market" && (
                  <section className="negotiation-entry">
                    <details>
                      <summary>
                        Solicitar vistoria e consultar sistemas (serviço pago)
                      </summary>
                      <WorkshopPanel g={g} car={car} busy={busy} run={run} />
                    </details>
                    <h3>Converse com {car.seller?.name ?? "Marina"}</h3>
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
                    <WorkshopPanel g={g} car={car} busy={busy} run={run} />
                    {(car.loanLien ||
                      car.auctionLien ||
                      circulationBlocked(car)) && (
                      <p className="inline-error">
                        Anúncio bloqueado por garantia, penhor ou restrição
                        documental, estrutural ou de segurança.
                      </p>
                    )}
                    <label className="input-label">
                      Preço do anúncio (R$)
                      <input
                        type="text"
                        inputMode="decimal"
                        maxLength={24}
                        autoComplete="off"
                        value={amount}
                        onChange={(e) => setAmount(maskBRL(e.target.value))}
                      />
                    </label>
                    <p className="muted">
                      Publicação: {money(RULES.listingFee)} · Venda:{" "}
                      {RULES.saleFee}%
                    </p>
                    <button
                      className="button primary full"
                      disabled={
                        busy ||
                        !!car.loanLien ||
                        !!car.auctionLien ||
                        !!car.documentationJob ||
                        circulationBlocked(car)
                      }
                      onClick={() =>
                        run({
                          type: "list",
                          carId: car.id,
                          amount: parseBRL(amount) ?? 0,
                        })
                      }
                    >
                      Anunciar veículo <ArrowUpRight size={18} />
                    </button>
                  </>
                )}
                {car.status === "repair" && (
                  <WorkshopPanel g={g} car={car} busy={busy} run={run} />
                )}
                {car.status === "transit" && (
                  <section className="panel">
                    <h3>Transporte em andamento</h3>
                    <p>
                      Guincho/entrega contratada. Disponibilidade prevista:{" "}
                      {new Date(car.transportEnd!).toLocaleTimeString("pt-BR")}.
                    </p>
                  </section>
                )}
                {car.status === "withdrawn" && (
                  <p>
                    Este anúncio foi negociado por um outro lojista e está
                    encerrado.
                  </p>
                )}
                {car.status === "listed" && (
                  <section className="negotiation-entry">
                    <h3>
                      {car.sale?.active?.name ?? "Aguardando interessados"}
                    </h3>
                    <p>
                      {car.offer
                        ? `Você recebeu uma proposta de ${money(car.offer)}. Abra a conversa, compare e confira o pagamento.`
                        : "O anúncio está no ar. Novos interessados entram em contato com o tempo; você receberá mensagens quando chegarem."}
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
      {guideStep !== null && !g.life?.pending && (
        <Modal
          label="Tutorial"
          className="tutorial"
          onClose={() => {
            void finishGuide();
          }}
        >
          <span className="eyebrow">
            PRIMEIROS NEGÓCIOS / {guideStep + 1} DE {tutorial.length}
          </span>
          <BookOpen size={42} />
          <h2>
            {guideStep === 0
              ? "Sua jornada começa agora."
              : "Um passo para o próximo negócio."}
          </h2>
          <p>{tutorial[guideStep]}</p>
          <div className="hero-actions">
            <button
              className="button primary"
              onClick={() =>
                guideStep < tutorial.length - 1
                  ? setStep(guideStep + 1)
                  : void finishGuide()
              }
            >
              {guideStep === tutorial.length - 1 ? "Vamos jogar" : "Próximo"}{" "}
              <ChevronRight size={16} />
            </button>
            <button
              className="text-button"
              disabled={busy}
              onClick={() => {
                void finishGuide();
              }}
            >
              Começar a jogar
            </button>
          </div>
        </Modal>
      )}
      <DecisionDialog g={g} busy={busy} run={run} error={error} />
    </div>
  );
}
