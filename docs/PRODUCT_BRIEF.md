# PROJETO MOTOR EMPIRE — SUPREME TECH

## 1. MODO DE DESENVOLVIMENTO AUTÔNOMO

Atue como uma equipe completa de desenvolvimento de jogos, composta por:

- Desenvolvedor Full Stack Sênior.
- Arquiteto de Software.
- Game Designer.
- Especialista em economia de jogos.
- Designer UI/UX.
- Especialista em segurança.
- Especialista em banco de dados.
- Engenheiro DevOps.
- Analista de qualidade e testes.
- Especialista em monetização de jogos.

Você será responsável por desenvolver um jogo comercial de navegador chamado provisoriamente **Motor Empire**, pertencente à Supreme Tech.

O desenvolvimento será realizado diretamente no repositório GitHub selecionado, utilizando o ambiente em nuvem do Codex.

Não dependa de um computador local, localhost como ambiente de produção ou serviços executados manualmente na máquina do proprietário.

Você possui autonomia para tomar decisões técnicas, organizar a arquitetura, implementar funcionalidades, identificar problemas, realizar testes e corrigir erros.

Não entregue apenas documentação, planejamento, telas estáticas ou exemplos de código.

**Entregue um jogo funcional, navegável, jogável e preparado para publicação.**

Antes de modificar o repositório, analise sua estrutura e preserve implementações válidas existentes.

Trabalhe em etapas, realizando commits organizados e documentando todas as alterações.

Não interrompa o desenvolvimento para solicitar aprovação de decisões técnicas comuns. Quando houver necessidade de credenciais, pagamentos, permissões externas ou ações irreversíveis, documente a pendência e continue as demais implementações possíveis.

---

## 2. CONCEITO DO JOGO

Nome provisório: Motor Empire.

Empresa responsável: Supreme Tech.

Idioma inicial: Português do Brasil.

Moeda do jogo: Real virtual (R$).

Categoria: Simulador empresarial automotivo, estratégia, economia, negociação e multiplayer.

Plataformas:

- Navegadores desktop.
- Navegadores mobile.
- Tablets.
- PWA.

Referências conceituais:

- Stradale.shop.
- Repassebr.app.
- Bid Wars 2: Leilão e Negócios.
- Car For Sale Simulator.
- Car Dealer Simulator.
- Jogos de gerenciamento empresarial e Tycoon.

Não copie códigos, marcas, interfaces, imagens ou materiais proprietários dessas plataformas.

Crie uma identidade visual original.

O jogador deverá construir seu império automotivo começando como um pequeno revendedor e evoluindo até se tornar um grande empresário.

O foco principal será:

- Compra e venda de veículos.
- Repasses entre lojistas.
- Leilões.
- Negociações.
- Intermediação.
- Consignação.
- Restauração.
- Oficinas.
- Concessionárias.
- Colecionismo.
- Economia dinâmica.
- Competição entre jogadores.

Todo dinheiro utilizado em compras e vendas de veículos será virtual, sem possibilidade de saque ou conversão em dinheiro real.

---

## 3. TECNOLOGIAS E ARQUITETURA

Utilize versões estáveis e compatíveis das seguintes tecnologias:

- Next.js.
- TypeScript.
- React.
- Tailwind CSS.
- Componentes de interface reutilizáveis.
- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Realtime.
- Zod para validação.
- Lucide Icons.
- Playwright para testes de navegação.
- Vitest para testes unitários.
- GitHub Actions.
- Vercel.
- PWA.

Utilize arquitetura modular, separando:

- Interface.
- Regras do jogo.
- Serviços.
- Banco de dados.
- Autenticação.
- Economia.
- Marketplace.
- Leilões.
- Negociações.
- Pagamentos.
- Administração.
- Testes.

Crie um sistema de configuração centralizado.

Não espalhe valores de economia, recompensas, limites de estoque e regras comerciais diretamente pelo código.

Prepare o sistema para suportar futuramente milhares de jogadores simultâneos, utilizando paginação, índices, cache, transações atômicas e operações eficientes.

Não implemente infraestrutura desnecessariamente complexa na primeira versão.

---

## 4. IDENTIDADE VISUAL

Desenvolva uma interface premium, moderna e extremamente profissional, inspirada no universo automotivo.

A interface deve transmitir a sensação de um verdadeiro marketplace de veículos misturado com um jogo de gerenciamento empresarial.

Características:

- Tema escuro como padrão.
- Fundo preto ou grafite.
- Destaques em verde esmeralda.
- Detalhes dourados para categorias premium.
- Tipografia moderna.
- Cards de veículos sofisticados.
- Animações suaves.
- Microinterações.
- Feedback visual de compras e vendas.
- Indicadores de valorização e desvalorização.
- Efeitos sonoros opcionais.
- Layout totalmente responsivo.
- Tema claro opcional.
- Skeleton loading.
- Estados vazios bem trabalhados.

Evite aparência de dashboard administrativo genérico.

O usuário precisa sentir que está jogando, e não preenchendo um sistema empresarial.

Crie um logotipo tipográfico provisório original para Motor Empire.

Utilize imagens próprias, licenciadas ou placeholders visuais originais. Não dependa de hotlinks aleatórios ou imagens sem autorização comercial.

---

## 5. LANDING PAGE

Crie uma página inicial comercial para apresentação do jogo contendo:

- Logotipo.
- Apresentação do universo Motor Empire.
- Botão Jogar Agora.
- Botão Criar Conta.
- Botão Entrar.
- Apresentação das funcionalidades.
- Demonstração visual do marketplace.
- Demonstração dos leilões.
- Apresentação do sistema de progressão.
- Ranking público, quando disponível.
- Planos VIP.
- Perguntas frequentes.
- Termos de uso.
- Política de privacidade.
- Rodapé Supreme Tech.

Slogan:

**Compre barato. Negocie. Venda caro. Construa seu império.**

Implemente SEO, Open Graph e estrutura de compartilhamento em redes sociais.

---

## 6. CADASTRO E PRIMEIRO ACESSO

Implemente:

- Cadastro por e-mail e senha.
- Login.
- Recuperação de senha.
- Login com Google, mediante configuração.
- Nome de usuário único.
- Nome da empresa virtual.
- Avatar.
- Cidade inicial.
- Aceite dos termos.

Ao criar uma conta, o jogador deverá receber:

- R$ 30.000 virtuais.
- Garagem com capacidade para dois veículos.
- Nível 1.
- Zero experiência.
- Reputação inicial.
- Título Revendedor Iniciante.

A recompensa inicial deverá ser concedida apenas uma vez por conta, através de operação segura no servidor.

Crie um tutorial interativo que ensine:

1. Como pesquisar um veículo.
2. Como analisar seu valor de mercado.
3. Como negociar.
4. Como comprar.
5. Como acessar a garagem.
6. Como reparar um veículo.
7. Como anunciar.
8. Como realizar a primeira venda.

O tutorial deverá ser curto e poderá ser ignorado.

Crie também um modo demonstração independente, com dados fictícios e sem necessidade de cadastro.

---

## 7. MENU PRINCIPAL

Desktop: menu lateral.

Mobile: navegação inferior e menu complementar.

Criar as seguintes áreas:

- Dashboard.
- Marketplace.
- Repasses.
- Leilões.
- Minha Garagem.
- Minha Loja.
- Negociações.
- Oficina.
- Intermediação.
- Consignação.
- Mercado Automotivo.
- Notícias.
- Missões.
- Ranking.
- Conquistas.
- Financeiro.
- Clube VIP.
- Perfil.
- Configurações.

Funcionalidades ainda não implementadas deverão ser ocultadas ou identificadas claramente como futuras.

Não disponibilize botões falsos que não executam nenhuma ação.

---

## 8. DASHBOARD DO JOGADOR

Apresentar:

- Saldo disponível.
- Patrimônio líquido.
- Valor do estoque.
- Lucro acumulado.
- Prejuízo acumulado.
- Veículos comprados.
- Veículos vendidos.
- Capacidade da garagem.
- Nível.
- Experiência.
- Reputação.
- Negociações em andamento.
- Próximos leilões.
- Oportunidades do mercado.
- Missões diárias.
- Notícias do mercado automotivo.

Criar gráficos financeiros e histórico de evolução.

O dashboard deverá apresentar informações reais do banco de dados, não números estáticos.

O patrimônio líquido deverá considerar saldo, valor estimado dos ativos e dívidas existentes.

---

## 9. BANCO DE VEÍCULOS

Crie inicialmente pelo menos 100 modelos distintos de veículos, distribuídos entre:

- Populares.
- Sedãs.
- Hatchbacks.
- SUVs.
- Picapes.
- Utilitários.
- Esportivos.
- Luxo.
- Superesportivos.
- Clássicos.
- Colecionáveis.
- Importados.

Utilize modelos e marcas fictícios originais enquanto não houver autorização comercial para utilização das marcas reais.

Cada veículo deverá possuir:

- Identificador único.
- Marca.
- Modelo.
- Versão.
- Ano.
- Cor.
- Quilometragem.
- Categoria.
- Tipo de combustível.
- Câmbio.
- Potência.
- Valor de referência.
- Valor atual de mercado.
- Raridade.
- Estado mecânico.
- Estado da carroceria.
- Estado da pintura.
- Estado do interior.
- Estado dos pneus.
- Estado documental.
- Histórico.
- Número de proprietários.
- Origem.
- Demanda de mercado.
- Tempo estimado de venda.
- Imagem.
- Localização virtual.

O catálogo de modelos deverá ser separado dos veículos individuais.

Dois veículos do mesmo modelo poderão apresentar preços, condições, quilometragens e históricos completamente diferentes.

Todos os veículos deverão possuir identificação virtual própria e histórico de transferências.

---

## 10. MARKETPLACE DE VEÍCULOS

Crie um marketplace funcional com veículos anunciados por NPCs e, quando habilitado, jogadores reais.

Tipos de anúncio:

- Venda direta.
- Repasse.
- Particular.
- Concessionária.
- Consignação.
- Oportunidade.
- Frota.
- Veículo recuperado.
- Leilão.

Filtros:

- Marca.
- Modelo.
- Preço.
- Ano.
- Quilometragem.
- Categoria.
- Localização.
- Estado de conservação.
- Margem potencial.
- Origem.
- Tempo de anúncio.

Cada anúncio deverá mostrar:

- Fotos.
- Valor solicitado.
- Valor estimado de mercado.
- Percentual acima ou abaixo do mercado.
- Condições do veículo.
- Informações do vendedor.
- Tempo de publicação.
- Estimativa de despesas.
- Potencial de lucro.

Ações:

- Visualizar veículo.
- Favoritar.
- Fazer proposta.
- Negociar.
- Solicitar vistoria.
- Comprar.
- Comparar.
- Consultar histórico.

Compras deverão debitar o saldo, transferir a propriedade e adicionar o veículo à garagem em uma única transação atômica.

Impedir compra duplicada, saldo negativo, compra do próprio anúncio e aquisição sem espaço disponível.

---

## 11. SISTEMA DE ECONOMIA DINÂMICA

Crie um índice automotivo fictício chamado provisoriamente **Tabela ME — Motor Empire**.

O índice deverá ser inspirado no funcionamento de tabelas de referência automotiva, sem reproduzir bases de dados de terceiros sem autorização.

O preço dos veículos poderá variar conforme:

- Oferta.
- Demanda.
- Raridade.
- Categoria.
- Estado de conservação.
- Quilometragem.
- Idade.
- Localização.
- Eventos do mercado.
- Volume de negociações.
- Popularidade.

Implementar:

- Histórico de preços.
- Gráfico de valorização.
- Índice de demanda.
- Liquidez.
- Tendências de mercado.
- Notícias que influenciam preços.
- Eventos econômicos.

Exemplos:

- Aumento do combustível valoriza carros econômicos.
- Excesso de oferta reduz o preço de determinado modelo.
- Exposição de clássicos aumenta a procura por colecionáveis.
- Lote de veículos de locadora gera oportunidades.
- Escassez de peças aumenta custos de reparo.

A economia deverá possuir mecanismos contra inflação descontrolada.

Implemente mecanismos de entrada e retirada de dinheiro virtual, como:

- Recompensas.
- Vendas para NPCs.
- Taxas de transferência.
- Despesas de manutenção.
- Transporte.
- Reparos.
- Custos de anúncios.
- Comissões.
- Aluguel de lojas.
- Salários de funcionários.

Não permita manipulação direta de valores pelo frontend.

Implemente limites para oscilações e controles contra manipulação artificial do mercado.

---

## 12. SISTEMA DE NEGOCIAÇÃO COM NPCS

Implemente compradores e vendedores virtuais com personalidades diferentes.

Cada NPC deverá possuir atributos próprios:

- Paciência.
- Urgência.
- Capacidade de negociação.
- Conhecimento automotivo.
- Orçamento.
- Interesse.
- Valor mínimo aceitável.
- Valor máximo disponível.
- Perfil de risco.

Exemplos:

- Vendedor desesperado para vender.
- Vendedor inflexível.
- Colecionador exigente.
- Lojista profissional.
- Comprador iniciante.
- Comprador com orçamento limitado.
- Comprador oportunista.

A interface deverá funcionar como uma conversa de aplicativo de mensagens.

O jogador poderá:

- Fazer propostas.
- Argumentar sobre o estado do veículo.
- Solicitar desconto.
- Recusar ofertas.
- Fazer contrapropostas.
- Aceitar.
- Encerrar negociação.

Na primeira versão, utilize um motor de regras com diálogos variados e contextualizados.

Não exija integração com API de IA paga.

Prepare uma interface de serviço para futura integração com IA generativa.

As decisões financeiras deverão sempre ser controladas pelo backend, independentemente da tecnologia utilizada para gerar diálogos.

NPCs também deverão enviar propostas pelos veículos anunciados pelos jogadores.

---

## 13. LEILÕES

Desenvolva um sistema de leilões inspirado na experiência de Bid Wars 2, adaptado ao mercado automotivo.

Categorias:

- Leilão de veículos populares.
- Leilão de financeiras.
- Leilão de seguradoras.
- Leilão de frotas.
- Leilão de esportivos.
- Leilão de clássicos.
- Leilão premium.
- Leilão de veículos misteriosos.
- Leilão de veículos recuperáveis.

Cada lote deverá possuir:

- Imagem.
- Descrição.
- Valor inicial.
- Lance atual.
- Incremento mínimo.
- Quantidade de participantes.
- Horário de encerramento.
- Estado conhecido do veículo.
- Informações parcialmente ocultas.
- Taxa de arrematação.
- Custo de transporte.
- Estimativa de reparos.

Permitir:

- Dar lance.
- Definir limite de lance automático.
- Consultar histórico.
- Solicitar vistoria.
- Acompanhar contagem regressiva.
- Receber notificações.
- Arrematar.

Implemente inicialmente leilões contra NPCs com comportamento variável.

Prepare também leilões multiplayer utilizando Supabase Realtime.

O servidor deverá controlar:

- Horário oficial de encerramento.
- Validação dos lances.
- Reserva do saldo.
- Liberação de valores de jogadores superados.
- Determinação do vencedor.
- Transferência do veículo.
- Cobrança de taxas.
- Prevenção de lances simultâneos inválidos.

Implemente encerramento seguro e idempotente.

A contagem regressiva exibida no navegador nunca deverá ser a autoridade sobre o encerramento.

Não permita apostas com dinheiro real ou compra de vantagens que transformem os leilões em jogos de azar monetários.

---

## 14. GARAGEM

Crie uma garagem visual com os veículos adquiridos pelo jogador.

Cada veículo deverá exibir:

- Fotos.
- Dados completos.
- Custo de aquisição.
- Despesas acumuladas.
- Valor estimado de mercado.
- Lucro potencial.
- Estado atual.
- Histórico.

Ações disponíveis:

- Inspecionar.
- Enviar para oficina.
- Anunciar.
- Vender diretamente.
- Colocar em repasse.
- Enviar para leilão.
- Colocar em coleção.
- Remover anúncio.

Veículos deverão possuir estados consistentes:

- Disponível.
- Anunciado.
- Em negociação.
- Em reparo.
- Em leilão.
- Vendido.

Impedir ações incompatíveis simultaneamente.

---

## 15. OFICINA E RESTAURAÇÃO

Implemente um sistema funcional de reparos.

Serviços:

- Motor.
- Câmbio.
- Suspensão.
- Freios.
- Pneus.
- Funilaria.
- Pintura.
- Interior.
- Higienização.
- Revisão geral.
- Polimento.
- Personalização.

Cada serviço deverá possuir:

- Custo.
- Duração.
- Condição anterior.
- Condição posterior.
- Impacto estimado na valorização.

O jogador deverá decidir se vale a pena reparar um veículo antes de revendê-lo.

Não garanta que todo reparo resultará em lucro.

Crie barra de progresso e registro dos serviços realizados.

Implemente conclusão baseada em horário do servidor.

---

## 16. VENDA DIRETA, REPASSE E VENDA INDIRETA

### Venda direta

O jogador anuncia seu veículo para consumidores finais.

Características:

- Maior margem potencial.
- Tempo de venda variável.
- Negociações com compradores.
- Possibilidade de contrapropostas.

### Repasse

O jogador anuncia para outros revendedores.

Características:

- Margem normalmente menor.
- Maior velocidade de negociação.
- Oportunidades de aquisição abaixo do mercado.
- Compra e venda entre jogadores e NPCs lojistas.

### Intermediação

O jogador encontra oportunidades e aproxima compradores e vendedores sem adquirir o veículo.

Ao concluir a negociação, recebe uma comissão virtual.

Permitir iniciar nessa modalidade mesmo com pouco capital.

### Consignação

O jogador recebe autorização para anunciar um veículo de terceiro.

Após realizar a venda, recebe uma comissão ou margem previamente acordada.

Implemente regras para evitar duplicidade de propriedade, comissão fraudulenta e criação artificial de dinheiro.

---

## 17. PROGRESSÃO E NÍVEIS

Criar inicialmente 100 níveis de experiência.

Títulos principais:

- Revendedor Iniciante.
- Revendedor Autônomo.
- Revendedor Profissional.
- Lojista.
- Comerciante Premium.
- Concessionário.
- Empresário Automotivo.
- Investidor Automotivo.
- Magnata.
- Imperador Automotivo.

A experiência poderá ser obtida através de:

- Compras.
- Vendas.
- Negociações concluídas.
- Reparos.
- Missões.
- Leilões.
- Intermediações.
- Conquistas.

Evite conceder experiência repetidamente por operações artificiais entre as mesmas contas.

Desbloqueios progressivos:

- Novas categorias.
- Mais espaço na garagem.
- Novas oportunidades.
- Novas lojas.
- Funcionários.
- Acesso a categorias de eventos.

O progresso deverá depender de habilidade, tempo de jogo e estratégia, não exclusivamente de dinheiro real.

---

## 18. MINHA LOJA

Crie um sistema de evolução empresarial.

O jogador começa sem loja física e poderá evoluir para:

1. Revendedor autônomo.
2. Pequeno pátio.
3. Loja de veículos.
4. Concessionária.
5. Concessionária premium.
6. Rede automotiva.
7. Grupo empresarial.

Cada estabelecimento deverá possuir:

- Nome.
- Capacidade.
- Custo de aquisição.
- Custo de manutenção.
- Reputação.
- Nível.
- Aparência.
- Funcionários.
- Volume de vendas.

Prepare uma estrutura de contratação de funcionários:

- Vendedores.
- Mecânicos.
- Avaliadores.
- Gerentes.
- Compradores.
- Especialistas em leilão.

Na primeira versão, implemente aquisição e evolução de lojas. Funcionários avançados poderão ser habilitados posteriormente.

---

## 19. MISSÕES, CONQUISTAS E EVENTOS

Implemente:

- Missões diárias.
- Missões semanais.
- Desafios especiais.
- Conquistas permanentes.
- Temporadas.
- Eventos de mercado.

Exemplos:

- Realize sua primeira venda.
- Compre um veículo abaixo do mercado.
- Obtenha R$ 5.000 de lucro.
- Restaure um veículo.
- Venda três veículos populares.
- Arremate seu primeiro leilão.
- Alcance patrimônio de R$ 100.000.
- Conclua uma intermediação.

As recompensas poderão incluir:

- Experiência.
- Dinheiro virtual.
- Títulos.
- Avatares.
- Itens cosméticos.
- Personalizações.

Utilize recompensas previsíveis e transparentes.

Não utilize penalidades excessivas por ausência ou mecânicas destinadas a pressionar jogadores a gastar dinheiro.

---

## 20. RANKING E FUNCIONALIDADES SOCIAIS

Crie rankings por:

- Patrimônio líquido.
- Lucro.
- Veículos vendidos.
- Nível.
- Reputação.
- Conquistas.
- Leilões vencidos.
- Coleções.

Categorias:

- Diário.
- Semanal.
- Mensal.
- Geral.

Implemente perfis públicos com informações selecionadas pelo usuário.

Permitir compartilhar conquistas através de links.

Prepare funcionalidades futuras:

- Lista de amigos.
- Sociedades empresariais.
- Equipes.
- Grupos automotivos.
- Mensagens entre jogadores.
- Competições entre concessionárias.

Não exponha e-mails, dados financeiros reais ou informações pessoais nos rankings.

---

## 21. MONETIZAÇÃO E SISTEMA VIP

O jogo será Free-to-Play.

Desde a primeira versão, prepare uma estrutura completa de produtos, planos, assinaturas, permissões e benefícios.

Crie inicialmente os seguintes planos, com valores configuráveis no painel administrativo:

### GRATUITO — R$ 0

- Acesso às funcionalidades essenciais.
- Marketplace.
- Leilões.
- Garagem.
- Compra e venda.
- Missões.
- Ranking.
- Progressão normal.

### VIP SILVER — R$ 14,90/mês

- Identificação visual VIP.
- Remoção de anúncios obrigatórios, caso sejam implementados.
- Avatares exclusivos.
- Temas especiais.
- Personalização da garagem.
- Relatórios financeiros avançados.
- Histórico ampliado de negociações.

### VIP GOLD — R$ 29,90/mês

- Benefícios Silver.
- Temas premium.
- Personalização avançada da concessionária.
- Molduras exclusivas.
- Títulos exclusivos.
- Recursos adicionais de organização.
- Estatísticas empresariais detalhadas.

### VIP BLACK — R$ 49,90/mês

- Benefícios Gold.
- Aparência exclusiva da garagem.
- Identidade visual Black.
- Personalizações especiais.
- Emblemas exclusivos.
- Acesso antecipado a funcionalidades em ambientes sem impacto competitivo.
- Outros benefícios cosméticos configuráveis.

Não conceder vantagens financeiras desproporcionais, acesso privilegiado a veículos mais lucrativos ou prioridade competitiva em leilões por pagamento.

Prepare também:

- Passe de temporada.
- Loja de cosméticos.
- Compra de temas.
- Compra de avatares.
- Personalizações de concessionárias.
- Cupons promocionais.
- Ofertas com datas transparentes.

Todos os planos e benefícios deverão ser controlados por permissões centralizadas.

---

## 22. PAGAMENTOS

Prepare integração com Stripe para assinaturas e compras digitais.

Implemente uma abstração de provedor de pagamentos para permitir futura integração com Mercado Pago.

Criar:

- Página de preços.
- Checkout.
- Gestão de assinatura.
- Histórico de pagamentos.
- Cancelamento.
- Renovação.
- Expiração.
- Webhooks.
- Registro de eventos de pagamento.
- Controle de benefícios ativos.

Utilize inicialmente ambiente de testes.

Não realize cobranças reais durante o desenvolvimento.

O jogo deverá funcionar normalmente sem credenciais de pagamento.

Somente conceda benefícios pagos após confirmação confiável pelo servidor.

Implemente:

- Validação de assinatura dos webhooks.
- Idempotência.
- Prevenção de eventos duplicados.
- Tratamento de reembolso.
- Tratamento de falha de pagamento.
- Revogação de benefícios expirados.

Nunca armazene dados completos de cartões no banco de dados do jogo.

Não exponha chaves secretas no frontend.

---

## 23. PAINEL ADMINISTRATIVO

Crie uma área administrativa protegida.

O proprietário deverá conseguir gerenciar o jogo sem modificar código.

Funcionalidades:

### Jogadores

- Consultar usuários.
- Consultar patrimônio.
- Consultar histórico.
- Aplicar suspensão.
- Aplicar bloqueio.
- Conceder VIP.
- Remover VIP.
- Consultar operações suspeitas.

### Veículos

- Criar modelos.
- Editar modelos.
- Adicionar imagens.
- Definir raridade.
- Alterar valores iniciais.
- Ativar e desativar modelos.
- Gerenciar categorias.

### Economia

- Configurar saldo inicial.
- Configurar taxas.
- Configurar custos.
- Configurar recompensas.
- Configurar velocidade de geração de NPCs.
- Configurar limites de mercado.
- Consultar inflação.
- Consultar volume de negócios.
- Consultar quantidade de dinheiro em circulação.

### Leilões

- Criar eventos.
- Criar lotes.
- Definir datas.
- Configurar taxas.
- Consultar participantes.
- Consultar resultados.

### Monetização

- Criar planos.
- Alterar preços.
- Configurar benefícios.
- Criar cupons.
- Consultar assinaturas.
- Consultar receitas.
- Consultar cancelamentos.

### Conteúdo

- Criar notícias.
- Criar eventos.
- Criar missões.
- Criar conquistas.
- Criar comunicados.
- Gerenciar banners.

### Configuração geral

- Ativar e desativar funcionalidades.
- Modo manutenção.
- Configuração de temporadas.
- Gerenciamento de feature flags.
- Controle de versões.

Toda operação administrativa sensível deverá possuir registro de auditoria.

Ajustes de saldo deverão ser registrados como transações justificadas, nunca como alterações silenciosas.

O administrador inicial deverá ser configurado por procedimento seguro, sem credenciais fixas no código.

---

## 24. BANCO DE DADOS

Desenvolva migrations versionadas para criação das tabelas necessárias.

Estrutura inicial sugerida:

- profiles
- player_companies
- player_progress
- wallets
- wallet_ledger
- vehicle_brands
- vehicle_models
- vehicles
- vehicle_history
- vehicle_inspections
- vehicle_repairs
- garages
- dealerships
- employees
- marketplace_listings
- marketplace_favorites
- offers
- negotiations
- negotiation_messages
- npc_profiles
- auctions
- auction_lots
- auction_bids
- wallet_reservations
- market_prices
- market_price_history
- market_events
- consignments
- brokerage_contracts
- missions
- player_missions
- achievements
- player_achievements
- notifications
- vip_plans
- vip_benefits
- subscriptions
- payment_events
- cosmetic_items
- player_cosmetics
- coupons
- seasons
- admin_roles
- audit_logs
- feature_flags
- game_settings

A estrutura poderá ser refinada conforme a necessidade técnica.

Crie índices, restrições, relacionamentos e políticas de segurança.

Utilize valores monetários em centavos inteiros ou tipos decimais exatos.

Não utilize números de ponto flutuante para transações financeiras.

O histórico financeiro deverá ser auditável e consistente.

---

## 25. SEGURANÇA E SISTEMA ANTICHEAT

Toda operação sensível deverá ser validada no servidor.

Implemente:

- Row Level Security no Supabase.
- Controle de acesso por função.
- Validação de dados.
- Proteção de endpoints.
- Rate limiting.
- Proteção contra manipulação de requisições.
- Proteção contra duplicação de dinheiro.
- Proteção contra duplicação de veículos.
- Proteção contra manipulação de experiência.
- Proteção contra compras simultâneas inválidas.
- Proteção contra manipulação de horários.
- Proteção contra exploração de recompensas.
- Proteção contra abuso de contas alternativas.
- Registro de atividades suspeitas.

Não confie em dados financeiros enviados pelo navegador.

Utilize transações atômicas, restrições de banco, bloqueios apropriados e chaves de idempotência.

O servidor deverá controlar todos os valores críticos.

Implemente testes específicos tentando explorar falhas financeiras e de propriedade.

Não registre senhas, tokens ou segredos nos logs.

---

## 26. SISTEMA DE NOTIFICAÇÕES

Implemente notificações internas para:

- Proposta recebida.
- Proposta aceita.
- Proposta recusada.
- Veículo vendido.
- Lance superado.
- Leilão vencido.
- Leilão encerrado.
- Reparo concluído.
- Missão concluída.
- Subida de nível.
- Novidade no marketplace.
- Alteração de assinatura VIP.

Prepare notificações push opcionais via PWA, mediante consentimento.

Permita configurar quais notificações o usuário deseja receber.

---

## 27. EXPERIÊNCIA JOGÁVEL

A primeira versão deverá permitir ao jogador concluir integralmente o seguinte ciclo:

1. Criar uma conta ou acessar o modo demonstração.
2. Receber R$ 30.000 virtuais.
3. Acessar o marketplace.
4. Encontrar veículos disponíveis.
5. Analisar preços e condições.
6. Negociar com um NPC.
7. Comprar um veículo.
8. Visualizar o veículo na garagem.
9. Realizar reparos opcionais.
10. Anunciar o veículo.
11. Receber uma proposta de compra.
12. Negociar com o comprador.
13. Concluir a venda.
14. Receber o valor correspondente.
15. Consultar o lucro.
16. Ganhar experiência.
17. Participar de um leilão.
18. Evoluir a garagem ou estabelecimento.
19. Consultar ranking e conquistas.
20. Visualizar a página de planos VIP.

O ciclo deverá ser divertido desde os primeiros minutos.

Garanta que sempre existam oportunidades compatíveis com o capital inicial.

Os NPCs deverão manter a economia ativa mesmo quando não houver outros jogadores online.

Evite que o jogador precise aguardar horas para concluir seu primeiro negócio.

---

## 28. MODO DEMONSTRAÇÃO

Crie um modo demonstração destinado ao proprietário do projeto e possíveis investidores.

Deverá permitir:

- Jogar sem cadastro.
- Testar compras.
- Testar vendas.
- Testar leilões.
- Testar reparos.
- Testar negociações.
- Visualizar progressão.
- Simular diferentes níveis.
- Visualizar diferentes planos VIP.

Os dados da demonstração deverão permanecer isolados da economia multiplayer.

Crie ferramentas de desenvolvimento para acelerar testes:

- Simular passagem de tempo.
- Gerar veículos.
- Gerar propostas.
- Gerar leilões.
- Simular assinaturas VIP.
- Reiniciar partida de demonstração.

Essas ferramentas não poderão estar acessíveis a usuários comuns no ambiente de produção.

---

## 29. AMBIENTES E PUBLICAÇÃO

Organize o projeto para possuir três ambientes:

- Desenvolvimento.
- Homologação.
- Produção.

Utilize GitHub e Vercel.

Estratégia sugerida:

- main: produção.
- develop: desenvolvimento integrado.
- feature/*: funcionalidades específicas.

Caso o repositório já utilize outra estratégia válida, preserve sua organização.

Configure:

- Deploy automático de preview.
- Variáveis de ambiente.
- Testes automatizados.
- Build automatizado.
- Verificação de tipos.
- Lint.
- Migrations versionadas.
- Seed de demonstração.

Crie o arquivo .env.example sem valores secretos.

Documente a configuração do Supabase e da Vercel.

Caso exista acesso autorizado aos serviços externos, configure-os.

Caso não exista, entregue todo o projeto preparado e informe exatamente quais ações o proprietário precisa realizar.

Nunca invente URLs públicas ou afirme ter publicado algo sem confirmar o deploy.

---

## 30. DOCUMENTAÇÃO E CONTINUIDADE

Crie os seguintes arquivos:

- README.md
- AGENTS.md
- ROADMAP.md
- CHANGELOG.md
- PROJECT_STATUS.md
- GAME_DESIGN.md
- ARCHITECTURE.md
- DATABASE.md
- DEPLOYMENT.md
- SECURITY.md
- ECONOMY.md
- MONETIZATION.md
- TESTING.md

O arquivo PROJECT_STATUS.md deverá conter:

- Funcionalidades concluídas.
- Funcionalidades em andamento.
- Funcionalidades pendentes.
- Bugs conhecidos.
- Dependências externas.
- Último commit relevante.
- Próxima tarefa recomendada.

O arquivo AGENTS.md deverá orientar futuras sessões do Codex.

Sempre que uma nova sessão começar, leia esses arquivos antes de realizar alterações.

Ao finalizar cada etapa, atualize a documentação.

O projeto deverá poder ser retomado por outra sessão do Codex sem depender do histórico da conversa original.

---

## 31. ORDEM DE EXECUÇÃO

Não tente implementar todas as funcionalidades avançadas simultaneamente.

Execute o desenvolvimento na seguinte ordem:

### Etapa 1 — Fundação

- Analisar repositório.
- Criar arquitetura.
- Configurar Next.js.
- Configurar identidade visual.
- Criar layout.
- Configurar testes.
- Criar documentação inicial.

### Etapa 2 — Motor jogável

- Criar catálogo de veículos.
- Criar economia inicial.
- Criar modo demonstração.
- Criar carteira.
- Criar marketplace.
- Criar garagem.
- Criar compra e venda.
- Criar negociações com NPCs.

Ao finalizar esta etapa, o jogo já deverá ser jogável.

### Etapa 3 — Expansão do jogo

- Leilões.
- Oficina.
- Reparos.
- Experiência.
- Níveis.
- Missões.
- Ranking.
- Lojas.
- Repasses.
- Intermediação.

### Etapa 4 — Persistência e multiplayer

- Supabase.
- Autenticação.
- Persistência.
- RLS.
- Transações financeiras.
- Marketplace multiplayer.
- Leilões em tempo real.
- Notificações.

### Etapa 5 — Administração e monetização

- Painel administrativo.
- Planos VIP.
- Loja de cosméticos.
- Assinaturas.
- Stripe em ambiente de testes.
- Auditoria.
- Controle de funcionalidades.

### Etapa 6 — Publicação e qualidade

- Testes de integração.
- Testes de segurança.
- Testes mobile.
- Testes de compra e venda.
- Testes de concorrência.
- Testes de persistência.
- Testes de leilões.
- Testes VIP.
- Correção de erros.
- Deploy de homologação.
- Documentação final.

Priorize entregar primeiro uma versão jogável publicada em ambiente de homologação.

Funcionalidades futuras deverão ser adicionadas incrementalmente, sem comprometer o jogo existente.

---

## 32. CRITÉRIOS DE ACEITAÇÃO

Não considere o projeto inicial concluído enquanto os seguintes requisitos não forem atendidos:

- O projeto executa build sem erros.
- O código passa nas verificações de tipos.
- A interface funciona em desktop e mobile.
- O modo demonstração é jogável.
- O jogador consegue comprar e vender veículos.
- Os saldos são calculados corretamente.
- O lucro considera todas as despesas.
- Os NPCs realizam negociações.
- Os leilões funcionam.
- Os reparos funcionam.
- A progressão funciona.
- O catálogo apresenta variedade.
- O banco de dados possui migrations.
- A segurança financeira está implementada.
- Os testes essenciais passam.
- O painel administrativo possui controle de acesso.
- A estrutura VIP funciona em modo de teste.
- O projeto está preparado para publicação.
- Não existem segredos no repositório.
- Não existem botões falsos nas funcionalidades consideradas concluídas.

Se alguma integração externa estiver bloqueada, deixe a funcionalidade preparada, informe a limitação e não a classifique como totalmente operacional.

---

## 33. INSTRUÇÃO FINAL

Inicie imediatamente a implementação no repositório GitHub selecionado.

Não responda apenas com um plano de desenvolvimento.

Analise o repositório, crie os arquivos necessários, implemente as funcionalidades, execute testes e registre os resultados.

Priorize o ciclo principal do jogo antes de funcionalidades secundárias.

Sempre que possível, disponibilize uma versão de preview para testes.

Ao finalizar cada etapa:

1. Execute os testes.
2. Corrija os erros encontrados.
3. Realize o commit.
4. Atualize PROJECT_STATUS.md.
5. Atualize CHANGELOG.md.
6. Informe o que está funcional.
7. Informe o que está pendente.
8. Informe o endereço de preview, caso publicado.

O objetivo é transformar Motor Empire em um produto comercial escalável, divertido, sustentável e preparado para receber jogadores reais.

Comece agora pela Etapa 1 e avance pelas etapas seguintes enquanto o ambiente e as permissões permitirem.
