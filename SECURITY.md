# Segurança

A demonstração usa cookie HttpOnly/SameSite Strict (Secure em produção), IDs aleatórios da plataforma, estado no servidor, validação Zod, inteiro em centavos, origem do POST, revisão otimista e chave idempotente. Rate limit é por sessão (180 requisições/minuto), com até mil sessões no banco demo; isso não substitui proteção compartilhada por IP/conta em produção.

O motor nunca recebe preços efetivos, saldo ou XP do frontend. Valida estado do veículo, capacidade incluindo reservas, saldo e piso absoluto de negociação. A cópia só é efetivada se todas as verificações passam. Leilões/reparos usam hora do servidor e transição única. Todos os ativos são fictícios e isolados por partida.

As migrations negam escrita financeira direta. Funções SECURITY DEFINER têm search_path vazio, nomes qualificados e privilégios de execução restritos. Administração valida tabela de papéis por `auth.uid()` a cada chamada e registra mudança de configuração.

Limitações: sessão demo de 30 dias de inatividade e proteção de taxa por sessão SQLite; nenhuma defesa distribuída contra abuso de múltiplas contas, disponibilidade, fraude competitiva ou DDoS concluída. RLS hospedada, concorrência PostgreSQL entre servidores, scanners, revisão independente e restauração de backups continuam necessários. Tokens Auth usam o armazenamento padrão do cliente Supabase; considerar SSR/cookies e CSP com nonce ao integrar a economia persistente. Não há alegação de auditoria externa.

Não commitar `.env`, tokens, senhas, chaves Stripe ou service role. Metadados públicos Supabase não são segredos; service role nunca é pública. Relatos de vulnerabilidades precisam de um canal oficial a definir antes do lançamento; não publicar dados pessoais ou segredos em issues.

Preview: a origem é comparada como URL completa (esquema, host e porta), aceitando apenas a origem direta ou configuração explícita de site/preview. Host público não é inferido de X-Forwarded-Host. Origens com sufixo falso, esquema/porta diferentes, credenciais ou caminho são rejeitadas.

V2: snapshots e sala passam por transação SQLite, BEGIN IMMEDIATE/revisão, idempotência e validação de reserva e gravames. Duas conexões foram verificadas com versão antiga e replay; não é teste de alta carga. Cookie V2 separa versão anterior. Sessões são identidades demo, não defesa contra multi-contas. Cenários exigem flag do servidor e estado inicial. Não há endpoint para promover essa carteira a produção. Parâmetros de sorteio/durabilidade e defeitos não diagnosticados são omitidos da API. Proteção de ausência também é testada com worker ativo.

## Sessão e progresso 0.7

O Bearer do jogador é validado com Supabase Auth getUser no servidor; UUID de corpo/cookie/metadados não concede acesso à partida. Token inválido falha sem cair no modo local. Secret key/legacy service_role ficam exclusivamente no servidor. Snapshots, operações, runtime e sala não têm leitura/escrita de navegador; RPCs de commit são service-only. Cenários têm recusa no servidor; carteira legada não é reinicializada. Troca de conta invalida respostas antigas na interface. O cron exige CRON_SECRET e comparação de credencial no servidor; não recebe a chave Supabase. Rate limit durável por conta não substitui limite por IP/gateway e testes de carga. Não afirmar homologação remota sem execução comprovada.
