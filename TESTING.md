# Verificação V2

Node 24+ e `npm ci`. Executar `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `E2E_PRODUCTION=1 npm run test:e2e`.

Vitest cobre regras financeiras, conversas, BRL, crédito/juros/parcelas, inadimplência, garantia/retomada/excedente, renegociação, salários, dia econômico, teto de ausência com worker contínuo, peças/reincidência, sinistro/descarte, preservação de componentes, mercado por tempo e dados privados. Testes SQLite validam reinício em arquivo, duas conexões com revisão antiga, replay e scheduler sem navegador. Sala com duas sessões exercita reserva/superação/encerramento/transferência únicos.

SQL: migrations 001–003 e seed em PGlite, RLS e negação de escrita, compra e ledger, admin protegido/auditado, commit V2 exclusivo do serviço, replay e rollback por saldo sem lançamento correspondente. Não substitui banco Supabase hospedado ou concorrência PostgreSQL entre servidores.

Simulador: seis perfis, dez sementes, dez dias por perfil, conservação de saldo/ledger e recuperação legítima. Teste adicional repete vinte empréstimos/quitacões e verifica tarifa, sem lucro gratuito. Relatório em `docs/BALANCING_V2.md`; não é garantia de ausência de exploits nem estudo de inflação global.

Playwright: Chromium desktop e emulação iPhone13, ciclo compra–diagnóstico–reparo–anúncio–venda, máscara BRL/limites, origem pública com Host interno, isolamento e idempotência, caução/edital, configurações/funcionário/crédito/quitação, disputa real entre duas sessões e cenário único de homologação. Testes sempre iniciam seu próprio servidor **3001**, banco `.data/e2e.sqlite` (substituível com `MOTOR_E2E_DB`), semente fixa e flag de cenários. Não executam operações no banco da demo em 3000. Testes de relógio usam tempo controlado no motor; E2E aguarda conclusão real da oficina.

Cloud usa `/usr/bin/chromium`; CI instala navegador Playwright com `--with-deps`. Capturas em `test-results/`, não versionadas. Banco mobile e páginas de leilão/loja inspecionados visualmente. Tabelas longas têm rolagem horizontal interna.

Limites: emulação não é aparelho real. Nenhum teste Supabase hospedado/Auth/e-mail/Realtime, carga distribuída, pagamento ou deploy comercial foi executado. CI está versionado; resultado remoto não foi observado. Rodada final: **96 testes Vitest aprovados em sete arquivos**. Typecheck, lint e build aprovados. **16 testes Playwright de produção aprovados**, oito por viewport (desktop e mobile), sem skips. A simulação mais pesada tem timeout explícito de 30s; a primeira rodada concorrendo com outros checks ultrapassou o padrão de 5s e foi repetida integralmente com as mesmas assertivas.

Smoke final na porta 3000: build 0.2.0, bind 0.0.0.0, GET / e /jogar HTTP 200, API V2 com 100 carros/duas vagas/R$ 30 mil e cenários habilitados; compra HTTP 200 usando a origem exata da preview, débito correto, veículo na garagem e ledger conservado. Verificado pelo endereço não loopback. Processo antigo foi substituído somente após testes; banco E2E separado. Não equivale a deploy comercial externo.

## Atualização de interface 0.3

101 testes Vitest aprovados em oito arquivos. Novos testes verificam leitura/arquivo/silêncio sem movimento financeiro, persistência e replay do comando de inbox, execução única de estética, cobrança, recusa de carro alheio/sem saldo/serviço repetido e preservação dos defeitos desconhecidos. Suite Playwright ampliada para tema persistido, lista/grade, propostas recebidas, mercado futuro explícito, caixa de mensagens, retomada de chat, slider e contratação de lavagem. **22 testes Playwright de produção aprovados**, 11 em desktop e 11 em mobile, incluindo o ciclo financeiro anterior. Capturas do catálogo claro, classificados mobile, central de mensagens e proposta guiada inspecionadas. Após ajustes finais de contraste/compactação, os quatro cenários visuais afetados foram repetidos separadamente; **quatro testes visuais aprovados**. A navegação entre seções também passa a retornar ao topo, evitando abrir o mercado no meio da lista.

Smoke da 0.3.0 na porta 3000: renderização /jogar em desktop e mobile, sem overflow, comando de leitura de inbox HTTP200 pela origem pública exata com saldo preservado, e GET /jogar HTTP200 pelo endereço não loopback. Processo atualizado com o build validado; dados SQLite preservados.

## Atualização 0.4 — referência em vídeo e progressão

112 testes Vitest aprovados em nove arquivos. Onze novos cenários cobrem presença por dia UTC, resgate único, contatos distintos, conclusão de serviço, recuperação atravessando meia-noite, margem semanal com prejuízo, créditos/emblemas sem efeito financeiro, coleção após venda, cookie/sessão de 30 dias e idempotência no snapshot. Testes do worker confirmam que atividade de fundo não renova validade.

28 testes Playwright de produção aprovados, 14 por viewport desktop/mobile. Novos fluxos: presença, primeira compra e capítulo, coleção adquirida, desafio por contatos, recompensa sem caixa, mapa de expansões fechado para operações. Após ajustes finais de exibição UTC e mensagens de carreira, os seis cenários afetados foram repetidos sobre novo build; **seis testes aprovados**. Teste de cookie exige Max-Age=2592000. Capturas de carreira/eventos/expansões em test-results/, ignoradas no Git.

Vídeo de referência analisado visualmente: 212,5s, 35 quadros regulares e 22 transições de cena. Isso não valida comportamento interno dos jogos nem substitui acesso integral aos sites. Vídeo e quadros ficam privados fora de public/ e Git.

Smoke final 0.4 na porta 3000: API com carreira inicial, cookie de 30 dias, presença/replay pela origem exata da preview preservando caixa, /jogar /termos /privacidade HTTP200 pelo endereço não loopback. Revisão mobile confirma selo do objetivo contido no card e sem overflow. Build iniciado com banco anterior preservado; snapshots novos passam a usar as regras de carreira e retenção.
