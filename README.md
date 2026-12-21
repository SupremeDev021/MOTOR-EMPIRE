# Motor Empire · Supreme Tech

Simulador automotivo original em português. **Protótipo jogável de demonstração, não lançamento comercial concluído.** Compre barato, negocie, repare e revenda com moeda exclusivamente virtual.

## Executar na nuvem

Node 24 (veja `.nvmrc`) e npm. Na pasta `/workspace/MOTOR-EMPIRE`:

```sh
npm ci
npm run dev -- --port 3000
```

Rotas: `/` apresentação; `/jogar` demonstração; `/planos` apresentação VIP; `/conta` Supabase Auth opcional; `/admin` interface administrativa com autorização no banco; `/termos` e `/privacidade` documentos provisórios.

A demonstração funciona sem credenciais. Há R$ 30.000 iniciais, duas vagas, 100 modelos reais com valores simulados, filtros, favoritos, conversas com NPCs por veículo (respostas rápidas e propostas), compra, revisão, anúncio, contraproposta, venda, livro financeiro, XP, missões, expansão e leilões contra NPC. As imagens atuais são ilustrações temporárias; fotos reais estão pendentes de liberação da fonte e importação com créditos. Veja docs/VEHICLE_MEDIA.md.

**Persistência:** sessão em memória do processo, cookie HttpOnly, até 24 horas; reinícios e múltiplas instâncias podem reiniciar a partida. Nenhum progresso demo é levado para contas persistentes. Não usar esse armazenamento como economia multiplayer ou produção comercial.

## Verificar

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Na máquina Cloud, Playwright usa `/usr/bin/chromium`. Em outros ambientes, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE` ou use o navegador instalado pelo Playwright como no CI. Veja [TESTING.md](TESTING.md).

Para executar o build: `npm run start -- --port 3000`. Para E2E de produção, após build: `E2E_PRODUCTION=1 npm run test:e2e` sem outro servidor na porta.

## Integrações e continuidade

`.env.example` contém somente nomes de configuração e comentários. As credenciais Supabase são opcionais para a demonstração; necessárias para `/conta` e operações administrativas. Migrations e seed em `supabase/` foram testados com PostgreSQL via PGlite, **não aplicados em um Supabase hospedado**. O jogo demo ainda não chama as RPCs persistentes.

Não há cobrança, checkout Stripe ou deploy confirmado. [PROJECT_STATUS.md](PROJECT_STATUS.md) distingue implementado, preparado e pendente; [DEPLOYMENT.md](DEPLOYMENT.md) descreve a publicação. Requisitos completos preservados em [docs/PRODUCT_BRIEF.md](docs/PRODUCT_BRIEF.md).
