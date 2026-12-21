# Testes

Node 24. `npm ci` usa lockfile. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run test:e2e`.

Vitest: 20 testes executados e aprovados nesta implementação. Motor: catálogo único, compra e taxas, imutabilidade em falha, duplicação, saldo, garagem, piso de negociação, revisão, venda/lucro, valores inválidos, recompensas, reservas, liquidação, NPC cobrindo lance e expansão. Banco: migrations reais em PGlite, seed repetível de 100 modelos, termos/grant, RLS, proibição de UPDATE, RPC compra/replay e autorização/auditoria administrativa.

Playwright: Chromium headless, desktop e emulação mobile iPhone 13. 6 testes passaram contra o build de produção: ciclo completo, segurança da API e busca/filtros/lance NPC, em cada viewport. Não houve erros de navegador no cenário que coleta pageerror. Capturas de marketplace desktop/mobile foram abertas e inspecionadas. A API é testada para sessões independentes, idempotência, estado antigo e origem externa. Artefatos visuais ficam em `test-results/`, ignorados pelo Git.

Modo padrão inicia `next dev` em 3000 quando não existe servidor. Não execute build e dev simultaneamente para validar um mesmo artefato. Para testar o artefato de produção, execute primeiro `npm run build`, depois `E2E_PRODUCTION=1 npm run test:e2e` sem servidor antigo. A suíte encerra somente o servidor que iniciou.

Cloud usa `/usr/bin/chromium`. Outros ambientes: instale Chromium do Playwright (`npx playwright install chromium`) e configure o executor; no CI a configuração usa o navegador gerenciado. O CI instala dependências do browser com `--with-deps`.

Limites da evidência: mobile é emulação, não aparelho físico; PGlite é PostgreSQL embutido em uma conexão, não prova concorrência entre servidores; Supabase hospedado, OAuth, e-mail, Stripe, testes de carga e deploy Vercel não foram executados. A auditoria `npm audit --omit=dev --audit-level=high` retornou zero vulnerabilidades conhecidas. Não há testes financeiros multiplayer porque essa integração ainda está pendente.

Validação complementar de produção: respostas HTTP 200 pelo endereço não loopback em `/`, `/jogar` e `/api/game`; API nova com R$ 30.000, 100 veículos e 2 vagas, campos internos NPC omitidos e ferramentas de desenvolvimento desabilitadas. Worker registrado e navegação offline exibe a página de reconexão; não há operações financeiras offline. `npm ci` repetido com sucesso usando o lockfile.

## Atualização 0.1.1

34 testes Vitest e 8 testes Playwright de produção passaram. Regressões cobrem a origem pública com Host interno do proxy, o Host direto quando Next usa bind 0.0.0.0, rejeição de origem externa/esquema/porta/sufixos falsos, compra seguida de abertura da garagem em desktop/mobile e faixas de ano do catálogo real. Build e lint aprovados. O importador de fotos foi verificado sintaticamente com py_compile; consulta/download reais continuam bloqueados pela política de rede e não foram classificados como operacionais.

## Negociações em conversa

43 testes Vitest e 10 Playwright passaram. Os novos testes de regras verificam abertura idempotente de conversa, dados/horários do servidor, respostas inválidas incluindo chaves de protótipo, recusa/aceite/compra, orçamento de contraproposta, venda única, nova rodada de anúncio e limite de 120 mensagens. E2E desktop/mobile exercita conversa de compra e venda, perguntas rápidas, proposta numérica, transferência para garagem, recebimento da venda, seletor de respostas no repasse e retenção do histórico ao reabrir. Capturas desktop/mobile abertas e inspecionadas. Build, tipos e lint aprovados. Conversas da demo não são persistência Supabase nem integração WhatsApp.

## Limites e BRL

63 testes Vitest e 10 Playwright de produção aprovados; build, tipos e lint aprovados. Novos cenários cobrem parsing de valores brasileiros para centavos inteiros, formatos inválidos/negativos/notação científica, limites inclusivos, saldo reservado para transferência e faixa de contraproposta de venda. E2E verifica proposta mínima inválida, valor acima do máximo, máscara R$ 238.735,00, centavos em R$ 12.000,01, bloqueio no formulário e rejeição pela API com HTTP 400. Capturas desktop/mobile do campo foram inspecionadas.
