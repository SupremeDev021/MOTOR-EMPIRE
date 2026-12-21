# Roadmap

1. Fundação e ciclo demo: implementados. Manter testes financeiros e de navegação.
2. Expansão demo: leilões, revisão, missões únicas e pátio implementados; falta economia dinâmica, ranking, intermediação e consignação.
3. Persistência: migrations base e Auth opcional preparados. Próximo marco é o ciclo completo em Supabase de homologação com testes de corrida entre duas conexões.
4. Multiplayer: negociações P2P, leilões concorrentes, reservas, liquidação idempotente, Realtime, bloqueios e proteção contra contas alternativas.
5. Administração: ampliar gerenciamento além dos totais e capital inicial. Auditar toda ação sensível.
6. Monetização: Stripe somente testes, webhooks assinados, idempotência, eventos fora de ordem, cancelamentos, reembolsos e revogação. Só cosméticos, sem vantagens de leilão.
7. Publicação: Vercel preview, revisão de segurança e jurídica, observabilidade, backups, testes de restauração, produção.

Não marcar etapas 3–7 como prontas apenas porque há tabelas ou telas. Ver docs/PRODUCT_BRIEF.md para critérios completos.
