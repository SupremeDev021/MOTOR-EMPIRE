# Prontidão para publicação — Motor Empire 0.6

**Parecer: versão jogável para validação controlada; ainda não pronta para um lançamento público com contas recuperáveis e operação comercial.** Melhorar o visual não conecta automaticamente autenticação, persistência e hospedagem. Este relatório separa fatos observados das integrações que não puderam ser verificadas.

## O que está operacional

- Ciclo automotivo, negociação por conversa/barra BRL, ME Check, garagem, diagnóstico/reparo, banco, loja, leilões, carreira e decisões de vida usam o mesmo motor e saldo no servidor.
- SQLite transacional preserva partidas no volume local; revisão/idempotência e recuperação de tarefas têm testes locais. Sala compartilhada é deste servidor e usa presença real; não é P2P nem multiplayer distribuído.
- Interface reorganizada em desktop/mobile e temas claro/escuro, busca por áreas/modelos/placas, URLs de seção e histórico do navegador.
- `GET /api/health` verifica leitura do banco sem criar uma sessão, sem cookie e sem expor registros ou caminho do banco. HTTP200 significa serviço/banco alcançável, **não** homologação comercial.

## Antes de abrir ao público

| Prioridade | Pendência observada                           | Evidência                                                                                                                                                 | Critério para concluir                                                                                                                                                                               |
| ---------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0         | Vincular conta e progresso                    | `/api/game` usa cookie próprio `me_demo_v2` e `getStore()` SQLite; `/conta` usa Auth separadamente. Login não recupera a carteira em outro dispositivo.   | Identidade autenticada verificada no servidor, recuperação entre dispositivos e isolamento entre contas. Não promover carteiras de cenários para produção.                                           |
| P0         | Homologar persistência do ambiente definitivo | Adaptador PostgreSQL completo não está implementado. As migrations são fundação; execução/RLS no projeto hospedado não foram verificadas nesta sessão.    | Integrar o adaptador escolhido, transações de compra/venda/reserva/liquidação, migrations/RLS e testes com duas contas. Para múltiplas instâncias, não compartilhar estado por arquivo SQLite local. |
| P0         | Hospedagem contínua e dados duráveis          | A prévia Cloud depende do ambiente ativo. Worker é um processo Node; dados dependem do disco. Não foi comprovado serviço público com reinício automático. | Serviço Node24+ sempre ativo, HTTPS, disco persistente, worker e ensaio de reinício. SQLite só serve a configuração de uma instância; evolução distribuída requer outro adaptador.                   |
| P0         | Domínio e origens de produção                 | `NEXT_PUBLIC_SITE_URL` de produção não está configurada. Origem do POST tem verificação exata.                                                            | Definir domínio antes do build; configurar HTTPS, Site URL e redirects de Auth para `/conta`; testar POST pela origem final sem wildcard.                                                            |
| P0         | Backups e restauração operacional             | Existem testes locais e backup manual; não foi demonstrado backup externo automático da instalação definitiva.                                            | Agendar backup consistente e externo, definir retenção e restaurar banco/tarefas em instalação separada. Recuperação deve preservar ledger, propriedade e reservas.                                  |
| P0         | Proteção de abuso e monitoramento             | Limite atual é por sessão; não equivale a controle por IP/conta. Concorrência transacional testada não é ensaio de carga pública.                         | Limite no gateway/IP/conta, limites de criação, alertas, logs operacionais e carga da audiência prevista. Não anunciar capacidade sem medi-la.                                                       |
| P0         | Responsável, suporte e documentos finais      | Termos/privacidade ainda se declaram provisórios. Faltam dados operacionais do responsável e canal de direitos/suporte.                                   | Preencher os responsáveis e contatos reais, revisar documentos e prazos, testar atendimento e exclusão/recuperação conforme a política definida.                                                     |
| P1         | Fotos e especificações verificadas            | Manifesto `photos.json` contém 0/100 fotografias. Ilustrações são identificadas; potência/combustível/câmbio inventados foram retirados.                  | Fonte licenciada, geração/versão/ano revisados, créditos e arte derivada inspecionada. Não divulgar placeholders como fotos dos modelos corretos.                                                    |

P0 acima considera o lançamento com contas e progresso durável esperado para o produto. Uma instalação anônima controlada pode usar o modelo local atual com os limites explicitados, mas não deve ser anunciada como conta persistente ou economia distribuída.

## Conectividade verificada nesta sessão

- A consulta somente leitura a `/auth/v1/settings` do projeto configurado retornou **bloqueio 403 no túnel/proxy deste ambiente**. Isso não demonstra que o Supabase está fora do ar nem que as credenciais estão erradas. Cadastro, confirmação de e-mail, recuperação, RLS e migrations hospedadas continuam não verificados aqui.
- A fonte `commons.wikimedia.org` também retornou **403 no túnel/proxy**. Configuração observada tem rede restrita sem hosts customizados aplicados. Liberar no ambiente o domínio do projeto Supabase, `commons.wikimedia.org` e `upload.wikimedia.org` e aplicar ao chat; depois repetir as verificações. Salvar um rascunho não aplica a permissão.
- Chave pública/anon não é credencial para executar migrations privilegiadas. Nenhum segredo administrativo foi solicitado, mostrado no relatório ou enviado ao navegador.

## Para depois da validação gratuita

| Etapa                      | Situação atual                                                                 | Condição para ativar                                                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planos e pagamentos        | Sem checkout/cobrança; planos em preparação. Não bloqueia os testes gratuitos. | Definir valores/benefícios; integrar provedor em modo de testes, webhook autenticado/idempotente, renovação, falha, cancelamento e estorno. Só então ativar cobrança real. |
| Imóveis, barcos e empresas | Planejados e ligados à mesma trajetória; sem compra/renda ativa.               | Implementar cada domínio e testar custos, passivos, reservas, manutenção e progressão. Não anunciar como disponível nesta versão.                                          |
| Divulgação e redes sociais | Não publicada nesta tarefa.                                                    | Comunicar o escopo disponível, catálogo revisado, privacidade e suporte; acompanhar retenção/falhas antes de ampliar anúncios.                                             |

## Como repetir a verificação

```sh
npm run typecheck
npm run lint
npm test
npm run build
E2E_PRODUCTION=1 npm run test:e2e
npm run audit:launch -- --network
```

O preflight usa Python3 e produz JSON sem valores de credenciais. Código de saída **2** significa que existem bloqueios de lançamento; é esperado no estado atual. Não aplica migrations, não cria usuários, não liga pagamentos e não substitui revisão de segurança ou homologação do banco. A saúde do serviço pode ser monitorada por `/api/health` após iniciar `npm run start -- --port 3000` no host escolhido.

Evidências técnicas e limitações dos testes ficam em `TESTING.md`. Capturas e relatório bruto da sessão ficam em `.data/design-review/`, privados e não versionados. Nenhum deploy público comercial, pagamento real ou publicação social foi realizado.
