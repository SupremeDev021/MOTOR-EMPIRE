# Interface integrada Motor Empire — 0.3

As imagens enviadas foram usadas como referências de organização e fluxo, preservando marca, textos e economia próprios. Não foram copiados logotipos, imagens de veículos ou nomes de oficinas dos outros jogos.

| Referência observada            | Adaptação operacional                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Classificados escuros compactos | Lista automática no celular, nome/ano, local/km, origem, documentação e preço; grade detalhada no desktop |
| Catálogo claro de veículos      | Tema claro opcional, filtros, cards em grade e estoque acessível pela navegação existente                 |
| Mensageiro central              | Conversas por veículo/rodada e atalhos de banco, leilão, oficina; busca, leitura, arquivo e silêncio      |
| Venda guiada com slider         | Faixa de proposta, BRL e projeção após taxas; percentual do pedido, nunca probabilidade de sucesso        |
| Lista de serviços de oficina    | Lavagem, polimento e higienização, custos e prazo; diagnóstico e reparos por componente continuam abaixo  |
| Pátio com relógio               | Resumo do pregão vigente, modalidades existentes, vistoria, caução, custos e retirada                     |
| Mercado online em breve         | Estado futuro explícito; botão leva ao leilão compartilhado que já funciona nesta instância               |

Ações da interface reutilizam carteira, regras, transações e snapshots da demo. Arquivo/silêncio não apagam mensagens e não cobram valores. Etiquetas não revelam melhor margem ou defeitos desconhecidos. Respostas de negociação continuam geradas pelo servidor.

Sem aumento de chance por IPVA pago, 100% de aceite ou compra antecipada VIP: as referências visuais não alteram a dificuldade financeira aprovada. Uma proposta válida pode ser recusada. Resultado da venda exibido antes do aceite é estimativa condicional; caixa só muda ao concluir operação.

Serviços estéticos são independentes de reparo mecânico/estrutural. Lavagem altera limpeza; polimento e higienização alteram apresentação. Custos integram o ativo; defeitos e gravames permanecem e nenhum serviço aumenta automaticamente a referência. Não é uma simulação de condução/desgaste de sujeira contínua.

Tema e layout persistem no navegador. Leitura, arquivo, silêncio, jobs e cobranças persistem no SQLite da demo enquanto a sessão existir. Sem nova integração de contatos reais ou WhatsApp. Fotos reais continuam pendentes de importação licenciada e acesso de rede, com placeholders identificados. Produção autenticada e P2P dependem do adaptador hospedado descrito em PROJECT_STATUS.md.

## Pregão compacto e propostas — 0.5

Referência adicional do proprietário: carro compacto no topo, lance grande, líder por nome, relógio/progresso, histórico nome/valor e três botões de lance. No celular, custos completos e limite automático ficam em seções expansíveis; informações financeiras e aceite continuam acessíveis. Pregão45s/janela12s/teto90s, próxima sala online após5s. Personagens têm nomes próprios de pessoas e lojas, com natureza fictícia explicada no regulamento; não entram na presença online. Proposta por barra, valor grande ao lado do controle e teclado acessível em centavos. ME Check e aceite de débitos permanecem dentro da área rolável da conversa.
