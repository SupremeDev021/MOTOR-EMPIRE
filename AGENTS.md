<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Continuidade Motor Empire

Antes de alterar o projeto, leia README.md, PROJECT_STATUS.md, ROADMAP.md, CHANGELOG.md, GAME_DESIGN.md, ARCHITECTURE.md, DATABASE.md, DEPLOYMENT.md, SECURITY.md, ECONOMY.md, MONETIZATION.md e TESTING.md. O escopo completo está em docs/PRODUCT_BRIEF.md.

- Cada tarefa Cloud já é isolada. Use este checkout; não crie worktrees sem pedido explícito.
- Preserve alterações existentes. Não trate o protótipo demo como economia multiplayer pronta.
- Regras financeiras em src/game/config.ts, src/game/v2/ e src/game/engine.ts, valores sempre em centavos inteiros. Toda operação sensível é do servidor.
- O motor usa cópia privada e só efetiva ações válidas. Não remova validações de saldo, capacidade, estado ou idempotência para fazer testes passarem.
- Sessões demo V2 são isoladas, renovam a validade no acesso, expiram após 30 dias de inatividade e persistem em SQLite no volume local; nunca sincronize capital demo para conta real. Benefícios VIP simulados não são assinaturas.
- Autorização persistente é do PostgreSQL/RLS/RPC, não de user_metadata nem de esconder componentes. Não envie service-role keys ao navegador.
- Antes de considerar uma etapa concluída: typecheck, lint, testes relevantes, build e E2E para alterações do ciclo jogável. Atualize status e changelog. Não afirme deploy sem evidência.
- Por pedido do proprietário, nomes reais de veículos são permitidos. Use fotos próprias ou com licença comercial verificada e créditos; sem hotlinks ou dinheiro real em veículos. Preserve a identidade visual original.
- Não habilite pagamentos ou publique produção comercial sem homologar persistência, concorrência, RLS e webhooks.

## Continuidade V2

- Ler também docs/GAMEPLAY_V2_BRIEF.md e docs/BALANCING_V2.md. Não declarar as 22 seções integralmente prontas.
- Node 24+ obrigatório por node:sqlite. Demo usa .data/motor-demo-v2.sqlite (MOTOR_DB_PATH), WAL e transações. Não apagar .data para testar; E2E usa banco separado e porta 3001.
- Worker de src/instrumentation.ts deve concluir tarefas sem navegador e preservar vencidas para retry. Manter teto total de sete dias por ausência mesmo com worker contínuo.
- Defeitos e durabilidade nascem na geração. Projeção pública omite condição desconhecida, pisos, tetos e parâmetros privados. Diagnóstico/reparo não apagam histórico nem gravames.
- Caução é reserva; não contar como taxa ou receita. Capacidade inclui trânsito e vagas reservadas. Não misturar sala online com NPCs na contagem de presença.
- Supabase migration 003 é fundação preparada; faltam adaptador e worker hospedado. SQLite local não é produção distribuída. MOTOR_DEMO_SCENARIOS só em homologação, nunca promover capital de cenário.

## Interface integrada 0.3

- Ler docs/INTERFACE_FUSION.md. Listas/grade/temas são preferências visuais, nunca autoridade financeira.
- Inbox em src/game/inbox.ts deriva contatos da partida, valida chave/modo e persiste flags em Game.inbox; não cria mensagens de pessoas reais ou finge P2P operacional.
- Serviços em src/game/v2/care.ts usam a mesma carteira, despesas do ativo e jobs do worker. Acabamento não cura componentes, não apaga origem e não libera restrições.
- Slider mostra proporção ao pedido, não chance de aceite. Não trazer vantagem VIP de compra antecipada ou chance garantida das referências.

## Carreira e expansão 0.4

- Ler docs/VIDEO_REFERENCE_REVIEW.md e docs/EMPIRE_EXPANSION_PLAN.md. Imóveis/barcos/empresas/holding são planejamento, não funções financeiras ativas.
- Objetivos usam UTC real do servidor, separado do calendário econômico. Eventos só nascem de ações efetivas; nenhum refresh ou repetição de conversa/job concede progresso novo.
- Recompensas de carreira são XP e créditos cosméticos sem conversão para caixa/limite bancário. Resgate único e premiação concluída preservados após virada do período.
- Coleção deriva de ativos adquiridos, inclusive já vendidos. Não apagar esse histórico para liberar memória.
- Sessões renovam 30 dias apenas em request do usuário, não no worker. Não migrar capital demo para contas reais. Vídeo/quadros de referência ficam privados em .data/, nunca em public/ ou Git.

## Vida, placas e pregões — 0.5

- Ler docs/LIFE_SIMULATION.md. Vida usa o mesmo Game/ledger, resultado separado em life.netResult e incluído no resultado líquido. Não somar novamente ao saldo, lucro de veículos ou operatingPaid.
- Evento fixa risco na criação, omite roll na projeção pública e valida eventId/opção no servidor. Limite de um novo evento por dia econômico após primeira compra. Sempre preservar opção sem desembolso, contatos e contadores. Sem reroll por refresh, sem repetir crédito por replay.
- ME Check usa placa fictícia válida por ativo, consulta única paga e passivos criados antes da compra. Nunca inventar passivos na migração de ativos legados. Regularização não remove gravames de empréstimo/penhor nem origem/sinistro. Não expor débitos não consultados pela API.
- Propostas exclusivamente por range em centavos inteiros; não reintroduzir campo livre. Fotos exigem faixa de ano/acabamento revisados e atribuição; a falta de fonte não autoriza rotular imagem genérica como modelo correto.
- Pregões novos:20s, anti-snipe até8s, máximo40s; contratos legados45/12/90 preservados. Incrementos rápidos validados no servidor e reserva pelo custo total. Lojas/personagens têm nomes, mas não são jogadores online; manter distinção da sala compartilhada.
- Interface sem demo não equivale a produção autenticada. IDs internos de cookie/banco preservam saves; não renomear/apagar sem migração explícita.

## Experiência e prontidão — 0.6

- Ler docs/DESIGN_SYSTEM.md e docs/LAUNCH_READINESS.md. Estilos novos em experience.css, importados depois do legado; preservar o contraste dos dois temas e os limites de tela móvel.
- Navegação é definida em components/experience/navigation.ts; hashes preservam a área e histórico, nunca dados financeiros. Busca é local e abre as mesmas telas/detalhes, sem escrita econômica.
- TodayPanel deriva pendências reais, usa relógio recebido por prop para validade de ofertas e inclui parcelas devidas. Não criar tarefa/dívida por apresentação; não exibir tudo resolvido se há vencimentos.
- Modais focam apenas elementos visíveis. Contadores não devem alterar o nome acessível básico de um botão de navegação; descrição complementar pode informar pendências.
- Health não cria sessão nem expõe dados. audit:launch só lê e relata; código2 é bloqueio esperado, não autorização para aplicar migrations, publicar ou cobrar. Um HTTP200 de health não é atestado de prontidão comercial.

## Contas e operação 0.7

- Ler docs/ACCOUNT_DEPLOYMENT.md. APIs devem verificar sessão com getUser no servidor; identidade nunca vem do corpo. Vercel exige conta, sem persistência SQLite em disco.
- Snapshot PostgreSQL é canônico. Não alterar carteiras/tabelas de domínio por fora do commit com ledger. Sala e todas as carteiras afetadas devem ser confirmadas em uma única RPC.
- Nunca promover capital local/cenários. Não reinicializar carteiras legadas ou apagar .data. Conta Auth anterior ao schema pode concluir cadastro uma vez, com termos.
- HEAD204 não confirma tabela existente. Usar consulta real/RPC de saúde; teste hospedado é opt-in, cria só contas marcadas sem e-mail e remove somente seus próprios IDs com marcador verificado.
- Cron/backup/host precisam de evidência operacional. Timer local não é scheduler Vercel; não presumir plano pago.

## Cadastro 0.7.1

- Nome de usuário novo é normalizado antes da validação/envio (maiúsculas/acentos/espaços); o formato do banco continua3–24 ASCII a-z/0-9/_. Não normalizar ou regravar identificadores existentes.
- Formulário usa validação por campo; manter foco no erro real e preservar dados. Senha/termos não podem ser pulados ao remover validação nativa. Nunca colocar senha no URL.
- Textos públicos devem refletir progresso na conta Supabase. Navegador mantém sessão/preferências; limpeza local não apaga o snapshot da conta. Modo local legado continua isolado.
- Agendador externo e redirects foram comprovados; SMTP de caixa real não foi. Não confundir gerar/confirmar link administrativo sem envio com entrega de e-mail.

## Negociação e serviços 0.8

- Ler docs/GAMEPLAY_08.md. Anúncio novo não cria oferta imediatamente; contato tem ID/orçamento fixo privado. Nunca aceitar ação de contato antigo nem rerrolar ao recarregar. Ofertas legadas migram honestas, sem golpe retroativo.
- Conferência não credita dinheiro. Entrega sem conferência exige aceite; fraude perde o ativo e reconhece custo uma vez, sem novo débito de caixa/receita/XP de venda. Pagamento já identificado como pendente bloqueia entrega.
- Pedido do proprietário admite compra arriscada com passivos ocultos somente mediante consentimento explícito buy-unchecked. Consulta continua necessária para revelar o cadastro; nenhum diálogo substitui cadastro ou cria passivo retroativo.
- Novos serviços1–5min, diagnóstico completo2min. Prazos de contratos anteriores preservados. Despachante cobra uma vez, conclui pelo worker e nunca apaga origem/garantias ou novos débitos.
- Guia usa o mesmo capital inicial. Decisões aparecem agendadas uma por vez, bloqueiam ações até escolha e sempre têm alternativa sem desembolso. Não interromper liquidações automáticas/offline.
- A fixture de relógio Playwright só pode acessar loopback3001 e .data/e2e*.sqlite. Não criar acelerador de produção nem tocar saves reais para testar.
