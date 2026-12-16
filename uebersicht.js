/* LYFEEL – Übersichtlicher: leere Karten werden kompakt, Zwischenüberschriften klarer, mehr Luft zwischen Bereichen. */
(()=>{
if(window.__ueb)return;window.__ueb=1;
const st=document.createElement('style');st.textContent=`
#main .w[data-empty]{padding-top:11px!important;padding-bottom:11px!important;min-height:0!important}
#main .w[data-empty] p,#main .w[data-empty] .empty,#main .w[data-empty] .sub{opacity:.6}
#main h2{margin-top:22px;margin-bottom:8px}
#main .w h3{margin-bottom:8px}
`;document.head.appendChild(st);
function decorate(){
  document.querySelectorAll('#main .w').forEach(w=>{
    const t=(w.querySelector('h3')||{}).textContent||'';
    const body=(w.innerText||'').replace(t,'').replace(/Alle\s*›/g,'').replace(/\+\s*\S+/g,'').trim();
    if(body.length<95&&/nichts|keine|kein |noch kein|leer/i.test(body))w.dataset.empty='1';else delete w.dataset.empty;
  });
}
const hook=()=>{if(typeof window.render!=='function'||window.render.__ub)return false;const r=window.render;
  const w=function(){const x=r.apply(this,arguments);try{decorate()}catch(e){}return x};w.__ub=1;Object.keys(r).forEach(k=>{try{w[k]=r[k]}catch(e){}});window.render=w;return true};
hook();let n=0;const iv=setInterval(()=>{hook();if(++n>40)clearInterval(iv)},250);
try{decorate()}catch(e){}
})();
