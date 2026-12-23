import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
import { random } from "../v2/random";
export type LifeChoice = {
  id: string;
  label: string;
  description: string;
  goodCash: number;
  badCash: number;
  goodReputation: number;
  badReputation: number;
  stress: number;
  chance: number;
  contact?: string;
};
export type LifeEvent = {
  id: string;
  title: string;
  text: string;
  day: number;
  at: number;
  choices: LifeChoice[];
  roll?: number;
};
export type LifeHistory = {
  id: string;
  title: string;
  choice: string;
  text: string;
  cash: number;
  reputation: number;
  day: number;
  at: number;
};
export type LifeState = {
  version: 1;
  lastEventDay: number;
  sequence: number;
  stress: number;
  netResult: number;
  decisions: number;
  contacts: string[];
  nextAt?: number;
  pending?: LifeEvent;
  history: LifeHistory[];
};
export function ensureLife(g: Game): LifeState {
  return (g.life ??= {
    version: 1,
    lastEventDay: -1,
    sequence: 0,
    stress: 25,
    netResult: 0,
    decisions: 0,
    contacts: [],
    history: [],
  });
}
export function lifeStage(g: Game) {
  return g.sales >= 10 && g.capacity >= 6
    ? "Gestão de revenda"
    : g.sales >= 3
      ? "Construção da loja"
      : "Primeiros negócios";
}
const clamp = (n: number) => Math.max(0, Math.min(100, n));
export function lifeTick(g: Game, now: number) {
  const s = ensureLife(g),
    day = g.simulation.day;
  if (!g.buys || s.pending || day <= s.lastEventDay) return false;
  if (s.nextAt === undefined) {
    s.nextAt =
      now +
      45000 +
      Math.floor(
        random(g.simulation.seed + s.sequence * 173 + day * 7919)() * 105000,
      );
    return true;
  }
  if (now < s.nextAt) return false;
  const rng = random(
    g.simulation.seed + 44087 + (s.sequence + 1) * 7919 + day * 173,
  );
  const stake = Math.max(
    1000,
    Math.min(50000, Math.floor((g.cash * 0.025) / 100) * 100),
  );
  const chance = Math.max(
    25,
    Math.min(
      75,
      60 -
        Math.floor(s.stress / 5) +
        Math.floor((g.simulation.reputation - 50) / 10),
    ),
  );
  const choice = (
    id: string,
    label: string,
    description: string,
    goodCash: number,
    badCash: number,
    goodReputation: number,
    badReputation: number,
    stress: number,
    odds = 100,
    contact?: string,
  ): LifeChoice => ({
    id,
    label,
    description,
    goodCash,
    badCash,
    goodReputation,
    badReputation,
    stress,
    chance: odds,
    contact,
  });
  const pool = [
    {
      title: "Um fornecedor oferece um lote de oportunidade",
      text: "Um contato promete peças com grande desconto. O lote pode render uma economia ou conter itens sem utilidade. Esse resultado entra no caixa da loja.",
      choices: [
        choice(
          "review",
          "Conferir procedência",
          "Pagar pela revisão e proteger sua reputação.",
          -stake,
          -stake,
          3,
          3,
          -3,
        ),
        choice(
          "risk",
          "Apostar no lote",
          "A economia pode virar prejuízo. Considere o pior resultado antes de decidir.",
          stake,
          -stake * 2,
          2,
          -3,
          8,
          chance,
        ),
        choice(
          "pass",
          "Recusar e manter a reserva",
          "Preservar caixa e seguir com os fornecedores atuais.",
          0,
          0,
          0,
          0,
          -1,
        ),
      ],
    },
    {
      title: "Um cliente volta com uma reclamação",
      text: "Depois de uma conversa de venda, um cliente relata ruído intermitente. A forma de atender pode melhorar sua reputação ou prejudicar os próximos negócios.",
      choices: [
        choice(
          "review",
          "Oferecer avaliação independente",
          "Assumir o custo do atendimento.",
          -stake,
          -stake,
          5,
          5,
          2,
        ),
        choice(
          "risk",
          "Negociar uma solução por telefone",
          "Pode resolver sem custo ou exigir um ressarcimento maior.",
          0,
          -stake * 2,
          2,
          -6,
          8,
          chance,
        ),
        choice(
          "pass",
          "Agendar atendimento e ouvir o cliente",
          "Reservar tempo para tratar o caso sem contratar apoio agora.",
          0,
          0,
          0,
          0,
          6,
        ),
      ],
    },
    {
      title: "A rotina está cobrando seu preço",
      text: "Visitas ao pátio, documentos e telefonemas tomaram a semana. Seu nível de estresse influencia as chances dos próximos acontecimentos.",
      choices: [
        choice(
          "review",
          "Reservar tempo para descansar",
          "Organizar apoio para se afastar um pouco.",
          -stake,
          -stake,
          0,
          0,
          -18,
        ),
        choice(
          "risk",
          "Aceitar um serviço extra de avaliação",
          "Uma renda de serviço é possível, mas um erro pode gerar retrabalho.",
          stake,
          -stake,
          1,
          -2,
          15,
          chance,
        ),
        choice(
          "pass",
          "Reorganizar a agenda",
          "Reduzir o ritmo sem contratar apoio.",
          0,
          0,
          0,
          0,
          -6,
        ),
      ],
    },
    {
      title: "Convite para uma reunião de negócios",
      text: "Corretores, donos de oficinas e pequenos empresários estarão juntos. Construir uma rede pode abrir portas para a diversificação do seu império.",
      choices: [
        choice(
          "review",
          "Participar e conhecer o setor imobiliário",
          "Investir em relacionamento para as próximas fases.",
          -stake,
          -stake,
          3,
          3,
          3,
          100,
          "property",
        ),
        choice(
          "risk",
          "Apresentar seu negócio a investidores",
          "Pode fortalecer sua imagem ou deixar uma impressão ruim.",
          0,
          0,
          6,
          -4,
          8,
          chance,
          "business",
        ),
        choice(
          "pass",
          "Conhecer um operador de marina por chamada",
          "Primeiro contato com o mercado náutico, sem investimento.",
          0,
          0,
          1,
          1,
          -1,
          100,
          "marine",
        ),
      ],
    },
    {
      title: "Uma proposta com informação omitida",
      text: "Um intermediário sugere deixar um histórico de sinistro fora da conversa para facilitar uma venda futura. Sua reputação acompanha você em todos os mercados.",
      choices: [
        choice(
          "review",
          "Exigir transparência no atendimento",
          "Reforçar o padrão de divulgação do histórico.",
          0,
          0,
          4,
          4,
          -2,
        ),
        choice(
          "risk",
          "Aceitar uma auditoria do processo",
          "Pagar uma verificação externa e corrigir falhas.",
          -stake,
          -stake,
          7,
          7,
          2,
        ),
        choice(
          "pass",
          "Recusar a intermediação",
          "Continuar trabalhando pelos canais atuais.",
          0,
          0,
          1,
          1,
          0,
        ),
      ],
    },
    {
      title: "Uma despesa pessoal inesperada",
      text: "Um reparo doméstico precisa de atenção. Você pode contratar alguém ou tentar resolver por conta própria. Vida pessoal e caixa fazem parte da mesma trajetória.",
      choices: [
        choice(
          "review",
          "Contratar um profissional",
          "Custo conhecido, com menos desgaste.",
          -stake,
          -stake,
          0,
          0,
          -5,
        ),
        choice(
          "risk",
          "Tentar resolver sozinho",
          "Pode economizar parte do custo ou precisar refazer o serviço.",
          -Math.ceil(stake / 3),
          -stake * 2,
          0,
          0,
          10,
          chance,
        ),
        choice(
          "pass",
          "Fazer apenas o reparo essencial",
          "Conter a despesa e adiar a melhoria estética.",
          -Math.ceil(stake / 2),
          -Math.ceil(stake / 2),
          0,
          0,
          3,
        ),
        choice(
          "reserve",
          "Reorganizar sem desembolso imediato",
          "Escolher uma solução provisória e preservar o caixa.",
          0,
          0,
          0,
          0,
          6,
        ),
      ],
    },
  ];
  const event = pool[Math.floor(rng() * pool.length)];
  s.pending = {
    ...event,
    id: `life-${++s.sequence}`,
    day,
    at: now,
    roll: Math.floor(rng() * 100),
  };
  s.lastEventDay = day;
  s.nextAt = undefined;
  return true;
}
export function lifeAction(g: Game, a: Action, now: number) {
  if (a.type !== "life-choice") return false;
  const s = ensureLife(g),
    event = s.pending;
  if (!event || a.eventId !== event.id)
    throw Error("Este acontecimento já foi resolvido ou não está disponível.");
  const option = event.choices.find((c) => c.id === a.choice);
  if (!option) throw Error("Escolha inválida para este acontecimento.");
  if (g.cash < Math.max(0, -option.goodCash, -option.badCash))
    throw Error(
      "Reserve saldo para o pior custo desta decisão ou escolha outra alternativa.",
    );
  const good = (event.roll ?? 100) < option.chance;
  const amount = good ? option.goodCash : option.badCash,
    rep = good ? option.goodReputation : option.badReputation;
  postLedger(
    g,
    amount,
    `Trajetória • ${event.title} • ${option.label}`,
    now,
    "life",
  );
  s.netResult += amount;
  s.decisions++;
  s.stress = clamp(s.stress + option.stress);
  const previous = g.simulation.reputation;
  g.simulation.reputation = clamp(previous + rep);
  if (good && option.contact && !s.contacts.includes(option.contact))
    s.contacts.push(option.contact);
  const text = good
    ? "A decisão teve o resultado favorável previsto."
    : "O risco se concretizou. O resultado desfavorável foi registrado.";
  s.history.unshift({
    id: event.id,
    title: event.title,
    choice: option.label,
    text,
    cash: amount,
    reputation: g.simulation.reputation - previous,
    day: g.simulation.day,
    at: now,
  });
  s.history = s.history.slice(0, 120);
  g.messages.unshift(`Sua trajetória: ${event.title}. ${text}`);
  g.xp += 5;
  s.pending = undefined;
  s.nextAt = undefined;
  return true;
}
export function publicLife(g: Game) {
  if (!g.life) return undefined;
  return {
    ...g.life,
    nextAt: undefined,
    pending: g.life.pending
      ? { ...g.life.pending, roll: undefined }
      : undefined,
  };
}
