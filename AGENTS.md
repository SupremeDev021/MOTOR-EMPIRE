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
- Regras financeiras em src/game/config.ts e src/game/engine.ts, valores sempre em centavos inteiros. Toda operação sensível é do servidor.
- O motor usa cópia privada e só efetiva ações válidas. Não remova validações de saldo, capacidade, estado ou idempotência para fazer testes passarem.
- Sessões demo são efêmeras e isoladas; nunca sincronize capital demo para conta real. Benefícios VIP simulados não são assinaturas.
- Autorização persistente é do PostgreSQL/RLS/RPC, não de user_metadata nem de esconder componentes. Não envie service-role keys ao navegador.
- Antes de considerar uma etapa concluída: typecheck, lint, testes relevantes, build e E2E para alterações do ciclo jogável. Atualize status e changelog. Não afirme deploy sem evidência.
- Por pedido do proprietário, nomes reais de veículos são permitidos. Use fotos próprias ou com licença comercial verificada e créditos; sem hotlinks ou dinheiro real em veículos. Preserve a identidade visual original.
- Não habilite pagamentos ou publique produção comercial sem homologar persistência, concorrência, RLS e webhooks.
