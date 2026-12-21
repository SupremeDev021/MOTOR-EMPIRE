# Design do jogo

O jogador começa como revendedor autônomo com R$ 30 mil e duas vagas. A diversão vem de observar preço, condição e custos antes de imobilizar capital. A moeda nunca pode ser sacada ou convertida em reais.

Na demonstração, negócios terminam em minutos: negociar com Marina, comprar, revisar (8 s), anunciar, discutir com Rafael e aceitar a venda. Comprar concede 20 XP; reparar 25; vender 65; missão 30. Há 100 níveis derivados de XP e dez títulos. Expansão do pátio custa R$ 5 mil por duas vagas.

Leilões duram 45 s e o NPC Augusto pode superar um lance após 6 s, até seu orçamento. O servidor reserva o total mais taxa e uma vaga; ao ser superado, libera o dinheiro. O encerramento ocorre por horário do servidor, no próximo tick de uma requisição.

Os nomes dos modelos são reais por pedido do proprietário. Referências da Tabela ME e atributos de gameplay são fictícios. Não há lucro garantido, aleatoriedade paga ou espera monetizada. Missões atuais são conquistas únicas. Missões recorrentes, reputação, temporadas e eventos estão planejados.

A negociação acontece em conversa com NPC identificado. O jogador escolhe perguntas rápidas ou envia uma proposta numérica; o NPC responde com base na condição, histórico e orçamento. Na compra, aceitar cobra preço + transferência; na venda, aceitar credita a proposta líquida da taxa. Sair da conversa não realiza negócio e o histórico pode ser reaberto durante a sessão.
