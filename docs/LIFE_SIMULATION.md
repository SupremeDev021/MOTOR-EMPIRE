# Vida e negócios — Motor Empire 0.5

Direção aprovada pelo proprietário: simulador de trajetória pessoal/empresarial inspirado no formato de decisões de vida, com identidade original. Carros, imóveis, barcos, empresas e holding devem compartilhar uma história, caixa, passivos e reputação. Não reiniciar personagem ou oferecer capital separado a cada nova fase.

## Núcleo disponível

`Game.life`, versionado e persistido no mesmo snapshot SQLite, guarda estresse (0–100), decisões, resultado financeiro acumulado, contatos setoriais, acontecimento pendente e diário (últimos 120 relatos; contadores, contatos e resultado são cumulativos). Personagem adulto começa com 18 anos; idade usa dias econômicos/365. Não representa passagem de anos reais. O calendário econômico já existente continua 10 minutos por dia e teto de ausência de sete dias.

Depois da primeira aquisição, surge no máximo um acontecimento por dia econômico, mantendo o mesmo enquanto aguarda decisão. Dias sem acesso não geram uma fila de cobranças pessoais. Seis famílias: fornecedor, atendimento/reclamação, estresse/descanso, networking, transparência e despesa doméstica. Cada evento tem alternativas, custos/recebimentos possíveis, efeito reputacional e estresse expostos antes da escolha; sempre existe uma alternativa sem desembolso. Custo-base: 2,5% do saldo ao surgir o evento, entre R$10 e R$500; o pior resultado pode custar até duas vezes esse valor. Nenhum pagamento real.

A escolha é validada no servidor por `eventId` e opção daquele evento. O resultado usa sorteio fixado na criação; a projeção pública omite `roll` e a semente privada. Recarregar, reenviar comando ou escolher outro horário não refaz o resultado. Revisão, idempotência e transação da API existente se aplicam. O servidor exige saldo para o pior custo, ignora valores enviados pelo cliente e registra uma única linha de ledger. XP é 5 por decisão concluída, limitado pela cadência do evento.

Resultado líquido = lucro de veículos − despesas operacionais − juros + resultado de decisões. A linha da trajetória integra o mesmo saldo; nenhum caixa alternativo. Reputação acrescenta `(reputação−50)×2` ao score existente e varia o teto das novas ofertas de venda em `(reputação−50)/2500` da Tabela ME (até ±2%). Não recalcula ofertas já negociadas retroativamente. Estresse e reputação alteram a probabilidade dos **próximos** eventos: base `60 − floor(estresse/5) + floor((reputação−50)/10)`, com limite 25–75%. Não alteram um evento pendente.

## Encadeamento de fases

- Primeiros negócios → construção da loja (3 vendas) → gestão de revenda (10 vendas e 6 vagas) são estágios do módulo automotivo atual.
- Relações de networking imobiliário, náutico e empresarial são persistidas como preparação para os próximos módulos. Não geram renda, acesso de compra ou vantagem de plano.
- Imóveis usarão capital/score/documentação e reputação construídos com carros; barcos acrescentarão manutenção náutica/marina a essa carteira; empresas consolidarão ativos, funcionários e passivos; holding gerenciará o legado. O mapa explica a dependência entre as fases.
- Compra, locação/leilão de casas, barcos e aquisição de empresas continuam **não implementados**. Limiares definitivos de acesso dependem dos módulos, balanceamento e persistência autenticada. Não apresentar estes módulos como abertos por um selo de planejamento.

Não inclui ainda família, herança, saúde clínica, morte, sucessão ou um catálogo extenso de eventos por profissão/idade. O núcleo é extensível por contexto de ativo; não é uma reprodução integral de BitLife. Planos, pagamentos e divulgação comercial permanecem para a próxima validação.

Garantias/cauções de veículos também exigem documentação e circulação regular no servidor; o ME Check não é um caminho para remover garantias contratuais existentes.
