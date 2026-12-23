# Experiência e sistema visual — 0.6

Motor Empire usa uma linguagem visual única na entrada pública, conta e módulos do jogo: azul escuro/cinza, painéis neutros, verde para ação principal, verde azulado para navegação/serviços e âmbar para atenção. Dentro do jogo, o tema claro tem superfícies brancas e contraste próprio. Fontes de sistema, sem dependência de fonte externa; números financeiros preservam BRL e centavos.

## Organização

- `src/app/experience.css`: tokens, superfícies, tipografia, foco, responsividade e estilos compartilhados. Importado depois do legado no layout. Escopo `.experience-shell` evita alterar regras dos módulos e permite migração gradual do CSS antigo.
- `src/components/experience/navigation.ts`: nomes, ícones, grupos, descrições e slugs. Menu em Seu negócio, Operação, Sua jornada e Explore; não mudar títulos financeiros ou identidade do jogador por preferência visual.
- `CommandSearch`: busca local por área, modelo, ano e placa, sem alterar caixa. Ctrl/⌘K, foco inicial, Tab/Enter, Escape, vazio útil e retorno do foco. Abrir veículo usa os mesmos detalhes e regras do fluxo normal.
- `TodayPanel`: agenda derivada de contas/parcelas devidas, decisão de vida, ofertas ainda válidas e serviços; atalhos para as telas competentes. Não cria eventos nem altera vencimento/condição. Relógio vem do estado do cliente apenas para apresentação; servidor continua autoridade financeira.
- Resumo compacto de vida no início; decisões e diário completos ficam na trajetória. Indicadores financeiros e pendências vêm antes das seções de descoberta.

## Navegação e estados

Seções possuem hashes (`/jogar#mercado`, `#banco`, `#oficina`, etc.) que preservam a tela ao recarregar e respeitam Voltar/Avançar. Nenhum estado financeiro vai para a URL. Atalhos ignoram controles financeiros ativos; `go` mantém a mesma carteira e fecha sobreposições.

Menu lateral móvel tem abertura/fechamento, fundo clicável e Escape. Barra inferior mantém as áreas frequentes. Busca global fica disponível em todos os tamanhos. Estados selecionados possuem texto/ícone e destaque; não dependem apenas de cor. Componentes desabilitados continuam sujeitos às validações do servidor.

Mensagens de conclusão descrevem a ação realizada. Erros permanecem até dispensa ou nova tentativa; avisos de sucesso expiram. Modais ficam acima da navegação fixa; feedback de operações nos detalhes permanece dentro do diálogo. Modais mantêm foco apenas nos controles visíveis (não nos campos de detalhes fechados), permitem Escape e recuperam foco anterior. Preferência por movimento reduzido é respeitada.

## Preservar

Não reintroduzir valor digitável na proposta. Porcentagem não é chance de aceite. Não apresentar personagens como pessoas conectadas. Não usar imagens genéricas como fotos de versão real. Não ocultar débitos/risco necessário para decidir; colapsar detalhes secundários sem remover custos, consentimento ou acesso aos relatórios.
