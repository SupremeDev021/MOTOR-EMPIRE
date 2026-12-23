# Situação atual — 0.8.0

Publicado em https://motor-empire-sigma.vercel.app: deployment dpl_6uSdRzWuXMsrRS5gBrQfbx1Qmzcm, fonte99a06ef, versão0.8.0, Node24.x e Supabase. Negociação e serviços: anúncios com chegada posterior, contatos aleatórios, conferência de pagamento e riscos virtuais, diálogos variados, oficina em lote, despachante, contratos de1–5min, tutorial inicial e decisões obrigatórias inesperadas. Novos leilões20/8/40s. Snapshot e contas existentes preservados; contratos antigos mantêm prazos e ofertas, sem golpe retroativo. Nenhuma migration adicional necessária.

165 testes de regras/SQL aprovados,56 cenários distintos de navegador desktop/mobile e10 verificações dos fluxos alterados no build otimizado. Tipos/lint/build aprovados. Em HTTPS público: interessado após25s, banco/venda, contas isoladas e conservação de saldo/ledger aprovados. Cron externo concluiu diagnóstico em116s e despachante em114s sem navegador, request do jogador ou tick manual. Contas temporárias removidas. Evidências em TESTING.md e docs/VERCEL_DEPLOYMENT.md. Especificação:docs/GAMEPLAY_08.md. As evidências0.7.1 abaixo são históricas e não representam por si a validação0.8.

# Situação atual — 0.7.1

Publicado e conferido: https://motor-empire-sigma.vercel.app. Deployment de produção dpl_6NKAZyaGGGhNo7rYcnus9nNvRP9V, fonte cb85857, Node24.x, PostgreSQL/Supabase e login obrigatório. Cadastro corrigido para nomes com maiúsculas/acentos/espaços, erros por campo e confirmação explícita. Textos antigos sobre cookie e migração futura removidos das páginas públicas. Preservados progresso, identificadores e regras financeiras.

151 testes de regras/SQL/validação e 52 verificações distintas de navegador aprovados, tipos/lint/build aprovados. Auth real: criação, confirmação pelo SDK, login, capital inicial único e redirects de cadastro/recuperação aprovados. Agendador real concluiu diagnóstico na nova publicação em 58s sem navegador/request do jogador/tick manual. Contas temporárias removidas; nenhum e-mail enviado. Detalhes em docs/VERCEL_DEPLOYMENT.md e TESTING.md.

Entrega SMTP em caixa real, backups/restauração, canal jurídico/suporte, carga pública/gateway e conexão GitHub para deploy automático continuam etapas operacionais. Fotos corretas ainda 0/100 no manifesto; novos mercados e pagamentos não são funções ativas. Abaixo, histórico das versões anteriores.

# Situação atual — 0.7.0

O checkout possui integração de conta/progresso Supabase, APIs verificadas pelo servidor, snapshot privado com CAS/ledger e sala com liquidação conjunta de carteiras. Login/cadastro/recuperação, troca de conta e UI do jogo usam a mesma sessão. Na Vercel, login é obrigatório e a persistência é exclusivamente PostgreSQL. O modo local e seus saves continuam isolados.

Verificações locais: 145 testes de regras/SQL aprovados, 42 testes Playwright desktop/mobile aprovados, tipos/lint/build aprovados. O teste hospedado permanece desativado por padrão (um skip). Homologação hospedada aprovada após o proprietário aplicar a instalação: Auth real, duas contas/dispositivos, revisão concorrente, compra/replay, ledger e RLS. Teste adicional com HTTP e Chromium desktop/mobile aprovou compra, diagnóstico offline, anúncio/venda, empréstimo/quitação, cron autenticado e caução/devolução na sala real. Todas as contas temporárias marcadas foram removidas; não houve alteração manual de capital. A implantação Vercel foi concluída: https://motor-empire-sigma.vercel.app, produção READY, Node24.x, Supabase e login obrigatório. Oito grupos funcionais aprovados pela API pública; página inicial observada no Chromium. Detalhes em docs/VERCEL_DEPLOYMENT.md.

Pendências operacionais: URLs de Auth/SMTP, configuração e teste do agendador automático, conectar GitHub para publicação automática, backups/restauração, monitoramento/limites no gateway e dados jurídicos/suporte. Fotos licenciadas corretas ainda não foram importadas (0/100); a liberação de rede foi aplicada, mas liberação não equivale a entrega das imagens. Deploy Vercel realizado; nenhuma cobrança foi habilitada.

Guia: docs/ACCOUNT_DEPLOYMENT.md. Detalhes anteriores abaixo representam o histórico das respectivas versões.

# Estado do projeto — 0.6.0

Homologação V2 em 2026-12-21. O núcleo jogável foi ampliado no checkout existente; o briefing completo de 22 seções **continua parcialmente implementado**. Requisitos preservados em `docs/GAMEPLAY_V2_BRIEF.md`.

## Atualização 0.6 — visual e experiência

Implementado: sistema visual compartilhado, navegação agrupada, busca de áreas/modelos/placas, URL de seção e histórico, agenda derivada da partida, resumos da trajetória e feedback específico. Banco, oficina, loja, catálogo, negociação, carreira e demais telas receberam o mesmo padrão visual e revisão móvel. Foco de modal considera apenas controles visíveis. A economia foi preservada.

Verificação de publicação em docs/LAUNCH_READINESS.md e ferramenta audit:launch, somente leitura. Conta/progresso seguem independentes, infraestrutura permanente e domínio final não comprovados, fotos0/100. Supabase e Commons retornaram403 no proxy desta sessão; não comprova indisponibilidade do serviço externo nem erro de credencial. Endpoint /api/health checa banco sem sessão. Sem cobrança, deploy público ou publicação social.

Validação0.6:130 testes Vitest e42 cenários Playwright distintos aprovados, com repetição final dos oito cenários afetados pelos ajustes do menu/camadas.72 capturas de áreas/temas/tamanhos e20 checagens extras de largura sem overflow. Build/lint/tipos e smoke da3000 aprovados. Evidências/limites em TESTING.md.

## Atualização 0.5

Disponível no checkout: Minha trajetória (seis famílias de situações, sorteio privado imutável, escolhas únicas, caixa/reputação/estresse e diário), ME Check (placas fictícias, débitos, desvalorização, consentimento e quitação), proposta só por slider, anúncios BRL, validação Unicode de nomes de loja, pregões de 45s/teto90s/janela12s e lances rápidos. Rótulos demo e preços provisórios de planos removidos. Personagens recebem nomes, sem fingir presença real; sala online mantém somente sessões conectadas. Saves antigos recebem registros limpos, preservam patrimônio e identificadores.

Reputação integra banco e novas ofertas; resultado de decisões integra resultado líquido. Rede de contatos setoriais e mapa conectam as próximas fases ao mesmo histórico; ainda não existe compra de imóveis, barcos ou empresas. Escopo e limites de vida em docs/LIFE_SIMULATION.md.

Fotos exatas e transformação em arte continuam bloqueadas: Commons HTTP403 e nenhuma permissão customizada aplicada na rede Cloud. Manifesto permanece vazio; importação agora exige geração/acabamento e anos revisados e a UI não usa foto fora da faixa. Não afirmar catálogo fotográfico concluído. Potência, combustível e câmbio inventados por fórmula foram retirados, aguardando especificação verificada por versão.

Persistência autenticada Supabase, multiplayer distribuído, P2P, cobrança e revisão comercial continuam pendentes. A retirada de rótulos não modifica esses limites.

Validação 0.5: **130 testes de regras e 34 testes Playwright de produção aprovados**, tipos, lint e build. Smoke da3000 com compra/placa/decisão, ledger conservado, cenários desativados e backup local do progresso. Evidências e limites em TESTING.md.

## Carreira e expansão — 0.4

Referências agora analisadas no vídeo compactado do proprietário (212,5s), com 35 quadros regulares e 22 mudanças de cena. Não representa navegação integral ou cópia das regras internas dos sites. Registro em docs/VIDEO_REFERENCE_REVIEW.md.

- Nove capítulos reais de carreira, presença UTC, objetivos diários e semanais com XP/créditos de estilo, resgate único e recompensas concluídas preservadas.
- Progresso registrado por contato distinto, conclusão de diagnóstico/reparo, venda e arrematação. Eventos usam o horário do servidor, não o relógio enviado pelo cliente. Sem pódio fictício.
- Coleção de modelos adquiridos preservada após venda e quatro emblemas equipáveis. Créditos cosméticos não geram saldo financeiro.
- Sessões demo passam a 30 dias de inatividade, renovadas apenas por acesso. Não restauram sessões já expiradas nem dados apagados; cookie e disco continuam necessários.
- Áreas Carreira, Eventos, Coleção e Expansões integradas à home, navegação e mensagens.
- Imóveis/casas, barcos, empresas e holding planejados com regras e critérios próprios, sem compra ou renda ativa. Plano em docs/EMPIRE_EXPANSION_PLAN.md.

Validação da 0.4: 112 testes Vitest e 28 testes Playwright de produção aprovados; tipos, lint e build aprovados. Seis cenários de carreira/eventos/expansões repetidos após ajustes finais. Evidência em TESTING.md.

## Interface integrada — referências visuais

- Mercado: listas compactas automáticas em celular, grade de catálogo em desktop e seletor lista/grade; filtros avançados recolhíveis, origem/documentação, nome real, preço e próximo ciclo de anúncios. Sem selo automático de melhor lucro.
- Tema claro/escuro e modo visual preservados neste navegador; identidade Motor Empire mantida.
- Mensagens: conversas reais da partida e serviços Banco/Leilões/Oficina, busca, badge, leitura, silêncio e arquivo persistidos no SQLite. Reabrir recupera a conversa correta, incluindo rodadas anteriores em modo encerrado.
- Negociação guiada: valor BRL, slider dentro dos limites, proporção ao pedido, transferência/taxa e saldo/resultado estimados; não exibe probabilidade falsa ou lucro garantido.
- Oficina: lavagem R$80/30s, polimento R$600/75s e higienização R$630/75s. Cobrança na contratação, conclusão via worker e custo no ativo. Estética não repara componentes nem libera restrição estrutural. Diagnósticos/reparos existentes preservados.
- Pátio de leilões: resumo do pregão real e prazo antes da sala; mantém caução, NPCs finitos, contratos e sala compartilhada.
- Mercado online P2P permanece identificado como em desenvolvimento, com acesso aos leilões existentes; não há compra antecipada VIP nem vantagem paga.

Validação: **101 testes de regras/banco e 22 testes Playwright de produção aprovados**, tipos, lint e build. Cenários visuais afetados por ajustes finais de contraste/compactação repetidos em desktop/mobile. Detalhes em TESTING.md. A base de homologação ainda possui os limites de integração hospedada descritos abaixo.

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

SQLite requer um único serviço Node e volume local persistente. Sessões de 30 dias de inatividade, renovadas por acesso, cookie específico V2; progresso V1 em memória não migra. Novas sessões possuem mercados privados; apenas a sala online compartilha lote. Conta demo não é identidade competitiva e não possui proteção completa contra múltiplas contas. Worker atua enquanto o processo estiver vivo e recupera vencidos ao voltar; não funciona durante suspensão da máquina. Até sete dias econômicos de despesas por ausência mesmo com worker contínuo. Sem garantia de backup/alta disponibilidade.

Próximo marco: aplicar e homologar PostgreSQL com acesso permitido e concluir adaptador/worker hospedado; continuar módulos pendentes conforme ROADMAP.md. A preview Cloud pessoal não é publicação para outros usuários.

## Preview confirmada nesta instância — histórico V2

Versão 0.2.0 iniciada em 0.0.0.0:3000 após validação, com origem exata do portal e cenários de homologação habilitados. GET /, /jogar, sessão inicial V2 e compra/garagem confirmados pelo endereço não loopback. URL pessoal do portal: https://bc4935bf91c48191a7a0dc5f28d79c9e--3000--preview.chatgpt.site/jogar (depende desta máquina ativa). Sem launcher automático disponível, reiniciar após wake conforme instruções salvas.

install_script e start_skill atualizados no rascunho Cloud para Node24, SQLite e portas 3000/3001; salvamento confirmado, aplicação/publicação ainda do proprietário. Não houve alteração automática de rede.

Atualização 0.3.0: mesmo portal pessoal /jogar, build de produção atualizado, temas/classificados/inbox/estética verificados. Persistência local anterior preservada. Sem mudança de rede ou publicação comercial externa.

Configuração reutilizável atualizada em rascunho para 30 dias de inatividade e regras da carreira. Preservados os domínios existentes e adicionados somente stradale.shop/www.stradale.shop e repassebr.app/www.repassebr.app para futura navegação; não aplicada à rede ativa. O vídeo fornecido permitiu continuar a análise sem esse acesso externo.

Preview 0.4.0 atualizada em 0.0.0.0:3000. API, cookie de 30 dias, presença idempotente com caixa preservado e páginas públicas verificados pelo endereço não loopback. Carreira/eventos/expansões revisados em desktop/mobile. O plano de fases ainda não ativa ativos não automotivos.
