# PA Analyzer — M1 6/6 + M5

Versão estática em HTML, CSS e JavaScript. Não usa Firebase, Python, login, backend ou banco de dados na nuvem.

## Como abrir
1. Extraia o ZIP.
2. Abra `index.html` no Chrome ou Edge.
3. Escolha M1 ou M5 no seletor de timeframe.
4. Para consultar Twelve Data, abra Configurações, informe a chave e clique em usar nesta sessão.
5. Clique em **INICIAR AO VIVO** para atualizar os candles automaticamente a cada 30 segundos. Se a chamada direta for bloqueada por CORS, importe candles CSV exportados da plataforma.

## Regras de análise
- **M1:** só libera COMPRA ou VENDA com 6/6 grupos de confluência alinhados na mesma direção: EMA 9/21, estrutura de mercado, BOS, sweep de liquidez, confirmação por engolfo/pin bar e FVG. Qualquer resultado abaixo de 6/6 fica como AGUARDAR.
- **M5:** mantém o critério de pontuação anterior (limiar e diferença entre compra/venda).
- Quando houver sinal M1, a indicação é para a próxima vela, após confirmar o fechamento do candle analisado. O preço de entrada exibido é uma referência baseada no fechamento do candle de confirmação, não uma ordem executada.

## CSV
Cabeçalhos aceitos: `datetime` (ou `time`/`date`), `open`, `high`, `low`, `close` e opcionalmente `volume`. O arquivo deve conter pelo menos 60 candles do timeframe selecionado. Não misture candles M1 com M5.

## Recursos
- Interface responsiva com seleção M1/M5.
- Motor heurístico em JavaScript: EMA 9/21, pivôs, HH/HL/LH/LL, BOS simples, sweep de máximas/mínimas, engolfos, pin bars e FVG de três candles.
- Gráfico OHLC com marcação visual de EMA 9/21, níveis de liquidez, pivôs, FVG, Order Block e CHoCH quando detectados.
- Painel que explica cada uma das seis confluências, incluindo o motivo da confirmação ou ausência.
- Atualização automática via Twelve Data a cada 30 segundos; a análise de entrada usa somente candles fechados.
- Importação CSV, histórico local com exportação JSON e anotação de prints.
- Histórico local com exportação JSON.
- Upload e pré-visualização de print com anotação textual.

## Limitações e risco
- 6/6 significa que os seis critérios técnicos definidos foram detectados; não significa 100% de chance de acerto nem garante resultado.
- Os critérios são heurísticos e ainda precisam ser validados com backtest e conta demo. Não use o sistema como execução automática.
- O modo ao vivo usa consultas REST periódicas (polling), não streaming tick a tick. A latência, atraso de mercado, limites e disponibilidade dependem do plano/feed da Twelve Data.
- O sistema analisa candles fechados e não usa o candle ainda em formação para confirmar uma entrada. Ainda assim, confirme o horário e o preço na plataforma de execução.
- Order Block, CHoCH, FVG e níveis são identificados por regras algorítmicas simplificadas; não substituem validação visual/contextual do trader.
- A chave Twelve Data digitada fica na memória da aba, mas pode ser inspecionada nas ferramentas do navegador. Não publique a chave em site público.
- Histórico fica no `localStorage` deste navegador e não sincroniza entre dispositivos.
- Claude Vision automático e execução de ordens não estão incluídos.
