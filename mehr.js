/* LYFEEL – Mehr-Seite (3 Spalten, auch am Handy), Dateien (Fotos + Dokumente), Urlaub und Freizeit, Finanzen-Erweiterung.
   Der Bereich „Wege“ wurde auf Wunsch entfernt; schon gespeicherte Wege-Daten (S.wayPl, S.wayRt) werden nicht gelöscht.
   Wird zuletzt geladen. Bestehende Daten (S.trips, S.money, S.budgets, Fotos, Dokumente) bleiben unverändert und kompatibel. */
(()=>{
const E=s=>esc(String(s==null?'':s));
const sec=(t,h)=>`<h2>${t}</h2>${h}`;
const em=t=>`<p class="empty">${t}</p>`;
const xb=(act,id,lab)=>`<button class="x" aria-label="${lab}" data-act="${act}" data-id="${id}">×</button>`;
const today=()=>iso(new Date());
const dshort=d=>d?new Date(d+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'short'}):'';
const dlong=d=>d?new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'}):'';
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const t2m=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const m2t=m=>{m=((m%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
const trips=()=>S.trips||(S.trips=[]);
/* Speichern mit Kontrolle: Wenn das Gerät nicht speichern konnte, gibt es einen klaren Hinweis statt einer Erfolgsmeldung. */
const KEYL='lyfeel.v1';
const sv=()=>{save();let ok=false;try{ok=localStorage.getItem(KEYL)===JSON.stringify(S)}catch(e){ok=false}
  if(!ok)setTimeout(()=>{const m=document.getElementById('main');if(m&&!m.querySelector('.mh-err')){const p=document.createElement('p');p.className='err mh-err';p.setAttribute('role','alert');p.textContent='Achtung: Das Speichern auf diesem Gerät hat nicht geklappt (Speicher voll oder gesperrt). Deine letzte Änderung kann verloren gehen. Mach am besten ein Backup unter Einstellungen › Erweitert.';m.prepend(p)}},60);
  return ok};
const goals=()=>S.goals||(S.goals=[]);
const chipsH=(id,list,cur)=>`<div class="chips" id="${id}" data-val="${E(cur)}">${list.map(([n,v])=>`<button type="button" class="${v===cur?'on':''}" data-act="mh-pick" data-g="${id}" data-v="${E(v)}">${n}</button>`).join('')}</div>`;
const val=id=>{const e=document.getElementById(id);return e?(e.dataset&&e.dataset.val!==undefined&&e.tagName==='DIV'?e.dataset.val:(e.value||'').trim()):''};
const mapsUrl=(to,from,mode)=>'https://www.google.com/maps/dir/?api=1'+(from?'&origin='+encodeURIComponent(from):'')+'&destination='+encodeURIComponent(to)+(mode?'&travelmode='+mode:'');

/* ---------- Stil ---------- */
const st=document.createElement('style');st.textContent=`
html body #main :is(.more-grid,.mehr-grid){grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important}
html body #main .more-card{min-width:0;overflow:hidden}
html body #main .more-card .more-copy{min-width:0}
html body #main .more-card .more-copy small{overflow-wrap:anywhere}
@media(max-width:640px){
 /* Handy: wie ein App-Raster – Symbol oben, Name darunter, immer drei nebeneinander, alles in einer Fläche */
 html body #main :is(.more-grid,.mehr-grid){gap:4px 2px!important;padding:12px 6px!important;border-radius:26px!important;background:var(--surface,var(--soft))!important;border:1px solid var(--line)!important}
 html body #main .more-card:not(#_){flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;text-align:center!important;min-height:92px!important;height:auto!important;padding:12px 4px 8px!important;gap:8px!important;border-radius:18px!important;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 html body #main .more-card:not(#_):active{background:var(--soft)!important}
 html body #main .more-card .more-icon{width:48px!important;height:48px!important;border-radius:15px!important;flex:none}
 html body #main .more-card .more-icon svg{width:24px!important;height:24px!important}
 html body #main .more-card .more-copy{gap:0!important;width:100%;align-items:center}
 html body #main .more-card .more-copy b{font-size:12.5px!important;font-weight:600!important;line-height:1.2!important;display:block;overflow-wrap:anywhere;text-align:center}
 /* Beschreibung nur optisch weg: Vorlese-Hilfen lesen sie weiter vor */
 html body #main .more-card .more-copy small:not(#_){position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important}
 html body #main .more-card .more-arrow{display:none!important}
 html body #main .more-head h1{margin-bottom:4px}
}
@media(min-width:641px) and (max-width:900px){
 html body #main :is(.more-grid,.mehr-grid){gap:10px!important}
 html body #main .more-card{padding:14px 12px!important;min-height:90px!important;gap:10px!important}
 html body #main .more-card .more-icon{width:40px!important;height:40px!important}
}
/* Plus-Knopf immer genau unter Feelix: gleiche Mitte, fester Abstand, auf jedem Gerät */
html body .fab:not(#_){right:17px!important;left:auto!important;bottom:calc(82px + env(safe-area-inset-bottom,0px))!important}
.mh-seg{display:flex;gap:6px;margin:6px 0 14px}.mh-seg button{flex:1;min-height:42px;border-radius:14px;border:1px solid var(--line);background:var(--soft);color:var(--fg);font-weight:600}.mh-seg button.on{background:var(--acc,#6d72a8);color:#fff;border-color:transparent}
.mh-hero{padding:14px 16px;border-radius:18px;background:var(--surface,var(--soft));border:1px solid var(--line);margin:8px 0 14px;display:grid;gap:2px}.mh-hero small{color:var(--mut)}.mh-hero b{font-size:20px}
.mh-card{display:grid;gap:4px;padding:13px 14px;border-radius:16px;background:var(--surface,var(--soft));border:1px solid var(--line);margin:8px 0;cursor:pointer;text-align:left;width:100%;color:inherit}
.mh-card small{color:var(--mut)}.mh-top{display:flex;justify-content:space-between;gap:8px;align-items:center}
.mh-tag{font-size:11px;padding:2px 8px;border-radius:99px;background:var(--soft);border:1px solid var(--line);white-space:nowrap}
.mh-bar:not(#_){display:block;width:auto;height:7px;min-height:0;border-radius:99px;background:var(--soft);overflow:hidden;margin:6px 0;padding:0;box-shadow:none}.mh-bar i:not(#_){display:block;height:100%;border-radius:99px;background:var(--acc,#6d72a8)}.mh-bar i[style*='--w']:not(#_){width:var(--w)!important;min-width:0!important;max-width:none!important;align-self:auto}.mh-bar.over i{background:#e11d48}.mh-bar.ok i{background:#16a34a}
.mh-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.mh-act .tag,.mh-act a.tag{text-decoration:none}
.mh-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mh-ch{display:flex;align-items:flex-end;gap:6px;height:120px;margin:8px 0 2px}.mh-ch div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px;min-width:0}
.mh-ch span{display:flex;align-items:flex-end;gap:2px;width:100%;height:100%;justify-content:center}.mh-ch i{width:42%;max-width:18px;border-radius:5px 5px 2px 2px;min-height:2px}.mh-ch .in{background:#16a34a}.mh-ch .out{background:#e11d48}
.mh-lab{display:flex;gap:6px}.mh-lab small{flex:1;text-align:center;font-size:11px;color:var(--mut)}
.mh-legend{display:flex;gap:14px;font-size:12px;color:var(--mut)}.mh-legend b{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
`;document.head.appendChild(st);

/* ---------- Mehr-Seite ---------- */
const TILE=(act,v,ic,n,d)=>`<button class="more-card" data-act="${act}" data-v="${v}"><span class="more-icon">${ic}</span><span class="more-copy"><b>${n}</b><small>${d}</small></span><span class="more-arrow">›</span></button>`;
const svg=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICF=svg(`<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/><circle cx="9" cy="13" r="1.4"/><path d="M19.5 17l-4-4-5 5"/>`);
const BTN=v=>new RegExp(`<button[^>]*data-v=["']${v}["'][^>]*>[\\s\\S]*?<\\/button>`);
const m0=views.more;
views.more=()=>{
  let h=m0();
  h=h.replace(/<button[^>]*data-act=["']pwa-inst["'][^>]*>[\s\S]*?<\/button>/,'');
  h=h.replace(BTN('album'),'').replace(BTN('docs'),'');
  h=h.replace(/<div class=.more-grid.>/,m=>m+TILE('go','docs',ICF,'Dateien','Fotos, Dokumente und Dateien'));
  return h;
};
try{['album','docs'].forEach(v=>{if(!SUB.includes(v))SUB.push(v)})}catch(e){}

/* ---------- Dateien: Fotos und Dokumente unter einem Dach ---------- */
const seg=a=>`<div class="mh-seg"><button class="${a==='album'?'on':''}" data-act="go" data-v="album">Fotos</button><button class="${a==='docs'?'on':''}" data-act="go" data-v="docs">Dokumente</button></div>`;
['album','docs'].forEach(a=>{const o=views[a];if(!o)return;views[a]=()=>o().replace(/<h1>[^<]*<\/h1>/,'<h1>Dateien</h1>'+seg(a))});

/* ---------- Urlaub und Freizeit ---------- */
const KINDS=[['Urlaub','Urlaub'],['Ausflug','Ausflug'],['Freizeit','Freizeit'],['Plan','Eigener Plan']];
const KCOL={Urlaub:'#15803d',Ausflug:'#0ea5e9',Freizeit:'#a855f7',Plan:'#f59e0b'};
const PACK={'Strandurlaub':['Reisepass / Ausweis','Sonnencreme','Badesachen','Handtuch','Sonnenbrille','Sonnenhut','Ladegerät','Reiseapotheke','Flip-Flops'],
'Städtetrip':['Ausweis','Bequeme Schuhe','Ladegerät und Powerbank','Regenjacke','Stadtplan oder Offline-Karte','Tickets','Kleine Tasche'],
'Wandern und Ausflug':['Rucksack','Trinkflasche','Proviant','Wanderschuhe','Regenjacke','Sonnencreme','Pflaster','Handy aufgeladen'],
'Skiurlaub':['Skijacke und Skihose','Handschuhe','Mütze und Schal','Skibrille','Skipass','Thermounterwäsche','Sonnencreme','Helm'],
'Klassenfahrt':['Ausweis','Taschengeld','Schlafsachen','Hausschuhe','Zahnbürste und Waschzeug','Regenjacke','Medikamente mit Zettel','Handtuch']};
let tid=null,tkf='all',showPast=false;
const tripSpan=t=>t.from?(dshort(t.from)+(t.to&&t.to!==t.from?' – '+dshort(t.to):'')):'ohne Datum';
const tripCount=t=>{const d=today();if(!t.from)return'';if(t.to&&t.to<d)return'vorbei';if(t.from<=d)return'läuft gerade';const n=dayDiff(d,t.from);return n===1?'morgen':'in '+n+' Tagen'};
const prog=t=>{const a=(t.items||[]).length,b=(t.items||[]).filter(i=>i.done).length;return{a,b,p:a?Math.round(b/a*100):0}};
const tripEvDef=t=>({t:(t.kind==='Plan'?'':(t.kind||'Urlaub')+': ')+t.name,d:t.from,endD:t.to&&t.to!==t.from?t.to:'',time:'',place:t.dest||'',c:KCOL[t.kind||'Urlaub']||'#15803d'});
function syncTripEv(t){
  if(!t.from){if(t.ev){S.events=S.events.filter(x=>x.id!==t.ev);t.ev=''}return}
  const def=tripEvDef(t);let e=t.ev&&S.events.find(x=>x.id===t.ev);
  if(e)Object.assign(e,def);else{t.ev=uid();S.events.push({id:t.ev,...def})}
}
function tripList(){
  const d=today(),all=[...trips()].sort((a,b)=>(a.from||'9999').localeCompare(b.from||'9999'));
  const f=all.filter(t=>tkf==='all'||(t.kind||'Urlaub')===tkf);
  const up=f.filter(t=>!(t.to||t.from)||(t.to||t.from)>=d),past=f.filter(t=>(t.to||t.from)&&(t.to||t.from)<d).reverse();
  const next=all.find(t=>t.from&&(t.to||t.from)>=d);
  const card=t=>{const p=prog(t),c=tripCount(t);return `<button class="mh-card" data-act="mh-open" data-id="${t.id}"><span class="mh-top"><b>${E(t.name)}</b><span class="mh-tag" style="border-color:${KCOL[t.kind||'Urlaub']}">${E(t.kind||'Urlaub')}</span></span><small>${E(tripSpan(t))}${t.dest?' · '+E(t.dest):''}${c?' · '+c:''}</small>${p.a?`<span class="mh-bar ${p.p===100?'ok':''}"><i style="width:${p.p}%"></i></span><small>Packliste ${p.b}/${p.a}</small>`:''}</button>`};
  return back('Urlaub und Freizeit')
  +(next?`<div class="mh-hero"><small>Als Nächstes</small><b>${E(next.name)}</b><small>${E(tripSpan(next))}${tripCount(next)?' · '+tripCount(next):''}</small></div>`:'')
  +`<div class="chips">${[['Alle','all'],...KINDS.map(([v,n])=>[n,v])].map(([n,v])=>`<button class="${tkf===v?'on':''}" data-act="mh-tkf" data-v="${v}">${n}</button>`).join('')}</div>`
  +(up.length?up.map(card).join(''):em('Noch nichts geplant. Lege deinen ersten Urlaub, Ausflug oder Plan an.'))
  +`<button class="add" data-act="mh-newT">Neu planen</button>`
  +(past.length?`<h2>Vergangen</h2><button class="tag" data-act="mh-past">${showPast?'Ausblenden':past.length+' anzeigen'}</button>${showPast?past.map(card).join(''):''}`:'');
}
function tripView(t){
  const p=prog(t),ev=t.ev&&S.events.find(x=>x.id===t.ev),prog_=(t.prog||[]).slice().sort((a,b)=>(a.d+(a.time||'')).localeCompare(b.d+(b.time||'')));
  return `<button class="back" data-act="mh-tback">‹ Urlaub und Freizeit</button><h1>${E(t.name)}</h1>`
  +`<p class="sub">${E(t.kind||'Urlaub')} · ${E(tripSpan(t))}${t.dest?' · '+E(t.dest):''}${tripCount(t)?' · '+tripCount(t):''}</p>`
  +`<div class="mh-act"><button class="tag" data-act="mh-editT" data-id="${t.id}">Bearbeiten</button>${t.dest?`<a class="tag" target="_blank" rel="noopener" href="${mapsUrl(t.dest)}">Ziel in Karte</a>`:''}${t.from?`<button class="tag ${ev?'hi':''}" data-act="mh-calT" data-id="${t.id}">${ev?'Im Kalender ✓':'In den Kalender'}</button>`:''}</div>`
  +sec('Programm',(prog_.length?prog_.map(x=>`<div class="row"><div><b>${E(x.t)}</b><small>${dlong(x.d)}${x.time?' · '+E(x.time):''}${x.place?' · '+E(x.place):''}</small></div><button class="tag ${x.ev&&S.events.some(e=>e.id===x.ev)?'hi':''}" data-act="mh-pcal" data-id="${x.id}">${x.ev&&S.events.some(e=>e.id===x.ev)?'Im Kalender':'Eintragen'}</button>${xb('mh-pdel',x.id,'Programmpunkt löschen')}</div>`).join(''):em('Noch kein Programm. Plane Ausflüge und Aktivitäten Tag für Tag.'))+'<button class="add" data-act="mh-newP">Programmpunkt hinzufügen</button>')
  +sec('Packliste'+(p.a?` (${p.b}/${p.a})`:''),(p.a?`<div class="mh-bar ${p.p===100?'ok':''}"><i style="width:${p.p}%"></i></div>`:'')
    +(t.items.length?t.items.map(i=>`<div class="row ${i.done?'done':''}"><button class="chk" aria-label="Erledigt umschalten" data-act="mh-ti" data-id="${i.id}">${i.done?'✓':''}</button><div><b>${E(i.t)}</b></div>${xb('mh-di',i.id,'Eintrag löschen')}</div>`).join(''):em('Noch nichts auf der Liste.'))
    +`<label>Neuer Eintrag<input id="mh-item" autocomplete="off"></label><button class="add" data-act="mh-ai">Hinzufügen</button><p class="sub" style="margin-top:12px">Vorlage hinzufügen</p><div class="chips">${Object.keys(PACK).map(k=>`<button data-act="mh-tpl" data-k="${E(k)}">${k}</button>`).join('')}</div>`)
  +sec('Notizen',`<textarea id="mh-tn" rows="4">${E(t.note||'')}</textarea><button class="add" data-act="mh-tns">Notizen speichern</button>`)
  +`<button class="add" data-act="mh-delT" data-id="${t.id}" style="margin-top:18px">Löschen</button>`;
}
views.trips=()=>{const t=tid&&trips().find(x=>x.id===tid);if(tid&&!t)tid=null;return t?tripView(t):tripList()};
const tripForm=t=>{t=t||{};open(`<h2>${t.id?'Bearbeiten':'Neu planen'}</h2><label>Name<input id="mh-n" value="${E(t.name||'')}" autocomplete="off" placeholder="z. B. Sommerurlaub"></label><p class="sub">Art</p>${chipsH('mh-kind',KINDS,t.kind||'Urlaub')}<label>Ziel oder Ort<input id="mh-dest" value="${E(t.dest||'')}" autocomplete="off" placeholder="z. B. Gardasee"></label><div class="mh-two"><label>Von<input type="date" id="mh-f" value="${E(t.from||'')}"></label><label>Bis<input type="date" id="mh-to" value="${E(t.to||'')}"></label></div>${t.id?'':`<label>Packliste (Vorlage)<select id="mh-tpl"><option value="">Keine</option>${Object.keys(PACK).map(k=>`<option>${k}</option>`).join('')}</select></label>`}<div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="mh-saveT" data-id="${t.id||''}">Speichern</button></div>`);$('#mh-n').focus()};

/* ---------- Finanzen: Sparziele, Entwicklung, Auswertung ---------- */
const monthsBack=n=>{const o=[],b=new Date();b.setDate(1);b.setHours(12);for(let i=n-1;i>=0;i--){const x=new Date(b);x.setMonth(b.getMonth()-i);o.push(iso(x).slice(0,7))}return o};
const mlab=m=>new Date(m+'-01T12:00').toLocaleDateString('de-DE',{month:'short'});
function moneyExtra(){
  const M=monthsBack(6),dat=M.map(m=>{const l=(S.money||[]).filter(x=>x.d&&x.d.startsWith(m));return{m,i:l.filter(x=>x.a>0).reduce((s,x)=>s+x.a,0),o:l.filter(x=>x.a<0).reduce((s,x)=>s-x.a,0)}});
  const mx=Math.max(1,...dat.flatMap(x=>[x.i,x.o])),tot=dat.reduce((s,x)=>({i:s.i+x.i,o:s.o+x.o}),{i:0,o:0}),act=dat.filter(x=>x.i||x.o).length||1;
  const cat={};(S.money||[]).filter(x=>x.a<0&&M.includes((x.d||'').slice(0,7))).forEach(x=>{const k=x.k||'Sonstiges';cat[k]=(cat[k]||0)-x.a});
  const cs=Object.entries(cat).sort((a,b)=>b[1]-a[1]),ct=cs.reduce((s,x)=>s+x[1],0);
  /* älteres Einzel-Sparziel (S.sparziel) wird mit angezeigt, Daten bleiben wo sie sind */
  const ALT=S.sparziel&&S.sparziel.goal>0?[{id:'__alt',n:S.sparziel.n||'Mein Sparziel',target:S.sparziel.goal,saved:S.sparziel.saved||0,by:''}]:[];
  const G=[...ALT,...goals()];
  const goalsH=G.length?G.map(g=>{const p=g.target>0?Math.min(100,Math.round(g.saved/g.target*100)):0,left=Math.max(0,g.target-g.saved);let hint='';if(g.by&&left>0){const mo=Math.max(1,Math.ceil(dayDiff(today(),g.by)/30));hint=` · bis ${dshort(g.by)} ca. ${eur(left/mo)} pro Monat`}
    return `<div class="row"><div><b>${E(g.n)}</b><small>${eur(g.saved)} von ${eur(g.target)} (${p}%)${left>0?' · noch '+eur(left):' · erreicht 🎉'}${hint}</small><div class="mh-bar ${p>=100?'ok':''}" style="margin-top:6px"><i style="--w:${p}%"></i></div></div><button class="tag hi" data-act="mh-gadd" data-id="${g.id}">Einzahlen</button>${xb('mh-gdel',g.id,'Sparziel löschen')}</div>`}).join(''):em('Noch kein Sparziel. Lege z. B. „Neues Handy“ an.');
  return sec('Sparziele',goalsH+'<button class="add" data-act="mh-gnew">Sparziel hinzufügen</button>')
  +sec('Entwicklung (6 Monate)',`<div class="mh-legend"><span><b style="background:#16a34a"></b>Einnahmen</span><span><b style="background:#e11d48"></b>Ausgaben</span></div><div class="mh-ch">${dat.map(x=>`<div><span><i class="in" style="height:${Math.round(x.i/mx*100)}%" title="${eur(x.i)}"></i><i class="out" style="height:${Math.round(x.o/mx*100)}%" title="${eur(x.o)}"></i></span></div>`).join('')}</div><div class="mh-lab">${dat.map(x=>`<small>${mlab(x.m)}</small>`).join('')}</div>`
    +`<div class="sum" style="margin-top:12px"><div><small>Ø Ausgaben/Monat</small><b>${eur(tot.o/act)}</b></div><div><small>Ø Einnahmen/Monat</small><b>${eur(tot.i/act)}</b></div><div><small>Bilanz 6 Monate</small><b>${eur(tot.i-tot.o)}</b></div></div>`)
  +sec('Auswertung nach Kategorie',cs.length?cs.map(([k,v])=>`<div class="row"><div><b>${E(k)}</b><small>${eur(v)} · ${Math.round(v/ct*100)}% der Ausgaben</small><div class="mh-bar" style="margin-top:6px"><i style="--w:${Math.round(v/ct*100)}%"></i></div></div></div>`).join(''):em('Noch keine Ausgaben in den letzten 6 Monaten.'));
}

const stripAlt=h=>{const a=h.indexOf("<div class='ft-card'><h3>Sparziel</h3>");if(a<0)return h;const b=h.indexOf('<h2>',a);return b<0?h:h.slice(0,a)+h.slice(b)};
const wrapMoney=()=>{const mo0=views.money;if(!mo0||mo0.__mh)return;const w=()=>{const h=stripAlt(mo0()),k='</b></div></div>',i=h.indexOf('class="sum"');if(i<0)return h+moneyExtra();const j=h.indexOf(k,i);return j<0?h+moneyExtra():h.slice(0,j+k.length)+moneyExtra()+h.slice(j+k.length)};w.__mh=1;w.__ft=1;views.money=w};
wrapMoney();{let n=0;const iv=setInterval(()=>{wrapMoney();if(++n>40)clearInterval(iv)},250)}

/* ---------- Geburtstage aus den Kontakten (Kontakte-Datei .vcf) ----------
   Ein Browser darf Geburtstage nicht direkt aus dem Adressbuch lesen. Deshalb gibt der Nutzer seine Kontakte
   selbst als Datei frei. Gelesen werden NUR Name und Geburtstag; die Datei bleibt auf dem Gerät. */
const qp=t=>{try{return decodeURIComponent(t.replace(/=\r?\n/g,'').replace(/=([0-9A-F]{2})/gi,'%$1'))}catch(e){return t}};
function vcfBirthdays(txt){
  const out=[];txt=String(txt||'').replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'');
  txt.split(/BEGIN:VCARD/i).slice(1).forEach(card=>{let fn='',n='',bd='';
    card.split('\n').forEach(l=>{const i=l.indexOf(':');if(i<0)return;const key=l.slice(0,i).toUpperCase(),base=key.split(';')[0].replace(/^ITEM\d+\./,'');let v=l.slice(i+1).trim();
      if(/QUOTED-PRINTABLE/.test(key))v=qp(v);
      if(base==='FN')fn=v;else if(base==='N')n=v.split(';').slice(0,2).reverse().filter(Boolean).join(' ');else if(base==='BDAY')bd=v});
    const name=(fn||n).replace(/\\([,;])/g,'$1').trim();if(!name||!bd)return;
    let m=/^(\d{4})-?(\d{2})-?(\d{2})/.exec(bd),y=0,mo=0,d=0;
    if(m){y=+m[1];mo=+m[2];d=+m[3]}else{m=/^--(\d{2})-?(\d{2})/.exec(bd);if(!m)return;mo=+m[1];d=+m[2]}
    if(y===1604||y<1900||y>new Date().getFullYear())y=0; /* 1604 = „ohne Jahr“ bei Apple */
    if(mo<1||mo>12||d<1||d>31)return;
    out.push({n:name.slice(0,80),y,m:mo,d})});
  return out;
}
window.lyVcfBirthdays=vcfBirthdays;
let vcfFound=[];
const bd0=views.bday;
if(bd0)views.bday=()=>bd0().replace('<button class="add" data-act="p-newB">','<button class="add" data-act="mh-vcf">Aus Kontakten übernehmen</button><button class="add" data-act="p-newB">');
const vcfDlg=()=>open(`<h2>Geburtstage aus Kontakten</h2><p class="sub">LYFEEL kann nicht selbst in dein Adressbuch schauen. Du gibst deine Kontakte als Datei frei, und LYFEEL liest daraus nur <b>Namen und Geburtstage</b>. Die Datei bleibt auf deinem Gerät.</p><details class="st-faq"><summary>iPhone und iPad</summary><p>App „Kontakte“ öffnen › oben links „Listen“ › lange auf „Alle Kontakte“ drücken › „Exportieren“ › „In Dateien sichern“.</p></details><details class="st-faq"><summary>Android</summary><p>App „Kontakte“ › „Verwalten“ (oder Menü) › „In Datei exportieren“ › als .vcf speichern.</p></details><details class="st-faq"><summary>Computer</summary><p>Google Kontakte oder iCloud Kontakte im Browser öffnen › „Exportieren“ › Format „vCard“.</p></details><label class="add" style="color:var(--fg);font-size:16px;cursor:pointer;margin-top:12px">Kontakte-Datei auswählen (.vcf)<input type="file" id="mh-vcf-file" accept=".vcf,text/vcard,text/x-vcard" style="display:none"></label><div class="btns"><button class="pri" data-act="close">Schließen</button></div>`);
document.addEventListener('change',async e=>{
  if(e.target.id!=='mh-vcf-file')return;const f=e.target.files&&e.target.files[0];if(!f)return;
  if(f.size>5e6){open(`<h2>Das hat nicht geklappt</h2><p class="sub">Die Datei ist zu groß (über 5 MB). Exportiere die Kontakte ohne Fotos.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>`);return}
  let all=[];try{all=vcfBirthdays(await f.text())}catch(x){all=[]}
  const have=new Set((S.bdays||[]).map(b=>(b.n||'').toLowerCase()+'|'+b.m+'|'+b.d));
  vcfFound=all.filter((b,i)=>!have.has(b.n.toLowerCase()+'|'+b.m+'|'+b.d)&&all.findIndex(x=>x.n.toLowerCase()===b.n.toLowerCase()&&x.m===b.m&&x.d===b.d)===i);
  const dup=all.length-vcfFound.length;
  if(!all.length){open(`<h2>Keine Geburtstage gefunden</h2><p class="sub">In dieser Datei steht bei keinem Kontakt ein Geburtstag. Trage Geburtstage in deiner Kontakte-App ein und exportiere dann noch einmal.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>`);return}
  open(`<h2>${vcfFound.length} Geburtstage gefunden</h2><p class="sub">${dup?dup+' sind schon in LYFEEL und werden übersprungen. ':''}Wähle aus, welche übernommen werden.</p><div style="max-height:46vh;overflow:auto">${vcfFound.map((b,i)=>`<label class="row" style="cursor:pointer"><input type="checkbox" data-vcf="${i}" checked style="width:22px;height:22px;flex:none"><div><b>${E(b.n)}</b><small>${b.d}.${b.m}.${b.y||''}</small></div></label>`).join('')||em('Alle sind schon eingetragen.')}</div><div class="btns"><button data-act="close">Abbrechen</button>${vcfFound.length?'<button class="pri" data-act="mh-vcf-ok">Übernehmen</button>':''}</div>`);
});

/* ---------- Klicks ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="mh-"]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,T=()=>trips().find(x=>x.id===tid);
  const pr=x=>x&&{...x};
  if(a==='mh-pick'){const g=document.getElementById(b.dataset.g);if(!g)return;g.dataset.val=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}
  else if(a==='mh-tkf'){tkf=b.dataset.v;render()}
  else if(a==='mh-past'){showPast=!showPast;render()}
  else if(a==='mh-open'){tid=id;render();$('#main').scrollTop=0}
  else if(a==='mh-tback'){tid=null;render()}
  else if(a==='mh-newT')tripForm();
  else if(a==='mh-editT')tripForm(trips().find(x=>x.id===id));
  else if(a==='mh-saveT'){const n=val('mh-n');if(!n){$('#mh-n').focus();return}const f=val('mh-f'),to=val('mh-to');if(f&&to&&to<f){$('#mh-to').focus();return}
    let t=id&&trips().find(x=>x.id===id);const isNew=!t;if(isNew){t={id:uid(),items:[],prog:[],note:''};trips().push(t)}
    Object.assign(t,{name:n,kind:val('mh-kind')||'Urlaub',dest:val('mh-dest'),from:f,to});
    if(isNew){const tp=val('mh-tpl');if(tp&&PACK[tp])t.items=PACK[tp].map(x=>({id:uid(),t:x,done:false}));}
    if(isNew||t.ev)syncTripEv(t);sv();dlg.close();if(isNew)tid=t.id;render()}
  else if(a==='mh-calT'){const t=T();if(!t)return;if(t.ev&&S.events.some(x=>x.id===t.ev)){S.events=S.events.filter(x=>x.id!==t.ev);t.ev=''}else syncTripEv(t);sv();render()}
  else if(a==='mh-delT'){const t=T();if(!t)return;open(`<h2>„${E(t.name)}“ löschen?</h2><p class="sub">Packliste, Programm und die Kalendereinträge dazu werden gelöscht.</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="mh-delT2" data-id="${t.id}">Ja, löschen</button></div>`)}
  else if(a==='mh-delT2'){const t=trips().find(x=>x.id===id);if(t){const ids=[t.ev,...(t.prog||[]).map(p=>p.ev)].filter(Boolean);S.events=S.events.filter(x=>!ids.includes(x.id));S.trips=trips().filter(x=>x.id!==id)}tid=null;sv();dlg.close();render()}
  else if(a==='mh-ai'){const t=T(),v=val('mh-item');if(t&&v){t.items.push({id:uid(),t:v,done:false});sv();render()}}
  else if(a==='mh-ti'){const i=T().items.find(x=>x.id===id);if(i){i.done=!i.done;sv();render()}}
  else if(a==='mh-di'){const t=T();t.items=t.items.filter(x=>x.id!==id);sv();render()}
  else if(a==='mh-tpl'){const t=T(),k=b.dataset.k,have=new Set(t.items.map(i=>i.t.toLowerCase()));(PACK[k]||[]).forEach(x=>{if(!have.has(x.toLowerCase()))t.items.push({id:uid(),t:x,done:false})});sv();render()}
  else if(a==='mh-tns'){T().note=$('#mh-tn').value;b.textContent=sv()?'Gespeichert':'Nicht gespeichert'}
  else if(a==='mh-newP'){const t=T();open(`<h2>Programmpunkt</h2><label>Was?<input id="mh-pt" autocomplete="off" placeholder="z. B. Bootsfahrt"></label><div class="mh-two"><label>Tag<input type="date" id="mh-pd" value="${E(t.from||today())}" ${t.from?`min="${t.from}"`:''} ${t.to?`max="${t.to}"`:''}></label><label>Uhrzeit<input type="time" id="mh-ph"></label></div><label>Ort (optional)<input id="mh-pp" autocomplete="off"></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="mh-saveP">Speichern</button></div>`);$('#mh-pt').focus()}
  else if(a==='mh-saveP'){const t=T(),n=val('mh-pt'),d=val('mh-pd');if(!n){$('#mh-pt').focus();return}if(!d){$('#mh-pd').focus();return}(t.prog=t.prog||[]).push({id:uid(),t:n,d,time:val('mh-ph'),place:val('mh-pp')});sv();dlg.close();render()}
  else if(a==='mh-pdel'){const t=T(),p=(t.prog||[]).find(x=>x.id===id);if(p&&p.ev)S.events=S.events.filter(x=>x.id!==p.ev);t.prog=(t.prog||[]).filter(x=>x.id!==id);sv();render()}
  else if(a==='mh-pcal'){const t=T(),p=(t.prog||[]).find(x=>x.id===id);if(!p)return;if(p.ev&&S.events.some(x=>x.id===p.ev)){S.events=S.events.filter(x=>x.id!==p.ev);p.ev=''}else{p.ev=uid();S.events.push({id:p.ev,t:p.t+' ('+t.name+')',d:p.d,endD:'',time:p.time||'',dur:p.time?60:0,place:p.place||t.dest||'',c:KCOL[t.kind||'Urlaub']||'#15803d'})}sv();render()}
  else if(a==='mh-vcf')vcfDlg();
  else if(a==='mh-vcf-ok'){const pick=[...document.querySelectorAll('#dlg [data-vcf]')].filter(c=>c.checked).map(c=>vcfFound[+c.dataset.vcf]).filter(Boolean);
    S.bdays=S.bdays||[];pick.forEach(b=>S.bdays.push({id:uid(),n:b.n,k:'Geburtstag',y:b.y,m:b.m,d:b.d,note:''}));vcfFound=[];const ok=sv();dlg.close();render();
    if(ok&&pick.length)open(`<h2>${pick.length} Geburtstage übernommen</h2><p class="sub">Sie stehen jetzt unter Geburtstage und im Kalender.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>`)}
  /* Finanzen */
  else if(a==='mh-gnew'){open(`<h2>Neues Sparziel</h2><label>Wofür?<input id="mh-gn" autocomplete="off" placeholder="z. B. Neues Handy"></label><div class="mh-two"><label>Ziel in Euro<input id="mh-gt" type="number" inputmode="decimal" min="1" step="0.01"></label><label>Schon gespart<input id="mh-gs" type="number" inputmode="decimal" min="0" step="0.01" value="0"></label></div><label>Bis wann (optional)<input id="mh-gb" type="date"></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="mh-gsave">Speichern</button></div>`);$('#mh-gn').focus()}
  else if(a==='mh-gsave'){const n=val('mh-gn'),t=parseFloat(val('mh-gt')),s=parseFloat(val('mh-gs'))||0;if(!n){$('#mh-gn').focus();return}if(!(t>0)){$('#mh-gt').focus();return}goals().push({id:uid(),n,target:t,saved:Math.max(0,s),by:val('mh-gb'),log:s>0?[{d:today(),a:s}]:[]});sv();dlg.close();render()}
  else if(a==='mh-gadd'){const g=id==='__alt'&&S.sparziel?{id,n:S.sparziel.n||'Mein Sparziel'}:goals().find(x=>x.id===id);if(!g)return;open(`<h2>Einzahlen: ${E(g.n)}</h2><label>Betrag in Euro (negativ = abheben)<input id="mh-ga" type="number" inputmode="decimal" step="0.01"></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="mh-gadd2" data-id="${g.id}">Speichern</button></div>`);$('#mh-ga').focus()}
  else if(a==='mh-gadd2'&&id==='__alt'){const n=parseFloat(val('mh-ga'));if(!S.sparziel||!n||!isFinite(n)){$('#mh-ga').focus();return}S.sparziel.saved=Math.max(0,Math.round(((S.sparziel.saved||0)+n)*100)/100);sv();dlg.close();render()}
  else if(a==='mh-gadd2'){const g=goals().find(x=>x.id===id),n=parseFloat(val('mh-ga'));if(!g||!n||!isFinite(n)){$('#mh-ga').focus();return}g.saved=Math.max(0,Math.round((g.saved+n)*100)/100);(g.log=g.log||[]).push({d:today(),a:n});sv();dlg.close();render()}
  else if(a==='mh-gdel'&&id==='__alt'){S.sparziel=null;sv();render()}
  else if(a==='mh-gdel'){S.goals=goals().filter(x=>x.id!==id);sv();render()}
});
})();
