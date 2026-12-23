# Validação0.8.0

- Vitest:165 aprovados e1 teste remoto opt-in ignorado na suíte normal. Inclui SQL/RLS, contas, regras, balanceamento e14 cenários novos de negociação/serviços/decisões.
- Playwright:56 cenários distintos desktop/mobile (46 gameplay/tutorial e10 conta). A rodada completa aprovou54; duas asserções ainda esperavam uma frase anterior da conversa e foram corrigidas/reexecutadas separadamente nos dois tamanhos. Não houve alteração financeira para ajustar o teste.
- Tipos, ESLint e build de produção aprovados. Dez verificações adicionais dos fluxos alterados passaram contra o build otimizado, incluindo os dois testes de guia repetidos após aguardar a resposta da API antes de verificar a janela. Evidências da publicação em docs/VERCEL_DEPLOYMENT.md.
- A fixture privada de relógio dos testes verifica o contrato1–5min e vence somente jobs da sessão no banco dedicado e2e. Regras de atraso, limites e preservação de contratos antigos também são testadas pelo relógio do motor. Não há acelerador em produção.
- Homologação0.8 na Vercel/Supabase aprovada: guia sem novo aporte, outra conta isolada, interessado após25s, conferência/venda e saldo/ledger conservados. Diagnóstico offline em116s e despachante offline em114s (contrato105s), sem navegador, request do jogador nem tick manual. Quatro contas temporárias marcadas removidas; nenhum e-mail enviado e nenhuma alteração manual de capital. Treze scripts públicos e170 arquivos de envio sem credenciais privadas.
- O utilitário opt-in scripts/validate-account-runtime.mjs foi ajustado para guia, decisões pendentes, diagnóstico por prazo real e espera/conferência de compradores. Sintaxe/lint aprovados; não confundir a manutenção desse utilitário com a prova externa do cron descrita acima.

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

## Atualização 0.5 — vida, placas e pregões rápidos

**130 testes Vitest aprovados em 12 arquivos**, typecheck, lint e build aprovados. Novos cenários cobrem placas estáveis/únicas, migração sem inventar débitos, consulta/recobrança, projeção privada, compra com consentimento, bloqueio de anúncio/descarte/garantias, quitação com orçamento do servidor e conservação de custos; nomes Unicode e rejeição de controles; evento de vida imutável, opção inválida, pior custo, resultado único, saldo/ledger, score, contatos, estresse e persistência de sorteio; leilão45s/janela12s/teto90s, incremento adulterado, reserva e próxima sala em5s.

**34 testes Playwright de produção aprovados**, 17 desktop e 17 mobile. Incluem todos os fluxos anteriores, proposta somente por barra com mínimo/máximo/um centavo/BRL, consulta da placa, evento/diário/caixa e ciclo documental inteiro: consultar, consentir na conversa, comprar e quitar na garagem. Sala compartilhada aguarda um pregão aberto com tempo para habilitar as duas sessões; não ignora erro de sala encerrada. Banco E2E permanece separado do jogo na3000. Imagens de leilão, proposta, relatório, trajetória e regularização inspecionadas visualmente em desktop/mobile. Uma correção final de posicionamento do selo no card mobile foi revalidada no cenário de leilão nos dois tamanhos.

Simulação de balanceamento repetida com consulta e quitação reais antes da revenda, sete testes aprovados. Novas métricas em docs/BALANCING_V2.md; a amostra não decide eventos de vida e não comprova equilíbrio de todos os mercados futuros.

Smoke0.5 na3000, endereço não loopback: `/`, `/jogar`, `/planos`, `/privacidade` HTTP200. API com cenários desativados; compra, consulta da placa e decisão de vida HTTP200 usando a origem pública exata, sorteio omitido e soma do ledger igual ao caixa. Backup SQLite local antes de substituir o processo; nenhum reset do progresso anterior. Evidência local privada em `.data/smoke-0.5.json` e `.data/validation-0.5/`, não versionada. Não valida Supabase hospedado, pagamentos, catálogo fotográfico ou acesso público comercial.

## Atualização 0.6 — redesenho e prontidão

130 testes Vitest de regras/persistência aprovados, lint/typecheck/build aprovados. Não houve mudança de regras financeiras no redesenho. Cobertura Playwright ampliada para **42 cenários distintos**,21 desktop e21 mobile: os fluxos anteriores, busca por placa/área, Ctrl/⌘K, foco/Escape, recarga e Voltar por seção, integridade do saldo/ledger após navegar, saúde sem cookie e passagem por todas as áreas nos dois temas. A execução geral foi seguida da repetição final dos **oito cenários afetados** por ajustes do menu/camadas; todos os oito passaram no build final, completando a aprovação dos42 cenários distintos. Não foram desabilitadas validações, usados cliques forçados ou aumentados os timeouts para cobrir os problemas de interação.

Revisão visual capturou72 combinações (18 áreas ×2 temas ×2 tamanhos); resultado sem overflow horizontal após o ajuste dos planos. Checagens adicionais do build na3000 cobriram20 combinações em320,390,768 e1440px, também sem overflow. Capturas de banco claro, catálogo móvel, início e negociação inspecionadas. As capturas locais da passagem pelo menu usam animations:disabled para registrar o estado final da transição, sem alterar o comportamento da aplicação.

Smoke da0.6 no endereço não loopback/porta3000: `/`, `/jogar`, `/conta`, `/planos` e `/api/health` HTTP200; CSS publicado HTTP200, versão0.6.0, banco alcançável, health sem Set-Cookie. POST pela origem pública exata e replay de favorito aprovados com saldo preservado e cenários desativados. Backup local feito antes da atualização do processo, sem reset do banco anterior.

Preflight somente leitura produz JSON e retorna2 pelos bloqueios conhecidos. Supabase/Auth e Commons retornaram403 no túnel/proxy do ambiente; não testados login hospedado, confirmação/recuperação de e-mail, RLS hospedada, pagamentos, carga pública ou restauração do host definitivo. Relatório em docs/LAUNCH_READINESS.md. Evidências brutas e capturas em `.data/design-review/`, privadas/ignoradas no Git. Os testes não transformam a prévia em implantação pública permanente.

## Contas e progresso — 0.7

145 testes Vitest aprovados em15 arquivos; um teste hospedado opt-in não executado enquanto a instalação remota estiver pendente. Tipos/lint/build aprovados. 42 testes Playwright de produção aprovados em desktop/mobile, usando3001 e .data/e2e-accounts-07.sqlite; preservado o banco da3000.

Novos testes: instalação inicial completa (001–004 e seed) em PGlite, recusa de reinstalação sem apagar dados; inicialização única por perfil, cadastro Auth pré-existente, duas contas/dispositivos de repositório, CAS/replay, compra/ledger, rejeição de capital sem lançamento/cenário, bloqueio de carteira legada, RLS/negação de RPC no navegador; sala com duas contas, reserva/devolução, rollback conjunto e liquidação única; worker conserva teto de ausência. API verifica token pelo SDK, recusa falta de sessão e UUID no corpo, não volta ao cookie após token inválido, entrega projeção sem dados privados; cron recusa credencial incorreta.

O teste de sala escolhe lote determinístico acessível aos dois saldos legítimos, sem aumentar capital para passar na elegibilidade. A primeira rodada revelou erro na escolha do vencedor no próprio teste quando a segunda proposta era omitida; a fixture foi corrigida para sempre exercitar as duas propostas e verificar o líder persistido. Rodada integral final aprovada.

Teste hospedado autorizado por opt-in: `NODE_USE_ENV_PROXY=1 MOTOR_HOSTED_TEST=1 npx vitest run tests/accounts-hosted.test.ts`. Exige migrations aplicadas, cria duas contas marcadas com confirmação administrativa (sem envio de e-mail), verifica Auth real, recuperação, revisão concorrente, compra, replay, ledger e RLS. Remove exclusivamente IDs criados com marcador conferido; journal privado em .data/accounts/hosted-test-users.json permite recuperação de limpeza se houver falha. Não substitui confirmação/recuperação de e-mail ou teste de carga.

Consulta REST real ao projeto retornou404/PGRST205 para profiles/v2_private_state, e o RPC de saúde retornou PGRST202. HEAD204 anterior era insuficiente. Nenhum teste remoto nem deployment Vercel foi declarado concluído. O proprietário recebeu o instalador completo após erro42P01 na004 isolada.

## Homologação Supabase aplicada pelo proprietário

Em2026-12-23, após Success do instalador: `NODE_USE_ENV_PROXY=1 MOTOR_HOSTED_TEST=1 npx vitest run tests/accounts-hosted.test.ts` aprovado no projeto configurado. Auth real, duas contas e logins separados, recuperação por usuário, isolamento, revisão concorrente (uma operação aceita), compra/replay, conservação do ledger, RLS e recusa de commit pelo navegador. Journal terminou vazio e contas marcadas foram removidas. Nenhum e-mail de confirmação foi enviado pelo teste.

Verificação adicional reproduzível: `NODE_USE_ENV_PROXY=1 MOTOR_HOSTED_HTTP_TEST=1 node scripts/validate-account-runtime.mjs`. Inicia servidor privado de teste na3001 com login obrigatório e worker, sem usar SQLite em disco. Oito grupos aprovados: health/auth/cron fechados sem credencial; Chromium desktop/mobile com mesma conta em dois dispositivos e outra isolada; empréstimo/quitação; compra/diagnóstico concluído por worker após fechar todos os navegadores; anúncio/venda; tick com segredo; caução/devolução na sala; saldo/ledger conservados. Não altera capital para passar elegibilidade. Limpeza remove somente IDs próprios com marcador e recusa apagar reservas online pendentes; journals e evidência ficam em .data/accounts. A primeira falha de UI foi um seletor buscando link dentro do menu móvel fechado; abrir o menu resolveu a checagem sem alteração do produto.

Isso comprova o runtime Node contra PostgreSQL hospedado. Não comprova deployment Vercel, agendador externo, fluxo SMTP de confirmação/recuperação, carga pública, restauração de backup ou pagamentos.

## Vercel pública — 0.7.0

Deployment READY no projeto motor-empire, equipe SUPREME/Hobby, Node24.x, origem99aa834: https://motor-empire-sigma.vercel.app. GET das páginas200, health confirma Supabase, jogo/cron sem credencial401. Teste HTTPS com contas próprias marcou oito grupos aprovados: Auth/isolamento, loja, banco, compra/diagnóstico por tick, anúncio/venda, cron autenticado, caução/devolução e ledger. Contas de teste removidas; journal vazio. Nenhum e-mail enviado.

O teste de política de recuperação detectou redirect do domínio ainda não configurado; instruções foram enviadas ao proprietário. O agendador automático ainda não foi declarado aprovado: houve apenas chamada autenticada manual. Treze scripts públicos verificados sem chaves privadas. Página inicial visualmente observada no Chromium; a automação headless encontrou CA do proxy não confiável e não teve TLS desabilitado. Registro em docs/VERCEL_DEPLOYMENT.md.

## Cadastro e tarefas offline — 0.7.1

151 testes Vitest aprovados, um caso hospedado opt-in desativado por padrão. Tipos, lint e build aprovados. Playwright:42 cenários de gameplay e10 cenários de conta aprovados em desktop/mobile, no mesmo build0.7.1. Conta cobre nome com espaços/maiúsculas → identificador válido no payload Auth, avanço à confirmação, foco/erro da senha e e-mail, preservação dos campos em falha SMTP e texto real de armazenamento. A primeira rodada encontrou seletores ambíguos com o anunciador de rotas Next e resposta simulada sem exposição CORS do header de versão Auth; fixtures corrigidas e casos afetados repetidos. Nenhuma confirmação por e-mail real é enviada pelos mocks. CI configura somente URL/chave públicas fictícias para esses mocks; não recebe segredo Supabase.

Supabase/Vercel reais: diagnóstico contratado em2026-12-23T18:12:02Z terminou às18:13:08Z (67s), sem browser, novo request do jogador ou chamada manual de tick. Somente o snapshot privado foi lido durante a espera; cron externo concluiu a tarefa. Conta temporária marcada removida, journal vazio. Evidência privada .data/deployment/scheduler-verification.json.

O teste inicialmente detectou os links de confirmação/recuperação apontando para localhost. Após o proprietário corrigir e salvar no projeto correto, o SDK oficial gerou os dois redirects para https://motor-empire-sigma.vercel.app/conta. Também foram aprovados criação Auth com metadata válida, confirmação pelo token emitido via SDK, login, perfil/saldo no PostgreSQL, capital inicial único e ausência de cookie de partida na API autenticada. Geração/validação dos links foi administrativa, com e-mail reservado inválido e sem envio/entrega de mensagem; não é prova de SMTP em caixa real. Conta própria removida com marcador verificado. Evidência privada .data/deployment/registration-verification.json.

Teste adicional de inicialização de empresa com 39 letras e um emoji (40 caracteres Unicode) conserva o nome completo e o JSON PostgreSQL. Contagem por caracteres aplicada somente à inicialização; snapshots existentes e capital não são regravados para essa correção.

Confirmação final da publicação 0.7.1, fonte cb85857/deploymentdpl_6NKAZyaGGGhNo7rYcnus9nNvRP9V: health200 com storage=supabase/version 0.7.1; páginas /, /privacidade e /termos200 sem o texto antigo de cookie. SDK confirmou conta nova e login; empresa com 39 letras+emoji preservada, capital inicial único e resposta autenticada sem cookie de partida. Redirects agora aprovados. Novo diagnóstico concluiu automaticamente em 58s sem browser, request do jogador ou tick manual. Journals de teste vazios após limpeza.
