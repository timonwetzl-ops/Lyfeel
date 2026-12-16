(()=>{
/* Designsystem nachladen (zuletzt, damit es Vorrang hat) */
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='design.css';document.head.appendChild(lk);
dlg.addEventListener('close',()=>{dlg.className=''});

const T=()=>iso(new Date());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const hm=()=>{const n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes())};
const mins=t=>+t.slice(0,2)*60+ +t.slice(3,5);
const short=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'short'});
const em=t=>`<p class="sub" style="padding:6px 0">${t}</p>`;
const LIM={s:3,m:5,l:10},NEXT={s:'m',m:'l',l:'s'},SZ={s:'Klein',m:'Mittel',l:'Groß'},PR={1:'hoch',2:'mittel',3:'niedrig'};
const more=(n,s)=>n>LIM[s]?`<p class="sub" style="padding-top:6px">+ ${n-LIM[s]} weitere</p>`:'';
const ek=e=>e.d+' '+(e.time||'00:00');
const evl=(e,wd)=>`<button class="li" data-act="${e.school?'x-openSchool':'x-editEv'}" data-id="${e.id}"><i style="background:${e.c}"></i><span>${wd?short(e.d)+(e.time?' '+e.time:''):(e.time||'ganztägig')}</span><b>${esc(e.t)}</b></button>`;
const evs=(l,s,none,wd)=>l.length?l.slice(0,LIM[s]).map(e=>evl(e,wd)).join('')+more(l.length,s):em(none);
const tks=(l,s,none)=>l.length?l.slice(0,LIM[s]).map(t=>`<div class="li"><button class="chk" aria-label="Erledigt" data-act="tog" data-id="${t.id}"></button><b>${esc(t.t)}</b><span>${t.d?short(t.d):PR[t.p]}</span></div>`).join('')+more(l.length,s):em(none);
const upcoming=n=>{const a=T(),b=iso(addD(new Date(),n));return S.events.filter(e=>e.d>=a&&e.d<=b).sort((x,y)=>ek(x).localeCompare(ek(y)))};
const open_=()=>S.tasks.filter(t=>!t.done);
const byDue=(a,b)=>(a.d||'9').localeCompare(b.d||'9')||a.p-b.p;
const find=(t,s)=>`<div class="li" style="flex-direction:column;align-items:flex-start;gap:2px"><b style="white-space:normal">${t}</b><small style="min-width:0">${s}</small></div>`;
function conflicts(){
  const out=[],by={};
  S.events.filter(e=>e.time&&e.d>=T()).forEach(e=>(by[e.d]=by[e.d]||[]).push(e));
  Object.entries(by).forEach(([d,l])=>{l.sort((a,b)=>mins(a.time)-mins(b.time));
    for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if(mins(l[j].time)<mins(l[i].time)+(l[i].dur||60))out.push(find('Terminkonflikt',nice(d)+': '+esc(l[i].t)+' und '+esc(l[j].t)))});
  return out;
}
function remToday(){
  const n=new Date(),d=iso(n);
  return S.rem.filter(r=>r.rep==='once'?r.d===d:(r.d<=d&&(r.rep==='day'||new Date(r.d+'T12:00').getDay()===n.getDay()))).sort((a,b)=>a.time.localeCompare(b.time));
}
const spentNow=()=>{const o={},m=T().slice(0,7);S.money.filter(x=>x.a<0&&x.d.startsWith(m)).forEach(x=>{const k=x.k||'Sonstiges';o[k]=(o[k]||0)-x.a});return o};
const wk0=()=>(S.set&&S.set.ws!==undefined)?S.set.ws:1;

/* ---------- Widget-Bibliothek (alles mit echten Daten) ---------- */
const DEFS={
  cal_next:{cat:'Kalender',n:'Nächster Termin',d:'Dein nächster Termin mit Datum und Uhrzeit.',link:'cal',sz:'s',r:()=>{
    const e=S.events.filter(e=>e.d>T()||(e.d===T()&&(!e.time||e.time>=hm()))).sort((a,b)=>ek(a).localeCompare(ek(b)))[0];
    return e?`<button class="li" data-act="x-editEv" data-id="${e.id}" style="flex-direction:column;align-items:flex-start;gap:2px;border:0"><b style="font-size:18px;white-space:normal">${esc(e.t)}</b><small style="min-width:0">${nice(e.d)}${e.time?', '+e.time:''}</small></button>`:em('Kein Termin in Sicht.')}},
  cal_day:{cat:'Kalender',n:'Tagesübersicht',d:'Alle Termine von heute.',link:'cal',r:s=>evs(evsOn(T()),s,'Heute ist nichts eingetragen.')+`<button class="btn" style="margin-top:10px" data-act="x-newEv" data-d="${T()}">+ Termin</button>`},
  cal_week:{cat:'Kalender',n:'Wochenübersicht',d:'Die nächsten 7 Tage mit Anzahl der Termine.',link:'cal',r:s=>[0,1,2,3,4,5,6].slice(0,s==='s'?3:7).map(i=>{const d=iso(addD(new Date(),i)),n=evsOn(d).length;return `<button class="li" data-act="h-day" data-d="${d}"><b>${new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'long'})}</b><span>${n?n+(n>1?' Termine':' Termin'):'frei'}</span></button>`}).join('')},
  cal_month:{cat:'Kalender',n:'Monatskalender',d:'Der aktuelle Monat, Tage mit Terminen sind markiert.',link:'cal',r:()=>{
    const n=new Date(),y=n.getFullYear(),m=n.getMonth(),ws=wk0(),first=(new Date(y,m,1).getDay()-ws+7)%7,len=new Date(y,m+1,0).getDate(),nm=['So','Mo','Di','Mi','Do','Fr','Sa'];
    let g=[0,1,2,3,4,5,6].map(i=>`<div class="wdh">${nm[(i+ws)%7]}</div>`).join('');
    for(let i=0;i<first;i++)g+='<div></div>';
    for(let d=1;d<=len;d++){const s=y+'-'+pad(m+1)+'-'+pad(d);g+=`<button class="${s===T()?'t':''} ${S.events.some(e=>e.d===s)?'h':''}" data-act="h-day" data-d="${s}">${d}</button>`}
    return `<div class="mm">${g}</div>`}},
  cal_up:{cat:'Kalender',n:'Kommende Termine',d:'Termine der nächsten Tage.',link:'cal',opts:[{k:'days',l:'Zeitraum',c:[['7 Tage',7],['14 Tage',14],['30 Tage',30]],def:14}],r:(s,c)=>evs(upcoming(c.days||14),s,'Keine Termine in diesem Zeitraum.',true)},
  tk_today:{cat:'Aufgaben',n:'Aufgaben heute',d:'Was heute fällig ist.',link:'tasks',r:s=>tks(open_().filter(t=>t.d===T()),s,'Heute ist nichts fällig.')+`<button class="btn" style="margin-top:10px" data-act="newTask">+ Aufgabe</button>`},
  tk_open:{cat:'Aufgaben',n:'Meine Aufgaben',d:'Alle offenen Aufgaben.',link:'tasks',opts:[{k:'sort',l:'Sortierung',c:[['Nach Fälligkeit','due'],['Nach Priorität','prio']],def:'due'}],r:(s,c)=>tks(open_().sort(c.sort==='prio'?(a,b)=>a.p-b.p||byDue(a,b):byDue),s,'Alles erledigt.')},
  tk_late:{cat:'Aufgaben',n:'Überfällige Aufgaben',d:'Offene Aufgaben mit abgelaufener Frist.',link:'tasks',r:s=>tks(open_().filter(t=>t.d&&t.d<T()).sort(byDue),s,'Nichts überfällig.')},
  tk_prio:{cat:'Aufgaben',n:'Nach Priorität',d:'Offene Aufgaben, wichtigste zuerst.',link:'tasks',r:s=>tks(open_().sort((a,b)=>a.p-b.p||byDue(a,b)),s,'Alles erledigt.')},
  rem:{cat:'Erinnerungen',n:'Erinnerungen heute',d:'Deine Erinnerungen für heute.',link:'rem',sz:'s',r:s=>{const l=remToday();return l.length?l.slice(0,LIM[s]).map(r=>`<div class="li"><b>${esc(r.t)}</b><span>${r.time}</span></div>`).join(''):em('Keine Erinnerungen heute.')}},
  sc:{cat:'Schule',n:'Schule: nächste 7 Tage',d:'Hausaufgaben, Arbeiten und Tests der Woche.',link:'school',r:s=>{const w=iso(addD(new Date(),7)),l=S.school.filter(x=>!x.done&&x.d&&x.d<=w).sort((a,b)=>a.d.localeCompare(b.d));
    return l.length?l.slice(0,LIM[s]).map(x=>`<div class="li"><button class="chk" aria-label="Erledigt" data-act="togS" data-id="${x.id}"></button><b>${esc(x.f)}: ${esc(x.t)}</b><span>${short(x.d)}</span></div>`).join('')+more(l.length,s):em('Nichts in den nächsten 7 Tagen.')}},
  bu:{cat:'Finanzen',n:'Budgets',d:'Wie viel von jedem Monatsbudget schon verbraucht ist.',link:'money',r:s=>{const b=S.budgets||[],sp=spentNow();
    return b.length?b.slice(0,LIM[s]).map(x=>{const v=sp[x.k]||0;return `<div class="li" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(x.k)}</b><small style="min-width:0">${eur(v)} / ${eur(x.l)}</small></div><div class="bar ${v>x.l?'over':''}"><i style="width:${Math.min(100,v/x.l*100)}%"></i></div></div>`}).join(''):em('Noch kein Budget angelegt (Finanzen).')}},
  fin:{cat:'Finanzen',n:'Monatsübersicht',d:'Einnahmen, Ausgaben und Bilanz dieses Monats.',link:'money',r:()=>{const m=S.money.filter(x=>x.d.startsWith(T().slice(0,7))),i=m.filter(x=>x.a>0).reduce((s,x)=>s+x.a,0),o=m.filter(x=>x.a<0).reduce((s,x)=>s-x.a,0);
    return `<div class="big">${eur(i-o)}</div><small class="sub">Bilanz · Einnahmen ${eur(i)} · Ausgaben ${eur(o)}</small>`}},
  fo_today:{cat:'Fokus',n:'Fokus heute',d:'Fokuszeit heute und in 7 Tagen.',link:'focus',sz:'s',r:()=>{const a=S.focus.filter(x=>x.d===T()).reduce((s,x)=>s+x.min,0),w=S.focus.filter(x=>x.d>=iso(addD(new Date(),-6))).reduce((s,x)=>s+x.min,0);
    return `<div class="big">${a} Min</div><small class="sub">7 Tage: ${w} Min</small><br><button class="btn" style="margin-top:10px" data-act="go" data-v="focus">Starten</button>`}},
  notes:{cat:'Notizen',n:'Neueste Notizen',d:'Deine zuletzt geschriebenen Notizen.',link:'notes',r:s=>S.notes.length?S.notes.slice(0,LIM[s]).map(n=>`<button class="li" data-act="editN" data-id="${n.id}"><b>${esc(n.t)}</b></button>`).join(''):em('Noch keine Notizen.')},
  stats:{cat:'Statistiken',n:'Auf einen Blick',d:'Termine, Aufgaben und Fokus in Zahlen.',r:()=>{const w1=iso(addD(new Date(),6)),n=S.events.filter(e=>e.d>=T()&&e.d<=w1).length,o=open_().length,dn=S.tasks.length-o,fo=S.focus.filter(x=>x.d>=iso(addD(new Date(),-6))).reduce((s,x)=>s+x.min,0);
    return `<div class="stats">${[[n,'Termine, 7 Tage'],[o,'Aufgaben offen'],[dn,'erledigt'],[fo,'Fokus-Min., 7 Tage']].map(([v,l])=>`<div><div class="big">${v}</div><small>${l}</small></div>`).join('')}</div>`}},
  ai_day:{cat:'KI',n:'Tagesprüfung',d:'Konflikte, überfällige Aufgaben und Schule. Regelbasiert, ohne KI-Dienst.',r:s=>{
    const l=conflicts(),late=open_().filter(t=>t.d&&t.d<T()).length,sc=S.school.filter(x=>!x.done&&x.d&&x.d<=iso(addD(new Date(),3))).length;
    if(late)l.push(find('Überfällige Aufgaben',late+' offen'));if(sc)l.push(find('Schule in 3 Tagen',sc+' Einträge'));
    return l.length?l.slice(0,LIM[s]).join('')+more(l.length,s):em('Alles in Ordnung. Keine Konflikte.')}},
  ai_conf:{cat:'KI',n:'Offene Konflikte',d:'Termine, die sich überschneiden. Regelbasiert, ohne KI-Dienst.',link:'ai',r:s=>{const l=conflicts();return l.length?l.slice(0,LIM[s]).join('')+more(l.length,s):em('Keine Überschneidungen.')}},
  quick:{cat:'Persönliche Informationen',n:'Schnellaktionen',d:'Direkt Termin, Aufgabe, Notiz oder Erinnerung anlegen.',r:()=>`<div class="qa">${QK().slice(0,6).map(([n,a])=>`<button data-act="h-do" data-do="${a}">${n}</button>`).join('')}</div>`},
  fam_cal:{cat:'Familie',n:'Familienkalender',lock:'Braucht die Cloud-Verbindung (Firebase-Werte fehlen noch).'},
  fam_tk:{cat:'Familie',n:'Gemeinsame Aufgaben',lock:'Braucht die Cloud-Verbindung.'},
  fam_shop:{cat:'Familie',n:'Einkaufsliste',lock:'Braucht die Cloud-Verbindung.'},
  fam_next:{cat:'Familie',n:'Nächste Familienereignisse',lock:'Braucht die Cloud-Verbindung.'},
  proj:{cat:'Aufgaben',n:'Projektfortschritt',lock:'Projekte gibt es noch nicht. Kommen mit dem Aufgaben-Ausbau.'},
  weather:{cat:'Wetter',n:'Wetter',lock:'Kommt später. Braucht Standortfreigabe und einen Wetterdienst.'},
  plan:{cat:'KI',n:'Planungsvorschläge',lock:'Braucht einen KI-Dienst. Das klären wir als eigenen Schritt.'},
  goals:{cat:'Persönliche Informationen',n:'Persönliche Ziele',lock:'Gibt es noch nicht. Kommt später.'}
};
const QUICK=[['Termin','x-newEv'],['Aufgabe','newTask'],['Hausaufgabe','z-school-homework'],['Klassenarbeit','z-school-classwork'],['Test','z-school-test'],['Note','z-school-grade'],['Notiz','newN'],['Erinnerung','m-newR'],['Ausgabe','x-newM'],['Reise','m-newT']];
const QK=()=>{const p=typeof S!=="undefined"&&S&&S.schoolProfile,pu=!!(p&&((p.subjects&&p.subjects.length)||p.grade));return QUICK.filter(([n,a])=>pu||!/^z-school/.test(a))};
window.HOME_DEFS=DEFS;
const HOME_PRESETS=[
  {id:'balanced',name:'Ausgewogen',desc:'Termine, Aufgaben und Erinnerungen',widgets:['quick','cal_next','cal_day','tk_today','rem','sc','bu']},
  {id:'planner',name:'Planer',desc:'Kalender und anstehende Aufgaben',widgets:['cal_week','cal_up','tk_open','sc','rem']},
  {id:'focus',name:'Fokus',desc:'Weniger Ablenkung, mehr Überblick',widgets:['quick','tk_today','cal_next','fo_today','stats']}
];
const HOME_ACCENTS=[
  {id:'mono',name:'Graphit',color:'#292b2e',soft:'#eeeeec'},
  {id:'blue',name:'Schiefer',color:'#657b8c',soft:'#edf1f3'},
  {id:'green',name:'Salbei',color:'#687d6b',soft:'#edf1ed'},
  {id:'rose',name:'Rosé',color:'#8e727d',soft:'#f3eef0'},
  {id:'amber',name:'Sand',color:'#88785f',soft:'#f2efe9'}
];
function applyHomeAccent(){
  const H=home(),a=HOME_ACCENTS.find(x=>x.id===H.accent)||HOME_ACCENTS[0],root=document.documentElement;
  root.style.setProperty('--home-accent',a.color);root.style.setProperty('--home-accent-soft',a.soft);root.dataset.homeAccent=a.id;
}

/* ---------- Layouts ---------- */
const mk=(type,size,cfg)=>({id:uid(),type,size:size||DEFS[type].sz||'m',cfg:cfg||{}});
const DEFW=()=>[mk('quick','m'),mk('cal_next'),mk('rem'),mk('cal_day'),mk('tk_today'),mk('bu'),mk('fo_today')];
function home(){
  if(!S.home||!S.home.layouts||!S.home.layouts.length)S.home={name:'',greet:'',accent:'mono',setupDone:false,act:null,layouts:[{id:uid(),name:'Home',widgets:DEFW()}]};
  if(!S.home.accent)S.home.accent='mono';
  if(!S.home.layouts.find(l=>l.id===S.home.act))S.home.act=S.home.layouts[0].id;
  return S.home;
}
const lay=()=>{const H=home();return H.layouts.find(l=>l.id===H.act)};
let editing=false;
const greeting=()=>{const H=home(),h=new Date().getHours();return H.greet||((h<11?'Guten Morgen':h<18?'Guten Tag':'Guten Abend')+(H.name?', '+H.name:''))};
const wide=h=>{dlg.className='wide';open(h)};
const fire=(a,data={})=>{const b=document.createElement('button');b.dataset.act=a;Object.assign(b.dataset,data);document.body.appendChild(b);b.click();b.remove()};

function wbox(w){
  const d=DEFS[w.type];if(!d||d.lock)return '';
  const tool=editing?`<div class="wtool"><button data-act="h-up" data-id="${w.id}" aria-label="Nach vorn">↑</button><button data-act="h-down" data-id="${w.id}" aria-label="Nach hinten">↓</button><button data-act="h-size" data-id="${w.id}">Größe: ${SZ[w.size]}</button>${d.opts?`<button data-act="h-opt" data-id="${w.id}">Optionen</button>`:''}<button data-act="h-del" data-id="${w.id}">Entfernen</button></div>`:'';
  return `<section class="w ${w.size} ${editing?'edit':''}" data-wid="${w.id}" ${editing?'draggable="true"':''}><h3><span>${d.n}</span>${!editing&&d.link?`<button data-act="go" data-v="${d.link}">Alle ›</button>`:''}</h3><div class="wb">${d.r(w.size,w.cfg||{})}</div>${tool}</section>`;
}
views.today=()=>{
  const H=home(),L=lay();applyHomeAccent();
  let h=`<div class="hhead"><div><p class="eyebrow">${nice(T())}</p><h1>${esc(greeting())}</h1></div><button class="home-edit-icon ${editing?'is-editing':''}" data-act="h-edit" aria-label="${editing?'Bearbeitung beenden':'Home bearbeiten'}" title="${editing?'Fertig':'Home bearbeiten'}">${editing?'✓':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.5V20h3.5L19 8.5 15.5 5 4 16.5Z"/><path d="m13.8 6.7 3.5 3.5"/></svg>'}</button></div>`;
  if(H.layouts.length>1||editing)h+=`<div class="chips vsw">${H.layouts.map(l=>`<button class="${l.id===H.act?'on':''}" data-act="h-tab" data-id="${l.id}">${esc(l.name)}</button>`).join('')}</div>`;
  if(editing)h+=`<div class="home-edit-panel"><div class="home-edit-top"><b>Home anpassen</b><span>Live-Vorschau aktiv</span></div><p class="sub">Änderungen erscheinen direkt auf dieser Seite.</p><div class="home-preset-list">${HOME_PRESETS.map(p=>`<button data-act="h-preset" data-k="${p.id}" class="home-preset"><b>${p.name}</b><small>${p.desc}</small></button>`).join('')}</div><div class="home-accent-list"><span>Design</span>${HOME_ACCENTS.map(a=>`<button class="${H.accent===a.id?'on':''}" data-act="h-accent" data-k="${a.id}" title="${a.name}" aria-label="${a.name}"><i style="background:${a.color}"></i></button>`).join('')}</div><div class="chips vsw"><button data-act="h-lname" data-m="rename">Layout umbenennen</button><button data-act="h-lname" data-m="dup">Duplizieren</button><button data-act="h-lname" data-m="new">Neues Layout</button>${H.layouts.length>1?'<button data-act="h-ldel">Löschen</button>':''}<button data-act="h-lreset">Zurücksetzen</button><button data-act="h-greet">Begrüßung</button></div><p class="sub home-drag-note">Widgets kannst du am Computer ziehen oder mit den Pfeilen sortieren. Über „Größe“ passt du ihre Breite an.</p></div>`;
  h+=`<div class="hgrid">${L.widgets.map(wbox).join('')}</div>`;
  if(!L.widgets.length)h+=em('Dieses Layout ist leer. Tippe auf „+ Widget“.');
  return h+(editing?`<button class="fab wide" data-act="h-lib">+ Widget</button>`:`<button class="fab" aria-label="Schnell erstellen" data-act="h-quick">+</button>`);
};
const libHtml=()=>{
  const cats=[...new Set(Object.values(DEFS).map(d=>d.cat))];
  return '<h2>Widget hinzufügen</h2>'+cats.map(c=>`<h2 class="cat">${c}</h2><div class="lib">`+Object.entries(DEFS).filter(([k,d])=>d.cat===c).map(([k,d])=>`<div class="lc ${d.lock?'lock':''}"><b>${d.n}</b><small style="display:block;color:var(--mut)">${d.lock||d.d}</small>${d.lock?'':`<div class="pv">${d.r('m',{})}</div><button class="btn pri" data-act="h-add" data-k="${k}">Hinzufügen</button>`}</div>`).join('')+'</div>').join('')+'<div class="btns"><button data-act="close">Schließen</button></div>';
};
const quickHtml=()=>'<h2>Neu erstellen</h2><div class="qa">'+QK().map(([n,a])=>`<button data-act="h-do" data-do="${a}">${n}</button>`).join('')+'</div><div class="btns"><button data-act="close">Abbrechen</button></div>';
const optHtml=w=>{const d=DEFS[w.type];return '<h2>Widget-Einstellungen</h2>'+d.opts.map(o=>`<p class="sub" style="margin-top:12px">${o.l}</p><div class="chips">${o.c.map(([n,v])=>`<button class="${((w.cfg||{})[o.k]??o.def)==v?'on':''}" data-act="h-setopt" data-id="${w.id}" data-k="${o.k}" data-v="${v}">${n}</button>`).join('')}</div>`).join('')+'<div class="btns"><button class="pri" data-act="close">Fertig</button></div>'};
const confirm_=(t,p,act)=>open(`<h2>${t}</h2><p class="sub">${p}</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="${act}">Ja</button></div>`);
let lmode='rename';

/* ---------- Aktionen ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="h-"]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,d=b.dataset,H=home(),L=lay(),W=()=>L.widgets.find(x=>x.id===id),v=s=>(($(s)||{}).value||'').trim();
  if(a==='h-edit'){editing=!editing;render()}
  else if(a==='h-preset'){const p=HOME_PRESETS.find(x=>x.id===d.k);if(!p)return;L.widgets=p.widgets.map(k=>mk(k));save();render()}
  else if(a==='h-accent'){H.accent=d.k;save();applyHomeAccent();render()}
  else if(a==='h-gohome'){view='today';editing=true;render()}
  else if(a==='h-lib')wide(libHtml());
  else if(a==='h-quick')open(quickHtml());
  else if(a==='h-do'){dlg.close();fire(d.do,{d:T()})}
  else if(a==='h-day'){view='cal';fire('x-day',{d:d.d})}
  else if(a==='h-add'){L.widgets.push(mk(d.k));save();dlg.close();render()}
  else if(a==='h-up'||a==='h-down'){const i=L.widgets.findIndex(x=>x.id===id),j=i+(a==='h-up'?-1:1);if(j<0||j>=L.widgets.length)return;[L.widgets[i],L.widgets[j]]=[L.widgets[j],L.widgets[i]];save();render()}
  else if(a==='h-size'){const x=W();x.size=NEXT[x.size];save();render()}
  else if(a==='h-del'){L.widgets=L.widgets.filter(x=>x.id!==id);save();render()}
  else if(a==='h-opt')open(optHtml(W()));
  else if(a==='h-setopt'){const x=W();let val=d.v;if(/^-?\d+$/.test(val))val=+val;x.cfg=x.cfg||{};x.cfg[d.k]=val;save();dlg.innerHTML=optHtml(x);render()}
  else if(a==='h-tab'){H.act=id;save();render()}
  else if(a==='h-lname'){lmode=d.m;open(`<h2>${{rename:'Layout umbenennen',dup:'Layout duplizieren',new:'Neues Layout'}[lmode]}</h2><label>Name<input id="h-n" value="${esc(lmode==='rename'?L.name:lmode==='dup'?L.name+' Kopie':'')}" autocomplete="off"></label>${btns('h-lsave')}`);$('#h-n').focus()}
  else if(a==='h-lsave'){const n=v('#h-n');if(!n){$('#h-n').focus();return}
    if(lmode==='rename')L.name=n;
    else{const nl={id:uid(),name:n,widgets:lmode==='dup'?L.widgets.map(x=>({...x,id:uid(),cfg:{...x.cfg}})):[]};H.layouts.push(nl);H.act=nl.id}
    save();dlg.close();render()}
  else if(a==='h-ldel')confirm_('Layout löschen?','Das Layout „'+esc(L.name)+'“ wird entfernt.','h-ldel2');
  else if(a==='h-ldel2'){H.layouts=H.layouts.filter(l=>l.id!==L.id);H.act=H.layouts[0].id;save();dlg.close();render()}
  else if(a==='h-lreset')confirm_('Layout zurücksetzen?','Alle Widgets dieses Layouts werden durch die Standardauswahl ersetzt.','h-lreset2');
  else if(a==='h-lreset2'){L.widgets=DEFW();save();dlg.close();render()}
  else if(a==='h-greet'){open(`<h2>Begrüßung</h2><label>Dein Name (optional)<input id="h-gn" value="${esc(H.name)}" autocomplete="off"></label><label>Eigene Begrüßung (optional, ersetzt die automatische)<input id="h-gg" value="${esc(H.greet)}" autocomplete="off"></label>${btns('h-gsave')}`)}
  else if(a==='h-gsave'){H.name=v('#h-gn');H.greet=v('#h-gg');save();dlg.close();render()}
});

/* Maus: Widgets ziehen (Computer) */
let dragId=null;
document.addEventListener('dragstart',e=>{const s=e.target.closest&&e.target.closest('.w[data-wid]');if(s&&editing){dragId=s.dataset.wid;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId)}});
document.addEventListener('dragover',e=>{if(dragId&&e.target.closest&&e.target.closest('.w[data-wid]'))e.preventDefault()});
document.addEventListener('drop',e=>{
  const t=e.target.closest&&e.target.closest('.w[data-wid]');if(!dragId||!t)return;e.preventDefault();
  const L=lay(),i=L.widgets.findIndex(x=>x.id===dragId),j=L.widgets.findIndex(x=>x.id===t.dataset.wid);dragId=null;
  if(i<0||j<0||i===j)return;const [m]=L.widgets.splice(i,1);L.widgets.splice(j,0,m);save();render();
});
/* Tastaturkürzel (Computer) */
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||dlg.open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
  const k=e.key.toLowerCase();
  if(k==='n')open(quickHtml());
  else if(k==='h'){view='today';render()}
  else if(k==='k'){view='cal';render()}
  else if(k==='a'){view='tasks';render()}
  else if(k==='e'&&view==='today'){editing=!editing;render()}
});
/* ---------- Ersteinrichtung (nur beim ersten Start, überspringbar) ---------- */
const needsHomeSetup=!S.home;
let setupDraft={layout:'balanced',accent:'mono',mode:'auto'};
function setupHtml(){
  return `<div class="setup-welcome"><p class="eyebrow">LYFEEL · EVERYTHING ON THE NEXT LEVEL</p><h2>Dein LYFEEL. Dein Start.</h2><p class="sub">Richte deinen Home-Bildschirm ein. Du kannst alles später jederzeit ändern.</p></div>
  <h3>1. Wie möchtest du starten?</h3><div class="setup-layouts">${HOME_PRESETS.map(p=>`<button class="${setupDraft.layout===p.id?'on':''}" data-act="setup-layout" data-k="${p.id}"><b>${p.name}</b><small>${p.desc}</small></button>`).join('')}</div>
  <h3>2. Wähle deinen Look</h3><div class="home-accent-list setup-colors">${HOME_ACCENTS.map(a=>`<button class="${setupDraft.accent===a.id?'on':''}" data-act="setup-accent" data-k="${a.id}" title="${a.name}" aria-label="${a.name}"><i style="background:${a.color}"></i><small>${a.name}</small></button>`).join('')}</div>
  <h3>3. Hell oder dunkel?</h3><div class="setup-modes">${[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']].map(([v,n])=>`<button class="${setupDraft.mode===v?'on':''}" data-act="setup-mode" data-k="${v}">${n}</button>`).join('')}</div>
  <div class="btns setup-actions"><button data-act="setup-skip">Überspringen</button><button class="pri" data-act="setup-done">Los geht's</button></div>`;
}
function showSetup(){if(!needsHomeSetup)return;setupDraft={layout:'balanced',accent:'mono',mode:'auto'};open(setupHtml())}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="setup-"]');if(!b)return;const a=b.dataset.act,k=b.dataset.k;
  if(a==='setup-layout')setupDraft.layout=k;
  else if(a==='setup-accent')setupDraft.accent=k;
  else if(a==='setup-mode')setupDraft.mode=k;
  else if(a==='setup-skip'){home().setupDone=true;save();dlg.close();return}
  else if(a==='setup-done'){
    const p=HOME_PRESETS.find(x=>x.id===setupDraft.layout)||HOME_PRESETS[0],H=home();H.accent=setupDraft.accent;H.setupDone=true;lay().widgets=p.widgets.map(k=>mk(k));
    S.set={...(S.set||{}),theme:setupDraft.mode};const root=document.documentElement;if(setupDraft.mode==='auto')root.removeAttribute('data-theme');else root.setAttribute('data-theme',setupDraft.mode);
    save();applyHomeAccent();dlg.close();render();return;
  }
  dlg.innerHTML=setupHtml();
});
const setupStyle=document.createElement('style');setupStyle.textContent=`
.setup-welcome{padding:4px 0 8px}.setup-welcome h2{font-size:25px;letter-spacing:-.04em;margin:8px 0}.setup-welcome .sub{line-height:1.5}
dialog:has(.setup-welcome){width:min(94vw,500px);max-height:88vh;overflow:auto}dialog:has(.setup-welcome) h3{font-size:13px;margin:18px 0 9px}
.setup-layouts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.setup-layouts button{border:1px solid var(--line);border-radius:10px;padding:11px 9px;text-align:left}.setup-layouts button.on{border-color:var(--home-accent);background:var(--home-accent-soft)}.setup-layouts b,.setup-layouts small{display:block}.setup-layouts b{font-size:12px}.setup-layouts small{font-size:10px;color:var(--mut);margin-top:5px;line-height:1.35}
.setup-colors{gap:8px}.setup-colors button{display:flex;flex-direction:column;align-items:center;gap:5px;border:1px solid transparent;border-radius:10px;padding:7px 8px}.setup-colors button.on{border-color:var(--home-accent);background:var(--home-accent-soft)}.setup-colors i{display:block;width:19px;height:19px;border-radius:50%}.setup-colors small{font-size:10px}
.setup-modes{display:flex;gap:7px}.setup-modes button{border:1px solid var(--line);border-radius:8px;padding:8px 12px;font-size:12px}.setup-modes button.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}.setup-actions{margin-top:22px}`;document.head.appendChild(setupStyle);
const firstHomeVisit=!S.home;
window.LYH={HOME_PRESETS,HOME_ACCENTS,mk,lay,home};
render();
/* Die Ersteinrichtung startet jetzt nach der Anmeldung über start.js */
})();
