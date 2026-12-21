# Arquitetura

- `src/app`: App Router, páginas públicas, conta/admin opcionais, endpoint demo Node.
- `src/components`: apresentação, shell responsivo, modal com Escape/trava de foco e registro opcional do service worker.
- `src/game/config.ts`: valores em centavos e progressão centralizados na demo.
- `src/game/catalog.ts`: 100 modelos e fábricas de instâncias com identidade própria.
- `src/game/engine.ts`: regras determinísticas, cópia antes de mutação, tick de reparos/leilões e livro financeiro. Sem React ou acesso a rede.
- `/api/game`: sessão HttpOnly isolada, Zod, origem verificada, idempotência, controle de revisão e rate limit por sessão.
- `src/services/supabase.ts`: cliente público opcional. Autoridade financeira persistente é das RPCs SQL.
- `supabase/`: migrations e seed. Essa economia ainda não é a persistência da demo.

Não há um serviço distribuído escondido atrás do protótipo. A `Map` global é apenas armazenamento demo de instância única; Vercel serverless pode alternar instâncias e perder a partida. O próximo adaptador deve usar PostgreSQL e operações atômicas completas, sem aceitar saldo, XP ou preços calculados pelo cliente. Nenhum servidor local é proposto como produção.

Páginas informativas são estáticas. Recursos financeiros não entram em cache do navegador/service worker. A UI atual agrupa as seções demo no GameClient; dividir em componentes de domínio ao ampliar cada área, preservando o motor puro.

Negociações: `src/game/negotiation.ts` define conversas e respostas contextuais; `NegotiationChat.tsx` apresenta os balões e envia apenas ações permitidas. A API valida chat-open/chat-reply; textos e horários são gerados pelo servidor. O motor registra também propostas e desfechos financeiros. O histórico da demo não é uma tabela Supabase nem um serviço de mensagens externas.
