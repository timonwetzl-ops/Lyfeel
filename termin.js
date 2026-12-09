/* LYFEEL – Termine wie bei Google Kalender (großes Formular mit Ganztägig, mehreren Benachrichtigungen,
   Beschäftigt/Frei, Teilnehmern) und der Tagesplan im Stil von Structured (Zeitleiste mit freien Lücken). */
(()=>{
const pad2=n=>String(n).padStart(2,'0');
const m2t=m=>pad2(Math.floor(m/60)%24)+':'+pad2(m%60);
const t2m=t=>t?+t.slice(0,2)*60+ +t.slice(3,5):0;
const UNITS=[['min','Minuten'],['h','Stunden'],['d','Tage'],['w','Wochen']];
const UM={min:1,h:60,d:1440,w:10080};
let pendTime=null,alerts=[],guests=[];
const fire=(act,ds)=>{const b=document.createElement('button');b.dataset.act=act;Object.assign(b.dataset,ds||{});b.style.display='none';document.body.appendChild(b);b.click();b.remove()};
window.lyNewEv=(d,time,dur)=>{pendTime=time?{time,dur:dur||60}:null;fire('x-newEv',{d})};
window.lyEditEv=id=>fire('x-editEv',{id});
/* ---------- Formular umbauen, sobald es geöffnet wird ---------- */
const alHtml=()=>alerts.map((a,i)=>`<div class='evx-al'><input type='number' min='0' max='999' value='${a.n}' data-i='${i}' class='evx-n'><select data-i='${i}' class='evx-u'>${UNITS.map(([v,n])=>`<option value='${v}' ${a.u===v?'selected':''}>${n}</option>`).join('')}</select><span class='evx-vor'>vorher</span><button type='button' class='evx-x' data-act='evx-delal' data-i='${i}' aria-label='Entfernen'>×</button></div>`).join('')+`<button type='button' class='evx-link' data-act='evx-addal'>Benachrichtigung hinzufügen</button>`;
const gHtml=()=>`<div class='evx-gl'>${guests.map((g,i)=>`<span class='evx-g'>${esc(g)}<button type='button' data-act='evx-delg' data-i='${i}' aria-label='Entfernen'>×</button></span>`).join('')}</div>`;
const IC={pin:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><path d='M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z'/><circle cx='12' cy='11' r='2.2'/></svg>`,bell:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><path d='M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z'/><path d='M10 20a2 2 0 0 0 4 0'/></svg>`,cal:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><rect x='4' y='5' width='16' height='15' rx='2'/><path d='M4 10h16M9 3v4M15 3v4'/></svg>`,bag:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><rect x='4' y='7' width='16' height='12' rx='2'/><path d='M9 7V5h6v2'/></svg>`,txt:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'><path d='M5 7h14M5 12h14M5 17h9'/></svg>`,rep:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><path d='M17 2l3 3-3 3'/><path d='M4 11V9a4 4 0 0 1 4-4h12'/><path d='M7 22l-3-3 3-3'/><path d='M20 13v2a4 4 0 0 1-4 4H4'/></svg>`,ppl:`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><circle cx='9' cy='8' r='3.2'/><path d='M3 20a6 6 0 0 1 12 0'/><circle cx='17' cy='9' r='2.5'/><path d='M15.5 14.5A5 5 0 0 1 21 19'/></svg>`};
function enhance(){const d=document.getElementById('dlg');if(!d||d.classList.contains('evx')||!d.querySelector('#x-t'))return;
const save=d.querySelector(`[data-act='x-saveEv']`);const id=save?save.dataset.id:'';const ev=id?(S.events||[]).find(z=>z.id===id):null;
alerts=ev&&Array.isArray(ev.alerts)?ev.alerts.map(a=>({...a})):(ev?[]:[{n:30,u:'min'}]);guests=ev&&Array.isArray(ev.guests)?ev.guests.slice():[];
const busy=ev&&ev.busy==='free'?'free':'busy';
const grab=s=>{const el=d.querySelector(s);return el?(el.closest('label')||el):null};
const f={t:d.querySelector('#x-t'),d:d.querySelector('#x-d'),ed:d.querySelector('#x-endD'),s:d.querySelector('#x-s'),e:d.querySelector('#x-e'),rep:d.querySelector('#x-repeat'),until:d.querySelector('#x-until'),place:d.querySelector('#x-place'),note:d.querySelector('#x-note'),cc:d.querySelector('#x-cc')};
if(pendTime&&!ev){f.s.value=pendTime.time;f.e.value=m2t(t2m(pendTime.time)+pendTime.dur)}pendTime=null;
const allday=!f.s.value;
const btns=d.querySelector('.btns');const calPick=d.querySelector('#cal-pick');
const wrap=document.createElement('div');wrap.className='evx-wrap';
wrap.innerHTML=`<div class='evx-top'><button type='button' class='evx-close' data-act='close' aria-label='Schließen'>×</button><div class='evx-title'></div><button type='button' class='evx-save' data-act='evx-save'>Speichern</button></div>
<div class='evx-when'><span class='evx-d1'></span><span class='evx-s1'></span><span class='evx-zu'>bis</span><span class='evx-e1'></span><span class='evx-d2'></span></div>
<div class='evx-opts'><label class='evx-chk'><input type='checkbox' id='evx-allday' ${allday?'checked':''}> Den ganzen Tag</label><span class='evx-rep'></span><span class='evx-until'></span></div>
<div class='evx-grid'><div class='evx-main'><div class='evx-row'><span class='evx-ic'>${IC.pin}</span><div class='evx-place'></div></div>
<div class='evx-row'><span class='evx-ic'>${IC.bell}</span><div class='evx-als' id='evx-als'>${alHtml()}</div></div>
<div class='evx-row'><span class='evx-ic'>${IC.cal}</span><div class='evx-calc'></div></div>
<div class='evx-row'><span class='evx-ic'>${IC.bag}</span><div><select id='evx-busy'><option value='busy' ${busy==='busy'?'selected':''}>Beschäftigt</option><option value='free' ${busy==='free'?'selected':''}>Frei</option></select></div></div>
<div class='evx-row'><span class='evx-ic'>${IC.txt}</span><div class='evx-note'></div></div></div>
<div class='evx-side'><h3>Teilnehmer</h3><div class='evx-gin'><input id='evx-gname' placeholder='Name hinzufügen' autocomplete='off'><button type='button' data-act='evx-addg'>＋</button></div><div id='evx-gbox'>${gHtml()}</div><p class='evx-hint'>${(window.lyFam&&lyFam.members&&lyFam.members().length)?'Vorschläge aus deiner Familie:':''}</p><div class='evx-sug'>${(window.lyFam&&lyFam.members?lyFam.members():[]).map(n=>`<button type='button' data-act='evx-sugg' data-n='${esc(n)}'>${esc(n)}</button>`).join('')}</div></div></div>`;
const put=(sel,el,ph)=>{const box=wrap.querySelector(sel);if(!el||!box)return;if(ph)el.placeholder=ph;box.appendChild(el)};
put('.evx-title',f.t,'Titel hinzufügen');put('.evx-d1',f.d);put('.evx-s1',f.s);put('.evx-e1',f.e);put('.evx-d2',f.ed);put('.evx-rep',f.rep);put('.evx-until',f.until);put('.evx-place',f.place,'Ort hinzufügen');put('.evx-note',f.note,'Beschreibung hinzufügen');
const calc=wrap.querySelector('.evx-calc');if(calPick)calc.appendChild(calPick);if(f.cc)calc.appendChild(f.cc);
if(f.until){f.until.title='Wiederholen bis';}
[...d.children].forEach(x=>{if(x!==btns)x.remove()});d.prepend(wrap);d.classList.add('evx');
const tog=()=>{const on=d.querySelector('#evx-allday').checked;wrap.classList.toggle('is-allday',on)};tog();
const ru=()=>{wrap.querySelector('.evx-until').style.display=f.rep.value==='none'?'none':''};ru();f.rep.addEventListener('change',ru);
d.querySelector('#evx-allday').addEventListener('change',()=>{if(!d.querySelector('#evx-allday').checked&&!f.s.value){f.s.value='09:00';f.e.value='10:00'}tog()});
f.s.addEventListener('change',()=>{if(f.s.value&&(!f.e.value||t2m(f.e.value)<=t2m(f.s.value)))f.e.value=m2t(t2m(f.s.value)+60)});
setTimeout(()=>{try{if(!ev)f.t.focus()}catch(e){}},50)}
new MutationObserver(enhance).observe(document.getElementById('dlg'),{childList:true});
document.getElementById('dlg').addEventListener('close',()=>document.getElementById('dlg').classList.remove('evx'));
const readAl=()=>{document.querySelectorAll('.evx-n').forEach(i=>{alerts[+i.dataset.i].n=Math.max(0,+i.value||0)});document.querySelectorAll('.evx-u').forEach(s=>{alerts[+s.dataset.i].u=s.value})};
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act^='evx-']`);if(!b)return;const a=b.dataset.act;
if(a==='evx-save'){const s=document.querySelector(`#dlg [data-act='x-saveEv']`);if(s)s.click();return}
if(a==='evx-addal'){readAl();alerts.push({n:10,u:'min'});document.getElementById('evx-als').innerHTML=alHtml();try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(x){}}
else if(a==='evx-delal'){readAl();alerts.splice(+b.dataset.i,1);document.getElementById('evx-als').innerHTML=alHtml()}
else if(a==='evx-addg'||a==='evx-sugg'){const i=document.getElementById('evx-gname');const n=(a==='evx-sugg'?b.dataset.n:(i.value||'')).trim();if(n&&!guests.includes(n))guests.push(n);i.value='';document.getElementById('evx-gbox').innerHTML=gHtml()}
else if(a==='evx-delg'){guests.splice(+b.dataset.i,1);document.getElementById('evx-gbox').innerHTML=gHtml()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='evx-gname'){e.preventDefault();document.querySelector(`[data-act='evx-addg']`).click()}});
/* Speichern: vorher Ganztägig umsetzen, danach Zusatzfelder am Termin speichern */
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='x-saveEv']`);if(!b)return;const d=document.getElementById('dlg');if(!d.classList.contains('evx'))return;
readAl();const ad=d.querySelector('#evx-allday');if(ad&&ad.checked){d.querySelector('#x-s').value='';d.querySelector('#x-e').value=''}
const id=b.dataset.id,before=new Set((S.events||[]).map(z=>z.id)),extra={alerts:alerts.filter(a=>a.n>=0).map(a=>({n:+a.n,u:a.u})),busy:(d.querySelector('#evx-busy')||{}).value||'busy',guests:guests.slice()};
setTimeout(()=>{let ev=id?S.events.find(z=>z.id===id):S.events.find(z=>!before.has(z.id));if(ev&&!d.open){Object.assign(ev,extra);save();render()}},0)},true);
/* ---------- Benachrichtigungen für Termine ---------- */
let fired={};try{fired=JSON.parse(localStorage.getItem('lyAlerts')||'{}')}catch(e){}
function check(){const now=Date.now(),t0=new Date();const days=[iso(t0),iso(new Date(now+864e5))];let ch=false;
days.forEach(d=>{(evsOn(d)||[]).forEach(e=>{const src=(S.events||[]).find(z=>z.id===e.id);if(!src||!Array.isArray(src.alerts)||!src.alerts.length)return;const start=new Date(d+'T'+(e.time||'09:00')).getTime();
src.alerts.forEach(a=>{const at=start-(+a.n||0)*UM[a.u||'min']*6e4,k=e.id+'|'+d+'|'+a.n+a.u;if(now>=at&&now<start+3e5&&!fired[k]){fired[k]=now;ch=true;const txt=e.t+(e.time?' um '+e.time:' (ganztägig)')+(a.n?' – in '+a.n+' '+(UNITS.find(u=>u[0]===a.u)||['',''])[1]:' – jetzt');
try{if(window.ban)ban('Termin: '+txt)}catch(x){}try{if('Notification' in window&&Notification.permission==='granted')new Notification('LYFEEL',{body:txt,icon:'icon.svg'})}catch(x){}}})})});
if(ch){const lim=now-864e5*3;for(const k in fired)if(fired[k]<lim)delete fired[k];try{localStorage.setItem('lyAlerts',JSON.stringify(fired))}catch(e){}}}
setInterval(check,30000);setTimeout(check,4000);
/* ---------- Tagesplan (wie Structured) ---------- */
let pd=iso(new Date());
const ICONS=[[/schul|mathe|deutsch|englisch|bio|physik|chemie|test|arbeit|lern|hausaufg|vokab/i,`<path d='M4 6.5C4 5.7 4.7 5 5.5 5H11v14H5.5A1.5 1.5 0 0 1 4 17.5z'/><path d='M20 6.5c0-.8-.7-1.5-1.5-1.5H13v14h5.5c.8 0 1.5-.7 1.5-1.5z'/>`],[/sport|training|fußball|fussball|schwimm|lauf|tanz|turn|reit|tennis|gym/i,`<circle cx='14' cy='4.5' r='1.8'/><path d='M8 21l3-6 3 2v5M6 11l4-3 4 1 3 3M11 15l2-5'/>`],[/essen|frühstück|mittag|abendbrot|abendessen|pizza|kochen/i,`<path d='M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10'/>`],[/arzt|zahnarzt|termin beim|praxis/i,`<path d='M12 5v14M5 12h14'/>`],[/geburtstag|party|feier/i,`<path d='M4 10h16v10H4zM4 14h16M12 10v10M12 10c-2-4-5-3-4-1M12 10c2-4 5-3 4-1'/>`],[/schlaf|bett|aufstehen|wecker/i,`<path d='M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'/>`],[/musik|klavier|gitarre|chor|band/i,`<path d='M9 18V5l11-2v13'/><circle cx='6.5' cy='18' r='2.5'/><circle cx='17.5' cy='16' r='2.5'/>`],[/einkauf|einkaufen|laden|markt/i,`<path d='M5 7h14l-1.5 12h-11z'/><path d='M9 7a3 3 0 0 1 6 0'/>`],[/erinnerung|alarm/i,`<path d='M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z'/>`]];
const iconFor=(t,k)=>{let p=`<rect x='4.5' y='5.5' width='15' height='14' rx='2'/><path d='M4.5 10h15'/>`;if(k==='task')p=`<path d='M5 12l4 4 10-10'/>`;for(const [r,s] of ICONS)if(r.test(t||'')){p=s;break}return `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`};
const doneMap=()=>S.planDone||(S.planDone={});
const dur=m=>{const h=Math.floor(m/60),mi=m%60;return (h?h+' Std.':'')+(h&&mi?' ':'')+(mi?mi+' Min.':'')};
function items(d){const L=[];(evsOn(d)||[]).forEach(e=>{if(e.hol&&!e.time){L.push({k:'hol',id:e.id,t:e.t,c:e.c||'#64748b'});return}L.push({k:e.school?'school':e.bday?'bday':'ev',id:e.id,t:e.t,time:e.time||'',dur:e.time?(e.dur||60):0,c:e.c||'#7c3aed',place:e.place})});
(S.tasks||[]).filter(t=>t.d===d).forEach(t=>L.push({k:'task',id:t.id,t:t.t,time:t.time||'',dur:t.time?(t.dur||30):0,c:'#0ea5e9',done:t.done}));
(S.rem||[]).filter(r=>r.rep==='once'?r.d===d:(r.d<=d&&(r.rep==='day'||new Date(r.d+'T12:00').getDay()===new Date(d+'T12:00').getDay()))).forEach(r=>L.push({k:'rem',id:r.id,t:r.t,time:r.time,dur:0,c:'#db2777'}));
L.forEach(x=>{if(x.k!=='task')x.done=!!doneMap()[d+'|'+x.k+'|'+x.id]});return L}
views.plan=()=>{const today=iso(new Date()),L=items(pd),timed=L.filter(x=>x.time).sort((a,b)=>a.time.localeCompare(b.time)),untimed=L.filter(x=>!x.time);
const all=L.filter(x=>x.k!=='hol'),dn=all.filter(x=>x.done).length;const base=new Date(pd+'T12:00');const wd=(base.getDay()+6)%7;const mon=new Date(base);mon.setDate(base.getDate()-wd);
let h=`<div class='pl-head'><div><p class='eyebrow'>${pd===today?'Heute':new Date(pd+'T12:00').toLocaleDateString('de-DE',{weekday:'long'})}</p><h1>${new Date(pd+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'long'})}</h1></div><div class='pl-prog'><svg viewBox='0 0 36 36'><circle cx='18' cy='18' r='15' fill='none' stroke='var(--line)' stroke-width='4'/><circle cx='18' cy='18' r='15' fill='none' stroke='var(--accent,#7c3aed)' stroke-width='4' stroke-linecap='round' stroke-dasharray='${all.length?(dn/all.length*94.2).toFixed(1):0} 94.2' transform='rotate(-90 18 18)'/></svg><span>${dn}/${all.length}</span></div></div>`;
h+=`<div class='pl-week'><button class='pl-nav' data-act='pl-day' data-d='${iso(new Date(mon.getTime()-7*864e5))}' aria-label='Vorige Woche'>‹</button>`+[0,1,2,3,4,5,6].map(i=>{const x=new Date(mon);x.setDate(mon.getDate()+i);const s=iso(x);const n=items(s).filter(z=>z.k!=='hol').length;return `<button class='pl-wd ${s===pd?'on':''} ${s===today?'today':''}' data-act='pl-day' data-d='${s}'><small>${x.toLocaleDateString('de-DE',{weekday:'short'}).replace('.','')}</small><b>${x.getDate()}</b><i>${n?'•'.repeat(Math.min(3,n)):''}</i></button>`}).join('')+`<button class='pl-nav' data-act='pl-day' data-d='${iso(new Date(mon.getTime()+7*864e5))}' aria-label='Nächste Woche'>›</button></div>`;
if(untimed.length)h+=`<div class='pl-allday'>`+untimed.map(x=>`<div class='pl-chip ${x.done?'done':''}' style='--c:${x.c}'><span class='pl-ci'>${iconFor(x.t,x.k)}</span><span>${esc(x.t)}</span>${x.k==='hol'?'':`<button class='pl-ck' data-act='pl-done' data-k='${x.k}' data-id='${x.id}' aria-label='Erledigt'>${x.done?'✓':''}</button>`}</div>`).join('')+`</div>`;
h+=`<div class='pl-line'>`;let cur=6*60;const nowM=new Date().getHours()*60+new Date().getMinutes();let nowDrawn=pd!==today;
const nowLine=()=>`<div class='pl-now'><span>${m2t(nowM)}</span><i></i></div>`;
const gap=(a,b)=>{if(b-a<30)return '';let s='';if(!nowDrawn&&nowM>=a&&nowM<b){s+=nowLine();nowDrawn=true}return s+`<button class='pl-gap' data-act='pl-add' data-t='${m2t(a)}' data-dur='${Math.min(60,b-a)}'><span>Freie Zeit · ${dur(b-a)}</span><b>＋</b></button>`};
if(!timed.length){h+=`<div class='pl-empty'>Noch nichts mit Uhrzeit geplant.<br>Tippe auf ＋, um deinen Tag zu füllen.</div>`}
timed.forEach((x,i)=>{const st=t2m(x.time),en=st+(x.dur||0);if(i===0&&st>cur)cur=st;h+=gap(cur,st);if(!nowDrawn&&nowM<st){h+=nowLine();nowDrawn=true}
const hgt=Math.max(64,Math.min(220,(x.dur||15)*1.1));h+=`<div class='pl-it ${x.done?'done':''}' style='--c:${x.c};min-height:${hgt}px'><div class='pl-time'>${x.time}${x.dur?`<small>${m2t(en)}</small>`:''}</div><button class='pl-pill' data-act='pl-open' data-k='${x.k}' data-id='${x.id}' style='height:${hgt}px'>${iconFor(x.t,x.k)}</button><button class='pl-body' data-act='pl-open' data-k='${x.k}' data-id='${x.id}'><small>${x.time}${x.dur?' – '+m2t(en)+' ('+dur(x.dur)+')':''}</small><b>${esc(x.t)}</b>${x.place?`<small>${esc(x.place)}</small>`:''}</button><button class='pl-ck' data-act='pl-done' data-k='${x.k}' data-id='${x.id}' aria-label='Erledigt'>${x.done?'✓':''}</button></div>`;cur=Math.max(cur,en||st)});
if(timed.length)h+=gap(cur,Math.max(cur,22*60));if(!nowDrawn&&pd===today)h+=nowLine();h+=`</div>`;
const inbox=(S.tasks||[]).filter(t=>!t.done&&!t.d).slice(0,12);
h+=`<h2>Eingang</h2><p class='sub'>Aufgaben ohne Tag – plane sie mit einem Tipp ein.</p>`+(inbox.length?inbox.map(t=>`<div class='row'><div><b>${esc(t.t)}</b></div><button class='tag' data-act='pl-take' data-id='${t.id}'>Einplanen</button></div>`).join(''):`<p class='empty'>Dein Eingang ist leer.</p>`);
return h+`<button class='fab' aria-label='Neu planen' data-act='pl-add' data-t=''>+</button>`};
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act^='pl-']`);if(!b)return;const a=b.dataset.act,k=b.dataset.k,id=b.dataset.id;
if(a==='pl-day'){pd=b.dataset.d;render()}
else if(a==='pl-done'){if(k==='task'){const t=S.tasks.find(z=>z.id===id);if(t)t.done=!t.done}else{const key=pd+'|'+k+'|'+id,m=doneMap();if(m[key])delete m[key];else m[key]=true}save();render()}
else if(a==='pl-open'){if(k==='ev')lyEditEv(id);else if(k==='school')fire('x-openSchool',{id});else if(k==='task'){view='tasks';render()}else if(k==='rem'){view='rem';render()}}
else if(a==='pl-add'){const t=b.dataset.t;if(t)lyNewEv(pd,t,+b.dataset.dur||60);else open(`<h2>Was möchtest du planen?</h2><div class='qa'><button data-act='pl-q' data-w='ev'>Termin</button><button data-act='pl-q' data-w='task'>Aufgabe für diesen Tag</button></div><div class='btns'><button data-act='close'>Abbrechen</button></div>`)}
else if(a==='pl-q'){if(b.dataset.w==='ev'){dlg.close();lyNewEv(pd,'',60)}else open(`<h2>Aufgabe für ${new Date(pd+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</h2><label>Was?<input id='pl-tt' autocomplete='off'></label><label>Uhrzeit (optional)<input type='time' id='pl-th'></label><label>Dauer<select id='pl-td'>${[15,30,45,60,90,120].map(m=>`<option value='${m}' ${m===30?'selected':''}>${dur(m)}</option>`).join('')}</select></label><div class='btns'><button data-act='close'>Abbrechen</button><button class='pri' data-act='pl-savetask'>Speichern</button></div>`)}
else if(a==='pl-savetask'){const t=($('#pl-tt').value||'').trim();if(!t){$('#pl-tt').focus();return}S.tasks.push({id:uid(),t,d:pd,p:2,done:false,time:$('#pl-th').value||'',dur:+$('#pl-td').value||30});save();dlg.close();render()}
else if(a==='pl-take'){const t=S.tasks.find(z=>z.id===id);if(!t)return;open(`<h2>„${esc(t.t)}“ einplanen</h2><label>Tag<input type='date' id='pl-ttd' value='${pd}'></label><label>Uhrzeit (optional)<input type='time' id='pl-tth'></label><div class='btns'><button data-act='close'>Abbrechen</button><button class='pri' data-act='pl-take2' data-id='${id}'>Einplanen</button></div>`)}
else if(a==='pl-take2'){const t=S.tasks.find(z=>z.id===id);if(t){t.d=$('#pl-ttd').value||pd;t.time=$('#pl-tth').value||'';t.dur=t.dur||30}save();dlg.close();render()}});
try{if(!SUB.includes('plan'))SUB.push('plan')}catch(e){}
const PLI=`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='6' cy='6' r='2'/><circle cx='6' cy='18' r='2'/><path d='M6 8v8M11 6h9M11 18h9M11 12h6'/></svg>`;
const mo=views.more;views.more=()=>mo().replace(/<div class=.more-grid.>/,m=>m+`<button class='more-card' data-act='go' data-v='plan'><span class='more-icon'>${PLI}</span><span class='more-copy'><b>Tagesplan</b><small>Dein Tag als Zeitleiste</small></span><span class='more-arrow'>›</span></button>`);
/* Home: kleine Vorschau auf den Tag */
const tdy=views.today;views.today=()=>{const h=tdy();const L=items(iso(new Date())).filter(x=>x.time&&x.k!=='hol').sort((a,b)=>a.time.localeCompare(b.time));const now=m2t(new Date().getHours()*60+new Date().getMinutes());const next=L.filter(x=>(x.time>=now||t2m(x.time)+(x.dur||0)>t2m(now))&&!x.done).slice(0,3);
const card=`<button class='pl-home' data-act='go' data-v='plan'><span class='pl-hl'>${PLI}<b>Dein Tag</b><small>${L.length?L.filter(x=>x.done).length+' von '+L.length+' erledigt':'Noch nichts geplant'}</small></span><span class='pl-hn'>${next.map(x=>`<span style='--c:${x.c}'><i></i>${x.time} ${esc(x.t)}</span>`).join('')||'<span>Tippe hier, um deinen Tag zu planen</span>'}</span><span class='more-arrow'>›</span></button>`;
const i=h.indexOf(`<div class=\x22hgrid`);return i>=0?h.slice(0,i)+card+h.slice(i):card+h};
const st=document.createElement('style');st.textContent=`
#dlg.evx{width:min(96vw,1040px)!important;max-width:1040px!important;padding:22px 26px!important}
#dlg.evx>.btns{display:none!important}
.evx-top{display:flex;align-items:center;gap:14px}.evx-title{flex:1}.evx-title input{font-size:24px!important;border:0!important;border-bottom:2px solid var(--accent,#7c3aed)!important;border-radius:0!important;background:transparent!important;padding:8px 2px!important;margin:0!important}
.evx-close{background:none;border:0;color:var(--fg);font-size:28px;cursor:pointer;width:40px;height:40px;border-radius:50%}.evx-close:hover{background:var(--soft)}
.evx-save{background:var(--accent,#7c3aed);color:#fff;border:0;border-radius:999px;padding:11px 26px;font:inherit;font-weight:600;cursor:pointer}
.evx-when{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px 0 8px 54px}.evx-when input{margin:0!important;width:auto!important}.evx-zu{color:var(--mut)}
.evx-wrap.is-allday .evx-s1,.evx-wrap.is-allday .evx-e1{display:none}
.evx-opts{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:0 0 16px 54px}.evx-chk{display:flex!important;align-items:center;gap:8px;margin:0!important;cursor:pointer}.evx-chk input{width:18px!important;height:18px;margin:0!important}
.evx-opts select,.evx-opts input{margin:0!important;width:auto!important}
.evx-grid{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}@media(max-width:760px){.evx-grid{grid-template-columns:1fr}.evx-when,.evx-opts{margin-left:0}}
.evx-main{padding:18px;border-radius:24px;background:var(--surface,var(--soft));border:1px solid var(--line);display:grid;gap:12px}
.evx-row{display:grid;grid-template-columns:28px 1fr;gap:12px;align-items:start}.evx-ic{width:22px;height:22px;color:var(--mut);margin-top:10px}.evx-ic svg{width:100%;height:100%}
.evx-row input,.evx-row textarea,.evx-row select{margin:0!important}.evx-row textarea{min-height:120px}
.evx-al{display:flex;gap:8px;align-items:center;margin-bottom:8px}.evx-al input{width:80px!important}.evx-al select{width:auto!important}.evx-vor{color:var(--mut);font-size:14px}
.evx-x{background:none;border:0;color:var(--mut);font-size:22px;cursor:pointer}.evx-link{background:none;border:0;color:var(--accent,#7c3aed);font:inherit;font-weight:600;cursor:pointer;padding:4px 0}
.evx-calc .chips{margin-top:8px}
.evx-side h3{margin:4px 0 10px;font-size:15px;color:var(--accent,#7c3aed)}.evx-gin{display:flex;gap:6px}.evx-gin input{margin:0!important}.evx-gin button{border:1px solid var(--line);background:var(--soft);color:var(--fg);border-radius:12px;width:44px;cursor:pointer;font-size:18px}
.evx-gl{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.evx-g{display:inline-flex;align-items:center;gap:6px;padding:6px 6px 6px 12px;border-radius:999px;background:var(--soft);border:1px solid var(--line);font-size:14px}.evx-g button{background:none;border:0;color:var(--mut);cursor:pointer;font-size:16px}
.evx-hint{color:var(--mut);font-size:12px;margin:12px 0 6px}.evx-sug{display:flex;flex-wrap:wrap;gap:6px}.evx-sug button{border:1px dashed var(--line);background:none;color:var(--fg);border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}
.pl-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}.pl-head h1{margin:0}.pl-prog{position:relative;width:64px;height:64px}.pl-prog svg{width:100%;height:100%}.pl-prog span{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;font-size:14px}
.pl-week{display:flex;gap:6px;margin:16px 0;align-items:stretch}.pl-wd{flex:1;display:grid;justify-items:center;gap:2px;padding:10px 0;border-radius:18px;border:1px solid var(--line);background:var(--surface,var(--soft));color:var(--fg);font:inherit;cursor:pointer}.pl-wd small{color:var(--mut);font-size:12px}.pl-wd b{font-size:18px}.pl-wd i{font-style:normal;color:var(--accent,#7c3aed);height:10px;line-height:10px;font-size:12px;letter-spacing:1px}
.pl-wd.today b{color:var(--accent,#7c3aed)}.pl-wd.on{background:var(--accent,#7c3aed);border-color:transparent;color:#fff}.pl-wd.on small,.pl-wd.on i,.pl-wd.on b{color:#fff}
.pl-nav{border:0;background:none;color:var(--mut);font-size:24px;cursor:pointer;padding:0 4px}
.pl-allday{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.pl-chip{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 6px;border-radius:999px;background:color-mix(in srgb,var(--c) 18%,transparent);border:1px solid color-mix(in srgb,var(--c) 40%,transparent)}.pl-chip.done span:nth-child(2){text-decoration:line-through;opacity:.6}
.pl-ci{width:26px;height:26px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;padding:5px}.pl-ci svg{width:100%;height:100%}
.pl-line{position:relative;padding:6px 0}
.pl-it{display:grid;grid-template-columns:56px 54px 1fr 40px;gap:10px;align-items:start;position:relative;margin:4px 0}
.pl-time{font-size:14px;font-weight:600;padding-top:6px;text-align:right;display:grid}.pl-time small{color:var(--mut);font-weight:500;font-size:12px;margin-top:auto}
.pl-pill{width:54px;border-radius:27px;border:0;background:var(--c);color:#fff;display:flex;justify-content:center;padding-top:14px;cursor:pointer;box-shadow:0 8px 22px color-mix(in srgb,var(--c) 45%,transparent)}.pl-pill svg{width:24px;height:24px}
.pl-body{background:none;border:0;color:var(--fg);text-align:left;font:inherit;display:grid;gap:3px;align-content:start;padding:6px 0;cursor:pointer}.pl-body b{font-size:18px}.pl-body small{color:var(--mut);font-size:13px}
.pl-it.done .pl-body b{text-decoration:line-through;opacity:.55}.pl-it.done .pl-pill{opacity:.5}
.pl-ck{width:30px;height:30px;border-radius:50%;border:2px solid var(--c,var(--accent));background:none;color:#fff;cursor:pointer;margin-top:6px;font-weight:700;display:grid;place-items:center;flex:none}.pl-it.done .pl-ck,.pl-chip.done .pl-ck{background:var(--c)}
.pl-gap{display:flex;justify-content:space-between;align-items:center;width:calc(100% - 66px);margin:4px 0 4px 66px;padding:12px 16px;border-radius:16px;border:1px dashed var(--line);background:none;color:var(--mut);font:inherit;cursor:pointer}.pl-gap b{color:var(--accent,#7c3aed);font-size:18px}.pl-gap:hover{border-color:var(--accent,#7c3aed);color:var(--fg)}
.pl-now{display:flex;align-items:center;gap:8px;margin:6px 0}.pl-now span{width:56px;text-align:right;color:#ef4444;font-weight:700;font-size:13px}.pl-now i{flex:1;height:2px;background:#ef4444;border-radius:2px;position:relative}.pl-now i:before{content:'';position:absolute;left:-5px;top:-4px;width:10px;height:10px;border-radius:50%;background:#ef4444}
.pl-empty{padding:30px;text-align:center;color:var(--mut);border:1px dashed var(--line);border-radius:22px}
.pl-home{display:flex;align-items:center;gap:16px;width:100%;padding:18px 20px;margin:4px 0 14px;border-radius:24px;border:1px solid var(--line);background:var(--surface,var(--soft));color:var(--fg);font:inherit;text-align:left;cursor:pointer}
.pl-hl{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;min-width:150px}.pl-hl svg{grid-row:span 2;width:28px;height:28px;color:var(--accent,#7c3aed)}.pl-hl b{font-size:17px}.pl-hl small{color:var(--mut);font-size:12px}
.pl-hn{flex:1;display:flex;flex-wrap:wrap;gap:8px}.pl-hn span{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:var(--soft);font-size:14px}.pl-hn i{width:8px;height:8px;border-radius:50%;background:var(--c)}
@media(max-width:600px){.pl-hn{display:none}}`;document.head.appendChild(st);
})();
