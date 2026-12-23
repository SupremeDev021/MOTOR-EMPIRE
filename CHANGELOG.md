# 0.8.0 — Interessados, riscos de negociação e serviços com prazo

- Anúncios aguardam contatos aleatórios com nomes, preços e conversas próprios. Conferência no banco, recusa e novas ofertas; riscos virtuais de Pix/cheque/intermediário com consentimento e perda contábil sem débito duplicado.
- Diálogos mais naturais, vendedores evasivos e passivos ocultos até consulta. Compra sem consulta exige aceitar risco de obrigações desconhecidas.
- Oficina diagnostica/seleciona todas as peças elegíveis. Novos serviços de1–5min; despachante com orçamento, taxa, protocolo e conclusão offline.
- Guia inicial de7 passos sem novo dinheiro. Decisões inesperadas e obrigatórias, uma por vez, com opção sem desembolso e bloqueio no servidor.
- Novos pregões20s, extensão final8s, teto40s e intervalo3s. Prazos/ofertas/serviços anteriores preservados; sem reset de contas.
- Regras e compatibilidade em docs/GAMEPLAY_08.md. Fotos, expansões patrimoniais e pagamentos mantêm seus status anteriores.
- Publicado na Vercel:165 testes de regras,56 cenários de navegador e10 verificações no build otimizado. Negociação real na publicação, isolamento e ledger aprovados; cron externo concluiu oficina e despachante sem acesso à partida.

# 0.7.1 — Cadastro, mensagens de progresso e validação offline

- Cadastro ajusta maiúsculas, acentos e espaços do nome de usuário antes do envio, preservando o formato ASCII existente no banco. Não altera identificadores de contas existentes.
- Erros ao lado do campo correto, foco no dado inválido e etapa explícita de confirmação por e-mail. Falhas de e-mail/limite são explicadas sem apagar os dados. Formulário mantém validação Zod e usa POST como comportamento seguro antes da hidratação.
- FAQ, termos e privacidade passam a descrever a conta vinculada ao progresso no Supabase e a sessão/preferências mantidas no navegador; remove o aviso antigo de migração futura.
- Agendador externo aprovado: diagnóstico terminou em67s sem navegador, request do jogador ou tick manual. URLs de confirmação/recuperação aprovadas após salvamento pelo proprietário.
- Nomes de empresa Unicode são preservados na inicialização, sem cortar pares de caracteres ou invalidar o JSON do progresso.
- 151 testes de regras/validação e52 verificações distintas de navegador (42 de gameplay e10 de conta), tipos, lint e build aprovados. Entrega de e-mail a uma caixa real não foi ensaiada.

# 0.7.0 — Progresso por conta e preparação para Vercel

- Login passa a enviar a sessão Supabase ao jogo; identidade validada pelo SDK no servidor. Conta recupera o mesmo snapshot PostgreSQL e a troca de usuário invalida respostas anteriores na interface.
- Adaptador com revisão, replay, rate limit por conta, saldo/ledger conservados e sincronização de empresa/XP/capacidade na mesma transação. Instalação inicial e migration004 sem reset de partidas.
- Sala entre contas com commit conjunto de leilão e carteiras; worker com lease/retry e rota de cron autenticada. Vercel exige conta e não grava partidas em SQLite local.
- Cadastro anterior ao schema pode ser concluído sem duplicar o capital inicial. Dados legados com operações são bloqueados para migração assistida; cenários não são promovidos.
- Homologação Supabase real aprovada após instalação pelo proprietário: Auth/RLS/CAS, contas/dispositivos, compra/venda, banco, oficina offline e caução/devolução. Evidências em docs/SUPABASE_VALIDATION.md.
- Node da implantação fixado em24.x; envio Vercel exclui segredos e artefatos privados. Guia em docs/ACCOUNT_DEPLOYMENT.md; domínio, agendador, backups e políticas continuam necessários. Pagamentos permanecem desativados.

# 0.6.0 — Redesenho e experiência do jogador

- Linguagem visual compartilhada em jogo, entrada e conta: azul escuro, superfícies neutras, temas próprios, tipografia legível, foco visível e controles de toque.
- Navegação em quatro grupos, busca global de áreas/modelos/placas com Ctrl/⌘K, menu móvel e URLs por seção com recarga/Voltar/Avançar.
- Início com indicadores e agenda real de contas/parcelas, decisões, ofertas válidas e serviços. Resumo compacto da trajetória e acesso ao diário completo.
- Melhorias em catálogo, negociação, oficina, loja, banco, carreira e leilões; correção de overflow dos planos no celular.
- Mensagens de conclusão específicas e foco de modal restrito a controles visíveis. Economia, consentimentos, ledger e validações do servidor preservados.
- Endpoint de saúde sem sessão e preflight somente leitura. Relatório de bloqueios para publicação em docs/LAUNCH_READINESS.md; nenhum pagamento/deploy comercial ativado.

# 0.5.0 — Vida e negócios, ME Check e pregões rápidos

- Trajetória persistida: seis famílias de acontecimentos, decisões com resultados predefinidos no servidor, reputação, estresse, contatos setoriais e diário. Uma ocorrência por dia econômico; sem reroll/replay financeiro.
- Resultado das decisões integrado ao caixa/extrato e resultado líquido. Reputação afeta score/ofertas futuras; estresse altera os próximos riscos. Fases de diversificação preservam a trajetória e permanecem explicitamente planejadas.
- Placas fictícias, consulta R$40 e relatório de tributos/multas/financiamento/restrição. Débitos reduzem valor e impedem revenda/descarte; transferência com consentimento e regularização pelo orçamento do servidor. Não libera garantia ativa do ME Bank. Migração legada sem passivos inventados.
- Proposta exclusivamente por barra em centavos e BRL, anúncio com máscara BRL, nomes de loja normalizados e bloqueio de caracteres de controle/invisíveis.
- Leilões de 45s, janela final até 12s e teto de 90s, próxima sala online em 5s; lances rápidos, progressão do tempo, líder e histórico com nome/valor. Lojas e personagens com nomes; jogadores conectados somente na sala compartilhada.
- Remove rótulos demo da interface, valores provisórios e simulação de planos. Preserva identificadores internos de save/cookie. Política de retenção corrigida para 30 dias.
- Remove potência, combustível e câmbio inventados por fórmula, aguardando dados reais verificados por versão.
- Importador de fotos passa a exigir faixa de ano e geração/acabamento revisados; uso fora da faixa é recusado. Fotos/arte derivada ainda bloqueadas pela rede, não entregues como se fossem modelos corretos.

# 0.4.0 — Carreira, objetivos e expansão empresarial

- Análise do vídeo Stradale/RepasseBR com inventário de fluxos e limites da observação.
- Carreira em nove capítulos, presença diária UTC, objetivos diários/semanais e recompensas guardadas com resgate único.
- Créditos de estilo sem conversão financeira, quatro emblemas equipáveis e coleção de modelos adquiridos.
- Progresso integrado a contatos distintos, diagnóstico/reparo concluído, venda e arrematação; sem prêmio por refresh ou abertura repetida.
- Sessão demo renovável por acesso, com 30 dias de inatividade; worker não estende a validade.
- Mapa explícito de fases futuras para imóveis, embarcações, empresas e holding, com critérios econômicos/técnicos.

# 0.3.0 — Interface integrada de mercado e mensagens

- Combina navegação de classificados compactos com catálogo em grade, mantendo identidade Motor Empire e temas claro/escuro.
- Central de mensagens derivada dos dados reais da partida, com busca, leitura, arquivo e silêncio no servidor; acesso às negociações e aos serviços existentes.
- Proposta guiada com slider, limites BRL e projeção financeira, sem probabilidade ou margem garantida.
- Serviços estéticos com preço/prazo fixos, ledger e conclusão única no worker, sem apagar danos.
- Resumo do pátio de leilões, propostas recebidas do estoque e indicação explícita do mercado P2P ainda em desenvolvimento.
- Tutorial corrigido para diagnóstico por componentes e conservação do histórico de conversas encerradas.

# 0.2.0 — Núcleo empresarial V2 (homologação)

- Marketplace procedural com estados estáveis, concorrência por tempo e filtros; retirados indicadores de lucro automático.
- ME Bank com crédito/contratos/score/parcelas/garantias, multas e renegociação, despesas e resultado unificados.
- Leilões com edital/caução/reserva, NPCs finitos, prorrogação, lance automático, vistoria, contrato/transporte e sala compartilhada entre sessões reais.
- Oficina por 39 componentes, diagnóstico, danos estruturais, peças/garantia/reincidência e histórico permanente na sessão.
- Loja configurável, imóveis, quatro cargos e salários; cinco cenários demo opcionais.
- Demo deixa Map e usa SQLite transacional, worker recuperável, idempotência e teto de custos por ausência.
- Migration 003 prepara PostgreSQL/RLS/service commit; integração hospedada ainda pendente, não aplicada remotamente.
- Simulador de seis perfis, testes de persistência/reinício, crédito e concorrência de sala; suíte desktop/mobile atualizada.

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

## Negociações em conversa

- Nova tela de mensagens original para compra/repasse e venda, com resumo do veículo, horários, respostas rápidas e propostas/contrapropostas.
- Histórico por veículo/rodada de anúncio no servidor da demo, sem duplicar mensagens ao reabrir. Respostas de condição, documentação e proprietários usam os dados da instância.
- Aceite financeiro e notificações de conclusão no histórico, respeitando saldo, taxas, capacidade e validações existentes.
- Proteção contra sobrescrita por polling antigo e melhorias de foco ao alternar entre detalhes e conversa.

- Validação: 43 testes Vitest, 10 Playwright desktop/mobile, build, tipos e lint aprovados; capturas do chat inspecionadas.

## Limites e formato das propostas

- Entrada de reais com separador de milhares, vírgula e centavos; valores monetários do jogo exibidos com duas casas.
- Compra limitada a 70%–100% do preço pedido, respeitando saldo após transferência; contraproposta de venda limitada à oferta atual e ao preço do anúncio.
- Faixa visível no formulário, bloqueio de envio inválido e validação obrigatória no servidor.

- Validação: 63 testes Vitest, 10 Playwright de produção, build, tipos e lint aprovados; campo BRL inspecionado em desktop/mobile.
