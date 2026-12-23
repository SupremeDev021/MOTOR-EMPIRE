# Catálogo real e fotografias

O proprietário pediu nomes reais em substituição ao briefing inicial. O catálogo fonte é `src/game/real-models.json`, com 100 modelos reais e faixas de ano. Marcas identificam os modelos; não indicam parceria ou endosso. Preços, potência, condição e histórico continuam sendo parâmetros fictícios do simulador, não FIPE ou especificação técnica certificada.

Fotos reais ainda não foram importadas: a política de rede bloqueou `commons.wikimedia.org` com erro 403 no túnel. Os domínios `commons.wikimedia.org` e `upload.wikimedia.org` foram adicionados ao rascunho de rede para revisão/aplicação. Isso não comprova acesso aplicado.

Importação reproduzível: `python3 scripts/import-car-photos.py --model m0 --search` lista candidatos e licenças para Fiat Uno. Inspecione a página e confirme modelo/geração. Depois selecione `--model m0 --file 'File:NOME_EXATO.jpg'` junto de `--variant`, `--year-from` e `--year-to` revisados conforme a seção 0.5 abaixo. Não invente títulos. O importador só aceita JPEG/PNG, autor identificado e licenças públicas/Creative Commons selecionadas, baixa até 8 MB e registra fonte, licença, autor e checksum em `src/game/photos.json`. Não cria hotlinks nem substitui fotos já existentes.

O manifesto é compartilhado pelos cards e detalhes. Arquivos importados ficam em `public/cars/photos`; os créditos aparecem em detalhes e em `/creditos`. Enquanto não há foto, a interface identifica a ilustração genérica como temporária. Fotografias representam o modelo/geração e só são usadas quando o ano está na faixa verificada. Cor e estado visual ainda podem diferir da instância; não apresentá-las como foto de um anúncio real.

A importação só deve continuar depois que a política aplicada permitir esses hosts. Não contornar a restrição de rede por mirrors ou proxies alternativos. Revisão de marca e condições de licenciamento para lançamento comercial permanece sob responsabilidade do operador.

## Correspondência visual — 0.5

A importação agora exige `--variant`, `--year-from` e `--year-to`, confirmados por inspeção da fonte/foto. São a geração/acabamento e a faixa de ano **efetivamente reconhecidos**, dentro da faixa do modelo no catálogo; não basta pesquisar a marca. Exemplo de forma do comando (substituir pelos dados verificados, não executar literalmente): `--model m10 --file 'File:ARQUIVO_VERIFICADO.jpg' --variant 'GERAÇÃO / ACABAMENTO VERIFICADO' --year-from ANO --year-to ANO`.

`modelOf(car)` recusa usar a foto quando o ano da instância está fora da faixa revisada, mantendo uma ilustração identificada. O catálogo ainda não possui versões técnicas verificadas para todos os 100 modelos; potência/combustível/transmissão gerados por fórmula foram removidos da interface e do catálogo de execução; faltam especificações técnicas verificadas por versão. Nenhuma fotografia de outra versão deve ser anunciada como Celta de entrada. Depois de obter e inspecionar o original licenciado, a transformação visual em arte de jogo deve usar edição por image_gen, preservando silhueta, ano e acabamento, além dos créditos e obrigações da licença. A transformação não foi realizada nesta entrega porque o original não pôde ser obtido.
