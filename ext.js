(()=>{
/* ---------- Grunddaten ---------- */
const AREAS=[['today','Home'],['cal','Kalender'],['tasks','Aufgaben'],['fam','Familie'],['notes','Notizen'],['rem','Erinnerungen'],['school','Schule'],['money','Finanzen'],['trips','Urlaub und Freizeit'],['docs','Dokumente und Dateien'],['focus','Fokus'],['ai','Assistent'],['bday','Geburtstage'],['search','Suche']];
const NAME=Object.fromEntries(AREAS);NAME.set='Einstellungen';NAME.more='Mehr';
const SHORT={trips:'Urlaub',docs:'Dateien',rem:'Alarm'};
const WN={ev:'Termine heute',tk:'Aufgaben',rem:'Erinnerungen',sc:'Schule',bu:'Budgets',fo:'Fokus',wk:'Diese Woche'};
const ICON={bday:'<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M4 14h16M12 10v10M12 10c-2-4-5-3-4-1M12 10c2-4 5-3 4-1"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',today:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',cal:'<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',tasks:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12.2l2.5 2.5 4.5-5"/>',fam:'<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M15.5 14.5c2.7-.4 5 1.2 5 4"/>',notes:'<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 14.5h6"/>',rem:'<path d="M6.5 16.5V11a5.5 5.5 0 0111 0v5.5l1.5 1.5h-14z"/><path d="M10 20.5h4"/>',school:'<path d="M3 9l9-4.5L21 9l-9 4.5z"/><path d="M7 11.5V16c1.5 1.5 8.5 1.5 10 0v-4.5"/>',money:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9a3 3 0 100 6M8.5 11h5M8.5 13.2h5"/>',trips:'<path d="M3 13l18-8-6 15-3-6z"/>',docs:'<path d="M4 6.5h6l2 2.5h8v10H4z"/>',focus:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',more:'<circle cx="6" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="18" cy="12" r="1.4" fill="currentColor"/>',ai:'<path d="M12 3l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]||''}</svg>`;
const DEF={theme:'auto',palette:'mono',fs:16,nav:['today','cal','tasks','fam'],hide:[],dash:['ev','tk','rem','sc','bu'],calv:'week',ws:1,h0:7,h1:21,lastBackup:''};
const cfg=()=>({...DEF,...(S.set||{})});
const T=()=>iso(new Date());
const em=t=>`<p class="empty">${t}</p>`;
const sec=(t,h)=>`<h2>${t}</h2>${h}`;
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const COLS=[['Schwarz','#1a1a1a'],['Blau','#2a5bd7'],['Orange','#c2410c'],['Grün','#15803d'],['Violett','#7c3aed']];

/* ---------- Design ---------- */
const st=document.createElement('style');
st.textContent=`
:root[data-theme=dark]{--bg:#000;--fg:#fff;--mut:#9a9a9a;--line:#2a2a2a;--soft:#141414}
:root[data-theme=light]{--bg:#fff;--fg:#000;--mut:#707070;--line:#e2e2e2;--soft:#f4f4f4}
:root[data-theme=dark] .logo,:root[data-theme=dark] .logofull{filter:invert(1) brightness(1.1)}
:root[data-theme=light] .logo,:root[data-theme=light] .logofull{filter:none}
body{font-size:var(--fs,16px)}
header{padding:20px 20px 4px}
h1{font-size:34px;margin:12px 0 2px}
h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin:28px 0 10px}
dialog h2{text-transform:none;letter-spacing:0;color:var(--fg);font-size:20px}
main .row,main .soon{background:var(--soft);border:0;border-radius:14px;padding:12px 14px;margin-bottom:8px}
main .soon.go{display:flex;align-items:center}
.gi{display:flex;align-items:center;gap:12px}
main .row i{width:4px;border-radius:2px}
.add{border-radius:999px;padding:11px 20px;margin-top:14px;margin-right:6px}
nav{padding:6px 4px env(safe-area-inset-bottom,0px)}
nav button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px;font-size:11px;box-shadow:none!important}
nav button.on{color:var(--fg);font-weight:700}
nav button.on svg{stroke-width:2.2}
.chips button{background:var(--soft);border-color:transparent}
.chips button.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bar{height:8px;background:var(--line);border-radius:6px;overflow:hidden;margin-top:6px}
.bar i{display:block;height:100%;background:var(--fg);border-radius:6px!important;width:0}
.bar.over i{background:#c2410c}
.fab{position:fixed;right:20px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);width:56px;height:56px;border-radius:50%;background:var(--fg);color:var(--bg);font-size:30px;line-height:1;z-index:5;box-shadow:0 6px 18px rgba(0,0,0,.28)}
.tg-head{display:grid;align-items:end;text-align:center;font-size:12px;color:var(--mut)}
.tg-head button{padding:2px 0;color:var(--mut)}
.tg-head b{display:block;font-size:17px;color:var(--fg);width:30px;height:30px;line-height:30px;margin:2px auto;border-radius:50%}
.tg-head .t b{background:var(--fg);color:var(--bg)}
.tg-head.adr>div{padding:0 1px}
.tg{display:grid;grid-template-columns:34px 1fr;font-size:11px;margin-top:4px}
.tg-labels span{display:block;color:var(--mut);transform:translateY(-7px);text-align:right;padding-right:6px}
.tg-cols{display:grid;border-left:1px solid var(--line)}
.tg-col{position:relative;border-right:1px solid var(--line)}
.ev{position:absolute;color:#fff;border:1px solid rgba(128,128,128,.45);border-radius:6px;padding:2px 4px;text-align:left;overflow:hidden;font-size:11px;line-height:1.2}
.ev small{display:block;opacity:.85}
.ev.ad{position:static;display:block;width:100%;margin-bottom:2px}
.now{position:absolute;left:0;right:0;height:2px;background:#c2410c;z-index:2}
.more-head{margin:8px 0 18px}.more-head .eyebrow{margin-bottom:5px}.more-head h1{margin-top:0}.more-head .sub{max-width:540px;line-height:1.55;margin-top:8px}
.more-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.more-card{display:flex;align-items:center;text-align:left;gap:12px;min-height:110px;padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:16px;transition:transform .15s,border-color .15s}.more-card:active{transform:scale(.985)}.more-icon{width:42px;height:42px;display:grid;place-items:center;flex:none;border-radius:13px;background:var(--soft);color:var(--accent)}.more-icon svg{width:22px;height:22px}.more-copy{display:grid;gap:5px;flex:1;min-width:0}.more-copy b{font-size:15px}.more-copy small{color:var(--mut);font-size:12px;line-height:1.35}.more-arrow{font-size:24px;color:var(--mut)}
.palette-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:10px}.palette-choice{padding:10px;border:1px solid var(--line);border-radius:12px;display:grid;gap:7px;text-align:left;background:var(--surface)}.palette-choice.on{border:2px solid var(--accent);padding:9px}.palette-choice i{height:40px;border-radius:8px;background:var(--swatch);border:1px solid var(--line);display:flex;align-items:flex-end;justify-content:flex-end;padding:5px}.palette-choice i b{width:13px;height:13px;border-radius:50%;display:block}.palette-choice span{font-size:12px;font-weight:600}.color-intro{margin-top:10px;line-height:1.45}
.dialog-intro,.form-intro{color:var(--mut);font-size:13px;line-height:1.5;margin:6px 0 12px}.range-hint{margin:-3px 0 10px;font-size:12px}
.school-hero{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px;margin:12px 0 14px}.school-greeting{font-size:12px;color:var(--mut);letter-spacing:.08em;text-transform:uppercase}.school-title{font-size:24px;font-weight:700;letter-spacing:-.03em;margin:4px 0}.school-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px}.school-stat{padding:11px 9px;background:var(--soft);border-radius:12px}.school-stat b{display:block;font-size:21px}.school-stat small{display:block;color:var(--mut);font-size:11px;margin-top:2px}.school-tabs{margin:14px 0 12px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px}.school-tabs button{white-space:nowrap}.school-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0 16px}.school-action{display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border:1px solid var(--line);border-radius:12px;text-align:left}.school-action b{font-size:13px}.school-action small{display:block;color:var(--mut);font-size:11px;margin-top:2px}.school-action .plus{font-size:23px;color:var(--accent);font-weight:300}.subject-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.subject-card{padding:13px;background:var(--surface);border:1px solid var(--line);border-radius:12px}.subject-card b{display:block;font-size:14px}.subject-card small{display:block;color:var(--mut);font-size:11px;margin-top:4px}.grade-number{font-size:23px;font-weight:700}.school-row{align-items:flex-start}.school-row .kind-pill{font-size:10px;padding:3px 7px;border-radius:999px;background:var(--soft);color:var(--mut);white-space:nowrap}
dialog{width:min(94vw,580px);padding:24px;max-height:88dvh;overflow-y:auto;overscroll-behavior:contain}input,textarea,select{font-size:16px;min-height:44px}label{margin-top:14px}dialog .btns{position:sticky;bottom:-24px;padding:12px 0 0;background:var(--bg)}
.year{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 10px}
.ymt{font-size:12px;font-weight:700;margin-bottom:3px}
.yg{display:grid;grid-template-columns:repeat(7,1fr);font-size:9px;text-align:center}
.yg button{padding:2px 0;border-radius:4px}
.yg .t{background:var(--fg);color:var(--bg)}
.yg .h{font-weight:700;text-decoration:underline}
.vsw{margin:4px 0 12px}
`;
document.head.appendChild(st);
const PALETTES={
  mono:{name:'Minimal',light:['#f6f6f4','#191a1c','#5f6266','#e5e5e2','#ffffff','#292b2e'],dark:['#111214','#f4f4f2','#a3a4a6','#303135','#1a1b1e','#eeeeec']},
  ocean:{name:'Slate',light:['#f1f4f6','#1c2933','#53626e','#dfe5e9','#ffffff','#536b7d'],dark:['#111920','#edf2f5','#9dabb5','#303c45','#1b2730','#a4bdcd']},
  forest:{name:'Sage',light:['#f2f5f1','#202b22','#576459','#dfe6df','#ffffff','#5c725f'],dark:['#121914','#edf2ed','#a4b2a5','#333e34','#1c261e','#a5bba7']},
  rose:{name:'Blush',light:['#f7f2f3','#30252a','#6b5c63','#e9dfe2','#ffffff','#8e6e79'],dark:['#1b1518','#f4ecef','#b7a5ad','#40343a','#281f24','#c8a9b5']},
  sand:{name:'Stone',light:['#f5f3ee','#302c25','#666056','#e6e1d7','#fffefa','#85765e'],dark:['#191712','#f1eee6','#b0a999','#3b372f','#25221b','#c1ae8d']}
};
function applyLook(){const c=cfg(),r=document.documentElement,systemDark=!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches),dark=c.theme==='dark'||(c.theme==='auto'&&systemDark),p=PALETTES[c.palette]||PALETTES.mono,v=dark?p.dark:p.light;
  r.setAttribute('data-theme',dark?'dark':'light');
  [['--bg',0],['--fg',1],['--mut',2],['--line',3],['--soft',4],['--surface',4],['--brand',5]].forEach(([k,i])=>r.style.setProperty(k,v[i]));
  r.style.setProperty('--fs',c.fs+'px');r.style.setProperty('--accent',v[5]);r.style.setProperty('--home-accent',v[5]);r.style.setProperty('--home-accent-soft',v[4]);document.querySelector('meta[name="theme-color"]')?.setAttribute('content',v[0]);
}
if(window.matchMedia){const mq=window.matchMedia('(prefers-color-scheme: dark)');mq.addEventListener?.('change',()=>{if(cfg().theme==='auto')applyLook()})}
const put=o=>{S.set={...cfg(),...o};save();applyLook()};

/* ---------- Untere Leiste ---------- */
function buildNav(){
  const c=cfg();
  $('nav').innerHTML=[...c.nav.filter(k=>NAME[k]&&!c.hide.includes(k)),'more'].map(k=>`<button data-v="${k}">${ico(k)}<span>${SHORT[k]||NAME[k]}</span></button>`).join('');
}
const r0=render;
render=()=>{
  r0();
  const c=cfg(),keys=[...c.nav,'more'],cur=keys.includes(view)?view:'more';
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===cur));
};
views.more=()=>{
  const c=cfg(),l=AREAS.filter(([k])=>k!=='today'&&!c.hide.includes(k));
  const desc={bday:'Geburtstage und Jahrestage im Blick',search:'Alles in LYFEEL schnell finden',notes:'Gedanken, Listen und Ideen festhalten',rem:'Erinnerungen und wiederkehrende Hinweise',school:'Fächer, Noten, Klassenarbeiten und Hausaufgaben',money:'Einnahmen, Ausgaben und Monatsbudgets',trips:'Reisen, Pläne und Packlisten',docs:'Dateien sicher ablegen',focus:'Fokuszeiten und Lernphasen',ai:'Dein persönlicher Überblick',set:'Farben, Kalender und App-Einstellungen'};
  return `<div class="more-head"><p class="eyebrow">LYFEEL WORKSPACE</p><h1>Mehr</h1><p class="sub">Alle Bereiche an einem Ort. Tippe auf einen Bereich, um direkt weiterzumachen.</p></div><div class="more-grid">`+l.concat([['set','Einstellungen']]).map(([k,n])=>`<button class="more-card" data-act="go" data-v="${k}"><span class="more-icon">${ico(k)}</span><span class="more-copy"><b>${n}</b><small>${desc[k]||'Öffnen und verwalten'}</small></span><span class="more-arrow">›</span></button>`).join('')+`</div>${c.hide.length?'<h2>Weitere Bereiche</h2><p class="sub">Diese Bereiche sind gerade ausgeblendet. Tippe an, um sie wieder anzuzeigen.</p><div class="more-grid">'+AREAS.filter(([k])=>c.hide.includes(k)).map(([k,n])=>'<button class="more-card" data-act="x-hide" data-k="'+k+'"><span class="more-icon">'+ico(k)+'</span><span class="more-copy"><b>'+n+'</b><small>Tippen zum Einblenden</small></span><span class="more-arrow">+</span></button>').join('')+'</div>':''}<img class="logofull" src="logo-voll.png" alt="LYFEEL – Everything on the next level.">`;
};

/* ---------- Kalender ---------- */
let cv=null,cd=new Date();cd.setHours(12,0,0,0);let rangeMode=false,rangeStart=null,suppressSlotClick=false;
const VIEWS=[['Tag','day'],['3 Tage','d3'],['Woche','week'],['Monat','month'],['Jahr','year']];
const mins=t=>+t.slice(0,2)*60+ +t.slice(3,5);
const endT=e=>{const m=mins(e.time)+(e.dur||60);return pad(Math.floor(m/60)%24)+':'+pad(m%60)};
const mrow=e=>e.school?`<button class="row go" data-act="x-openSchool" data-id="${e.id}"><i style="background:${e.c}"></i><div><b>${esc(e.t)}</b><small>Schule · ganztägig</small></div><span class="tag">Öffnen</span></button>`:`<button class="row go" data-act="x-editEv" data-id="${e.id}"><i style="background:${e.c}"></i><div><b>${esc(e.t)}</b><small>${e.time?e.time+' – '+endT(e):'ganztägig'}${e.repeat&&e.repeat!=='none'?' · wiederholt':''}</small></div><span class="tag">Details</span></button>`;
function layout(l){
  const a=l.map(e=>({...e,m:mins(e.time)})).sort((x,y)=>x.m-y.m),cols=[];
  a.forEach(e=>{let i=cols.findIndex(en=>en<=e.m);if(i<0){i=cols.length;cols.push(0)}cols[i]=e.m+(e.dur||60);e.l=i});
  a.forEach(e=>e.k=cols.length);return a;
}
function grid(days){
  const c=cfg(),HH=48,n=days.length,ds=days.map(iso);
  let lo=c.h0,hi=c.h1;
  ds.flatMap(d=>evsOn(d)).filter(e=>e.time&&!e.school).forEach(e=>{lo=Math.min(lo,Math.floor(mins(e.time)/60));hi=Math.max(hi,Math.min(24,Math.ceil((mins(e.time)+(e.dur||60))/60)))});
  const gt=`style="grid-template-columns:34px repeat(${n},1fr)"`;
  const head=`<div class="tg-head" ${gt}><span></span>${days.map(d=>`<button class="${iso(d)===T()?'t':''}" data-act="x-day" data-d="${iso(d)}">${d.toLocaleDateString('de-DE',{weekday:'short'})}<b>${d.getDate()}</b></button>`).join('')}</div>`;
  const allday=ds.some(d=>evsOn(d).some(e=>!e.time));
  const adr=allday?`<div class="tg-head adr" ${gt}><span></span>${ds.map(d=>`<div>${evsOn(d).filter(e=>!e.time).map(e=>e.school?`<button class="ev ad" style="background:${e.c}" data-act="x-openSchool" data-id="${e.id}">${esc(e.t)}</button>`:`<button class="ev ad" style="background:${e.c}" data-act="x-editEv" data-id="${e.id}">${esc(e.t)}</button>`).join('')}</div>`).join('')}</div>`:'';
  const hrs=[];for(let h=lo;h<hi;h++)hrs.push(h);
  const labels=hrs.map(h=>`<span style="height:${HH}px">${pad(h)}</span>`).join('');
  const now=new Date(),nm=now.getHours()*60+now.getMinutes();
  const cols=ds.map(d=>{
    const evs=layout(evsOn(d).filter(e=>e.time&&!e.school));
    return `<div class="tg-col" data-act="x-slot" data-d="${d}" data-lo="${lo}" style="height:${hrs.length*HH}px;background:repeating-linear-gradient(to bottom,var(--line) 0,var(--line) 1px,transparent 1px,transparent ${HH}px)">`
    +evs.map(e=>`<button class="ev" style="top:${(e.m-lo*60)/60*HH}px;height:${Math.max(20,(e.dur||60)/60*HH-2)}px;left:${e.l*100/e.k}%;width:${100/e.k}%;background:${e.c}" data-act="x-editEv" data-id="${e.id}"><b>${esc(e.t)}</b><small>${e.time}</small></button>`).join('')
    +(d===T()&&nm>=lo*60&&nm<hi*60?`<i class="now" style="top:${(nm-lo*60)/60*HH}px"></i>`:'')+'</div>';
  }).join('');
  return head+adr+`<div class="tg"><div class="tg-labels">${labels}</div><div class="tg-cols" style="grid-template-columns:repeat(${n},1fr)">${cols}</div></div>`;
}
function monthV(){
  const y=cd.getFullYear(),m=cd.getMonth(),ws=cfg().ws,first=(new Date(y,m,1).getDay()-ws+7)%7,n=new Date(y,m+1,0).getDate(),sel=iso(cd);
  const nm=['So','Mo','Di','Mi','Do','Fr','Sa'];
  let g=[0,1,2,3,4,5,6].map(i=>`<div class="wd">${nm[(i+ws)%7]}</div>`).join('');
  for(let i=0;i<first;i++)g+='<div></div>';
  for(let d=1;d<=n;d++){
    const s=y+'-'+pad(m+1)+'-'+pad(d);
    g+=`<button class="day ${s===T()?'today':''} ${s===sel?'sel':''}" data-act="x-day" data-d="${s}">${d}<span class="dots">${evsOn(s).slice(0,3).map(e=>`<b style="background:${e.c}"></b>`).join('')}</span></button>`;
  }
  const l=evsOn(sel);
  return `<div class="grid">${g}</div><h2>${nice(sel)}</h2>`+(l.length?l.map(mrow).join(''):em('Kein Termin an diesem Tag.'))+`<button class="add" data-act="x-open">Tag öffnen</button>`;
}
function yearV(){
  const y=cd.getFullYear(),ws=cfg().ws;let h='<div class="year">';
  for(let m=0;m<12;m++){
    const first=(new Date(y,m,1).getDay()-ws+7)%7,n=new Date(y,m+1,0).getDate();let g='';
    for(let i=0;i<first;i++)g+='<i></i>';
    for(let d=1;d<=n;d++){const s=y+'-'+pad(m+1)+'-'+pad(d);g+=`<button class="${s===T()?'t':''} ${S.events.some(e=>e.d===s)?'h':''}" data-act="x-day" data-d="${s}">${d}</button>`}
    h+=`<div><button class="ymt" data-act="x-mon" data-d="${y}-${pad(m+1)}-01">${new Date(y,m,1).toLocaleDateString('de-DE',{month:'long'})}</button><div class="yg">${g}</div></div>`;
  }
  return h+'</div>';
}
views.cal=()=>{
  cv=cv||cfg().calv;
  const ws=cfg().ws,sd=addD(cd,-((cd.getDay()-ws+7)%7));
  let title,body;
  if(cv==='day'){title=cd.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});body=grid([cd])}
  else if(cv==='d3'){const e=addD(cd,2);title=cd.getDate()+'. '+cd.toLocaleDateString('de-DE',{month:'short'})+' – '+e.getDate()+'. '+e.toLocaleDateString('de-DE',{month:'short'});body=grid([cd,addD(cd,1),e])}
  else if(cv==='week'){const e=addD(sd,6);title=sd.getDate()+'. '+sd.toLocaleDateString('de-DE',{month:'short'})+' – '+e.getDate()+'. '+e.toLocaleDateString('de-DE',{month:'short'});body=grid([0,1,2,3,4,5,6].map(i=>addD(sd,i)))}
  else if(cv==='month'){title=cd.toLocaleDateString('de-DE',{month:'long',year:'numeric'});body=monthV()}
  else{title=String(cd.getFullYear());body=yearV()}
  return `<div class="mhead"><button class="arr" aria-label="Zurück" data-act="x-step" data-d="-1">‹</button><h1 style="font-size:20px;text-align:center">${esc(title)}</h1><button class="arr" aria-label="Weiter" data-act="x-step" data-d="1">›</button></div>`
  +`<div class="chips vsw">${VIEWS.map(([n,v])=>`<button class="${v===cv?'on':''}" data-act="x-cv" data-v="${v}">${n}</button>`).join('')}<button data-act="x-today">Heute</button><button class="${rangeMode?'on':''}" data-act="x-range">${rangeMode?'Zeitraum: an':'Zeitraum wählen'}</button></div>`+(rangeMode?'<p class="sub range-hint">Tippe zuerst den Starttag und danach den Endtag an.</p>':'')+body
  +`<button class="fab" aria-label="Termin hinzufügen" data-act="x-newEv" data-d="${iso(cd)}">+</button>`;
};
let ecol=COLS[0][1];
const colch=()=>`<div class="chips" id="x-cc">${COLS.map(([n,v])=>`<button class="${v===ecol?'on':''}" data-act="x-col" data-v="${v}"><span class="dot" style="background:${v}"></span>${n}</button>`).join('')}</div>`;
function evForm(e){
  e=e||{};ecol=e.c||COLS[0][1];
  const repeat=e.repeat||'none';
  open(`<h2>${e.id?'Termin bearbeiten':'Neuer Termin'}</h2><p class="form-intro">Lege Titel, Zeitraum und Wiederholung fest. Alle Details sind direkt hier erreichbar.</p><label>Titel<input id="x-t" value="${esc(e.t||'')}" autocomplete="off" placeholder="Zum Beispiel Training"></label><div class="two"><label>Von (Datum)<input type="date" id="x-d" value="${e.d||T()}"></label><label>Bis (Datum)<input type="date" id="x-endD" value="${e.endD||e.d||T()}"></label></div><div class="two"><label>Startzeit<input type="time" id="x-s" value="${e.time||''}"></label><label>Endzeit<input type="time" id="x-e" value="${e.endTime||(e.time?endT(e):'')}"></label></div><label>Wiederholen<select id="x-repeat">${[['none','Einmalig'],['daily','Täglich'],['weekly','Wöchentlich'],['monthly','Monatlich'],['yearly','Jährlich']].map(([v,n])=>`<option value="${v}" ${repeat===v?'selected':''}>${n}</option>`).join('')}</select></label><label>Wiederholen bis (optional)<input type="date" id="x-until" value="${e.until||''}"></label><label>Ort (optional)<input id="x-place" value="${esc(e.place||'')}" placeholder="Ort oder Adresse"></label><label>Notizen (optional)<textarea id="x-note" rows="3" placeholder="Weitere Informationen">${esc(e.note||'')}</textarea></label>${window.lyCalPick?lyCalPick(e):''}${colch()}<div class="btns">${e.id?`<button data-act="p-dupEv" data-id="${e.id}">Duplizieren</button><button data-act="x-delEv" data-id="${e.id}">Löschen</button>`:''}<button data-act="close">Abbrechen</button><button class="pri" data-act="x-saveEv" data-id="${e.id||''}">Speichern</button></div>`);
}

/* ---------- Startseite ---------- */
const prow=(t,s)=>`<div class="row"><div><b>${esc(t)}</b><small>${s}</small></div></div>`;
function remToday(){
  const n=new Date(),d=iso(n);
  return S.rem.filter(r=>r.rep==='once'?r.d===d:(r.d<=d&&(r.rep==='day'||new Date(r.d+'T12:00').getDay()===n.getDay()))).sort((a,b)=>a.time.localeCompare(b.time));
}
const W={
  ev:()=>{const l=evsOn(T());return sec('Termine heute',l.length?l.map(mrow).join(''):em('Heute ist nichts eingetragen.'))},
  tk:()=>{const l=S.tasks.filter(t=>!t.done&&t.d&&t.d<=T());return sec('Aufgaben',l.length?l.map(taskRow).join(''):em('Nichts fällig oder überfällig.'))},
  rem:()=>{const l=remToday();return l.length?sec('Erinnerungen',l.map(r=>prow(r.t,r.time)).join('')):''},
  sc:()=>{const w=iso(addD(new Date(),7)),l=S.school.filter(x=>!x.done&&x.d&&x.d<=w).sort((a,b)=>a.d.localeCompare(b.d));return l.length?sec('Schule in 7 Tagen',l.map(schRow).join('')):''},
  bu:()=>{const b=bud();if(!b.length)return '';const sp=spent(fm0());return sec('Budgets',b.map(x=>barRow(x.k,sp[x.k]||0,x.l)).join(''))},
  fo:()=>sec('Fokus',prow(S.focus.filter(x=>x.d===T()).reduce((s,x)=>s+x.min,0)+' Minuten heute','')),
  wk:()=>sec('Diese Woche',[0,1,2,3,4,5,6].map(i=>{const d=addD(new Date(),i),n=evsOn(iso(d)).length;return prow(d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'short'}),n?n+(n>1?' Termine':' Termin'):'frei')}).join(''))
};
views.today=()=>`<h1>Heute</h1><p class="sub">${nice(T())}</p>`+cfg().dash.map(k=>W[k]?W[k]():'').join('')+`<button class="add" data-act="go" data-v="set">Startseite anpassen</button><button class="fab" aria-label="Termin hinzufügen" data-act="x-newEv" data-d="${T()}">+</button>`;

/* ---------- Schule: Profil, Fächer, Noten und Termine ---------- */
let schoolTab='overview',schoolSetupShown=false,schoolPendingKind='';const SUBJ_SUGG=['Mathe','Deutsch','Englisch','Französisch','Latein','Spanisch','Biologie','Chemie','Physik','Geschichte','Geografie','Sozialkunde','Ethik','Religion','Kunst','Musik','Sport','Informatik','Wirtschaft','Technik'];const subjChips=(sel,skip)=>'<div class="chips ob-chips subj-sugg">'+SUBJ_SUGG.filter(n=>!(skip||[]).some(x=>x.toLowerCase()===n.toLowerCase())).map(n=>{const on=(sel||[]).some(x=>x.toLowerCase()===n.toLowerCase());return '<button type="button" class="'+(on?'on':'')+'" data-act="z-subj-tog" data-v="'+n+'">'+(on?'✓ ':'')+n+'</button>'}).join('')+'</div>';const subjChosen=()=>[...document.querySelectorAll('.subj-sugg button.on')].map(x=>x.dataset.v);
const schoolProfile=()=>S.schoolProfile||{name:'',grade:'',subjects:[]};
const ensureSchoolProfile=()=>S.schoolProfile||(S.schoolProfile={name:'',grade:'',subjects:[]});
const schoolSubjects=()=>{const p=ensureSchoolProfile();return p.subjects||(p.subjects=[])};
const schoolGrades=()=>S.grades||(S.grades=[]);
const gradeAvg=list=>list.length?list.reduce((a,x)=>a+Number(x.grade||0)*Number(x.weight||1),0)/list.reduce((a,x)=>a+Number(x.weight||1),0):null;
const gradeText=n=>n==null?'–':n.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:2});
const subjPick=(id,sel)=>{const l=schoolSubjects();return `<label style="margin-top:14px">Fach (antippen oder neu eintippen)</label>${l.length?`<div class="chips subj-pick">${l.map(x=>`<button type="button" class="${x===sel?'on':''}" data-act="z-pick" data-for="${id}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}<input id="${id}" value="${esc(sel||'')}" placeholder="Neues Fach eintippen" autocomplete="off" style="margin-top:8px">`};
const canonSubj=n=>schoolSubjects().find(x=>x.toLowerCase()===n.toLowerCase())||n;
const subjectOptions=selected=>schoolSubjects().map(x=>`<option value="${esc(x)}" ${x===selected?'selected':''}>${esc(x)}</option>`).join('');
function schoolSetupHtml(){const p=schoolProfile();return `<h2>Dein Schulbereich</h2><p class="dialog-intro">Einmal kurz einrichten. Danach kennt LYFEEL deine Fächer und kann Noten sowie Klassenarbeiten passend sortieren.</p><label>Wie heißt du?<input id="z-name" value="${esc(p.name||'')}" placeholder="Dein Vorname" autocomplete="given-name"></label><label>Klasse / Jahrgang<input id="z-grade" value="${esc(p.grade||'')}" placeholder="Zum Beispiel 7b"></label><h3 style="margin-top:16px">Welche Fächer hast du? Tippe alle an.</h3>${subjChips(p.subjects||[])}<label>Weitere Fächer (mit Kommas trennen)<textarea id="z-subjects" rows="2" placeholder="z. B. Astronomie, Darstellendes Spiel">${esc((p.subjects||[]).filter(x=>!SUBJ_SUGG.some(n=>n.toLowerCase()===x.toLowerCase())).join(', '))}</textarea></label><p class="sub" style="font-size:12px;margin-top:8px">Du kannst die Fächer später jederzeit ändern.</p><div class="btns"><button data-act="close">Später</button><button class="pri" data-act="z-school-profile-save">Speichern</button></div>`}
function showSchoolSetup(){schoolSetupShown=true;open(schoolSetupHtml())}
function schoolHeader(){const p=schoolProfile(),g=schoolGrades(),avg=gradeAvg(g),up=S.school.filter(x=>!x.done&&x.d&&x.d>=T()).length;return `<div class="school-hero"><div class="school-greeting">DEIN SCHULBEREICH</div><div class="school-title">${esc(p.name||'Mein Schulplan')}${p.grade?' · '+esc(p.grade):''}</div><p class="sub">${p.subjects.length} Fächer · Alles für Schule an einem Ort</p><div class="school-stats"><div class="school-stat"><b>${gradeText(avg)}</b><small>Notenschnitt</small></div><div class="school-stat"><b>${up}</b><small>Anstehend</small></div><div class="school-stat"><b>${g.length}</b><small>Noten</small></div></div></div>`}
function schoolItemRow(x){const done=x.done?' done':'';return `<div class="row school-row${done}"><button class="chk" aria-label="Erledigt umschalten" data-act="togS" data-id="${x.id}">${x.done?'✓':''}</button><div><b>${esc(x.f||'Allgemein')}: ${esc(x.t)}</b><small>${esc(x.k||'Aufgabe')}${x.d?' · '+nice(x.d):' · ohne Datum'}</small></div><span class="kind-pill">${x.done?'Erledigt':(x.d&&x.d<T()?'Überfällig':x.k||'Offen')}</span><button class="x" aria-label="Eintrag löschen" data-act="delS" data-id="${x.id}">×</button></div>`}
function schoolGradeRow(g){return `<div class="row"><div><b>${esc(g.subject)} · ${esc(g.title||g.kind||'Note')}</b><small>${g.d?nice(g.d):'Ohne Datum'}${g.weight&&g.weight!==1?' · Gewicht '+g.weight+'×':''}</small></div><span class="grade-number">${gradeText(Number(g.grade))}</span><button class="x" aria-label="Note löschen" data-act="z-grade-del" data-id="${g.id}">×</button></div>`}
function schoolQuickActions(){return `<div class="school-actions"><button class="school-action" data-act="z-school-new" data-kind="Hausaufgabe"><span class="plus">＋</span><span><b>Hausaufgabe</b><small>Aufgabe und Abgabe eintragen</small></span></button><button class="school-action" data-act="z-school-new" data-kind="Klassenarbeit"><span class="plus">＋</span><span><b>Klassenarbeit</b><small>Arbeit mit Datum planen</small></span></button><button class="school-action" data-act="z-school-new" data-kind="Test"><span class="plus">＋</span><span><b>Test / Prüfung</b><small>Lerntermin vormerken</small></span></button><button class="school-action" data-act="z-school-grade"><span class="plus">＋</span><span><b>Note eintragen</b><small>Notenübersicht aktualisieren</small></span></button></div>`}
function schoolTaskForm(kind){kind=kind||'Hausaufgabe';const p=schoolProfile();open(`<h2>${kind} eintragen</h2><p class="dialog-intro">Der Eintrag erscheint auch auf Home und am Datum im Kalender.</p>${subjPick('z-subject','')}<label>${kind==='Hausaufgabe'?'Was musst du machen?':'Thema / Beschreibung'}<input id="z-title" placeholder="Zum Beispiel Kapitel 4 lernen" autocomplete="off"></label><label>${kind==='Hausaufgabe'?'Abgabe bis':'Termin am'}<input id="z-date" type="date" value="${T()}"></label><label>Notiz (optional)<textarea id="z-note" rows="3" placeholder="Seiten, Themen oder weitere Infos"></textarea></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="z-school-save" data-kind="${kind}">Speichern</button></div>`)}
function schoolGradeForm(){const p=schoolProfile();open(`<h2>Neue Note</h2><p class="dialog-intro">Trage die Note ein. LYFEEL berechnet daraus deinen Durchschnitt.</p>${subjPick('z-grade-subject','')}<label>Wofür ist die Note?<input id="z-grade-title" placeholder="Zum Beispiel Vokabeltest"></label><div class="two"><label>Note (1–6)<input id="z-grade-value" type="number" min="1" max="6" step="0.1" inputmode="decimal" placeholder="2"></label><label>Datum<input id="z-grade-date" type="date" value="${T()}"></label></div><label>Gewichtung<select id="z-grade-weight"><option value="1">Normal (1×)</option><option value="2">Doppelt (2×)</option><option value="0.5">Halb (0,5×)</option></select></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="z-grade-save">Note speichern</button></div>`)}
function schoolSubjectForm(){open(`<h2>Fächer hinzufügen</h2><p class="dialog-intro">Tippe alle Fächer an, die du hast.</p>${subjChips([],schoolSubjects())}<label>Anderes Fach<input id="z-new-subject" placeholder="Zum Beispiel Astronomie" autocomplete="off"></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="z-subject-save">Hinzufügen</button></div>`)}
function schoolMenuForm(){open(`<h2>Was möchtest du eintragen?</h2><p class="dialog-intro">Direkt hinzufügen – ohne dich durch Untermenüs zu klicken.</p><div class="school-actions">${[['Hausaufgabe','Hausaufgabe'],['Klassenarbeit','Klassenarbeit'],['Test / Prüfung','Test'],['Note','Note']].map(([n,k])=>`<button class="school-action" data-act="${k==='Note'?'z-school-grade':'z-school-new'}" data-kind="${k}"><span class="plus">＋</span><b>${n}</b></button>`).join('')}</div><div class="btns"><button data-act="close">Schließen</button></div>`)}
views.school=()=>{
  const p=schoolProfile(),subjects=p.subjects||[],grades=schoolGrades();
  const tabs=[['overview','Übersicht'],['grades','Noten'],['schedule','Termine'],['subjects','Fächer']];
  let body='';
  if(schoolTab==='overview'){
    const next=[...S.school].filter(x=>!x.done).sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999'));
    const recent=[...grades].sort((a,b)=>(b.d||'').localeCompare(a.d||'')).slice(0,4);
    body=schoolQuickActions()+(window.lyfeelTimetableHtml?window.lyfeelTimetableHtml():'')+`<h2>Nächste Aufgaben und Arbeiten</h2>`+(next.length?next.slice(0,8).map(schoolItemRow).join(''):'<p class="empty">Noch nichts geplant. Nutze das Plus, um eine Hausaufgabe oder Klassenarbeit einzutragen.</p>')+`<h2>Zuletzt eingetragene Noten</h2>`+(recent.length?recent.map(schoolGradeRow).join(''):'<p class="empty">Noch keine Noten eingetragen.</p>');
  }else if(schoolTab==='grades'){
    const avg=gradeAvg(grades),by=subjects.map(sub=>({sub,list:grades.filter(g=>g.subject.toLowerCase()===sub.toLowerCase())}));
    body=`<div class="school-hero"><div class="school-greeting">NOTENÜBERSICHT</div><div class="school-title">Durchschnitt: ${gradeText(avg)}</div><p class="sub">${grades.length} eingetragene Noten · Gewichtete Berechnung möglich</p></div><button class="add pri" data-act="z-school-grade">＋ Note eintragen</button>`+by.filter(x=>x.list.length).map(x=>`<h2>${esc(x.sub)} · ${gradeText(gradeAvg(x.list))}</h2>${x.list.map(schoolGradeRow).join('')}`).join('')+(grades.length?'':'<p class="empty">Hier erscheinen deine Noten, sobald du sie eingetragen hast.</p>');
  }else if(schoolTab==='schedule'){
    const l=[...S.school].sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999'));
    body=schoolQuickActions()+`<h2>Alle Hausaufgaben, Klassenarbeiten und Tests</h2>`+(l.length?l.map(schoolItemRow).join(''):'<p class="empty">Noch keine Schuleinträge vorhanden.</p>');
  }else{
    body=`<button class="add pri" data-act="z-subject-add">＋ Fach hinzufügen</button><button class="add" data-act="z-school-profile">Profil bearbeiten</button><div class="subject-grid" style="margin-top:12px">`+(subjects.length?subjects.map(sub=>{const n=grades.filter(g=>g.subject.toLowerCase()===sub.toLowerCase()).length,avg=gradeAvg(grades.filter(g=>g.subject.toLowerCase()===sub.toLowerCase()));return `<div class="subject-card"><b>${esc(sub)}</b><small>${n} ${n===1?'Note':'Noten'}${avg===null?'':' · Schnitt '+gradeText(avg)}</small><button class="tag" data-act="z-subject-del" data-n="${esc(sub)}" style="margin-top:8px">Entfernen</button></div>`}).join(''):'<p class="empty">Noch keine Fächer gespeichert. Füge hier deine Schulfächer hinzu.</p>')+`</div>`;
  }
  return back('Schule')+schoolHeader()+`<div class="chips school-tabs">${tabs.map(([k,n])=>`<button class="${schoolTab===k?'on':''}" data-act="z-school-tab" data-tab="${k}">${n}</button>`).join('')}</div>`+body+`<button class="fab" aria-label="Schuleintrag hinzufügen" data-act="z-school-menu">＋</button>`;
};

/* ---------- Finanzen mit Budgets ---------- */
const CATS=['Essen','Wohnen','Freizeit','Mobilität','Schule','Sonstiges'];
const bud=()=>S.budgets||(S.budgets=[]);
const fm0=()=>fm;
let fm=T().slice(0,7),pickArt='out';
const catOf=x=>x.k||'Sonstiges';
function spent(mo){const o={};S.money.filter(x=>x.a<0&&x.d.startsWith(mo)).forEach(x=>o[catOf(x)]=(o[catOf(x)]||0)-x.a);return o}
const barRow=(n,sp,lim,act,id)=>`<div class="row"${act?` data-act="${act}" data-id="${id}" style="cursor:pointer"`:''}><div><b>${esc(n)}</b><small>${eur(sp)}${lim?' von '+eur(lim):''}</small>${lim?`<div class="bar ${sp>lim?'over':''}"><i style="width:${Math.min(100,sp/lim*100)}%"></i></div>`:''}</div></div>`;
const dl=()=>`<datalist id="x-cats">${[...new Set([...CATS,...bud().map(b=>b.k),...S.money.map(catOf)])].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`;
views.money=()=>{
  const mm=S.money.filter(x=>x.d.startsWith(fm)),inn=mm.filter(x=>x.a>0).reduce((s,x)=>s+x.a,0),out=mm.filter(x=>x.a<0).reduce((s,x)=>s-x.a,0),sp=spent(fm);
  const label=new Date(fm+'-01T12:00').toLocaleDateString('de-DE',{month:'long',year:'numeric'});
  const withB=new Set(bud().map(b=>b.k));
  const l=[...mm].sort((a,b)=>b.d.localeCompare(a.d));
  return back('Finanzen')+`<div class="mhead"><button class="arr" aria-label="Voriger Monat" data-act="x-fm" data-d="-1">‹</button><h1 style="font-size:20px">${label}</h1><button class="arr" aria-label="Nächster Monat" data-act="x-fm" data-d="1">›</button></div>`
  +`<div class="sum"><div><small>Einnahmen</small><b>${eur(inn)}</b></div><div><small>Ausgaben</small><b>${eur(out)}</b></div><div><small>Bilanz</small><b>${eur(inn-out)}</b></div></div>`
  +sec('Budgets pro Monat',(bud().length?bud().map(b=>barRow(b.k,sp[b.k]||0,b.l,'x-editB',b.id)).join(''):em('Noch kein Budget. Lege eines für eine Kategorie fest.'))+'<button class="add" data-act="x-newB">Budget hinzufügen</button>')
  +(Object.keys(sp).filter(k=>!withB.has(k)).length?sec('Ausgaben ohne Budget',Object.entries(sp).filter(([k])=>!withB.has(k)).map(([k,v])=>barRow(k,v,0)).join('')):'')
  +sec('Einträge',l.length?l.map(x=>`<div class="row"><div><b>${esc(x.t)}</b><small>${catOf(x)} · ${new Date(x.d+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'short'})}</small></div><span class="${x.a>0?'pos':''}">${x.a>0?'+':'−'}${eur(Math.abs(x.a))}</span><button class="x" aria-label="Eintrag löschen" data-act="delM" data-id="${x.id}">×</button></div>`).join(''):em('In diesem Monat noch nichts eingetragen.'))
  +'<button class="add" data-act="x-newM">Eintrag hinzufügen</button>';
};

/* ---------- Einstellungen ---------- */
const row=(t,r='')=>`<div class="row"><div><b>${t}</b></div>${r}</div>`;
const mv=(l,i)=>`<button class="x" aria-label="Nach oben" data-act="x-mv" data-l="${l}" data-id="${i}" data-d="-1">↑</button><button class="x" aria-label="Nach unten" data-act="x-mv" data-l="${l}" data-id="${i}" data-d="1">↓</button><button class="x" aria-label="Entfernen" data-act="x-rm" data-l="${l}" data-id="${i}">×</button>`;
const ch=(k,list,cur)=>`<div class="chips">${list.map(([n,v])=>`<button class="${v==cur?'on':''}" data-act="x-opt" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
views.set=()=>{
  const c=cfg();
  const free=(l,items)=>items.length?`<div class="chips">${items.map(([k,n])=>`<button data-act="x-ad" data-l="${l}" data-k="${k}">+ ${n}</button>`).join('')}</div>`:'';
  return back('Einstellungen')
  +sec('Darstellung',ch('theme',[['Automatisch','auto'],['Hell','light'],['Dunkel','dark']],c.theme)+'<p class="sub color-intro">Farbwelt – verändert Hintergrund, Karten, Texte und Akzentfarben in der ganzen App.</p>'+`<div class="palette-grid">${Object.entries(PALETTES).map(([k,p])=>`<button class="palette-choice ${c.palette===k?'on':''}" data-act="x-opt" data-k="palette" data-v="${k}"><i style="background:${(p.light)[0]}"><b style="background:${(p.light)[5]}"></b></i><span>${p.name}</span></button>`).join('')}</div>`+'<p class="sub" style="margin-top:16px">Schriftgröße</p>'+ch('fs',[['Klein',15],['Normal',16],['Groß',18]],c.fs))
  +sec('Untere Leiste (bis zu 5, „Mehr“ bleibt immer)',c.nav.map((k,i)=>row(NAME[k],mv('nav',i))).join('')+(c.nav.length<5?free('nav',AREAS.filter(([k])=>!c.nav.includes(k)&&!c.hide.includes(k))):''))
  +sec('Bereiche ein- und ausblenden',AREAS.filter(([k])=>!['today','cal'].includes(k)).map(([k,n])=>row(n,`<button class="tag ${c.hide.includes(k)?'':'hi'}" data-act="x-hide" data-k="${k}">${c.hide.includes(k)?'Ausgeblendet':'Sichtbar'}</button>`)).join(''))
  +sec('Home','<p class="sub">Widgets, Größen und Layouts änderst du direkt auf Home über „Bearbeiten“.</p><button class="add" data-act="h-gohome">Home bearbeiten</button>')
  +sec('Kalender','<p class="sub">Startansicht</p>'+ch('calv',VIEWS.map(([n,v])=>[n,v]),c.calv)+'<p class="sub" style="margin-top:12px">Woche beginnt am</p>'+ch('ws',[['Montag',1],['Sonntag',0]],c.ws)+'<p class="sub" style="margin-top:12px">Stundenansicht von … Uhr</p>'+ch('h0',[0,5,6,7,8,9].map(h=>[h,h]),c.h0)+'<p class="sub" style="margin-top:12px">… bis … Uhr</p>'+ch('h1',[18,20,21,22,24].map(h=>[h,h]),c.h1)+(window.lyCalSettings?lyCalSettings():''))
  +sec('Backup und Daten',`<p class="sub">${c.lastBackup?'Letztes Backup: '+nice(c.lastBackup):'Noch kein Backup gemacht.'}</p><button class="add" data-act="x-exp">Backup herunterladen</button><label class="add" style="color:var(--fg);font-size:inherit;cursor:pointer">Backup wiederherstellen<input type="file" id="x-file" accept=".json,application/json" style="display:none"></label><h3 class="st-sub">Einrichten</h3><button class="add" data-act="cal-setup">Kalender einrichten</button><h3 class="st-sub st-danger">Vorsicht</h3><button class="add" data-act="wipe">Alle Daten löschen</button>`);
};

/* ---------- Klicks ---------- */
let pending=null;
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="x-"]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,d=b.dataset,v=s=>(($(s)||{}).value||'').trim(),c=cfg();
  const step=n=>{if(cv==='month')cd.setMonth(cd.getMonth()+n,1);else if(cv==='year')cd.setFullYear(cd.getFullYear()+n);else cd=addD(cd,n*(cv==='day'?1:cv==='d3'?3:7))};
  if(a==='x-step'){step(+d.d);render()}
  else if(a==='x-cv'){cv=d.v;rangeMode=false;rangeStart=null;render()}
  else if(a==='x-range'){rangeMode=!rangeMode;rangeStart=null;cv='month';render()}
  else if(a==='x-openSchool'){view='school';schoolTab='schedule';render()}
  else if(a==='x-today'){cd=new Date();cd.setHours(12,0,0,0);rangeMode=false;rangeStart=null;render()}
  else if(a==='x-day'){if(cv==='month'&&rangeMode){if(!rangeStart){rangeStart=d.d;cd=new Date(d.d+'T12:00');render();return}const start=rangeStart<d.d?rangeStart:d.d,end=rangeStart<d.d?d.d:rangeStart;rangeStart=null;rangeMode=false;evForm({d:start,endD:end});return}cd=new Date(d.d+'T12:00');cv='day';render()}
  else if(a==='x-open'){cv='day';render()}
  else if(a==='x-mon'){cv='month';cd=new Date(d.d+'T12:00');render()}
  else if(a==='x-slot'){if(suppressSlotClick){suppressSlotClick=false;return}if(e.target!==b)return;const y=e.clientY-b.getBoundingClientRect().top,m=Math.max(0,Math.min(23*60,Math.round(y/48*2)*30)),h=Math.floor(+d.lo+m/60),mi=m%60;evForm({d:d.d,time:pad(h)+':'+pad(mi),dur:60})}
  else if(a==='x-newEv')evForm({d:d.d});
  else if(a==='x-editEv'){const z=S.events.find(q=>q.id===id);if(z)evForm(z);else if(window.openBday)openBday(id)}
  else if(a==='x-col'){ecol=d.v;$('#x-cc').outerHTML=colch()}
  else if(a==='x-saveEv'){
    const t=v('#x-t'),dd=v('#x-d'),endD=v('#x-endD')||dd,s=v('#x-s'),en=v('#x-e'),repeat=v('#x-repeat')||'none',until=v('#x-until');if(!t||!dd){$(t?'#x-d':'#x-t').focus();return}if(endD<dd){$('#x-endD').focus();return}if(until&&until<dd){$('#x-until').focus();return}if(s&&en&&mins(en)<=mins(s)){ $('#x-e').focus();return }
    let dur=s&&en?mins(en)-mins(s):s?60:0;const o={t,d:dd,endD:endD===dd?'':endD,time:s,dur,endTime:en,repeat,until,place:v('#x-place'),note:v('#x-note'),c:ecol,cal:window.lyCalVal?lyCalVal():''},x=S.events.find(z=>z.id===id);
    if(x)Object.assign(x,o);else S.events.push({id:uid(),...o});
    save();cd=new Date(dd+'T12:00');dlg.close();render();
  }
  else if(a==='x-delEv'){S.events=S.events.filter(z=>z.id!==id);save();dlg.close();render()}
  /* Einstellungen */
  else if(a==='x-opt'){let val=d.v;if(/^-?\d+$/.test(val))val=+val;put({[d.k]:val});if(d.k==='calv')cv=null;render()}
  else if(a==='x-mv'){const l=[...c[d.l]],i=+id,j=i+ +d.d;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];put({[d.l]:l});buildNav();render()}
  else if(a==='x-rm'){const l=[...c[d.l]];l.splice(+id,1);put({[d.l]:l});buildNav();render()}
  else if(a==='x-ad'){const l=[...c[d.l]];if(d.l==='nav'&&l.length>=5)return;l.push(d.k);put({[d.l]:l});buildNav();render()}
  else if(a==='x-hide'){const h=c.hide.includes(d.k)?c.hide.filter(z=>z!==d.k):[...c.hide,d.k];put({hide:h,nav:c.nav.filter(z=>!h.includes(z))});buildNav();render()}
  else if(a==='x-exp'){
    put({lastBackup:T()});
    const u=URL.createObjectURL(new Blob([JSON.stringify({app:'LYFEEL',version:1,exportiert:new Date().toISOString(),daten:S},null,2)],{type:'application/json'})),l=document.createElement('a');
    l.href=u;l.download='lyfeel-backup-'+T()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),4000);render();
  }
  else if(a==='x-impok'){S={...EMPTY(),...pending};pending=null;save();applyLook();buildNav();dlg.close();cv=null;render()}
  /* Finanzen */
  else if(a==='x-fm'){const n=new Date(fm+'-01T12:00');n.setMonth(n.getMonth()+ +d.d);fm=iso(n).slice(0,7);render()}
  else if(a==='x-newM'){pickArt='out';open('<h2>Neuer Eintrag</h2><label>Wofür?<input id="x-mt" autocomplete="off"></label><label>Betrag in Euro<input id="x-ma" type="number" inputmode="decimal" step="0.01" min="0"></label><label>Kategorie<input id="x-mk" list="x-cats" autocomplete="off" placeholder="zum Beispiel Essen"></label>'+dl()+'<label>Datum<input type="date" id="x-md" value="'+T()+'"></label><div id="x-ac">'+chips([['Ausgabe','out'],['Einnahme','in']],pickArt,'x-art')+'</div>'+btns('x-saveM'));$('#x-mt').focus()}
  else if(a==='x-art'){pickArt=d.v;$('#x-ac').innerHTML=chips([['Ausgabe','out'],['Einnahme','in']],pickArt,'x-art')}
  else if(a==='x-saveM'){const t=v('#x-mt'),am=parseFloat($('#x-ma').value);if(!t||!(am>0)){$(t?'#x-ma':'#x-mt').focus();return}
    const dd=v('#x-md')||T();S.money.push({id:uid(),t,k:v('#x-mk')||'Sonstiges',d:dd,a:pickArt==='out'?-am:am});save();fm=dd.slice(0,7);dlg.close();render()}
  else if(a==='x-newB'||a==='x-editB'){const x=bud().find(z=>z.id===id)||{k:'',l:''};
    open(`<h2>${id?'Budget ändern':'Neues Budget'}</h2><label>Kategorie<input id="x-bk" list="x-cats" value="${esc(x.k)}" autocomplete="off"></label>${dl()}<label>Limit pro Monat in Euro<input id="x-bl" type="number" inputmode="decimal" min="1" step="1" value="${x.l}"></label><div class="btns">${id?`<button data-act="x-delB" data-id="${id}">Löschen</button>`:''}<button data-act="close">Abbrechen</button><button class="pri" data-act="x-saveB" data-id="${id||''}">Speichern</button></div>`)}
  else if(a==='x-saveB'){const k=v('#x-bk'),l=parseFloat($('#x-bl').value);if(!k||!(l>0)){$(k?'#x-bl':'#x-bk').focus();return}
    const x=bud().find(z=>z.id===id)||bud().find(z=>z.k===k);if(x){x.k=k;x.l=l}else bud().push({id:uid(),k,l});save();dlg.close();render()}
  else if(a==='x-delB'){S.budgets=bud().filter(z=>z.id!==id);save();dlg.close();render()}
});
document.addEventListener('change',e=>{
  if(e.target.id!=='x-file'||!e.target.files[0])return;
  const f=e.target.files[0];e.target.value='';
  f.text().then(t=>{
    const j=JSON.parse(t),data=j&&(j.daten||j.data||j);
    if(!data||typeof data!=='object'||Array.isArray(data))throw 0;
    pending=data;
    open('<h2>Backup wiederherstellen?</h2><p class="sub">Alle Daten auf diesem Gerät werden durch das Backup ersetzt. Das lässt sich nicht rückgängig machen.</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="x-impok">Ja, wiederherstellen</button></div>');
  }).catch(()=>open('<h2>Das hat nicht geklappt</h2><p class="sub">Diese Datei ist kein LYFEEL-Backup.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>'));
});

/* Kalender-Zeitblock per Ziehen auswählen: Start und Ende werden übernommen. */
let slotDrag=null;
document.addEventListener('pointerdown',e=>{const col=e.target.closest?.('.tg-col[data-act="x-slot"]');if(!col||e.target!==col||e.button!==0)return;slotDrag={col,y:e.clientY,day:col.dataset.d,lo:+col.dataset.lo};try{col.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointerup',e=>{if(!slotDrag)return;const x=slotDrag;slotDrag=null;if(!x.col.isConnected||e.target.closest?.('.tg-col')!==x.col||Math.abs(e.clientY-x.y)<14)return;const rect=x.col.getBoundingClientRect(),toMin=y=>Math.max(0,Math.min(23*60,Math.round((y-rect.top)/48*2)*30));let a=toMin(x.y),b=toMin(e.clientY);if(b<a)[a,b]=[b,a];let start=x.lo*60+a,end=x.lo*60+b;if(end-start<30)end=start+60;start=Math.min(start,23*60);end=Math.min(end,23*60+59);const tm=m=>pad(Math.floor(m/60))+':'+pad(m%60);suppressSlotClick=true;setTimeout(()=>{suppressSlotClick=false},250);evForm({d:x.day,time:tm(start),endTime:tm(end),dur:end-start});});

/* Schule: Einrichtung wird beim ersten Öffnen angezeigt; alles bleibt lokal gespeichert. */
const renderBeforeSchool=render;
render=()=>{renderBeforeSchool();if(view==='school'&&!S.schoolProfile&&!schoolSetupShown){showSchoolSetup()}};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="z-"]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,v=s=>(($(s)||{}).value||'').trim();
  if(a==='z-school-profile-save'){const name=v('#z-name'),grade=v('#z-grade'),subjects=[...new Set([...subjChosen(),...v('#z-subjects').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean)])];if(!name){$('#z-name').focus();return}if(!subjects.length){$('#z-subjects').focus();return}S.schoolProfile={name,grade,subjects};save();dlg.close();schoolSetupShown=true;schoolTab='overview';const pending=schoolPendingKind;schoolPendingKind='';render();if(pending==='Note')schoolGradeForm();else if(pending==='__menu')schoolMenuForm();else if(pending)schoolTaskForm(pending)}
  else if(a==='z-school-profile'){showSchoolSetup()}
  else if(a==='z-school-tab'){schoolTab=b.dataset.tab||'overview';render()}
  else if(a==='z-school-menu'){if(!S.schoolProfile){schoolPendingKind='__menu';showSchoolSetup();return}schoolMenuForm()}
  else if(a==='z-school-new'){const k=b.dataset.kind||'Hausaufgabe';if(!S.schoolProfile){schoolPendingKind=k;showSchoolSetup();return}dlg.close();schoolTaskForm(k)}
  else if(a==='z-school-grade'){if(!S.schoolProfile){schoolPendingKind='Note';showSchoolSetup();return}schoolGradeForm()}
  else if(a==='z-school-homework'||a==='z-school-classwork'||a==='z-school-test'){const k=a==='z-school-homework'?'Hausaufgabe':a==='z-school-classwork'?'Klassenarbeit':'Test';if(!S.schoolProfile){schoolPendingKind=k;showSchoolSetup();return}schoolTaskForm(k)}
  else if(a==='z-school-save'){const f=canonSubj(v('#z-subject')),t=v('#z-title'),d=v('#z-date'),k=b.dataset.kind||'Hausaufgabe';if(!f||!t){$(f?'#z-title':'#z-subject').focus();return}const id=uid();S.school.push({id,f,t,k,d,done:false,note:v('#z-note')});if(!schoolSubjects().some(x=>x.toLowerCase()===f.toLowerCase()))schoolSubjects().push(f);save();dlg.close();schoolTab='schedule';render()}
  else if(a==='z-school-grade'){schoolGradeForm()}
  else if(a==='z-grade-save'){const subject=canonSubj(v('#z-grade-subject')),title=v('#z-grade-title'),grade=Number($('#z-grade-value').value),d=v('#z-grade-date')||T(),weight=Number($('#z-grade-weight').value)||1;if(!subject){$('#z-grade-subject').focus();return}if(!(grade>=1&&grade<=6)){ $('#z-grade-value').focus();return }schoolGrades().push({id:uid(),subject,title,grade,d,weight,kind:'Note'});if(!schoolSubjects().some(x=>x.toLowerCase()===subject.toLowerCase()))schoolSubjects().push(subject);save();dlg.close();schoolTab='grades';render()}
  else if(a==='z-grade-del'){S.grades=schoolGrades().filter(x=>x.id!==id);save();render()}
  else if(a==='z-pick'){const i=$('#'+b.dataset.for);i.value=b.dataset.v;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}
  else if(a==='z-subject-del'){const n=b.dataset.n;S.schoolProfile.subjects=schoolSubjects().filter(x=>x!==n);save();render()}
  else if(a==='z-subj-tog'){const on=!b.classList.contains('on');b.classList.toggle('on',on);b.textContent=(on?'✓ ':'')+b.dataset.v}else if(a==='z-subject-add')schoolSubjectForm()
  else if(a==='z-subject-save'){const nm=v('#z-new-subject'),all=[...subjChosen(),...(nm?[nm]:[])];if(!all.length){$('#z-new-subject').focus();return}all.forEach(name=>{if(!schoolSubjects().some(x=>x.toLowerCase()===name.toLowerCase()))schoolSubjects().push(name)});save();dlg.close();schoolTab='subjects';render()}
  else if(a==='z-openSchool'){view='school';schoolTab='schedule';render()}
});

applyLook();buildNav();render();

/* ---------- Link, der das Termin-Formular ausgefüllt öffnet ----------
   /?neu=1&titel=…&datum=JJJJ-MM-TT&von=HH:MM&bis=HH:MM
   Öffnet nur evForm und speichert nie von selbst. Die Werte warten in sessionStorage (nur dieser Tab, höchstens 1 Stunde),
   damit sie Anmeldung, Ersteinrichtung und das Neuladen danach überstehen. */
(()=>{
  const SK='ly.neu',MAX=36e5;let raw=null;
  const okD=x=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const t=new Date(x+'T12:00');return !isNaN(t)&&iso(t)===x};
  const okT=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
  /* prüft immer alles, auch was aus sessionStorage kommt */
  const clean=o=>{const g=k=>typeof o[k]==='string'?o[k]:'',e={};
    const t=[...g('titel').replace(/[\u0000-\u001f\u007f]+/g,' ').trim()].slice(0,120).join('');if(t)e.t=t;
    if(okD(g('datum')))e.d=g('datum');
    if(okT(g('von'))){e.time=g('von');if(okT(g('bis'))&&mins(g('bis'))>mins(e.time))e.endTime=g('bis');else if(mins(e.time)>=1380&&e.time<'23:59')e.endTime='23:59'}
    return e};
  try{const p=new URLSearchParams(location.search);
    if(p.get('neu')==='1'){raw={at:Date.now()};['titel','datum','von','bis'].forEach(k=>{raw[k]=(p.get(k)||'').slice(0,1000)});
      const go=p.get('go');history.replaceState(null,'',location.pathname+(go?'?go='+encodeURIComponent(go):'')+location.hash);
      try{sessionStorage.setItem(SK,JSON.stringify(raw))}catch(e){}}
    else raw=JSON.parse(sessionStorage.getItem(SK)||'null')}catch(e){}
  const drop=()=>{raw=null;try{sessionStorage.removeItem(SK)}catch(e){}};
  const fresh=()=>raw&&Date.now()-raw.at<MAX;
  if(!fresh()){drop();return}
  /* erst zeigen, wenn die Anmeldung fertig ist (#gate weg) und kein anderes Fenster offen ist */
  const mo=new MutationObserver(()=>later()),later=()=>setTimeout(show,0);
  let since=0;
  function show(){
    if(!raw||document.getElementById('gate')||dlg.open)return;
    /* kurz auf die Familie warten (höchstens 1,5 s), sonst fehlt „Mit der Familie teilen“ */
    const L=window.lyFam;since=since||Date.now();
    if(L&&!(L.on()&&L.members().length)&&Date.now()-since<1500){setTimeout(show,100);return}
    const e=fresh()?clean(raw):null;mo.disconnect();dlg.removeEventListener('close',later);drop();
    if(e)evForm(e)}
  mo.observe(document.body,{childList:true});dlg.addEventListener('close',later);later();
})();
})();
