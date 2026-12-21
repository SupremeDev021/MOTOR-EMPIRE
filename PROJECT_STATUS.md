# Estado do projeto

Data: 2026-12-21. Versão 0.1.1. **Etapas 1–2 implementadas como protótipo demo; etapa 3 parcial; etapas 4–6 parciais ou pendentes. Os critérios comerciais completos do briefing ainda não foram atendidos.**

## Funcional

- Next.js 16 / React 19 / TypeScript / Tailwind 4, identidade original, landing e layout responsivo.
- Demonstração sem cadastro: carteira servidor, R$ 30.000, 2 vagas, 100 modelos, filtros, paginação, favoritos e detalhes.
- Negociação NPC com piso fixo, compra, garagem, revisão cronometrada, anúncio, proposta, contraproposta e venda com taxas e lucro auditável na sessão.
- Leilões demo com lance NPC por orçamento, reserva/liberação de saldo, bloqueio de vaga, prazo servidor e liquidação única sob demanda.
- XP, 100 níveis calculados, títulos, três missões/conquistas únicas, ampliação até 20 vagas e notificações internas.
- Apresentação VIP e simulação visual em desenvolvimento, bloqueada no servidor em produção, sem cobrança ou vantagem financeira; manifest, ícones e fallback offline (jogo exige conexão).
- CI de qualidade versionado. Ilustrações originais locais e metadados de compartilhamento.

## Preparado, mas depende de serviço externo

- Cliente Supabase opcional: cadastro, confirmação de e-mail, login, recuperação e atualização de senha. Ainda sem verificação em projeto hospedado.
- Migrations: carteiras, ledger, catálogo, veículos, anúncios, RLS, grant inicial único, compra NPC atômica, papéis, auditoria e tabelas base VIP.
- Administração mínima com RPC protegida para consultar totais e configurar capital de novas contas persistentes. Não é o painel comercial completo. Taxa persistente de compra ainda é constante na RPC.
- Seed determinístico de 100 modelos. Não cria uma economia pública nem anuncia veículos multiplayer automaticamente.

## Verificação atual

Validação inicial: 20 testes Vitest e 6 Playwright aprovados. Atualização de origem/catalogo: 34 testes Vitest e 8 Playwright de produção passaram, incluindo origem pública com Host interno e navegação para a garagem após compra. Typecheck, lint e build passaram. Auditoria npm das dependências de produção: zero vulnerabilidades conhecidas reportadas. Capturas desktop/mobile foram inspecionadas.

## Pendências reais

- Ligar o ciclo de jogo a um projeto Supabase hospedado; concluir venda/reparo/leilão persistentes, histórico de preços e Realtime.
- Marketplace P2P, reserva transacional entre jogadores, testes multi-conexão, escala, rate limit compartilhado e recuperação operacional.
- Intermediação, consignação, lojas avançadas, funcionários, reputação, ranking público, eventos, temporadas, missões diárias e semanais.
- Stripe/Mercado Pago, checkout, assinaturas efetivas, validação de webhooks, reembolsos, revogação e cosméticos aplicados. Não há pagamentos integrados.
- Google OAuth, avatar personalizado, perfis públicos, preferências e push.
- Painel administrativo completo, moderação e operações suspeitas; revisão jurídica, suporte, backups e observabilidade.
- Homologação e produção na Vercel; ações CI remotas ainda não observadas.

## Limitações conhecidas

Sessões demo residem em um processo por até 24h, somem ao reiniciar e não suportam balanceamento entre instâncias. Sem restauração de progresso garantida. Novas visitas geram oportunidades independentes, sem afetar outros jogadores. Reparos e leilões são concluídos no próximo acesso após o prazo; não há worker ou cron. NPCs são regras determinísticas. Tabela ME tem referências fictícias por condição, mas ainda não possui eventos econômicos ou histórico dinâmico. Imagens são placeholders vetoriais de três conceitos, não 100 renders distintos. Ranking público permanece oculto. PWA não executa operações financeiras offline. Os planos não conferem cosméticos aplicados nem assinaturas.

## Dependências externas

Configurar um projeto de homologação Supabase, aplicar migrations e seed e fornecer URL + chave pública no ambiente. Conectar repositório à Vercel e definir origem HTTPS. Nenhuma credencial foi solicitada em chat ou incluída no código. Preview HTTP 3000 habilitado. As duas variáveis públicas Supabase foram declaradas prontas pelo ambiente; integração hospedada ainda exige homologação. Para fotos reais, falta aplicar os domínios Commons/upload salvos no rascunho.

Último commit relevante de implementação: `511f6a9` — limites de propostas e entrada de moeda brasileira. As negociações em conversa foram implementadas em `f2d6216`. A correção de origem e catálogo real foi implementada em `0f31c46`. O commit inicial da demonstração e fundação Supabase é `8a01674`. Consulte `git log` para o registro posterior da validação.

Próxima tarefa recomendada: integrar a carteira, garagem e compra NPC persistentes com Supabase em homologação e completar o ciclo persistente sem reaproveitar capital demo. Validar RLS em usuários reais e concorrência com conexões distintas antes de abrir multiplayer.

## Ambiente reutilizável

Instalação reproduzida com `npm ci`; build de produção iniciado em 0.0.0.0:3000, com `/`, `/jogar` e sessão inicial da API verificados também pelo endereço não loopback. Service worker de produção e fallback offline verificados em Chromium. `install_script`, `start_skill` e os nomes NEXT_PUBLIC_SITE_URL / NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY foram salvos no rascunho Cloud. O proprietário ainda precisa revisar/salvar e publicar o ambiente; salvar o rascunho não publica o jogo nem aplica variáveis. Valores ausentes não impedem a demo.

## Correção de preview e catálogo real

Por pedido do proprietário, o catálogo demo agora contém 100 nomes reais e faixas de ano, com valores/atributos explicitamente simulados. A política de origem aceita a origem exata configurada por CODEX_PREVIEW_HOST ou NEXT_PUBLIC_SITE_URL, sem confiar em headers forwarded enviados pelo cliente. Limpa-se o aviso anterior ao trocar de seção. Foi preparado importador de fotos locais com autor/licença e página de créditos; nenhuma foto foi baixada, pois o acesso ao Wikimedia Commons foi negado pela política de rede (403 no túnel). Os domínios commons.wikimedia.org e upload.wikimedia.org e o hostname exato de preview foram salvos no rascunho, ainda sem comprovação de aplicação.

A correção 0.1.1 foi iniciada em produção com o hostname exato de preview configurado e verificada por compra HTTP 200, débito e presença do veículo na garagem. A instrução reutilizável start_skill também foi atualizada no rascunho para configurar a origem em toda inicialização, inclusive produção.

## Negociações em conversa

Compra/repasse e venda usam uma interface própria de mensagens: contato NPC, resumo do veículo, balões com hora do servidor, respostas rápidas, proposta em centavos e confirmação financeira. O histórico é separado por veículo e por rodada de anúncio, mantido na sessão demo e limitado a 120 mensagens por conversa. Perguntar não altera saldo ou XP. Reabrir não duplica a saudação. Contrapropostas respeitam orçamento e aceitar usa as operações financeiras atômicas existentes. Não há integração com WhatsApp, gravação de áudio, consulta de placa real ou IA paga.

43 testes Vitest e 10 testes Playwright de produção passaram nesta etapa, com compra/repasse/venda em desktop e mobile. Build, verificação de tipos e lint aprovados; capturas do chat desktop/mobile foram inspecionadas. Fotos reais e persistência Supabase continuam pendentes conforme as seções anteriores.

## Limites de propostas e moeda brasileira

Campo de proposta/contraproposta em R$ com milhares, vírgula e duas casas decimais; parser converte diretamente para centavos inteiros. Limites mínimo/máximo visíveis e botão desabilitado fora da faixa. Servidor verifica os mesmos limites contra saldo, transferência, preço pedido e oferta atual, sem confiar nos limites do cliente. 63 testes Vitest e 10 testes Playwright de produção passaram; build, tipos e lint aprovados. A interface e a API rejeitam propostas fora da faixa; entrada BRL e preservação dos centavos verificadas em desktop/mobile.
