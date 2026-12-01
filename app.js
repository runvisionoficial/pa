const $=id=>document.getElementById(id);
let candles=[],selectedImage=null,twelveKey="",chart=null;
const HISTORY_KEY="pa_analyzer_history_v1";
const fmt=v=>v==null||!Number.isFinite(Number(v))?"—":Number(v).toFixed(5);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function status(s){$("status").textContent=s}
function clock(){$("clock").textContent=new Date().toLocaleTimeString("pt-BR")}
setInterval(clock,1000);clock();

document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>{
 document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active"));b.classList.add("active");
 ["analyzer","history","settings"].forEach(p=>$("page-"+p).classList.toggle("hidden",p!==b.dataset.page));
 if(b.dataset.page==="history")renderHistory();
}));
$("saveSettings").addEventListener("click",()=>{twelveKey=$("twelveKey").value.trim();status(twelveKey?"Chave Twelve Data disponível nesta sessão.":"Informe uma chave.");alert(twelveKey?"Chave carregada apenas na memória desta aba.":"Nenhuma chave informada.");});
function ema(a,n){let x=a[0],k=2/(n+1);for(let i=1;i<a.length;i++)x=a[i]*k+x*(1-k);return x}
function pivots(a){let hi=[],lo=[];for(let i=2;i<a.length-2;i++){if(a.slice(i-2,i).every(x=>a[i].high>x.high)&&a.slice(i+1,i+3).every(x=>a[i].high>=x.high))hi.push(a[i].high);if(a.slice(i-2,i).every(x=>a[i].low<x.low)&&a.slice(i+1,i+3).every(x=>a[i].low<=x.low))lo.push(a[i].low)}return{hi,lo}}
function analyze(a,symbol){
 if(a.length<60)throw Error("São necessários pelo menos 60 candles M5.");
 const last=a.at(-1),prev=a.at(-2),p=pivots(a),cl=a.map(x=>x.close),fast=ema(cl.slice(-80),9),slow=ema(cl.slice(-100),21);
 const trend=fast>slow?"ALTA":fast<slow?"BAIXA":"NEUTRA";let structure="INDEFINIDA";
 if(p.hi.length>=2&&p.lo.length>=2){let hh=p.hi.at(-1)>p.hi.at(-2),hl=p.lo.at(-1)>p.lo.at(-2),lh=p.hi.at(-1)<p.hi.at(-2),ll=p.lo.at(-1)<p.lo.at(-2);structure=hh&&hl?"HH + HL (alta)":lh&&ll?"LH + LL (baixa)":hh||hl?"Parcialmente altista":lh||ll?"Parcialmente baixista":"Estrutura mista"}
 const ph=Math.max(...a.slice(-21,-1).map(x=>x.high)),pl=Math.min(...a.slice(-21,-1).map(x=>x.low));
 const sweepH=last.high>ph&&last.close<ph,sweepL=last.low<pl&&last.close>pl;
 const body=Math.abs(last.close-last.open)||1e-12,range=Math.max(last.high-last.low,1e-12),uw=last.high-Math.max(last.open,last.close),lw=Math.min(last.open,last.close)-last.low;
 const be=last.close>last.open&&prev.close<prev.open&&last.open<=prev.close&&last.close>=prev.open;
 const se=last.close<last.open&&prev.close>prev.open&&last.open>=prev.close&&last.close<=prev.open;
 const bp=lw>=body*2&&lw/range>.5&&last.close>last.open,sp=uw>=body*2&&uw/range>.5&&last.close<last.open;
 const bu=p.hi.length&&last.close>p.hi.at(-1),bd=p.lo.length&&last.close<p.lo.at(-1),fb=last.low>a.at(-3).high,fs=last.high<a.at(-3).low;
 const atr=a.slice(-14).reduce((s,x)=>s+x.high-x.low,0)/14,avg=a.slice(-20).reduce((s,x)=>s+x.high-x.low,0)/20,vol=atr>avg*1.35?"ELEVADA":atr<avg*.7?"BAIXA":"NORMAL";
 let signals=[];const add=(name,dir,w)=>signals.push({name,dir,w});
 if(trend==="ALTA")add("EMA 9/21 alinhadas","bull",12);if(trend==="BAIXA")add("EMA 9/21 alinhadas","bear",12);
 if(structure.startsWith("HH"))add("Estrutura HH + HL","bull",16);if(structure.startsWith("LH"))add("Estrutura LH + LL","bear",16);
 if(bu)add("BOS de alta","bull",15);if(bd)add("BOS de baixa","bear",15);
 if(sweepL)add("Sweep de mínima","bull",15);if(sweepH)add("Sweep de máxima","bear",15);
 if(be)add("Engolfo comprador","bull",10);if(se)add("Engolfo vendedor","bear",10);
 if(bp)add("Pin bar comprador","bull",8);if(sp)add("Pin bar vendedor","bear",8);
 if(fb)add("FVG de alta recente","bull",6);if(fs)add("FVG de baixa recente","bear",6);
 const bull=signals.filter(x=>x.dir==="bull").reduce((s,x)=>s+x.w,0),bear=signals.filter(x=>x.dir==="bear").reduce((s,x)=>s+x.w,0);
 let dir="AGUARDAR";if(bull>=48&&bull-bear>=15)dir="COMPRA";else if(bear>=48&&bear-bull>=15)dir="VENDA";
 const score=Math.min(100,Math.max(bull,bear)),entry=dir==="AGUARDAR"?null:last.close,stop=dir==="COMPRA"?Math.min(last.low,pl)-atr*.15:dir==="VENDA"?Math.max(last.high,ph)+atr*.15:null,target=stop==null?null:dir==="COMPRA"?entry+(entry-stop)*1.5:entry-(stop-entry)*1.5;
 return{symbol,timeframe:"M5",time:last.datetime,lastClose:last.close,trend,structure,volatility:vol,signals,bull,bear,score,quality:score<50?"FRACA":score<65?"MODERADA":score<80?"BOA":"FORTE",direction:dir,entry,stop,target,notice:"Pontuação heurística. Verifique se o último candle está fechado e valide spread, slippage e contexto. Não é recomendação financeira."}
}
function render(a){
 $("score").textContent=a.score;$("scoreCircle").style.background=`conic-gradient(var(--cyan) ${a.score*3.6}deg,#26364a 0deg)`;$("scoreLabel").textContent=a.quality+" · "+a.signals.length+" fatores";
 $("direction").textContent=a.direction;$("direction").className="direction "+(a.direction==="COMPRA"?"buy":a.direction==="VENDA"?"sell":"");
 $("bullScore").textContent=a.bull;$("bearScore").textContent=a.bear;$("trend").textContent=a.trend;$("structure").textContent=a.structure;$("volatility").textContent=a.volatility;
 $("entry").textContent=fmt(a.entry);$("stop").textContent=fmt(a.stop);$("target").textContent=fmt(a.target);$("caveat").textContent=a.notice;
 $("signals").innerHTML=a.signals.length?a.signals.map(s=>`<div class="signal"><span>${esc(s.name)}</span><em class="${s.dir}">${s.dir==="bull"?"COMPRA":"VENDA"} · +${s.w}</em></div>`).join(""):'<div class="empty">Sem confluências suficientes.</div>';
}
function draw(a){
 const c=$("chart"),ctx=c.getContext("2d"),rect=c.getBoundingClientRect(),dpr=devicePixelRatio||1;c.width=rect.width*dpr;c.height=rect.height*dpr;ctx.scale(dpr,dpr);
 const w=rect.width,h=rect.height,min=Math.min(...a.map(x=>x.low)),max=Math.max(...a.map(x=>x.high)),pad=(max-min)*.08||1,lo=min-pad,hi=max+pad,ph=h-30,pw=w-55;
 ctx.fillStyle="#09131e";ctx.fillRect(0,0,w,h);ctx.strokeStyle="#1c2b3c";ctx.fillStyle="#8091a8";ctx.font="9px DM Mono";
 for(let i=0;i<5;i++){let y=8+i*ph/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w-45,y);ctx.stroke();ctx.fillText((hi-(hi-lo)*i/4).toFixed(5),w-43,y+3)}
 const step=pw/a.length,cw=Math.max(2,Math.min(9,step*.6));a.forEach((x,i)=>{let xx=i*step+step/2,yo=8+(hi-x.open)/(hi-lo)*ph,yc=8+(hi-x.close)/(hi-lo)*ph,yh=8+(hi-x.high)/(hi-lo)*ph,yl=8+(hi-x.low)/(hi-lo)*ph,col=x.close>=x.open?"#35ca91":"#f16f7c";ctx.strokeStyle=col;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(xx,yh);ctx.lineTo(xx,yl);ctx.stroke();ctx.fillRect(xx-cw/2,Math.min(yo,yc),cw,Math.max(1,Math.abs(yc-yo)))});
 $("chartPlaceholder").style.display="none";
}
async function getMarket(){
 if(!twelveKey){alert("Abra Configurações e informe sua chave Twelve Data, ou importe um CSV M5.");return}
 const symbol=$("symbol").value,btn=$("marketBtn");btn.disabled=true;btn.textContent="CONSULTANDO...";
 try{
  const url=new URL("https://api.twelvedata.com/time_series");Object.entries({symbol,interval:"5min",outputsize:240,timezone:"UTC",order:"asc",apikey:twelveKey}).forEach(([k,v])=>url.searchParams.set(k,v));
  const r=await fetch(url),d=await r.json();if(!r.ok||d.status==="error"||!d.values)throw Error(d.message||"Falha no provedor ou bloqueio de CORS.");
  candles=d.values.map(x=>({datetime:x.datetime,open:+x.open,high:+x.high,low:+x.low,close:+x.close,volume:+(x.volume||0)})).filter(x=>[x.open,x.high,x.low,x.close].every(Number.isFinite));
  const a=analyze(candles,symbol);draw(candles);render(a);$("chartTitle").innerHTML=esc(symbol)+' <small>M5</small>';$("sourceTag").textContent="TWELVE DATA";$("lastTime").textContent="Último candle: "+a.time;$("lastPrice").textContent="Fechamento: "+fmt(a.lastClose);status("Dados recebidos: "+candles.length+" candles");save("mercado",a);
 }catch(e){status("Não foi possível buscar os dados.");alert(e.message+" Você também pode importar um CSV exportado da sua plataforma.");}
 finally{btn.disabled=false;btn.textContent="↻ BUSCAR CANDLES M5"}
}
$("marketBtn").addEventListener("click",getMarket);
function parseCSV(text){
 const lines=text.trim().split(/\r?\n/);if(lines.length<61)throw Error("CSV precisa conter pelo menos 60 candles mais o cabeçalho.");
 const headers=lines[0].split(",").map(x=>x.trim().toLowerCase());
 const idx=(names)=>headers.findIndex(h=>names.includes(h));
 const ti=idx(["datetime","time","date","timestamp"]),oi=idx(["open","o"]),hi=idx(["high","h"]),li=idx(["low","l"]),ci=idx(["close","c"]),vi=idx(["volume","v"]);
 if([oi,hi,li,ci].some(x=>x<0))throw Error("Colunas obrigatórias: open, high, low, close. Data/hora é recomendada.");
 return lines.slice(1).map(line=>{const x=line.split(",");return{datetime:ti>=0?x[ti]:String(lines.indexOf(line)),open:Number(x[oi]),high:Number(x[hi]),low:Number(x[li]),close:Number(x[ci]),volume:vi>=0?Number(x[vi]):0}}).filter(x=>[x.open,x.high,x.low,x.close].every(Number.isFinite));
}
$("csvFile").addEventListener("change",async e=>{try{const f=e.target.files[0];if(!f)return;candles=parseCSV(await f.text());const a=analyze(candles,$("symbol").value);draw(candles);render(a);$("sourceTag").textContent="CSV IMPORTADO";$("lastTime").textContent="Último candle: "+a.time;$("lastPrice").textContent="Fechamento: "+fmt(a.lastClose);status("CSV carregado: "+candles.length+" candles");save("csv",a)}catch(err){alert(err.message)}});
function history(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]")}catch{return[]}}
function save(type,payload){const h=history();h.unshift({id:Date.now(),type,createdAt:new Date().toISOString(),payload});localStorage.setItem(HISTORY_KEY,JSON.stringify(h.slice(0,200)))}
function renderHistory(){const h=history();$("historyList").innerHTML=h.length?h.map(x=>`<div class="history-row"><span>${new Date(x.createdAt).toLocaleString("pt-BR")} · ${esc(x.type)} · ${esc(x.payload.symbol||"")}</span><b>${esc(x.payload.direction||"ANOTAÇÃO")}</b><span>${x.payload.score??"—"} pts</span><span>#${x.id}</span></div>`).join(""):'<div class="empty">Nenhuma análise salva neste navegador.</div>'}
$("exportHistory").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(history(),null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="pa-analyzer-historico.json";a.click();URL.revokeObjectURL(a.href)});
$("clearHistory").addEventListener("click",()=>{if(confirm("Apagar todo o histórico local deste navegador?")){localStorage.removeItem(HISTORY_KEY);renderHistory()}});
$("imageInput").addEventListener("change",e=>{selectedImage=e.target.files[0]||null;if(!selectedImage)return;if(selectedImage.size>5*1024*1024){alert("Imagem maior que 5 MB.");selectedImage=null;return}const u=URL.createObjectURL(selectedImage);$("preview").innerHTML=`<img src="${u}" alt="Print do gráfico">`});
$("saveImageNote").addEventListener("click",()=>{if(!selectedImage){alert("Selecione um print.");return}save("print", {symbol:$("symbol").value,direction:"ANOTAÇÃO",notes:$("imageNotes").value,imageName:selectedImage.name});alert("Anotação registrada no histórico. A imagem em si não é armazenada.");});
window.addEventListener("resize",()=>{if(candles.length)draw(candles)});
