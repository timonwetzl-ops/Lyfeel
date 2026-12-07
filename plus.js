(()=>{
const T=()=>iso(new Date());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const em=t=>`<p class="empty">${t}</p>`;
const short=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'short'});
const v=s=>(($(s)||{}).value||'').trim();
const tagsOf=s=>[...new Set(s.split(/[,#]/).map(x=>x.trim()).filter(Boolean))];
const tagHtml=l=>(l||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join(' ');
const fire=(a,data={})=>{const b=document.createElement('button');b.dataset.act=a;Object.assign(b.dataset,data);document.body.appendChild(b);b.click();b.remove()};
const rerender=id=>{render();const i=$(id);if(i){i.focus();const n=i.value.length;try{i.setSelectionRange(n,n)}catch(x){}}};
const st=document.createElement('style');
st.textContent=`.kan{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.pt{margin-top:6px;display:flex;gap:6px;flex-wrap:wrap}.pt .tag{font-size:11px}.nl{display:flex;gap:8px;align-items:center;margin-top:4px;font-size:13px}.nl .chk{width:20px;height:20px;font-size:12px}.hsearch{margin-left:auto;width:40px;height:40px;display:grid;place-items:center;border:1px solid var(--line);border-radius:12px;color:var(--fg)}input[type=search]{margin-bottom:10px}
:root[data-theme=dark] [style*="#1a1a1a"]{background-color:#4a4d54!important}
:root[data-theme=dark] .li i[style*="#1a1a1a"],:root[data-theme=dark] .row i[style*="#1a1a1a"]{background-color:#8a8d94!important}
.w h3{gap:6px}.w h3 span{min-width:0}.w h3 button{white-space:nowrap}`;
document.head.appendChild(st);
const hd=document.querySelector('header');
if(hd)hd.insertAdjacentHTML('beforeend','<button class="hsearch" data-act="p-search" aria-label="Suche"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>');

/* ================= AUFGABEN ================= */
let tv='list',tf='',showArch=false,tsub=[],tpick=2;
const ST=t=>t.done?'done':(t.st==='doing'?'doing':'todo');
const lg=(t,x)=>{(t.log=t.log||[]).push({at:new Date().toISOString(),x});if(t.log.length>30)t.log.shift()};
function nextDate(base,rep){
  const step=d=>{const x=new Date(d+'T12:00');
    if(rep==='daily')x.setDate(x.getDate()+1);
    else if(rep==='weekly')x.setDate(x.getDate()+7);
    else{const day=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+1);x.setDate(Math.min(day,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()))}
    return iso(x)};
  let n=step(base),i=0;while(n<=T()&&i++<400)n=step(n);return n;
}
window.onTaskDone=t=>{
  lg(t,'Erledigt');t.st='done';
  if(t.rep&&t.rep!=='none'&&!t.spawned){
    t.spawned=true;
    const n={...t,id:uid(),done:false,st:'todo',spawned:false,d:nextDate(t.d||T(),t.rep),s:t.s?nextDate(t.s,t.rep):'',sub:(t.sub||[]).map(s=>({...s,done:false})),log:[]};
    lg(n,'Wiederholung erstellt');S.tasks.push(n);
  }
};
const tRow=t=>{
  const sb=t.sub||[],dn=sb.filter(s=>s.done).length;
  return `<div class="row ${t.done?'done':''}"><button class="chk" aria-label="Erledigt umschalten" data-act="tog" data-id="${t.id}">${t.done?'✓':''}</button><div data-act="p-editT" data-id="${t.id}" style="cursor:pointer"><b>${esc(t.t)}</b><small>${t.d?'fällig '+short(t.d):'ohne Datum'}${sb.length?' · '+dn+'/'+sb.length+' Teilaufgaben':''}${t.rep&&t.rep!=='none'?' · wiederholt':''}</small>${t.tags&&t.tags.length?`<div class="pt">${tagHtml(t.tags)}</div>`:''}${sb.length?`<div class="bar"><i style="width:${dn/sb.length*100}%"></i></div>`:''}</div><span class="tag ${t.p==1?'hi':''}">${PRIO[t.p]}</span></div>`;
};
const byDue=(a,b)=>a.p-b.p||(a.d||'9').localeCompare(b.d||'9');
const kRow=t=>`<div class="row"><div data-act="p-editT" data-id="${t.id}" style="cursor:pointer"><b>${esc(t.t)}</b><small>${t.d?'fällig '+short(t.d):PRIO[t.p]}</small></div><button class="x" aria-label="Nach links" data-act="p-mv" data-id="${t.id}" data-d="-1">‹</button><button class="x" aria-label="Nach rechts" data-act="p-mv" data-id="${t.id}" data-d="1">›</button></div>`;
views.tasks=()=>{
  const all=S.tasks.filter(t=>!t.archived),tags=[...new Set(all.flatMap(t=>t.tags||[]))].sort();
  const l=all.filter(t=>!tf||(t.tags||[]).includes(tf)),open=l.filter(t=>!t.done),done=l.filter(t=>t.done),arch=S.tasks.filter(t=>t.archived);
  let body;
  if(showArch)body=arch.length?arch.map(t=>`<div class="row done"><div><b>${esc(t.t)}</b><small>archiviert</small></div><button class="tag" data-act="p-unarch" data-id="${t.id}">Wiederherstellen</button><button class="x" aria-label="Löschen" data-act="delTask" data-id="${t.id}">×</button></div>`).join(''):em('Das Archiv ist leer.');
  else if(tv==='kanban'){
    const col=(n,k)=>{const c=l.filter(t=>ST(t)===k);return `<div><h2>${n} (${c.length})</h2>${c.length?c.map(kRow).join(''):em('Leer')}</div>`};
    body=`<div class="kan">${col('Zu erledigen','todo')}${col('In Arbeit','doing')}${col('Erledigt','done')}</div>`;
  }else if(tv==='prio')body=[1,2,3].map(p=>{const c=open.filter(t=>t.p===p).sort(byDue);return `<h2>Priorität ${PRIO[p]} (${c.length})</h2>${c.length?c.map(tRow).join(''):em('Nichts offen.')}`}).join('');
  else if(tv==='due'){
    const g=[['Überfällig',t=>t.d&&t.d<T()],['Heute',t=>t.d===T()],['Diese Woche',t=>t.d>T()&&t.d<=iso(addD(new Date(),7))],['Später',t=>t.d>iso(addD(new Date(),7))],['Ohne Datum',t=>!t.d]];
    body=g.map(([n,f])=>{const c=open.filter(f).sort(byDue);return c.length?`<h2>${n} (${c.length})</h2>`+c.map(tRow).join(''):''}).join('')||em('Alles erledigt.');
  }else body=(open.length?[...open].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9')||a.p-b.p).map(tRow).join(''):em('Keine offenen Aufgaben. Lege eine an.'))+(done.length?`<h2>Erledigt (${done.length})</h2>`+done.map(tRow).join('')+'<button class="add" data-act="p-archdone">Erledigte archivieren</button>':'');
  const V=[['Liste','list'],['Fälligkeit','due'],['Priorität','prio'],['Kanban','kanban']];
  return `<h1>Aufgaben</h1><p class="sub">${all.filter(t=>!t.done).length} offen</p>`
  +`<div class="chips vsw">${V.map(([n,k])=>`<button class="${!showArch&&tv===k?'on':''}" data-act="p-view" data-v="${k}">${n}</button>`).join('')}<button class="${showArch?'on':''}" data-act="p-view" data-v="arch">Archiv${arch.length?' ('+arch.length+')':''}</button></div>`
  +(tags.length&&!showArch?`<div class="chips vsw"><button class="${!tf?'on':''}" data-act="p-tf" data-v="">Alle Tags</button>${tags.map(t=>`<button class="${tf===t?'on':''}" data-act="p-tf" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'')
  +body+`<button class="add" data-act="newTask">Aufgabe hinzufügen</button>`;
};
const subHtml=()=>tsub.length?tsub.map((s,i)=>`<div class="row ${s.done?'done':''}"><button class="chk" aria-label="Erledigt" data-act="p-subtog" data-i="${i}">${s.done?'✓':''}</button><div><b>${esc(s.t)}</b></div><button class="x" aria-label="Entfernen" data-act="p-subdel" data-i="${i}">×</button></div>`).join(''):em('Noch keine Teilaufgaben.');
function tForm(t){
  t=t||{};tsub=(t.sub||[]).map(s=>({...s}));tpick=t.p||2;
  const hist=(t.log||[]).slice(-5).reverse().map(l=>`<small class="sub" style="display:block">${new Date(l.at).toLocaleString('de-DE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${esc(l.x)}</small>`).join('');
  open(`<h2>${t.id?'Aufgabe bearbeiten':'Neue Aufgabe'}</h2><label>Titel<input id="p-t" value="${esc(t.t||'')}" autocomplete="off"></label><div class="two"><label>Start<input type="date" id="p-s" value="${t.s||''}"></label><label>Fällig<input type="date" id="p-d" value="${t.d||''}"></label></div><div id="p-pc">${chips([['hoch',1],['mittel',2],['niedrig',3]],tpick,'p-prio')}</div><label>Tags (mit Komma trennen)<input id="p-tg" value="${esc((t.tags||[]).join(', '))}" autocomplete="off"></label><label>Wiederholen, wenn erledigt<select id="p-rep">${[['none','Nicht wiederholen'],['daily','Täglich'],['weekly','Wöchentlich'],['monthly','Monatlich']].map(([k,n])=>`<option value="${k}" ${(t.rep||'none')===k?'selected':''}>${n}</option>`).join('')}</select></label><label>Notiz<textarea id="p-n" rows="3">${esc(t.note||'')}</textarea></label><h2 class="cat">Teilaufgaben</h2><div id="p-sl">${subHtml()}</div><div class="two" style="margin-top:8px"><input id="p-ns" placeholder="Neue Teilaufgabe" autocomplete="off"><button class="add" style="margin:0" data-act="p-addsub">Hinzufügen</button></div>${hist?`<h2 class="cat">Verlauf</h2>${hist}`:''}<div class="btns">${t.id?`<button data-act="p-dupT" data-id="${t.id}">Duplizieren</button>${t.done&&!t.archived?`<button data-act="p-arch" data-id="${t.id}">Archivieren</button>`:''}<button data-act="p-delT" data-id="${t.id}">Löschen</button>`:''}<button data-act="close">Abbrechen</button><button class="pri" data-act="p-saveT" data-id="${t.id||''}">Speichern</button></div>`);
  $('#p-t').focus();
}

/* ================= NOTIZEN ================= */
let nq='',nf='all';
const lines=n=>(n.b||'').split('\n');
function preview(n){
  const out=[];lines(n).forEach((ln,i)=>{if(out.length>=4||!ln.trim())return;
    const c=ln.match(/^\s*[-*]?\s*\[( |x|X)\]\s*(.*)$/);
    if(c)out.push(`<div class="nl"><button class="chk" aria-label="Abhaken" data-act="p-nchk" data-id="${n.id}" data-i="${i}">${c[1]===' '?'':'✓'}</button><span>${esc(c[2])}</span></div>`);
    else if(/^#+\s/.test(ln))out.push(`<b style="display:block;margin-top:4px">${esc(ln.replace(/^#+\s*/,''))}</b>`);
    else out.push(`<small style="display:block">${esc(ln).slice(0,110)}</small>`)});
  return out.join('');
}
views.notes=()=>{
  const base=S.notes.filter(n=>nf==='arch'?n.arch:!n.arch),folders=[...new Set(S.notes.filter(n=>!n.arch&&n.folder).map(n=>n.folder))].sort(),tags=[...new Set(S.notes.filter(n=>!n.arch).flatMap(n=>n.tags||[]))].sort();
  let l=base.filter(n=>nf==='fav'?n.fav:nf.startsWith('f:')?n.folder===nf.slice(2):nf.startsWith('t:')?(n.tags||[]).includes(nf.slice(2)):true);
  if(nq.trim()){const q=nq.trim().toLowerCase();l=l.filter(n=>((n.t||'')+' '+(n.b||'')+' '+(n.tags||[]).join(' ')+' '+(n.folder||'')).toLowerCase().includes(q))}
  l.sort((a,b)=>(b.fav?1:0)-(a.fav?1:0)||(b.at||0)-(a.at||0));
  const ch=(k,n)=>`<button class="${nf===k?'on':''}" data-act="p-nf" data-v="${esc(k)}">${esc(n)}</button>`;
  return back('Notizen')+`<input id="p-nq" type="search" placeholder="Notizen durchsuchen" value="${esc(nq)}" autocomplete="off">`
  +`<div class="chips vsw">${ch('all','Alle')}${ch('fav','Favoriten')}${folders.map(f=>ch('f:'+f,f)).join('')}${tags.map(t=>ch('t:'+t,'#'+t)).join('')}${ch('arch','Archiv')}</div>`
  +(l.length?l.map(n=>`<div class="row"><button class="x" aria-label="Favorit" data-act="p-fav" data-id="${n.id}">${n.fav?'★':'☆'}</button><div data-act="editN" data-id="${n.id}" style="cursor:pointer"><b>${esc(n.t)}</b>${n.folder?`<small>${esc(n.folder)}</small>`:''}${preview(n)}${n.tags&&n.tags.length?`<div class="pt">${tagHtml(n.tags)}</div>`:''}</div><button class="tag" data-act="p-narch" data-id="${n.id}">${n.arch?'Zurück':'Archiv'}</button></div>`).join(''):em('Keine Notizen gefunden.'))
  +'<button class="add" data-act="newN">Notiz hinzufügen</button>';
};
function nForm(n){
  n=n||{};
  open(`<h2>${n.id?'Notiz bearbeiten':'Neue Notiz'}</h2><label>Titel<input id="p-nt" value="${esc(n.t||'')}" autocomplete="off"></label><div class="two"><label>Ordner<input id="p-nfo" value="${esc(n.folder||'')}" autocomplete="off" placeholder="zum Beispiel Schule"></label><label>Tags<input id="p-ntg" value="${esc((n.tags||[]).join(', '))}" autocomplete="off"></label></div><label>Text<textarea id="p-nb" rows="9">${esc(n.b||'')}</textarea></label><p class="sub" style="font-size:12px">Tipp: „# Überschrift“ und „- [ ] Aufgabe“ für eine Checkliste.</p><div class="btns">${n.id?`<button data-act="p-delN" data-id="${n.id}">Löschen</button>`:''}<button data-act="close">Abbrechen</button><button class="pri" data-act="p-saveN" data-id="${n.id||''}">Speichern</button></div>`);
  $('#p-nt').focus();
}

/* ================= GEBURTSTAGE ================= */
const bd=()=>S.bdays||(S.bdays=[]);
const KINDS=[['Geburtstag','Geburtstag'],['Jahrestag','Jahrestag'],['Ereignis','Ereignis']];
let bk='Geburtstag',byr=1;
function occ(b){const n=new Date();n.setHours(12,0,0,0);let y=n.getFullYear(),d=new Date(y,b.m-1,b.d,12);if(d<n){y++;d=new Date(y,b.m-1,b.d,12)}return{days:Math.round((d-n)/864e5),year:y}}
const when=n=>n===0?'heute':n===1?'morgen':'in '+n+' Tagen';
views.bday=()=>{
  const l=bd().map(b=>({...b,...occ(b)})).sort((a,b)=>a.days-b.days);
  return back('Geburtstage')+'<p class="sub">Geburtstage und Jahrestage erscheinen auch im Kalender.</p>'
  +(l.length?l.map(b=>`<div class="row"><div data-act="p-openB" data-id="${b.id}" style="cursor:pointer"><b>${esc(b.n)}</b><small>${b.k} · ${b.d}.${b.m}.${b.y?b.y:''}${b.y?' · wird '+(b.year-b.y):''}</small></div><span class="tag ${b.days<8?'hi':''}">${when(b.days)}</span></div>`).join(''):em('Noch nichts eingetragen.'))
  +'<button class="add" data-act="p-newB">Eintrag hinzufügen</button>';
};
function bForm(b){
  b=b||{};bk=b.k||'Geburtstag';byr=b.y||!b.id?1:0;
  const dt=b.id?(b.y||2000)+'-'+pad(b.m)+'-'+pad(b.d):'';
  open(`<h2>${b.id?'Eintrag bearbeiten':'Neuer Eintrag'}</h2><label>Name oder Anlass<input id="p-bn" value="${esc(b.n||'')}" autocomplete="off"></label><div id="p-bk">${chips(KINDS,bk,'p-bkind')}</div><label>Datum<input type="date" id="p-bd" value="${dt}"></label><div id="p-by">${chips([['Mit Jahr',1],['Ohne Jahr',0]],byr,'p-byear')}</div><label>Notiz<textarea id="p-bnote" rows="2">${esc(b.note||'')}</textarea></label><div class="btns">${b.id?`<button data-act="p-delB" data-id="${b.id}">Löschen</button>`:''}<button data-act="close">Abbrechen</button><button class="pri" data-act="p-saveB" data-id="${b.id||''}">Speichern</button></div>`);
  $('#p-bn').focus();
}
window.openBday=id=>bForm(bd().find(x=>x.id===id));
if(window.HOME_DEFS)HOME_DEFS.bday={cat:'Persönliche Informationen',n:'Geburtstage',d:'Die nächsten Geburtstage und Jahrestage.',link:'bday',r:s=>{
  const l=bd().map(b=>({...b,...occ(b)})).filter(b=>b.days<=90).sort((a,b)=>a.days-b.days).slice(0,s==='s'?3:s==='m'?5:10);
  return l.length?l.map(b=>`<button class="li" data-act="p-openB" data-id="${b.id}"><b>${esc(b.n)}</b><span>${when(b.days)}</span></button>`).join(''):'<p class="sub" style="padding:6px 0">Nichts in den nächsten 90 Tagen.</p>'}};

/* ================= SUCHE ================= */
let sq='';
const has=(q,...a)=>a.join(' ').toLowerCase().includes(q);
function results(q){
  const g=[],row=(act,id,t,s,c)=>`<button class="row go" data-act="${act}" data-id="${id}" data-v="${id}"><i style="background:${c||'var(--line)'}"></i><div><b>${esc(t)}</b><small>${s}</small></div></button>`;
  const add=(n,l)=>{if(l.length)g.push(`<h2>${n} (${l.length})</h2>`+l.slice(0,8).join(''))};
  add('Termine',S.events.filter(e=>has(q,e.t,e.place,e.note)).map(e=>row('x-editEv',e.id,e.t,short(e.d)+(e.time?' '+e.time:''),e.c)));
  add('Aufgaben',S.tasks.filter(t=>has(q,t.t,t.note,(t.tags||[]).join(' '),(t.sub||[]).map(s=>s.t).join(' '))).map(t=>row('p-editT',t.id,t.t,(t.done?'erledigt':'offen')+(t.d?' · fällig '+short(t.d):''))));
  add('Notizen',S.notes.filter(n=>has(q,n.t,n.b,(n.tags||[]).join(' '),n.folder)).map(n=>row('editN',n.id,n.t,esc((n.b||'').slice(0,80)))));
  add('Schule',S.school.filter(x=>has(q,x.f,x.t,x.k)).map(x=>row('go','school',(x.f?x.f+': ':'')+x.t,x.k+(x.d?' · '+short(x.d):''))));
  add('Geburtstage',bd().filter(b=>has(q,b.n,b.note,b.k)).map(b=>row('p-openB',b.id,b.n,b.k+' · '+b.d+'.'+b.m+'.')));
  add('Finanzen',S.money.filter(x=>has(q,x.t,x.k)).map(x=>row('go','money',x.t,short(x.d)+' · '+eur(x.a))));
  add('Reisen',S.trips.filter(t=>has(q,t.name,t.note)).map(t=>row('go','trips',t.name,t.from?short(t.from):'')));
  return g.join('')||em('Nichts gefunden.');
}
views.search=()=>{
  const q=sq.trim().toLowerCase();
  return back('Suche')+`<input id="p-sq" type="search" placeholder="Termine, Aufgaben, Notizen, Schule …" value="${esc(sq)}" autocomplete="off">`+(q.length<2?em('Tippe mindestens zwei Buchstaben.'):results(q));
};

/* ================= Klicks ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,d=b.dataset,T0=()=>S.tasks.find(x=>x.id===id),N0=()=>S.notes.find(x=>x.id===id);
  if(a==='p-search'){view='search';render();const i=$('#p-sq');if(i)i.focus()}
  /* Aufgaben */
  else if(a==='newTask')tForm();
  else if(a==='p-editT')tForm(T0());
  else if(a==='p-view'){if(d.v==='arch')showArch=true;else{showArch=false;tv=d.v}render()}
  else if(a==='p-tf'){tf=d.v;render()}
  else if(a==='p-prio'){tpick=+d.v;$('#p-pc').innerHTML=chips([['hoch',1],['mittel',2],['niedrig',3]],tpick,'p-prio')}
  else if(a==='p-addsub'){const t=v('#p-ns');if(!t)return;tsub.push({id:uid(),t,done:false});$('#p-sl').innerHTML=subHtml();$('#p-ns').value='';$('#p-ns').focus()}
  else if(a==='p-subtog'){tsub[+d.i].done=!tsub[+d.i].done;$('#p-sl').innerHTML=subHtml()}
  else if(a==='p-subdel'){tsub.splice(+d.i,1);$('#p-sl').innerHTML=subHtml()}
  else if(a==='p-saveT'){
    const t=v('#p-t');if(!t){$('#p-t').focus();return}
    const o={t,s:v('#p-s'),d:v('#p-d'),p:tpick,tags:tagsOf(v('#p-tg')),rep:$('#p-rep').value,note:$('#p-n').value,sub:tsub};
    if(o.s&&o.d&&o.s>o.d){$('#p-d').focus();return}
    const x=T0();
    if(x){Object.assign(x,o);lg(x,'Bearbeitet')}else{const n={id:uid(),done:false,st:'todo',...o};lg(n,'Erstellt');S.tasks.push(n)}
    save();dlg.close();render();
  }
  else if(a==='p-dupT'){const x=T0(),n={...x,id:uid(),t:x.t+' (Kopie)',done:false,st:'todo',archived:false,spawned:false,sub:(x.sub||[]).map(s=>({...s,id:uid(),done:false})),log:[]};lg(n,'Dupliziert');S.tasks.push(n);save();dlg.close();render()}
  else if(a==='p-delT'){S.tasks=S.tasks.filter(x=>x.id!==id);save();dlg.close();render()}
  else if(a==='p-arch'){const x=T0();x.archived=true;lg(x,'Archiviert');save();dlg.close();render()}
  else if(a==='p-unarch'){const x=T0();x.archived=false;save();render()}
  else if(a==='p-archdone'){S.tasks.forEach(x=>{if(x.done&&!x.archived){x.archived=true;lg(x,'Archiviert')}});save();render()}
  else if(a==='p-mv'){const x=T0(),s=ST(x),i=['todo','doing','done'].indexOf(s),j=Math.max(0,Math.min(2,i+ +d.d));if(i===j)return;
    if(j===2){x.done=true;window.onTaskDone(x)}else{x.done=false;x.st=['todo','doing'][j];lg(x,j?'In Arbeit':'Zu erledigen')}save();render()}
  /* Notizen */
  else if(a==='newN')nForm();
  else if(a==='editN')nForm(N0());
  else if(a==='p-nf'){nf=d.v;render()}
  else if(a==='p-fav'){const n=N0();n.fav=!n.fav;save();render()}
  else if(a==='p-narch'){const n=N0();n.arch=!n.arch;save();render()}
  else if(a==='p-nchk'){const n=N0(),l=lines(n),i=+d.i;l[i]=l[i].replace(/\[( |x|X)\]/,(m,c)=>c===' '?'[x]':'[ ]');n.b=l.join('\n');save();render()}
  else if(a==='p-saveN'){
    const t=v('#p-nt'),bb=$('#p-nb').value;if(!t&&!bb.trim()){$('#p-nt').focus();return}
    const o={t:t||'Ohne Titel',b:bb,folder:v('#p-nfo'),tags:tagsOf(v('#p-ntg')),at:Date.now()},x=N0();
    if(x)Object.assign(x,o);else S.notes.unshift({id:uid(),...o});save();dlg.close();render();
  }
  else if(a==='p-delN'){S.notes=S.notes.filter(x=>x.id!==id);save();dlg.close();render()}
  /* Geburtstage */
  else if(a==='p-newB')bForm();
  else if(a==='p-openB')bForm(bd().find(x=>x.id===id));
  else if(a==='p-bkind'){bk=d.v;$('#p-bk').innerHTML=chips(KINDS,bk,'p-bkind')}
  else if(a==='p-byear'){byr=+d.v;$('#p-by').innerHTML=chips([['Mit Jahr',1],['Ohne Jahr',0]],byr,'p-byear')}
  else if(a==='p-saveB'){
    const n=v('#p-bn'),dt=v('#p-bd');if(!n){$('#p-bn').focus();return}if(!dt){$('#p-bd').focus();return}
    const o={n,k:bk,y:byr?+dt.slice(0,4):null,m:+dt.slice(5,7),d:+dt.slice(8,10),note:v('#p-bnote')},x=bd().find(z=>z.id===id);
    if(x)Object.assign(x,o);else bd().push({id:uid(),...o});save();dlg.close();render();
  }
  else if(a==='p-delB'){S.bdays=bd().filter(x=>x.id!==id);save();dlg.close();render()}
  /* Termine */
  else if(a==='p-dupEv'){const x=S.events.find(z=>z.id===id);if(!x)return;S.events.push({...x,id:uid(),t:x.t+' (Kopie)'});save();dlg.close();render()}
});
document.addEventListener('input',e=>{
  if(e.target.id==='p-nq'){nq=e.target.value;rerender('#p-nq')}
  else if(e.target.id==='p-sq'){sq=e.target.value;rerender('#p-sq')}
});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!dlg.open&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')){e.preventDefault();fire('p-search')}
});
const fixBars=()=>document.querySelectorAll('.bar i').forEach(i=>{const w=i.style.width;if(w)i.style.setProperty('width',w,'important')});
const r2=render;render=()=>{r2();fixBars()};
render();
})();
