# Motor Empire — negociação e serviços 0.8.0

Novidades0.8: anúncios com interessados após espera, negociações variadas e riscos virtuais, oficina em lote, despachante, serviços de1–5min, guia inicial e decisões obrigatórias durante a partida. [Regras e compatibilidade](docs/GAMEPLAY_08.md).

O jogo agora tem adaptador de progresso por conta no Supabase, além das partidas locais preservadas. Para publicar na Vercel, siga [contas e publicação](docs/ACCOUNT_DEPLOYMENT.md): instalar o banco, configurar variáveis, exigir login e agendar tarefas offline. A homologação Supabase foi aprovada e o site está publicado em https://motor-empire-sigma.vercel.app. Cadastro, redirects e agendador offline foram validados; limites operacionais estão registrados em [Publicação Vercel](docs/VERCEL_DEPLOYMENT.md). Não há pagamentos ativos.

# Motor Empire · Supreme Tech

Simulador automotivo empresarial em português. Versão **0.6.0, validação jogável**, com dinheiro exclusivamente virtual. O escopo completo V2 permanece em [docs/GAMEPLAY_V2_BRIEF.md](docs/GAMEPLAY_V2_BRIEF.md); esta entrega implementa o núcleo, não todos os módulos comerciais do briefing.

## Executar

Node **24+** (`.nvmrc`) é obrigatório para `node:sqlite`.

```sh
npm ci
npm run dev -- --port 3000
```

Produção local: `npm run build` e `npm run start -- --port 3000`. Rotas: `/`, `/jogar`, `/conta`, `/admin`, `/planos`, `/creditos`, `/termos`, `/privacidade`. A demo funciona sem Supabase.

Marketplace procedural, negociações em conversa, garagem, ME Bank, oficina por componentes, leilão NPC e sala compartilhada entre sessões, loja e funcionários compartilham a carteira do servidor. Começo: R$ 30 mil, duas vagas. Um dia econômico equivale a dez minutos reais. Não há indicação de lucro garantido.

A demo agora persiste em SQLite (`.data/motor-demo-v2.sqlite`, ou `MOTOR_DB_PATH`), com transações, controle de revisão e worker recuperável. Reiniciar o processo preserva sessões enquanto o arquivo e o cookie existirem; sessões expiram após 30 dias de inatividade (renovados a cada acesso). Precisa de um servidor Node contínuo e disco persistente. Não suporta economia distribuída em Vercel/serverless.

`MOTOR_DEMO_SCENARIOS=1` habilita cinco cenários apenas na demo isolada. Escolha única antes da primeira operação, capital identificado no extrato, sem promoção para contas reais. VIP continua apresentação sem cobrança.

## Verificar

```sh
npm run typecheck
npm run lint
npm test
npm run build
E2E_PRODUCTION=1 npm run test:e2e
```

E2E usa porta **3001** e banco separado, sem consumir o progresso da demo em 3000. Cloud: Chromium em `/usr/bin/chromium`; CI: Playwright gerenciado. Veja [TESTING.md](TESTING.md).

## Integrações

`.env.example` documenta nomes; nunca versionar credenciais. Auth/admin Supabase são opcionais e independentes da demo. Três migrations e seed foram executados em PGlite; **não aplicados no projeto hospedado**. Migration 003 prepara RLS, contratos, componentes, tarefas e commit transacional exclusivo do serviço; falta o adaptador PostgreSQL completo.

O acesso ao Supabase e Wikimedia foi bloqueado pelo proxy Cloud (403). Domínios foram salvos no rascunho de configuração, ainda dependem de aplicação. Nomes dos veículos são reais, atributos são fictícios, imagens permanecem placeholders identificados. Status detalhado em [PROJECT_STATUS.md](PROJECT_STATUS.md), publicação em [DEPLOYMENT.md](DEPLOYMENT.md).

## Interface integrada 0.3

Classificados compactos no celular e catálogo em grade no desktop, com seleção de visualização e temas claro/escuro. Caixa de mensagens reúne negociações, banco, leilões e oficina, com busca, leitura, arquivamento e silêncio persistidos. Propostas têm slider e projeção financeira, sem promessa de aceite. Oficina inclui lavagem, polimento e higienização com custos e prazos reais do servidor. Veja docs/INTERFACE_FUSION.md.

## Carreira e próximos mercados — 0.4

Carreira por capítulos, objetivos diários e semanais, coleção e emblemas de estilo operacionais. Progresso vem de ações reais da partida, recompensas concluídas aguardam resgate e login não gera dinheiro. A seção Expansões apresenta imóveis, barcos, empresas e holding como fases futuras explicitamente fechadas. Análise do vídeo em docs/VIDEO_REFERENCE_REVIEW.md e plano em docs/EMPIRE_EXPANSION_PLAN.md.

## Vida, decisões e documentação — 0.5

A área **Minha trajetória** conecta acontecimentos de vida/negócios ao caixa, reputação, estresse, crédito e ofertas. Resultado fixado ao surgir, alternativas e riscos visíveis, uma decisão por evento e no máximo um novo acontecimento por dia econômico após primeira compra. Histórico, contatos e carreira seguem entre as fases; imóveis/barcos/empresas continuam no mapa de próximas fases. Regras em [docs/LIFE_SIMULATION.md](docs/LIFE_SIMULATION.md).

ME Check consulta placas fictícias com tributos, multas, financiamento anterior e restrições bancárias que desvalorizam o ativo e bloqueiam revenda. Consulta R$40 uma vez por veículo/partida; regularização exige consentimento, saldo e ativo próprio sem garantia. Propostas somente por slider, centavos inteiros e BRL. Pregões de 45s, janela final de 12s e teto 90s (próxima sala online em 5s), com incrementos rápidos e lojas/personagens identificados no regulamento. Sala online separada usa presença real do servidor.

Interface sem rótulos de demonstração; preços provisórios/seletores de plano removidos. Fotos exatas ainda bloqueadas pela política de rede; importador exige geração/acabamento e anos revisados e recusa usar fotografia fora da faixa da instância. O progresso anterior é preservado, sem inventar novas dívidas em veículos legados. Cobranças não foram habilitadas.

## Redesenho e publicação — 0.6

Visual unificado em temas claro/escuro, menu por operação/jornada, busca rápida (Ctrl/⌘K), URLs de seção e agenda do negócio. Relatório de publicação em [docs/LAUNCH_READINESS.md](docs/LAUNCH_READINESS.md) e padrões de interface em [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

`GET /api/health` verifica saúde local sem criar sessão. `npm run audit:launch -- --network` produz relatório sem segredos; retorna2 enquanto houver bloqueios e não aplica configurações. A versão permanece de validação controlada: faltam vínculo conta/progresso, integração/validação do banco hospedado, infraestrutura permanente e obrigações operacionais descritas no relatório. Planos e pagamentos continuam posteriores à validação gratuita.
