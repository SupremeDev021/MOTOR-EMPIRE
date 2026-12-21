# Monetização

Planos de referência em `PLANS`: Gratuito, Silver R$ 14,90, Gold R$ 29,90, Black R$ 49,90/mês. Somente apresentação e simulação independente em desenvolvimento (bloqueada no servidor em produção), sem assinatura ativa, checkout ou cobrança. Os cosméticos planejados ainda não são aplicados ao mundo do jogo.

A demo não precisa de chaves de pagamento. Tabelas vip_plans, subscriptions e payment_events são fundação, não um provedor implementado. O serviço Stripe e a abstração para Mercado Pago permanecem pendentes. Não há endpoints que concedam benefícios pagos com dados do navegador.

Para a próxima etapa: SDK Stripe estabelecido em test mode, autenticação de checkout, mapeamento privado de price IDs, URL de retorno permitida, assinatura do webhook com corpo bruto, tabela de eventos única, ordem de eventos, expiração, reembolso e revogação. Só conceder permissões após evento confiável do servidor. Testar eventos duplicados, assinatura inválida, cancelamento e falha antes de qualquer cobrança real.

Não vender moeda, veículos privilegiados ou prioridade de lance. A manutenção de igualdade competitiva é um requisito do produto, não um benefício VIP.
