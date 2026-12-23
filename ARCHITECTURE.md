# Arquitetura V2

`src/game/engine.ts` coordena ações sobre cópias privadas e um livro financeiro único. `src/game/accounting.ts` registra movimentos em centavos com saldo não negativo. Não há duplicação de carteira por módulo.

- `src/game/v2/rules.ts`: regras econômicas; contratos guardam juros, parcelas e condições próprios.
- `market.ts`, `vehicles.ts`: geração estável por semente de gameplay, componentes e projeção pública sem defeitos desconhecidos/pisos privados.
- `bank.ts`, `shop.ts`, `workshop.ts`, `auctions.ts`: regras de domínio sem React ou rede. `simulation.ts` coordena calendário e jobs.
- `src/server/store.ts`: SQLite/WAL, transações `BEGIN IMMEDIATE`, snapshots privados, revisão, chaves idempotentes e filas por `next_due`.
- `src/server/rooms.ts`: sala compartilhada com liquidação de carteiras e propriedade na mesma transação SQLite. IDs de sessão não aparecem na projeção pública.
- `src/instrumentation.ts`: inicia worker Node de um segundo no startup; tarefas permanecem vencidas após falhas e são tentadas novamente. Não exige navegador conectado. Recuperação limitada e idempotente.
- `/api/game`, `/api/auction-room`: validação Zod, origem exata e cookie V2 HttpOnly; nunca aceitam saldo/defeitos/propriedade calculados pelo cliente.
- `src/components/v2`: interfaces separadas por domínio; GameClient preserva navegação e chat de negociação.
- `src/game/v2/scenarios.ts`: cenários disponíveis apenas quando a flag de homologação é habilitada no servidor, uma vez em sessão inicial.

SQLite persiste a demo local por até 30 dias de inatividade, desde que o arquivo/volume sejam preservados. Não é backend distribuído nem adequada persistência serverless. O worker depende de processo ativo; após suspensão/reinício recupera tarefas pelo estado salvo.

`supabase/migrations/003` prepara tabelas/RLS e commit de snapshot+carteira+ledger exclusivo do serviço. O adaptador de jogo PostgreSQL e a projeção transacional das tabelas de domínio ainda faltam. Configurar as chaves públicas não conecta automaticamente o jogo demo ao Supabase.

Conta e administração usam cliente Supabase opcional; nenhuma chave privilegiada vai para o browser. Service worker não armazena respostas financeiras e offline não executa operações.

Interface 0.3: componentes em src/components/fusion para inbox, canais de mercado, proposta guiada e estética. src/game/inbox.ts produz threads a partir de conversas, ledger e estados de serviço; flags de leitura/arquivo/silêncio vivem no snapshot privado SQLite. Cliente envia apenas chave de thread própria e modo validado. Preferências claro/escuro e lista/grade ficam no localStorage sem autoridade sobre o jogo.

src/game/v2/care.ts concentra preços e metas de acabamento. workshop.ts cobra e agenda job care; o mesmo worker conclui uma vez e registra histórico. Campos estéticos não substituem condição real dos componentes. Adaptador PostgreSQL futuro deve contemplar inbox e care; a migração hospedada ainda não foi executada.

Carreira 0.4 em src/game/career/engine.ts: eventos de ações efetivas, períodos UTC, premiações únicas guardadas e coleção derivada de ativos. Funciona no mesmo snapshot transacional SQLite; as mutações não aceitam XP, crédito ou progresso do cliente. Conclusão de diagnóstico/reparo usa o vencimento real do job ao recuperar, preservando objetivos de períodos anteriores. Expansões define contrato inicial multiativo, com somente vehicle ativo.

Interface0.6: navigation.ts centraliza seções/grupos/slugs; CommandSearch busca dados já públicos da partida e TodayPanel deriva pendências sem mutar o domínio. experience.css fornece a camada visual comum depois do CSS legado. Hashes são estado de navegação, sem identificadores financeiros privados. /api/health não chama request nem cria sessão: somente leitura de prontidão local. O preflight é diagnóstico, não adaptador Auth ou implantação.

## Adaptador de conta 0.7

server/accounts valida Auth pelo SDK, persiste snapshot privado em PostgreSQL e reutiliza o motor. APIs de jogo/sala enviam só a projeção pública. CAS/idempotência e ledger na RPC evitam escrita perdida; sala realiza commit único com todas as carteiras. SQLite :memory: serve somente como ponte transacional de cálculo da sala, sem autoridade persistente. Vercel exige login e evita getStore() em disco. Cron autenticado e worker contínuo usam as mesmas regras. Guia e limites em docs/ACCOUNT_DEPLOYMENT.md.
