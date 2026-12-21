# Estado do projeto — 0.2.0

Homologação V2 em 2026-12-21. O núcleo jogável foi ampliado no checkout existente; o briefing completo de 22 seções **continua parcialmente implementado**. Requisitos preservados em `docs/GAMEPLAY_V2_BRIEF.md`.

## Operacional nesta demo

- Marketplace: 100 instâncias iniciais, preços e vendedores procedurais, defeitos definidos na geração, filtros, favoritos, concorrência NPC e substituição de anúncios por tempo do servidor; refresh não refaz oportunidades. Conversas e limites BRL preservados.
- ME Bank: saldo livre/reservado, extrato, score, limite, análise sem crédito automático, capital de giro com/sem garantia, 3/6/12 parcelas, aceite, tarifa, juros fixados, amortização, quitação, multa, renegociação limitada, execução de garantia com devolução de excedente e apoio de recuperação limitado.
- Leilões NPC: três perfis com orçamento finito, edital e aceite, caução monetária ou bem sem outro vínculo, reserva integral de custo/vaga, lance automático, prorrogação, vistoria paga, contrato, retirada e transporte. Caução não é receita/taxa.
- Sala online: sessões reais do mesmo servidor, presença por heartbeat, lance concorrente transacional, devolução ao superado, fechamento e transferência únicos. Atualização por polling de 2 s; não é Supabase Realtime nem multiplayer distribuído.
- Oficina: 39 componentes, sete grupos, diagnóstico com custo/escopo/prazo, defeitos desconhecidos omitidos da API, seleção de reparos e quatro qualidades de peças. Garantia e reincidência predefinida; recuperação não apaga histórico/origem/desvalorização. Média monta tem restrições de estrutura/segurança; grande monta permite destinação para peças.
- Minha Loja: nome, cidade, especialização, identidade, margem, desconto, marketing, quatro imóveis e quatro funções de funcionários, admissão/demissão/treinamento e salários recorrentes. Sem compras financeiras autônomas de funcionários.
- Contas empresariais, dia econômico, proteção de ausência, resultado realizado e patrimônio estimado com dívidas. XP, missões únicas e estrutura VIP existentes preservados.
- SQLite em disco, WAL, transações, revisão otimista, idempotência, worker iniciado no servidor, recuperação de tarefas vencidas após reinício. Cinco cenários opcionais exclusivos de homologação.

## Validação

Typecheck, lint, testes de regras/banco e build executados. E2E de produção cobre desktop/mobile, ciclo compra–diagnóstico–reparo–venda, origem pública, BRL, banco, funcionários, sala com duas sessões e cenário de homologação. **96 testes Vitest e 16 testes Playwright de produção aprovados**, sem skips. Evidência e limites em TESTING.md. Capturas em `test-results/`.

Migrations 001–003 aplicadas em PGlite: RLS/grants, bloqueio de cliente, compra SQL e commit V2 service-only com conservação do ledger e replay. SQLite testado com reinício, duas conexões e worker sem navegador. Isso não equivale a concorrência de servidores PostgreSQL hospedados.

## Bloqueios externos

Supabase configurado no ambiente, mas conexão ao domínio do projeto retorna 403 no túnel. URL/chave pública não autorizam aplicar migrations privilegiadas. Domínio específico salvo no rascunho Cloud junto aos domínios Commons; aplicar em Edit Environment é uma ação do proprietário. Nenhuma migration remota, deploy Vercel ou cobrança foi executada. Fotos reais continuam pendentes de acesso e licença verificada.

## Escopo ainda pendente

- Adaptador completo de jogo autenticado em PostgreSQL, projeções das tabelas V2, Realtime, scheduler hospedado, migração e homologação com contas reais; não transferir saldos SQLite/demo.
- P2P/consignação/intermediação, alertas persistentes, mercados especializados completos, ciclos/notícias econômicas, NPCs com balanços globais e histórico financeiro próprio.
- Financiamento de veículo, antecipação de recebíveis, aplicações, seguros, sinistros, garantias e atendimento pós-venda; apenas capital de giro e crédito garantido estão ativos.
- Leilões programados/mistos, múltiplos lotes, eventos, preço de reserva negociável, pátio e penalidade por retirada fora do prazo, auto-lance online e caução em bens online.
- Fornecedores/estoques de peças, oficina própria com fila/capacidade, precisão variável dos laudos, tipos adicionais de peças e equipamentos.
- Logotipo/fachada enviados, horários, segurança, seguros, filiais, cargos adicionais, produtividade avançada, comissões e delegação automatizada.
- Reputação/avaliações/reclamações completas, ranking público, missões recorrentes e telemetria econômica longitudinal.
- Administração econômica V2 em runtime com autorização/auditoria/versionamento completo. O painel existente ainda é o mínimo Supabase da fundação; tabelas de versões não significam editor funcional completo.
- Pagamentos, assinaturas, cosméticos aplicados e revisão jurídica/operacional. Não há pagamento real nem vantagem VIP financeira.

## Limites operacionais

SQLite requer um único serviço Node e volume local persistente. Sessões de 24h, cookie específico V2; progresso V1 em memória não migra. Novas sessões possuem mercados privados; apenas a sala online compartilha lote. Conta demo não é identidade competitiva e não possui proteção completa contra múltiplas contas. Worker atua enquanto o processo estiver vivo e recupera vencidos ao voltar; não funciona durante suspensão da máquina. Até sete dias econômicos de despesas por ausência mesmo com worker contínuo. Sem garantia de backup/alta disponibilidade.

Próximo marco: aplicar e homologar PostgreSQL com acesso permitido e concluir adaptador/worker hospedado; continuar módulos pendentes conforme ROADMAP.md. A preview Cloud pessoal não é publicação para outros usuários.

## Preview confirmada nesta instância

Versão 0.2.0 iniciada em 0.0.0.0:3000 após validação, com origem exata do portal e cenários de homologação habilitados. GET /, /jogar, sessão inicial V2 e compra/garagem confirmados pelo endereço não loopback. URL pessoal do portal: https://bc4935bf91c48191a7a0dc5f28d79c9e--3000--preview.chatgpt.site/jogar (depende desta máquina ativa). Sem launcher automático disponível, reiniciar após wake conforme instruções salvas.

install_script e start_skill atualizados no rascunho Cloud para Node24, SQLite e portas 3000/3001; salvamento confirmado, aplicação/publicação ainda do proprietário. Não houve alteração automática de rede.
