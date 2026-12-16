/* LYFEEL – Einstellungen übersichtlicher: Abschnitte lassen sich auf- und zuklappen.
   Neu: Abschnitt „App-Symbol“ (Farbe und Zeichen des Symbols für Home-Bildschirm und Browser-Tab wählen). */
(()=>{
if(window.__st2)return;window.__st2=1;
const KEY='lyfeel-icon';
const COLS={
  violett:['Violett','#8b5cf6','#4f46e5','#0ea5e9'],
  ozean:['Ozean','#38bdf8','#2563eb','#1e3a8a'],
  sonne:['Sonne','#fbbf24','#f97316','#db2777'],
  wald:['Wald','#34d399','#059669','#065f46'],
  rose:['Rosa','#f9a8d4','#ec4899','#7c3aed'],
  nacht:['Nacht','#334155','#0f172a','#312e81'],
  schwarz:['Schwarz','#3f3f46','#18181b','#000000'],
  weiss:['Weiß','#ffffff','#f1f5f9','#e2e8f0']
};
const GLY={l:'L',haken:'Haken',kal:'Kalender'};
const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&COLS[v.c]&&GLY[v.g])return v}catch(e){}return null};
const cur=()=>get()||{c:'violett',g:'l'};
function svgOf(cfg){
  const k=COLS[cfg.c],fg=cfg.c==='weiss'?'#312e81':'#fff';
  const st='fill="none" stroke="'+fg+'" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"';
  const G={
    l:'<path d="M178 132v248h168" '+st+'/><circle cx="352" cy="160" r="30" fill="'+fg+'" opacity=".9"/>',
    haken:'<path d="M130 268l92 92 170-206" '+st+'/>',
    kal:'<rect x="118" y="150" width="276" height="244" rx="44" '+st.replace('52','40')+'/><path d="M118 244h276M196 108v70M316 108v70" '+st.replace('52','40')+'/><circle cx="256" cy="318" r="26" fill="'+fg+'"/>'
  }[cfg.g];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+k[1]+'"/><stop offset=".55" stop-color="'+k[2]+'"/><stop offset="1" stop-color="'+k[3]+'"/></linearGradient><radialGradient id="h" cx=".3" cy=".2" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="512" height="512" fill="url(#g)"/><rect width="512" height="512" fill="url(#h)"/>'+G+'</svg>';
}
const uriOf=cfg=>'data:image/svg+xml,'+encodeURIComponent(svgOf(cfg));
function toPng(cfg,size,cb){
  const img=new Image();
  img.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,0,0,size,size);cb(c)}catch(e){}};
  img.src=uriOf(cfg);
}
function apply(){
  const cfg=get();if(!cfg)return;
  let ic=document.querySelector('link[rel="icon"]');
  if(!ic){ic=document.createElement('link');ic.rel='icon';document.head.appendChild(ic)}
  ic.type='image/svg+xml';ic.href=uriOf(cfg);
  toPng(cfg,180,c=>{
    document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(l=>l.remove());
    const l=document.createElement('link');l.rel='apple-touch-icon';l.sizes='180x180';l.href=c.toDataURL('image/png');document.head.appendChild(l);
  });
}
apply();

const st=document.createElement('style');st.textContent=`
.stx{margin:10px 0;border-radius:18px;background:var(--surface,rgba(255,255,255,.05));box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.09))}
.stx>summary{list-style:none;cursor:pointer;padding:15px 16px;font-weight:700;font-size:16px;display:flex;justify-content:space-between;align-items:center;-webkit-tap-highlight-color:transparent}
.stx>summary::-webkit-details-marker{display:none}
.stx>summary::after{content:'›';font-size:22px;opacity:.6;transition:transform .2s cubic-bezier(.2,.8,.2,1);transform:rotate(90deg)}
.stx[open]>summary::after{transform:rotate(-90deg)}
.stx-b{padding:0 14px 14px}
.stx-b>.sub:first-child{margin-top:0}
.ic-prev{display:flex;align-items:center;gap:14px;margin:2px 0 14px}
.ic-prev img{width:72px;height:72px;border-radius:17px;box-shadow:0 8px 22px rgba(0,0,0,.35)}
.ic-sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:10px;margin:8px 0 14px}
.ic-sw button{display:flex;flex-direction:column;align-items:center;gap:5px;padding:6px 2px;border:0;border-radius:14px;background:transparent;color:var(--fg);font-size:12px;cursor:pointer;opacity:.85}
.ic-sw button img{width:50px;height:50px;border-radius:12px}
.ic-sw button.on{opacity:1;background:color-mix(in srgb,var(--fg) 12%,transparent);box-shadow:inset 0 0 0 2px #8b5cf6}
.ic-note{font-size:13px;opacity:.7;line-height:1.4;margin:6px 0 12px}
`;document.head.appendChild(st);

function iconHtml(){
  const c=cur();
  const sw=Object.keys(COLS).map(k=>'<button data-act="ic-c" data-c="'+k+'" class="'+(c.c===k?'on':'')+'"><img alt="" src="'+uriOf({c:k,g:c.g})+'"><span>'+COLS[k][0]+'</span></button>').join('');
  const gl=Object.keys(GLY).map(k=>'<button data-act="ic-g" data-g="'+k+'" class="'+(c.g===k?'on':'')+'"><img alt="" src="'+uriOf({c:c.c,g:k})+'"><span>'+GLY[k]+'</span></button>').join('');
  return '<div class="ic-prev"><img alt="Vorschau" src="'+uriOf(c)+'"><div><b>Dein App-Symbol</b><div class="ic-note" style="margin:2px 0 0">So sieht LYFEEL auf dem Home-Bildschirm und im Browser-Tab aus.</div></div></div>'
   +'<p class="sub">Farbe</p><div class="ic-sw">'+sw+'</div><p class="sub">Zeichen</p><div class="ic-sw">'+gl+'</div>'
   +'<p class="ic-note">Damit das neue Symbol auf dem Home-Bildschirm erscheint, die App dort einmal löschen und neu hinzufügen (iPhone: Safari, Teilen, Zum Home-Bildschirm). Auf Android bleibt das Symbol der installierten App, nur der Browser-Tab ändert sich.</p>'
   +'<button class="add" data-act="ic-dl">Symbol als Bild speichern</button>'
   +(get()?'<button class="add" data-act="ic-reset">Zurück zum Standard</button>':'');
}

function accordion(body){
  if(!body||body.dataset.stx)return;body.dataset.stx='1';
  const nav=document.querySelector('.st-nav .on');const tab=nav&&nav.dataset.t||'';
  const open=window.__stxOpen=window.__stxOpen||{};
  const groups=[];let cur0=null;
  [...body.children].forEach(k=>{if(k.tagName==='H2'){cur0={t:k.textContent.trim(),h:k,n:[]};groups.push(cur0)}else if(cur0)cur0.n.push(k)});
  if(groups.length<2&&tab!=='anpassung')return;
  const mk=(title,nodes,i,before)=>{
    const d=document.createElement('details');d.className='stx';const key=tab+':'+title;
    d.open=key in open?open[key]:i===0;
    const s=document.createElement('summary');s.textContent=title;d.appendChild(s);
    const b=document.createElement('div');b.className='stx-b';
    if(typeof nodes==='string')b.innerHTML=nodes;else nodes.forEach(n=>b.appendChild(n));
    d.appendChild(b);d.addEventListener('toggle',()=>{open[key]=d.open});
    if(before)body.insertBefore(d,before);else body.appendChild(d);
    return d;
  };
  groups.forEach((g,i)=>{
    mk(g.t,g.n,i,g.h);g.h.remove();
    if(tab==='anpassung'&&i===0){const d=mk('App-Symbol','',99,groups[1]?groups[1].h:null);d.querySelector('.stx-b').innerHTML=iconHtml();d.querySelector('.stx-b').dataset.ic='1'}
  });
}
const mo=new MutationObserver(()=>{const b=document.querySelector('.st-body:not([data-stx])');if(b)accordion(b)});
const hook=()=>{const m=document.getElementById('main');if(!m)return false;mo.observe(m,{childList:true,subtree:true});const b=document.querySelector('.st-body:not([data-stx])');if(b)accordion(b);return true};
if(!hook())document.addEventListener('DOMContentLoaded',hook);

const refresh=()=>{const b=document.querySelector('.stx-b[data-ic]');if(b)b.innerHTML=iconHtml()};
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest("[data-act^='ic-']");if(!b)return;
  const a=b.dataset.act,c=cur();
  if(a==='ic-c'){localStorage.setItem(KEY,JSON.stringify({c:b.dataset.c,g:c.g}));apply();refresh()}
  else if(a==='ic-g'){localStorage.setItem(KEY,JSON.stringify({c:c.c,g:b.dataset.g}));apply();refresh()}
  else if(a==='ic-reset'){localStorage.removeItem(KEY);location.reload()}
  else if(a==='ic-dl'){toPng(c,1024,cv=>cv.toBlob(bl=>{const u=URL.createObjectURL(bl);const l=document.createElement('a');l.href=u;l.download='LYFEEL-Symbol.png';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)},'image/png'))}
});
})();
