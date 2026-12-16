/* LYFEEL – Feinschliff: einheitliche Knöpfe und Eingabefelder, schönere leere Ansichten, flüssige Übergänge,
   bessere Handy- und Tablet-Ansicht und mehr Widgets für die Startseite. Wird als letzte Datei geladen. */
(()=>{
const esc_=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- Leere Ansichten: passendes Symbol je Bereich ---------- */
const IC={today:'🌤',cal:'📅',plan:'🗓',tasks:'✅',fam:'👨‍👩‍👧',notes:'📝',money:'💶',school:'📚',grades:'📊',rem:'⏰',trips:'🧳',docs:'📁',focus:'🎯',bday:'🎂',album:'📷',stats:'📈',wetter:'🌦',search:'🔎',set:'⚙️'};
function decorate(){const m=document.getElementById('main');if(!m)return;
 m.querySelectorAll('.empty:not([data-ic])').forEach(e=>{e.dataset.ic=IC[typeof view!=='undefined'?view:'']||'✨'})}

/* ---------- Übergänge zwischen Bereichen ---------- */
let lastView=null;
function afterRender(){const m=document.getElementById('main');if(!m)return;decorate();
 const v=typeof view!=='undefined'?view:'';
 if(v!==lastView){if(lastView!==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches){m.classList.remove('fs-in');void m.offsetWidth;m.classList.add('fs-in');clearTimeout(afterRender.t);afterRender.t=setTimeout(()=>m.classList.remove('fs-in'),700)}
  if(v!=='cal'){const c=document.getElementById('calf');if(c)c.classList.remove('open')}
  lastView=v}}
const hook=()=>{if(typeof window.render!=='function'||window.render.__fs)return false;const r=window.render;const w=function(){const x=r.apply(this,arguments);try{afterRender()}catch(e){}return x};w.__fs=1;window.render=w;try{render=w}catch(e){}return true};
if(!hook())document.addEventListener('DOMContentLoaded',hook);
new MutationObserver(()=>{decorate();const v=typeof view!=='undefined'?view:'';if(v!==lastView)afterRender()}).observe(document.getElementById('main')||document.body,{childList:true});

/* ---------- Widgets: mehr Auswahl ---------- */
const D=window.HOME_DEFS;
if(D){
 const em=t=>`<p class="sub" style="padding:6px 0">${t}</p>`;
 const LIM={s:2,m:4,l:8};
 const F=()=>window.lyFam;const famOn=()=>F()&&F().on&&F().on();
 const vis=x=>!x.vis||!x.vis.length||x.uid===F().me()||x.vis.includes(F().name());
 const noFam=em('Verbinde dich zuerst mit deiner Familie – unter Mehr → Familie.');
 const wd=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
 D.fam_next={cat:'Familie',n:'Nächste Familientermine',d:'Die nächsten gemeinsamen Termine der Familie.',link:'fam',r:s=>{if(!famOn())return noFam;const T=todayIso();const L=F().items('fev').filter(vis).filter(e=>e.d>=T).sort((a,b)=>(a.d+(a.time||'')).localeCompare(b.d+(b.time||''))).slice(0,LIM[s]);
  return L.length?L.map(e=>`<button class="li" data-act="fm-evopen" data-id="${e.id}"><b>${esc_(e.t)}</b><span>${wd(e.d)}${e.time?' · '+e.time:''}</span></button>`).join(''):em('Keine Familientermine geplant.')}};
 D.fam_tk={cat:'Familie',n:'Ämtchen',d:'Offene Ämtchen in der Familie zum Abhaken.',link:'fam',r:s=>{if(!famOn())return noFam;const L=F().items('chore').filter(vis).filter(c=>!c.done).slice(0,LIM[s]+1);
  return L.length?L.map(c=>`<div class="li"><button class="chk" aria-label="Erledigt" data-act="fm-chore" data-id="${c.id}"></button><b>${esc_(c.t)}</b><span>${esc_(c.who||'')}</span></div>`).join(''):em('Alles erledigt 🎉')}};
 D.fam_shop={cat:'Familie',n:'Einkaufsliste',d:'Was noch eingekauft werden muss.',link:'fam',r:s=>{if(!famOn())return noFam;const L=F().C.shop.filter(x=>!x.k&&!x.pin&&!x.done).slice(0,LIM[s]+2);
  return L.length?L.map(x=>`<div class="li"><button class="chk" aria-label="Gekauft" data-act="c-tgl" data-id="${x.id}"></button><b>${esc_(x.t)}</b></div>`).join(''):em('Die Einkaufsliste ist leer.')}};
 D.fam_cal={cat:'Familie',n:'Familie heute',d:'Was heute in der Familie los ist und was es zu essen gibt.',link:'fam',r:()=>{if(!famOn())return noFam;const T=todayIso();const E=F().items('fev').filter(vis).filter(e=>e.d===T);const m=F().items('meal').find(x=>x.d===T);
  return `<div class="fs-fam"><span>🍝 <b>${m?esc_(m.t):'Noch kein Essen geplant'}</b></span>`+(E.length?E.map(e=>`<span>📅 ${e.time?e.time+' · ':''}${esc_(e.t)}</span>`).join(''):`<span class="sub">Heute keine Familientermine.</span>`)+`</div>`}};
 /* Wetter-Widget für alle gespeicherten Orte */
 const WX={},WAT={};const WI={0:'☀️',1:'🌤',2:'⛅',3:'☁️',45:'🌫',48:'🌫',51:'🌦',53:'🌦',55:'🌦',61:'🌧',63:'🌧',65:'🌧',66:'🌧',67:'🌧',71:'🌨',73:'🌨',75:'❄️',77:'🌨',80:'🌦',81:'🌦',82:'⛈',85:'🌨',86:'🌨',95:'⛈',96:'⛈',99:'⛈'};
 const places=()=>{const s=(typeof S!=='undefined'&&S.set)||{};return Array.isArray(s.wxs)?s.wxs:[]};
 async function wxLoad(p){const k=p.lat+','+p.lon;if(WAT[k]&&Date.now()-WAT[k]<15e5)return;WAT[k]=Date.now();
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4`);WX[k]=await r.json();
   if(typeof view!=='undefined'&&view==='today'&&!(window.dlg&&dlg.open))render()}catch(e){WAT[k]=Date.now()-14e5}}
 D.weather={cat:'Wetter',n:'Wetter',d:'Temperatur und Vorhersage für deine Orte.',link:'wetter',r:s=>{const L=places();if(!L.length)return em('Noch kein Ort gewählt.')+`<button class="btn" style="margin-top:8px" data-act="go" data-v="wetter">Orte wählen</button>`;
  const show=L.slice(0,s==='s'?1:s==='m'?3:6);show.forEach(wxLoad);
  return `<div class="fs-wx ${s}">`+show.map(p=>{const x=WX[p.lat+','+p.lon];if(!x||!x.current)return `<div class="fs-wxr"><b>${esc_(p.name)}</b><span class="sub">lädt …</span></div>`;
   const c=x.current,dl=x.daily||{};return `<div class="fs-wxr"><span class="fs-wxi">${WI[c.weather_code]||'🌡'}</span><b>${esc_(p.name)}</b><strong>${Math.round(c.temperature_2m)}°</strong>`+(s==='l'&&dl.time?`<em>${dl.time.slice(1,4).map((d,i)=>`<i>${new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'short'})} ${WI[dl.weather_code[i+1]]||''} ${Math.round(dl.temperature_2m_max[i+1])}°</i>`).join('')}</em>`:'')+`</div>`}).join('')+`</div>`+(window.wxCredit?wxCredit():'')}};
 /* Feelix direkt von der Startseite fragen */
 D.feelix={cat:'KI',n:'Frag Feelix',d:'Schreib Feelix direkt von der Startseite aus.',sz:'m',r:()=>`<div class="fs-fxw"><div class="fs-fxin"><input id="fs-fxq" placeholder="Was soll Feelix für dich tun?" autocomplete="off"><button class="btn pri" data-act="fs-fxsend" aria-label="Senden">➤</button></div><div class="chips">${['Was steht heute an?','Plan meinen Tag','Gib mir einen Lerntipp'].map(t=>`<button data-act="fs-fxidea" data-t="${t}">${t}</button>`).join('')}</div></div>`};
 /* Countdown bis zum nächsten großen Tag (Geburtstag, Ferien, Termin mit Stern) */
 D.countdown={cat:'Persönliche Informationen',n:'Countdown',d:'Wie viele Tage es noch bis zu deinen nächsten Terminen sind.',sz:'s',r:s=>{const T=todayIso();const L=((typeof S!=='undefined'&&S.events)||[]).filter(e=>e.d>T).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,s==='s'?1:s==='m'?3:5);
  if(!L.length)return em('Keine kommenden Termine.');const dd=d=>Math.round((new Date(d+'T12:00')-new Date(T+'T12:00'))/864e5);
  return L.map((e,i)=>i===0?`<div class="fs-cd"><strong>${dd(e.d)}</strong><span>${dd(e.d)===1?'Tag':'Tage'} bis</span><b>${esc_(e.t)}</b></div>`:`<div class="li"><b>${esc_(e.t)}</b><span>in ${dd(e.d)} T.</span></div>`).join('')}};
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="fs-"]');if(!b)return;const a=b.dataset.act;
 if(a==='fs-fxsend'){const i=document.getElementById('fs-fxq');const t=(i&&i.value||'').trim();if(!t){i&&i.focus();return}i.value='';window.lyFeelix&&lyFeelix.open(t)}
 else if(a==='fs-fxidea'){window.lyFeelix&&lyFeelix.open(b.dataset.t)}});
/* Foto aus dem Plus-Menü: Menü schließen, damit die Auswahl nicht hinter dem Fenster hängt */
document.addEventListener('click',e=>{const b=e.target.closest('#dlg [data-act="k2-photo"]');if(b)setTimeout(()=>{try{if(dlg.open)dlg.close()}catch(x){}},0)},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='fs-fxq'){e.preventDefault();const b=document.querySelector('[data-act="fs-fxsend"]');b&&b.click()}});

/* ---------- Gestaltung ---------- */
const st=document.createElement('style');st.id='fs-css';st.textContent=`
:root{--fs-acc:var(--accent,#8b5cf6);--fs-ease:cubic-bezier(.22,.9,.24,1);--fs-r:14px;--fs-in:color-mix(in srgb,var(--fg) 6%,transparent);--fs-bd:color-mix(in srgb,var(--fg) 22%,transparent)}
/* Einheitliche Knöpfe */
:is(#main,#dlg) :is(.add,.btn),#dlg .btns button{min-height:44px!important;padding:0 18px!important;border-radius:var(--fs-r)!important;font:inherit;font-size:14.5px!important;font-weight:600!important;display:inline-flex!important;align-items:center;justify-content:center;gap:8px;line-height:1.15;cursor:pointer;transition:transform .18s var(--fs-ease),background-color .2s,border-color .2s,box-shadow .25s,opacity .2s!important}
:is(#main,#dlg) :is(.add,.btn):not(.pri){background:var(--fs-in)!important;border:1px solid var(--fs-bd)!important;color:var(--fg)!important}
:is(#main,#dlg) :is(.add.pri,.btn.pri),#dlg .btns .pri{background:var(--fg)!important;color:var(--bg)!important;border:1px solid var(--fg)!important;box-shadow:0 8px 22px color-mix(in srgb,var(--fg) 18%,transparent)}
:is(#main,#dlg) :is(.add,.btn,.tag,.back,.x,.chips button),#dlg .btns button{-webkit-tap-highlight-color:transparent}
:is(#main,#dlg) :is(.add,.btn,.chips button,.tag,.back):active,#dlg .btns button:active{transform:scale(.96)!important}
@media(hover:hover){:is(#main,#dlg) :is(.add,.btn):not(.pri):not([disabled]):hover{border-color:color-mix(in srgb,var(--fg) 45%,transparent)!important;background:color-mix(in srgb,var(--fg) 10%,transparent)!important}}
:is(#main,#dlg) :is(.add,.btn)[disabled]{opacity:.5;cursor:default}
:is(#main,#dlg) .chips button{border-radius:999px!important;min-height:38px;padding:0 15px!important;transition:background-color .2s,color .2s,border-color .2s,transform .18s var(--fs-ease)!important}
#main .tag{border-radius:999px!important;padding:4px 12px!important;font-weight:600}
#main .back{display:inline-flex!important;align-items:center;gap:6px;min-height:36px;padding:0 16px 0 12px!important;margin:2px 0 12px!important;border-radius:999px!important;border:1px solid var(--fs-bd)!important;background:var(--fs-in)!important;color:var(--fg)!important;font-size:14px!important;font-weight:600!important;cursor:pointer;transition:background-color .2s,transform .18s var(--fs-ease)}
:is(#main,#dlg) .x{min-width:34px;height:34px;border-radius:50%!important;display:inline-grid!important;place-items:center;padding:0!important;color:var(--mut);transition:background-color .2s,color .2s}
@media(hover:hover){:is(#main,#dlg) .x:hover{background:color-mix(in srgb,#ef4444 16%,transparent);color:#f87171}}
:is(#main,#dlg) button:focus-visible,:is(#main,#dlg) a:focus-visible{outline:2px solid var(--fs-acc)!important;outline-offset:2px}
/* Einheitliche Eingabefelder */
:is(#main,#dlg) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),select,textarea){min-height:48px;box-sizing:border-box;border-radius:var(--fs-r)!important;border:1px solid var(--fs-bd)!important;background-color:var(--fs-in)!important;color:var(--fg)!important;font-family:inherit;font-size:16px!important;padding:0 14px!important;outline:none!important;transition:border-color .2s,box-shadow .25s,background-color .2s!important}
:is(#main,#dlg) textarea{padding:12px 14px!important;line-height:1.45;min-height:96px}
:is(#main,#dlg) :is(input,select,textarea)::placeholder{color:color-mix(in srgb,var(--fg) 42%,transparent)}
:is(#main,#dlg) :is(input,select,textarea):focus{border-color:var(--fs-acc)!important;box-shadow:0 0 0 4px color-mix(in srgb,var(--fs-acc) 24%,transparent)!important;background-color:color-mix(in srgb,var(--fg) 8%,transparent)!important}
:is(#main,#dlg) select{appearance:none;-webkit-appearance:none;padding-right:40px!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23999' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 15px center!important}
:is(#main,#dlg) select option{background:var(--bg);color:var(--fg)}
:is(#main,#dlg) input[type=checkbox]{accent-color:var(--fs-acc);width:18px;height:18px}
:is(#main,#dlg) input[type=range]{accent-color:var(--fs-acc)}
/* Knopfleiste im Fenster: passt sich dem Glas an, statt als dunkler Block darüber zu liegen */
dialog#dlg .btns{position:sticky!important;bottom:calc(-1 * var(--fs-dp,26px))!important;margin:22px calc(-1 * var(--fs-dp,26px)) calc(-1 * var(--fs-dp,26px))!important;padding:14px var(--fs-dp,26px) var(--fs-dp,26px)!important;background:color-mix(in srgb,var(--bg) 55%,transparent)!important;backdrop-filter:blur(22px) saturate(1.4);-webkit-backdrop-filter:blur(22px) saturate(1.4);border-top:1px solid var(--line)!important;border-radius:0 0 30px 30px;z-index:3;justify-content:flex-end}
#dlg h3{font-size:13px!important;letter-spacing:.08em!important;text-transform:uppercase;color:var(--mut)!important;margin:20px 0 8px!important;font-weight:700!important}
/* Leere Ansichten */
#main .empty{display:flex!important;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:34px 22px!important;margin:14px 0!important;border:1.5px dashed color-mix(in srgb,var(--fg) 16%,transparent);border-radius:26px;background:color-mix(in srgb,var(--fg) 3%,transparent);color:var(--mut)!important;font-size:15.5px!important;line-height:1.5;max-width:none}
#main .empty[data-ic]::before{content:attr(data-ic);display:grid;place-items:center;width:68px;height:68px;border-radius:24px;font-size:34px;line-height:1;background:linear-gradient(145deg,color-mix(in srgb,var(--fs-acc) 26%,transparent),color-mix(in srgb,var(--fs-acc) 8%,transparent));box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 10px 30px color-mix(in srgb,var(--fs-acc) 22%,transparent);animation:fsfloat 5s ease-in-out infinite}
#main :is(.fm-box,.w,.fm-cock,.fm-li,.fm-rt,.gl,.fm-two .fm-box,.wb,.pl-home,.evx-main) .empty{border:0!important;background:none!important;padding:8px 0!important;margin:0!important;font-size:14.5px!important;align-items:flex-start;text-align:left}
#main :is(.fm-box,.w,.fm-cock,.fm-li,.fm-rt,.gl,.wb,.pl-home,.evx-main) .empty::before{display:none!important}
@keyframes fsfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
/* Übergänge */
@keyframes fsin{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fsdlg{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
@keyframes fsfade{from{opacity:0}to{opacity:1}}
#main.fs-in>*{animation:fsin .45s var(--fs-ease) both}
#main.fs-in>*:nth-child(2){animation-delay:.03s}#main.fs-in>*:nth-child(3){animation-delay:.06s}#main.fs-in>*:nth-child(4){animation-delay:.09s}#main.fs-in>*:nth-child(5){animation-delay:.12s}#main.fs-in>*:nth-child(n+6){animation-delay:.15s}
#main.fs-in :is(.hgrid>.w,.more-grid>*,.fm-two>*){animation:fsin .5s var(--fs-ease) both}
#main.fs-in .hgrid>.w:nth-child(2){animation-delay:.04s}#main.fs-in .hgrid>.w:nth-child(3){animation-delay:.08s}#main.fs-in .hgrid>.w:nth-child(4){animation-delay:.12s}#main.fs-in .hgrid>.w:nth-child(n+5){animation-delay:.16s}
dialog#dlg[open]{animation:fsdlg .32s var(--fs-ease)}
dialog#dlg[open]::backdrop{animation:fsfade .3s ease}
#main .row,#main .li{transition:background-color .2s,opacity .25s,transform .2s var(--fs-ease)}
#main .row.done{opacity:.6}
#main .chk{transition:background-color .2s,border-color .2s,transform .2s var(--fs-ease)}#main .chk:active{transform:scale(.85)}
@media (prefers-reduced-motion: reduce){#main.fs-in *,#main.fs-in>*,dialog#dlg[open],dialog#dlg[open]::backdrop,#main .empty::before{animation:none!important}}
/* Neue Widgets */
.fs-fam{display:grid;gap:8px;font-size:15px}.fs-fam>span{display:block}
.fs-wx{display:grid;gap:10px}.fs-wxr{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px}.fs-wxr>b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fs-wxi{font-size:26px}.fs-wxr strong{font-size:22px}.fs-wx.s .fs-wxr strong{font-size:34px}.fs-wxr em{grid-column:1/-1;display:flex;gap:12px;font-style:normal;font-size:13px;color:var(--mut)}.fs-wxr em i{font-style:normal}
.fs-fxw{display:grid;gap:10px}.fs-fxin{display:flex;gap:8px}.fs-fxin input{flex:1;min-width:0}.fs-fxin .btn{min-width:48px;padding:0!important}
.fs-cd{display:grid;gap:2px;margin-bottom:8px}.fs-cd strong{font-size:44px;line-height:1;letter-spacing:-.03em}.fs-cd span{color:var(--mut);font-size:13px}.fs-cd b{font-size:16px}
/* Tablet */
@media (min-width:700px) and (max-width:1100px){
 #main .more-grid,#main .mehr-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .hgrid{grid-template-columns:repeat(4,minmax(0,1fr))!important}
}
/* Handy */
@media (max-width:640px){
 :root{--fs-dp:18px}
 #main{padding-left:16px!important;padding-right:16px!important;padding-bottom:150px!important}
 #main h1{font-size:clamp(26px,7.4vw,32px)!important;line-height:1.12}
 #main h2{font-size:17.5px!important}
 .hgrid{gap:12px!important}
 .hgrid .w{padding:16px!important;border-radius:24px!important;min-height:0!important}
 .hgrid .w.s h3{flex-wrap:wrap;gap:2px 8px;font-size:11px!important;letter-spacing:.06em!important}
 .hgrid .w.s h3 button{font-size:12px!important;padding:0!important}
 .hgrid .w.s :is(p,small,.li,li){font-size:13.5px!important}
 .hgrid .w.s .li b{font-size:15px!important}
 #main :is(.more-grid,.mehr-grid){grid-template-columns:1fr!important}
 #main .more-card{min-height:76px!important;padding:14px 16px!important;border-radius:22px!important}
 #main .more-card .more-icon{width:44px!important;height:44px!important}
 #main .fm-sc,#main .fm-status{min-width:0}
 #main .fm-st{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}#main .fm-st .fm-sc{padding:12px!important}
 #main .fm-plus,#dlg .fm-plus{grid-template-columns:repeat(3,minmax(0,1fr))!important}
 #dlg .fm-plus button{padding:12px 4px!important;font-size:12.5px!important;border-radius:16px!important}
 dialog#dlg{width:calc(100vw - 16px)!important;max-width:calc(100vw - 16px)!important;padding:18px!important;border-radius:26px!important;max-height:calc(100dvh - 24px)!important;box-sizing:border-box}
 dialog#dlg .btns{border-radius:0 0 26px 26px}
 dialog#dlg .btns button{flex:1 1 0;min-width:0!important}
 #dlg.evx{padding:16px!important}
 #dlg .evx-main{padding:12px!important;min-width:0;box-sizing:border-box}
 #dlg .evx-main *{min-width:0;max-width:100%;box-sizing:border-box}
 #dlg .two{grid-template-columns:1fr!important}
 #main .vsw button{padding:0 12px!important;font-size:13px!important}
 header.is-cal :is(.logo,.lywm){display:none!important}
 header.is-cal h1{font-size:15px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
 #main :is(.pl-wd){min-width:0}
}
@media (max-width:380px){#main .fm-plus,#dlg .fm-plus{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
`;
document.head.appendChild(st);
setTimeout(()=>{try{decorate()}catch(e){}},50);
})();
