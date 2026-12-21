# Catálogo real e fotografias

O proprietário pediu nomes reais em substituição ao briefing inicial. O catálogo fonte é `src/game/real-models.json`, com 100 modelos reais e faixas de ano. Marcas identificam os modelos; não indicam parceria ou endosso. Preços, potência, condição e histórico continuam sendo parâmetros fictícios do simulador, não FIPE ou especificação técnica certificada.

Fotos reais ainda não foram importadas: a política de rede bloqueou `commons.wikimedia.org` com erro 403 no túnel. Os domínios `commons.wikimedia.org` e `upload.wikimedia.org` foram adicionados ao rascunho de rede para revisão/aplicação. Isso não comprova acesso aplicado.

Importação reproduzível: `python3 scripts/import-car-photos.py --model m0 --search` lista candidatos e licenças para Fiat Uno. Inspecione a página e confirme modelo/geração. Depois use `--model m0 --file 'File:NOME_EXATO.jpg'`. Não invente títulos. O importador só aceita JPEG/PNG, autor identificado e licenças públicas/Creative Commons selecionadas, baixa até 8 MB e registra fonte, licença, autor e checksum em `src/game/photos.json`. Não cria hotlinks nem substitui fotos já existentes.

O manifesto é compartilhado pelos cards e detalhes. Arquivos importados ficam em `public/cars/photos`; os créditos aparecem em detalhes e em `/creditos`. Enquanto não há foto, a interface identifica a ilustração genérica como temporária. Fotografias são ilustrativas do modelo e podem não corresponder ao ano/cor da instância virtual; não apresentá-las como foto de um anúncio real.

A importação só deve continuar depois que a política aplicada permitir esses hosts. Não contornar a restrição de rede por mirrors ou proxies alternativos. Revisão de marca e condições de licenciamento para lançamento comercial permanece sob responsabilidade do operador.
