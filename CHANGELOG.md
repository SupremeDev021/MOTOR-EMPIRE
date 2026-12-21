# Changelog

## 0.1.0 — 2026-12-21

- Fundação Next.js/React/TypeScript, Tailwind, Lucide, identidade e ilustrações originais.
- Ciclo demo completo: negociar, comprar, reparar, anunciar, receber contraproposta e vender; livro financeiro e despesas em centavos.
- Leilões com NPC, reservas, prazo servidor, XP, missões, expansão e notificações.
- Landing, termos provisórios, planos informativos, PWA básica e navegação mobile.
- Integração opcional de Auth e interface administrativa mínima, dependentes de Supabase configurado.
- Migrations RLS, grant inicial e compra NPC transacional; testes PostgreSQL PGlite.
- Vitest, Playwright desktop/mobile, CI e documentação de continuidade. Integrações externas e lançamento comercial continuam pendentes.

### Validação e ambiente

- 20 testes Vitest e 6 Playwright de produção aprovados; typecheck, lint, build e auditoria de dependências de produção aprovados.
- Startup de produção e fallback PWA verificados; capturas desktop/mobile inspecionadas.
- Scripts reutilizáveis de instalação/inicialização e nomes das variáveis opcionais salvos no rascunho Cloud, aguardando revisão e publicação pelo proprietário.

## 0.1.1 — Preview e catálogo real

- Corrigida validação de origem atrás do proxy com allowlist exata de site/preview, mantendo bloqueio de origem externa. Avisos antigos são limpos ao trocar de seção.
- 100 nomes reais de modelos, faixas de ano compatíveis e seed gerado da mesma fonte. Valores e atributos do jogo continuam simulados.
- Ilustrações temporárias identificadas, importador Commons e créditos preparados. Fotos reais não foram importadas: acesso bloqueado pela rede do ambiente.

- Validação da correção: 34 testes Vitest e 8 Playwright de produção passaram, incluindo compra e acesso à garagem em desktop/mobile.
