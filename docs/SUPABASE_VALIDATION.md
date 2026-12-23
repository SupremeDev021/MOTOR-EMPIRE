# Validação Supabase — 23/12/2026

Instalação aplicada pelo proprietário e confirmada pelo serviço. Testes executados com o SDK oficial, APIs da aplicação e Chromium em servidor Node24 separado na porta3001, com login obrigatório e PostgreSQL como armazenamento.

| Verificação | Resultado |
| --- | --- |
| Auth real e conta em dois dispositivos | Aprovado |
| Conta A isolada da conta B | Aprovado |
| RLS e recusa de escrita financeira pelo navegador | Aprovado |
| Revisões concorrentes e repetição de compra | Aprovado; sem desconto duplicado |
| Compra, diagnóstico, anúncio e venda | Aprovado |
| Diagnóstico com todos os navegadores fechados | Aprovado pelo worker |
| Empréstimo e quitação antecipada | Aprovado |
| Caução e devolução na sala compartilhada | Aprovado |
| Endpoint de cron com/sem credencial | Aprovado |
| Conservação de saldo e ledger | Aprovado |
| Interface autenticada desktop/mobile | Aprovado |
| Remoção das contas temporárias | Concluída; journals vazios |

Não houve aumento manual de capital ou envio de e-mail pelos testes. Nenhuma conta preexistente foi removida. Scripts de homologação verificam marcador e IDs próprios antes da limpeza.

Ainda não são comprovados por esta rodada: execução do agendador na Vercel, SMTP/recuperação de senha por e-mail, restauração de backup, disputa com carga distribuída e pagamentos. Não há cobrança ativa.

Reprodução e comandos em TESTING.md. Evidência privada sem credenciais em .data/accounts/runtime-validation.json. A implantação pública é uma etapa distinta, descrita em docs/ACCOUNT_DEPLOYMENT.md.

## Conclusão do agendador e URLs

Agendador externo confirmado: diagnóstico terminou em67s sem navegador aberto, request do jogador ou tick manual. Confirmação/recuperação agora geram links para o domínio público /conta após o proprietário salvar a configuração. Criação de nova conta, confirmação pelo SDK, login e progresso PostgreSQL com capital inicial único aprovados. Limpeza de todas as contas próprias concluída. Não houve envio de e-mail; entrega SMTP a caixa real permanece fora do ensaio.
