import type { Game, Action } from "./engine";
import { modelOf } from "./catalog";
export type InboxState = { read?: string; archived?: boolean; muted?: boolean };
export type InboxThread = {
  id: string;
  name: string;
  subtitle: string;
  text: string;
  at: number;
  token: string;
  target: string;
  carId?: string;
  conversationId?: string;
  unread: boolean;
  archived: boolean;
  muted: boolean;
};
export function inboxThreads(g: Game): InboxThread[] {
  const raw: Omit<InboxThread, "unread" | "archived" | "muted">[] = [];
  for (const chat of Object.values(g.conversations ?? {})) {
    const c = g.cars.find((c) => c.id === chat.carId),
      last = chat.messages.at(-1);
    if (!c || !last) continue;
    const m = modelOf(c);
    raw.push({
      id: `chat:${chat.id}`,
      name:
        chat.contactName ??
        (chat.direction === "buy"
          ? (c.seller?.name ?? "Vendedor")
          : "Comprador"),
      subtitle: `${m.brand} ${m.name}`,
      text: last.text,
      at: last.at,
      token: `${last.id}:${last.at}`,
      target: "conversation",
      carId: c.id,
      conversationId: chat.id,
    });
  }
  const pending =
    g.career?.awards.filter((a) => a.claimedAt === undefined) ?? [];
  raw.push({
    id: "career",
    name: "Carreira Motor Empire",
    subtitle: "Objetivos e conquistas",
    text: pending.length
      ? `${pending.length} recompensas aguardando resgate.`
      : "Seu próximo capítulo e os desafios estão disponíveis.",
    at: g.career?.awards.at(-1)?.at ?? g.started,
    token: `${g.career?.awards.length ?? 0}:${pending.length}`,
    target: "Carreira",
  });
  if (g.life?.pending || g.life?.history.length)
    raw.push({
      id: "life",
      name: "Sua trajetória",
      subtitle: "Vida e negócios",
      text: g.life.pending?.title ?? g.life.history[0].title,
      at: g.life.pending?.at ?? g.life.history[0].at,
      token: g.life.pending?.id ?? `resolved:${g.life.history[0].id}`,
      target: "Minha trajetória",
    });
  const bank = g.ledger.find((e) => /ME Bank|empresariais/.test(e.description));
  const message = g.simulation.bankMessages[0];
  raw.push({
    id: "bank",
    name: "Lívia · ME Bank",
    subtitle: "Gerente virtual · contratos e vencimentos",
    text:
      bank && bank.at >= (message?.at ?? 0)
        ? bank.description
        : (message?.text ?? "Sua conta empresarial está disponível."),
    at: Math.max(bank?.at ?? 0, message?.at ?? g.started),
    token: `${bank?.id ?? 0}:${message?.at ?? 0}:${g.simulation.bills.length}:${g.simulation.loans.map((l) => l.status).join(",")}`,
    target: "Financeiro",
  });
  const a = g.auction;
  raw.push({
    id: "auction",
    name: "Casa Vértice · Leilões",
    subtitle: a.closed ? "Pregão encerrado" : "Pregão em andamento",
    text: a.history.at(-1) ?? "Consulte o edital antes de participar.",
    at: a.opened,
    token: `${a.id}:${a.history.length}:${a.closed}`,
    target: "Leilões",
  });
  const job = g.cars.flatMap((c) => c.jobs ?? []).at(-1);
  raw.push({
    id: "workshop",
    name: "Oficina Motor Empire",
    subtitle: "Diagnósticos, serviços e reparos",
    text: job
      ? "Há um serviço em andamento. Consulte o prazo na oficina."
      : (g.messages.find((m) => m.startsWith("Oficina:")) ??
        "Diagnostique antes de reparar. Consulte serviços e orçamentos."),
    at:
      g.ledger.find((e) =>
        ["inspection", "repair", "care"].includes(e.category ?? ""),
      )?.at ?? g.started,
    token: `${g.simulation.completedJobs.length}:${job?.id ?? "idle"}`,
    target: "Oficina",
  });
  const doc = g.cars.find((c) => c.documentationJob);
  const docEntry = g.ledger.find((e) => e.category === "documentation");
  if (doc || docEntry)
    raw.push({
      id: "dispatcher",
      name: "Lígia · ME Despachante",
      subtitle: "Documentação veicular",
      text: doc
        ? `Protocolo de ${doc.registry?.plate} em andamento.`
        : "Confira a situação dos protocolos e da documentação.",
      at: doc?.documentationJob?.started ?? docEntry!.at,
      token: doc?.documentationJob?.id ?? `done:${docEntry?.id}`,
      target: "ME Check",
    });
  return raw
    .map((t) => ({
      ...t,
      unread: g.inbox?.[t.id]?.read !== t.token,
      archived: !!g.inbox?.[t.id]?.archived,
      muted: !!g.inbox?.[t.id]?.muted,
    }))
    .sort((a, b) => b.at - a.at);
}
export function inboxAction(g: Game, a: Action) {
  if (a.type !== "inbox-update") return false;
  const t = inboxThreads(g).find((t) => t.id === a.choice);
  if (
    !t ||
    !["read", "archive", "unarchive", "mute"].includes(a.inboxMode ?? "")
  )
    throw Error("Conversa ou operação indisponível.");
  g.inbox ??= {};
  const s = (g.inbox[t.id] ??= {});
  if (a.inboxMode === "read") s.read = t.token;
  if (a.inboxMode === "archive") s.archived = true;
  if (a.inboxMode === "unarchive") s.archived = false;
  if (a.inboxMode === "mute") s.muted = !s.muted;
  return true;
}
