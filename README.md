# PA Analyzer — versão sem Firebase

Versão estática feita somente com HTML, CSS e JavaScript. Não usa Firebase, Python, login, backend ou banco de dados na nuvem.

## Como abrir
1. Extraia o ZIP.
2. Abra `index.html` no navegador (Chrome ou Edge).
3. Para consultar dados Twelve Data, abra Configurações, informe a chave e clique em usar nesta sessão.
4. Se a chamada direta à Twelve Data for bloqueada pelo navegador/CORS, exporte candles M5 em CSV da sua plataforma e use Importar CSV.

## CSV
Cabeçalhos aceitos: `datetime` (ou `time`/`date`), `open`, `high`, `low`, `close` e opcionalmente `volume`. Precisa conter pelo menos 60 candles M5.

## O que funciona
- Interface de análise M5.
- Motor heurístico em JavaScript: EMA 9/21, pivôs, HH/HL/LH/LL, BOS simples, varreduras de máximas/mínimas, engolfos, pin bars e FVG de três candles.
- Gráfico OHLC desenhado no canvas.
- Importação de candles CSV.
- Histórico local com exportação JSON.
- Upload e pré-visualização de print; anotação textual no histórico.

## O que foi adiado
- Firebase e sincronização em nuvem: removidos conforme solicitado.
- Claude Vision automático: desativado. Fazer uma chamada direta do navegador à Anthropic expõe a chave secreta. Para análise de imagem automatizada sem expor chave, será necessário posteriormente um proxy serverless/backend. Alternativamente, envie o print diretamente na conversa do ChatGPT para análise.
- Execução automática de ordens e backtesting: não incluídos nesta primeira versão.

## Segurança e limitações
- A chave Twelve Data digitada fica somente na memória da aba atual, mas uma chamada direta do browser ainda permite que ela seja inspecionada pelo próprio usuário nas ferramentas do navegador. Não hospede publicamente esta versão com sua chave.
- O histórico fica no `localStorage` deste navegador e não sincroniza entre computadores.
- O score é heurístico, não uma probabilidade de acerto.
- Confirme se o último candle está fechado. Não opere apenas com base em score ou análise de print.
