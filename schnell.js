/* LYFEEL – Neuer Termin wie bei Google Kalender:
   Plus (oder Tippen aufs Zeitraster) legt direkt einen Zeitblock an, den man mit den Punkten
   aufziehen und mit dem Finger verschieben kann. Unten schiebt sich ein Glas-Blatt hoch
   (Titel, Termin/Aufgabe, Datum und Uhrzeit, Weitere Optionen). Den Schritt „Zeitraum wählen“ gibt es nicht mehr. */
(()=>{
if(window.__qc)return;window.__qc=1;
const pad=n=>String(n).padStart(2,'0');
const m2t=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60);
const t2m=t=>t?+t.slice(0,2)*60+ +t.slice(3,5):0;
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const HH=48,SNAP=15;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const nice=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
let Q=null,bypass=false;

/* ---------- Stil ---------- */
const st=document.createElement('style');st.textContent=`
body.qc-on .fab{display:none!important}
body.qc-on #main{padding-bottom:62vh!important}
.qc-blk{position:absolute;left:3px;right:3px;z-index:4;border-radius:9px;box-sizing:border-box;background:color-mix(in srgb,var(--qc,#5b6cf0) 13%,transparent);box-shadow:inset 0 0 0 2px var(--qc,#5b6cf0);touch-action:none;cursor:grab;animation:qcIn .2s cubic-bezier(.2,.8,.2,1)}
.qc-blk:active{cursor:grabbing}
.qc-blk span{position:absolute;left:8px;top:5px;right:8px;font-size:11.5px;font-weight:650;line-height:1.25;color:var(--fg);pointer-events:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qc-blk small{display:block;font-weight:500;opacity:.65;font-size:10.5px}
.qc-blk i{position:absolute;width:13px;height:13px;border-radius:50%;background:var(--qc,#5b6cf0);box-shadow:0 0 0 2px var(--bg);touch-action:none}
.qc-blk i::before{content:'';position:absolute;inset:-16px}
.qc-blk i.t{left:10px;top:-6px}
.qc-blk i.b{right:10px;bottom:-6px}
@keyframes qcIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
.qc-sheet{position:fixed;left:0;right:0;bottom:0;margin:0 auto;width:min(580px,100%);z-index:60;box-sizing:border-box;padding:6px 16px calc(14px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:color-mix(in srgb,var(--bg) 74%,transparent);-webkit-backdrop-filter:blur(28px) saturate(1.7);backdrop-filter:blur(28px) saturate(1.7);box-shadow:0 -12px 44px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.4);animation:qcUp .28s cubic-bezier(.2,.8,.2,1);max-height:58vh;overflow:auto;overscroll-behavior:contain}
@keyframes qcUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
.qc-grab{display:block;width:38px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--fg) 25%,transparent);margin:2px auto 4px}
.qc-top{display:flex;align-items:center;justify-content:space-between}
.qc-x{width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:var(--fg);font-size:22px;line-height:1;cursor:pointer}
.qc-save{height:40px;padding:0 22px;border-radius:20px;border:0;background:var(--qc,#5b6cf0);color:#fff;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 4px 14px color-mix(in srgb,var(--qc,#5b6cf0) 45%,transparent)}
.qc-x:active,.qc-save:active,.qc-chips button:active,.qc-sum:active,.qc-more:active{transform:scale(.97)}
.qc-sheet input.qc-title{display:block;width:100%;box-sizing:border-box;border:0!important;outline:0;background:transparent!important;box-shadow:none!important;font-size:22px;font-weight:600;padding:8px 4px 10px;color:var(--fg)}
.qc-chips{display:flex;gap:8px;padding:2px 0 8px}
.qc-chips button{height:34px;padding:0 15px;border-radius:17px;border:0;background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg);font-size:13.5px;font-weight:600;cursor:pointer}
.qc-chips button.on{background:color-mix(in srgb,var(--qc,#5b6cf0) 20%,transparent);color:var(--qc,#5b6cf0)}
.qc-sum{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:0 4px;border:0;background:transparent;color:var(--fg);font-size:15px;text-align:left;cursor:pointer}
.qc-sum svg{flex:none;opacity:.6}.qc-sum span{flex:1}.qc-sum b{opacity:.4;font-size:20px;transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.qc-sheet.open .qc-sum b{transform:rotate(90deg)}
.qc-ext{display:none;padding:2px 0 6px 36px}
.qc-sheet.open .qc-ext{display:block;animation:qcIn .2s cubic-bezier(.2,.8,.2,1)}
.qc-ext label{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;font-size:14.5px}
.qc-ext input[type=date],.qc-ext input[type=time]{width:auto!important;min-width:0;border:0!important;background:color-mix(in srgb,var(--fg) 7%,transparent)!important;border-radius:10px!important;padding:8px 10px!important;font-size:15px!important;color:var(--fg)}
.qc-ext .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.qc-opts{border-top:1px solid color-mix(in srgb,var(--fg) 10%,transparent);margin-top:4px;padding-top:2px}
.qc-sheet.is-task .qc-opts{display:none}
.qc-grab{cursor:pointer;padding:0}.qc-exp{border:0;background:transparent;color:var(--fg);opacity:.65;font-size:13.5px;font-weight:600;height:40px;padding:0 12px;border-radius:20px;cursor:pointer}
.qc-sheet.compact{max-height:none;overflow:visible}.qc-sheet.compact :is(.qc-chips,.ft-tpl,.qc-sum,.qc-ext,.qc-opts,.qc-more){display:none!important}.qc-sheet:not(.compact) .qc-exp{display:none}
.qc-r{display:flex;align-items:center;gap:12px;min-height:46px;font-size:15px;color:var(--fg)}
.qc-r>span:first-child{width:22px;text-align:center;flex:none;opacity:.8}
.qc-r input,.qc-r select{flex:1;min-width:0;border:0!important;outline:0;background:transparent!important;box-shadow:none!important;color:var(--fg);font-size:15px;padding:8px 2px!important}
.qc-r select option{color:#111}
.qc-fl{flex:1;display:flex;align-items:center;gap:10px}.qc-fl input{flex:none;width:20px;height:20px}
.qc-more{display:block;width:100%;min-height:44px;margin-top:2px;border:0;border-radius:14px;background:color-mix(in srgb,var(--fg) 7%,transparent);color:var(--fg);font-size:14.5px;font-weight:600;cursor:pointer}
body.qc-silent #dlg{opacity:0!important;animation:none!important;transition:none!important}
body.qc-silent #dlg::backdrop{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;animation:none!important}
@media (prefers-reduced-motion:reduce){.qc-blk,.qc-sheet,.qc-sheet.open .qc-ext{animation:none!important}}
`;document.head.appendChild(st);

/* ---------- Hilfen ---------- */
const fire=(act,ds)=>{const b=document.createElement('button');b.dataset.act=act;Object.assign(b.dataset,ds||{});b.style.display='none';document.body.appendChild(b);bypass=true;try{b.click()}finally{bypass=false}b.remove()};
const colOf=d=>document.querySelector(`.tg-col[data-d="${d}"]`);
const range=col=>{const lo=+col.dataset.lo,hi=lo+Math.round(col.offsetHeight/HH);return[lo*60,hi*60]};
function ensureCol(d){let c=colOf(d);if(c)return c;fire('x-day',{d});c=colOf(d);if(c)return c;fire('x-cv',{v:'day'});return colOf(d)}
const accent=()=>{try{const c=getComputedStyle(document.documentElement);return c.getPropertyValue('--accent').trim()||c.getPropertyValue('--home-accent').trim()||'#5b6cf0'}catch(e){return'#5b6cf0'}};

/* ---------- Start und Ende ---------- */
function startQ(d,s,e){
  if(typeof view!=='undefined'&&view!=='cal'){try{view='cal';render()}catch(x){}}
  const col=ensureCol(d);if(!col){fallbackForm(d);return}
  const[lo,hi]=range(col);
  if(s==null){const now=new Date(),nm=now.getHours()*60+now.getMinutes();s=(d===isoD(now)&&nm>=lo&&nm<=hi-60)?Math.ceil(nm/30)*30:clamp(9*60,lo,hi-60);e=s+60}
  s=clamp(s,lo,hi-SNAP);e=clamp(e==null?s+60:e,s+SNAP,hi);
  const keep=Q&&Q.title||'';
  endQ();
  Q={d,s,e,title:keep,type:'ev',ad:false,open:true,place:'',rep:'none',al:'30',note:'',share:false};
  buildSheet();mount(true);
}
function fallbackForm(d){fire('x-newEv',{d})}
function endQ(){Q=null;document.querySelectorAll('.qc-blk,.qc-sheet').forEach(n=>n.remove());document.body.classList.remove('qc-on')}

/* ---------- Block im Raster ---------- */
function mount(scroll){
  if(!Q)return;
  document.querySelectorAll('.qc-blk').forEach(n=>n.remove());
  const col=colOf(Q.d);if(!col){endQ();return}
  document.body.classList.add('qc-on');
  const blk=document.createElement('div');blk.className='qc-blk';blk.innerHTML=`<span></span><i class='t' data-m='top'></i><i class='b' data-m='bot'></i>`;
  blk.dataset.m='move';col.appendChild(blk);paint();
  if(scroll)setTimeout(()=>{try{const sp=(n=>{while(n&&n!==document.body){const o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight)return n;n=n.parentElement}return document.scrollingElement})(blk.parentElement);const r=blk.getBoundingClientRect(),top=sp===document.scrollingElement?0:sp.getBoundingClientRect().top;sp.scrollBy({top:r.top-top-innerHeight*0.2,behavior:'smooth'})}catch(x){}},60);
}
function paint(){
  const blk=document.querySelector('.qc-blk'),col=blk&&blk.parentNode;if(!blk||!Q)return;
  blk.style.setProperty('--qc',accent());
  const sh=document.querySelector('.qc-sheet');if(sh)sh.style.setProperty('--qc',accent());
  const[lo]=range(col);
  blk.style.display=Q.ad?'none':'';
  blk.style.top=((Q.s-lo)/60*HH)+'px';blk.style.height=((Q.e-Q.s)/60*HH)+'px';
  const t=(Q.title||'').trim()||'(Kein Titel)';
  blk.firstChild.innerHTML=`${t.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')}<small>${m2t(Q.s)} – ${m2t(Q.e)}</small>`;
  syncSheet();
}

/* ---------- Glas-Blatt ---------- */
const CLOCK=`<svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'><circle cx='12' cy='12' r='8.5'/><path d='M12 7.5V12l3 2'/></svg>`;
function buildSheet(){
  const sh=document.createElement('div');sh.className='qc-sheet compact';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Neuer Termin');
  sh.innerHTML=`<i class='qc-grab' data-qc='grab'></i><div class='qc-top'><button class='qc-x' data-qc='x' aria-label='Schließen'>✕</button><button class='qc-exp' data-qc='expand'>Details ▴</button><button class='qc-save' data-qc='save'>Speichern</button></div>
<input class='qc-title' placeholder='Titel hinzufügen' autocomplete='off' enterkeyhint='done' aria-label='Titel'>
<div class='qc-chips'><button data-qc='t-ev' class='on'>Termin</button><button data-qc='t-task'>Aufgabe</button></div>
<button class='qc-sum' data-qc='exp'>${CLOCK}<span class='qc-st'></span><b>›</b></button>
<div class='qc-ext'><label>Ganztägig<input type='checkbox' class='qc-ad'></label><label>Datum<input type='date' class='qc-d'></label><div class='two'><label>Von<input type='time' class='qc-s' step='900'></label><label>Bis<input type='time' class='qc-e' step='900'></label></div></div>
<div class='qc-opts'><label class='qc-r'><span>📍</span><input class='qc-place' placeholder='Ort hinzufügen' autocomplete='off'></label>
<label class='qc-r'><span>🔁</span><select class='qc-rep' aria-label='Wiederholen'><option value='none'>Einmalig</option><option value='daily'>Täglich</option><option value='weekly'>Wöchentlich</option><option value='monthly'>Monatlich</option><option value='yearly'>Jährlich</option></select></label>
<label class='qc-r'><span>🔔</span><select class='qc-al' aria-label='Erinnerung'><option value=''>Keine Erinnerung</option><option value='10'>10 Minuten vorher</option><option value='30' selected>30 Minuten vorher</option><option value='60'>1 Stunde vorher</option><option value='1440'>1 Tag vorher</option></select></label>
<label class='qc-r'><span>📝</span><input class='qc-note' placeholder='Beschreibung hinzufügen' autocomplete='off'></label>
${window.lyFam&&lyFam.on&&lyFam.on()?`<label class='qc-r'><span>👪</span><span class='qc-fl'><input type='checkbox' class='qc-share'> Mit der Familie teilen</span></label>`:''}</div>
<button class='qc-more' data-qc='more'>Gäste, Farbe &amp; Kalender …</button>`;
  document.body.appendChild(sh);
  const $=s=>sh.querySelector(s);
  $('.qc-title').value=Q.title||'';
  $('.qc-title').addEventListener('input',e=>{Q.title=e.target.value;paint()});
  $('.qc-title').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSave()}});
  $('.qc-ad').addEventListener('change',e=>{Q.ad=e.target.checked;paint()});
  $('.qc-place').addEventListener('input',e=>{Q.place=e.target.value});
  $('.qc-note').addEventListener('input',e=>{Q.note=e.target.value});
  $('.qc-rep').addEventListener('change',e=>{Q.rep=e.target.value});
  $('.qc-al').addEventListener('change',e=>{Q.al=e.target.value});
  const shr=$('.qc-share');if(shr)shr.addEventListener('change',e=>{Q.share=e.target.checked});
  $('.qc-d').addEventListener('change',e=>{const v=e.target.value;if(!v)return;Q.d=v;if(!colOf(v))ensureCol(v);mount(true)});
  $('.qc-s').addEventListener('change',e=>{if(!e.target.value)return;const len=Q.e-Q.s;Q.s=t2m(e.target.value);Q.e=Math.min(24*60-1,Q.s+len);if(Q.e<=Q.s)Q.e=Q.s+30;paint()});
  $('.qc-e').addEventListener('change',e=>{if(!e.target.value)return;let v=t2m(e.target.value);if(v<=Q.s)v=Q.s+SNAP;Q.e=v;paint()});
}
function syncSheet(){
  const sh=document.querySelector('.qc-sheet');if(!sh||!Q)return;const $=s=>sh.querySelector(s);
  $('.qc-st').textContent=nice(Q.d)+(Q.ad?' · ganztägig':Q.type==='task'?' · '+m2t(Q.s):' · '+m2t(Q.s)+'–'+m2t(Q.e));
  if(document.activeElement!==$('.qc-d'))$('.qc-d').value=Q.d;
  if(document.activeElement!==$('.qc-s'))$('.qc-s').value=m2t(Q.s);
  if(document.activeElement!==$('.qc-e'))$('.qc-e').value=m2t(Q.e);
  $('.qc-ad').checked=Q.ad;
  sh.classList.toggle('open',!!Q.open);sh.classList.toggle('is-task',Q.type==='task');
  sh.querySelectorAll('.qc-chips button').forEach(b=>b.classList.toggle('on',b.dataset.qc===(Q.type==='task'?'t-task':'t-ev')));
}

/* ---------- Speichern / Weitere Optionen ---------- */
function withForm(silent,fill,after){
  if(silent)document.body.classList.add('qc-silent');
  fire('x-newEv',{d:Q.d});
  let n=0;const go=()=>{const f=document.getElementById('dlg');
    if(f&&f.classList.contains('evx')&&f.querySelector('#x-t')){try{fill(f)}catch(e){}after(f);return}
    if(++n<40)setTimeout(go,25);else document.body.classList.remove('qc-silent')};
  setTimeout(go,10);
}
function fillForm(f){
  const set=(s,v)=>{const el=f.querySelector(s);if(el)el.value=v};
  set('#x-t',(Q.title||'').trim()||(Q.type==='ev'?'(Kein Titel)':''));set('#x-d',Q.d);set('#x-endD',Q.d);
  const ad=f.querySelector('#evx-allday');
  if(Q.ad){if(ad){ad.checked=true;ad.dispatchEvent(new Event('change'))}set('#x-s','');set('#x-e','')}
  else{if(ad&&ad.checked){ad.checked=false;ad.dispatchEvent(new Event('change'))}set('#x-s',m2t(Q.s));set('#x-e',m2t(Q.e))}
  if(Q.type==='ev'){
    set('#x-place',Q.place||'');set('#x-note',Q.note||'');
    const rp=f.querySelector('#x-repeat');if(rp){rp.value=Q.rep||'none';rp.dispatchEvent(new Event('change'))}
    const m=+Q.al;if(!Q.al){f.querySelectorAll(`[data-act='evx-delal']`).forEach(b=>b.click())}
    else{const n=f.querySelector('.evx-n'),u=f.querySelector('.evx-u');if(n&&u){if(m%1440===0){n.value=m/1440;u.value='d'}else if(m%60===0){n.value=m/60;u.value='h'}else{n.value=m;u.value='min'}}}
    const sc=f.querySelector('#k2-share');if(sc&&Q.share)sc.checked=true;
  }
}
function doSave(){
  if(!Q)return;
  const t=(Q.title||'').trim();
  if(Q.type==='task'){
    if(!t){const i=document.querySelector('.qc-title');if(i)i.focus();return}
    S.tasks.push({id:uid(),t,d:Q.d,p:2,done:false,time:Q.ad?'':m2t(Q.s),dur:Q.ad?0:Q.e-Q.s});
    save();const d=Q.d;endQ();render();try{ban('Aufgabe gespeichert')}catch(x){}return;
  }
  const snap={...Q};
  withForm(true,fillForm,f=>{
    const b=f.querySelector(`[data-act='x-saveEv']`);if(b)b.click();
    document.body.classList.remove('qc-silent');
    if(f.open){/* Prüfung im Formular fehlgeschlagen: Formular zeigen */return}
    endQ();try{ban('Termin gespeichert')}catch(x){}
  });
}
function more(){
  if(!Q)return;
  withForm(false,fillForm,()=>{endQ()});
}

/* ---------- Klicks im Blatt ---------- */
document.addEventListener('click',e=>{
  const q=e.target.closest&&e.target.closest('[data-qc]');
  if(q&&Q){e.stopPropagation();const a=q.dataset.qc;
    if(a==='x')endQ();else if(a==='save')doSave();else if(a==='more')more();
    else if(a==='exp'){Q.open=!Q.open;syncSheet()}
    else if(a==='expand'||a==='grab'){const sh0=document.querySelector('.qc-sheet');if(sh0)sh0.classList.toggle('compact')}
    else if(a==='t-ev'){Q.type='ev';syncSheet()}else if(a==='t-task'){Q.type='task';syncSheet()}
    return}
  if(!e.target.closest)return;
  /* Zeitraum wählen gibt es nicht mehr */
  if(e.target.closest(`[data-act='x-range']`)){e.stopPropagation();e.preventDefault();return}
  /* Plus-Menü → Termin: direkt Zeitblock statt Formular */
  const nb=e.target.closest(`[data-act='x-newEv']`);
  if(nb&&!bypass&&typeof view!=='undefined'&&view==='cal'&&nb.closest('#dlg')){
    e.stopPropagation();e.preventDefault();const d=nb.dataset.d||isoD(new Date());
    const dl=document.getElementById('dlg');if(dl&&dl.open)dl.close();startQ(d);return}
  /* Tippen aufs Raster wird unten in pointerup erledigt */
  const sl=e.target.closest(`[data-act='x-slot']`);if(sl&&e.target===sl){e.stopPropagation();e.preventDefault()}
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&Q&&!(document.getElementById('dlg')||{}).open)endQ()});

/* ---------- Block ziehen ---------- */
let drag=null;
document.addEventListener('pointerdown',e=>{
  const blk=e.target.closest&&e.target.closest('.qc-blk');
  if(blk&&Q&&e.button===0){const m=(e.target.closest('[data-m]')||blk).dataset.m||'move';
    drag={m,y:e.clientY,s:Q.s,e:Q.e,col:blk.parentNode};try{blk.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();e.stopPropagation();return}
  const col=e.target.closest&&e.target.closest('.tg-col');
  if(col&&e.target===col&&e.button===0){e.stopPropagation();slot={col,y:e.clientY,x:e.clientX,d:col.dataset.d}}
},true);
document.addEventListener('pointermove',e=>{
  if(!drag||!Q)return;const[lo,hi]=range(drag.col);
  const dm=Math.round((e.clientY-drag.y)/HH*60/SNAP)*SNAP;
  if(drag.m==='move'){const len=drag.e-drag.s,ns=clamp(drag.s+dm,lo,hi-len);Q.s=ns;Q.e=ns+len}
  else if(drag.m==='top'){Q.s=clamp(drag.s+dm,lo,drag.e-SNAP)}
  else{Q.e=clamp(drag.e+dm,drag.s+SNAP,hi)}
  paint();e.preventDefault();
},true);
const endDrag=()=>{drag=null};
document.addEventListener('pointerup',e=>{
  if(drag){endDrag();return}
  if(!slot)return;const g=slot;slot=null;
  if(!g.col.isConnected)return;
  const rect=g.col.getBoundingClientRect(),[lo,hi]=range(g.col);
  const toMin=y=>lo+clamp(Math.round((y-rect.top)/HH*60/SNAP)*SNAP,0,hi-lo);
  const dy=Math.abs(e.clientY-g.y),dx=Math.abs(e.clientX-g.x);
  if(dy<14&&dx<14){
    const tap=clamp(lo+Math.floor((g.y-rect.top)/HH*2)*30,lo,hi-SNAP);
    if(Q){const len=Q.e-Q.s;Q.d=g.d;Q.s=clamp(tap,lo,hi-len);Q.e=Q.s+len;mount(false)}
    else startQ(g.d,tap,tap+60);
    return}
  let a=toMin(g.y),b=toMin(e.clientY);if(b<a)[a,b]=[b,a];if(b-a<30)b=a+60;
  if(Q)Q.d=g.d;startQ(g.d,a,b);
},true);
document.addEventListener('pointercancel',()=>{drag=null;slot=null},true);
let slot=null;

/* ---------- Nach jedem Rendern: Block wieder einsetzen, „Zeitraum wählen“ entfernen ---------- */
const hook=()=>{if(typeof window.render!=='function'||window.render.__qc)return false;const r=window.render;
  const w=function(){const x=r.apply(this,arguments);try{if(Q){if(typeof view!=='undefined'&&view!=='cal')endQ();else mount(false)}}catch(e){}return x};
  w.__qc=1;Object.keys(r).forEach(k=>{try{w[k]=r[k]}catch(e){}});window.render=w;return true};
hook();let tries=0;const iv=setInterval(()=>{if(hook()||++tries>40)clearInterval(iv)},250);
const hv=()=>{if(typeof views==='undefined'||!views.cal||views.cal.__qc)return false;const c=views.cal;
  const w=function(){let h=c.apply(this,arguments);if(typeof h==='string')h=h.replace(/<button class="[^"]*" data-act="x-range">[^<]*<\/button>/g,'').replace(/<p class="sub range-hint">[^<]*<\/p>/g,'');return h};
  w.__qc=1;views.cal=w;return true};
hv();let t2=0;const iv2=setInterval(()=>{if(hv()||++t2>40)clearInterval(iv2)},250);
window.lyQuick=startQ;
})();
