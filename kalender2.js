/* LYFEEL – Kalender plus: Monatsansicht wie Google Kalender (Termine mit Uhrzeit, mehrtägige Balken, Feiertage),
   Aufgaben mit Datum im Kalender, Sticker für besondere Tage, Termine mit der Familie teilen,
   Tagesplan als "Zeitleiste" im Kalender, Widgets für Home und ein Foto-Album für Erinnerungen. */
(()=>{
const pad2=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const addDay=(s,n)=>{const x=new Date(s+'T12:00');x.setDate(x.getDate()+n);return isoD(x)};
const STK=['🎉','🎂','❤️','⭐','🎄','🏖️','⚽','🎓','🎁','🌸','🐣','🎃','✈️','🏆','😴','📚'];
const stickers=()=>S.stickers||(S.stickers={});
/* ---------- Aufgaben mit Datum im Kalender ---------- */
const ce=window.lyCalExtra;window.lyCalExtra=d=>{const a=ce?ce(d):[];if(view!=='cal'||(S.set&&S.set.calTasks==='off'))return a;return a.concat((S.tasks||[]).filter(t=>t.d===d).map(t=>({id:'task-'+t.id,t:t.t,d,time:t.time||'',dur:t.time?(t.dur||30):0,c:'#0ea5e9',task:true,done:!!t.done})))};
const cs=window.lyCalShow;window.lyCalShow=e=>e&&e.task?true:(cs?cs(e):true);
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='x-editEv'][data-id^='task-']`);if(!b)return;e.stopPropagation();e.preventDefault();const t=(S.tasks||[]).find(z=>'task-'+z.id===b.dataset.id);if(!t)return;
open(`<h2>${esc(t.t)}</h2><p class='sub'>Aufgabe · ${nice(t.d)}${t.time?' · '+t.time:''}</p><div class='btns'><button data-act='close'>Schließen</button><button data-act='k2-gotasks'>Zu den Aufgaben</button><button class='pri' data-act='k2-task' data-id='${t.id}'>${t.done?'Wieder offen':'Erledigt'}</button></div>`)},true);
/* ---------- Monatsansicht wie Google Kalender ---------- */
function bars(d){return (evsOn(d)||[]).filter(e=>!e.time||(e.endD&&e.endD!==e.d&&!e.task))}
function lines(d){return (evsOn(d)||[]).filter(e=>e.time&&!(e.endD&&e.endD!==e.d)).sort((a,b)=>a.time.localeCompare(b.time))}
const doneOf=(e,d)=>e.task?e.done:!!(S.planDone&&S.planDone[d+'|ev|'+e.id]);
function gmonth(y,m,sel){const ws=(S.set&&S.set.ws!=null)?+S.set.ws:1;const first=new Date(y,m,1),off=(first.getDay()-ws+7)%7;const start=new Date(y,m,1-off);const T=isoD(new Date());
const nm=['So','Mo','Di','Mi','Do','Fr','Sa'];let h=`<div class='gm'><div class='gm-head'>`+[0,1,2,3,4,5,6].map(i=>`<div>${nm[(i+ws)%7]}</div>`).join('')+`</div>`;
for(let w=0;w<6;w++){const days=[...Array(7)].map((_,i)=>{const x=new Date(start);x.setDate(start.getDate()+w*7+i);return isoD(x)});if(days[0]>isoD(new Date(y,m+1,0)))break;
const lanes={},laneUse=days.map(()=>[]);const B=days.map(bars);
days.forEach((d,i)=>{B[i].forEach(e=>{let L=lanes[e.id];if(L==null){L=0;while(laneUse[i].includes(L))L++;lanes[e.id]=L}laneUse[i].push(L)})});
h+=`<div class='gm-week'>`+days.map((d,i)=>{const out=d.slice(5,7)!==pad2(m+1);const st=stickers()[d];const ids=B[i];const maxL=Math.max(-1,...ids.map(e=>lanes[e.id]));const show=Math.min(maxL,2);
let bh='';for(let L=0;L<=show;L++){const e=ids.find(z=>lanes[z.id]===L);if(!e){bh+=`<span class='gm-bar gm-empty'></span>`;continue}
const prev=i>0&&B[i-1].some(z=>z.id===e.id),next=i<6&&B[i+1].some(z=>z.id===e.id);const lbl=!prev||i===0;
bh+=`<button class='gm-bar ${prev?'cont-l':''} ${next?'cont-r':''} ${doneOf(e,d)?'done':''}' style='--c:${e.hol?'#15803d':e.c||'#2a5bd7'}' data-act='${e.school?'x-openSchool':'x-editEv'}' data-id='${e.id}' title='${esc(e.t)}'>${lbl?esc(e.t):'&nbsp;'}</button>`}
const more=ids.filter(e=>lanes[e.id]>2).length;const Ls=lines(d);const lim=Math.max(1,3-Math.max(0,show));
return `<div class='gm-day ${out?'out':''} ${d===T?'today':''} ${d===sel?'sel':''}' data-act='x-day' data-d='${d}'><div class='gm-num'><span>${+d.slice(8)}</span>${st?`<i class='gm-st'>${st}</i>`:''}</div>${bh}`
+Ls.slice(0,lim).map(e=>`<button class='gm-ln ${doneOf(e,d)?'done':''}' data-act='${e.task?'k2-task':'x-editEv'}' data-id='${e.task?e.id.slice(5):e.id}'><i style='background:${e.c||'#2a5bd7'}'></i>${e.time} Uhr <b>${esc(e.t)}</b></button>`).join('')
+((Ls.length-lim>0||more>0)?`<span class='gm-more'>+${Math.max(0,Ls.length-lim)+more} weitere</span>`:'')+`</div>`}).join('')+`</div>`}
return h+`</div>`}
const c0=views.cal;views.cal=()=>{let h=c0();
h=h.replace(`<button data-act="x-today">Heute</button>`,`<button data-act="go" data-v="plan">Zeitleiste</button><button data-act="x-today">Heute</button>`);
h=h.replace(/<button class="fab" aria-label="Termin hinzufügen" data-act="x-newEv" data-d="([^"]+)">\+<\/button>/,(m,d)=>`<button class='fab' aria-label='Neu' data-act='k2-plus' data-d='${d}'>+</button>`);
const g=h.indexOf('<div class="grid">');if(g<0||h.indexOf('data-act="x-day"',g)<0)return h;
const days=[...h.slice(g).matchAll(/data-act="x-day" data-d="(\d{4}-\d\d-\d\d)"/g)].map(m=>m[1]);if(!days.length)return h;
const selM=h.slice(g).match(/class="day[^"]*\bsel\b[^"]*" data-act="x-day" data-d="(\d{4}-\d\d-\d\d)"/);const sel=selM?selM[1]:days[0];
const end=h.indexOf('<h2>',g);const y=+days[0].slice(0,4),m=+days[0].slice(5,7)-1;
const stk=`<div class='gm-stk'><span>Sticker für ${new Date(sel+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'long'})}:</span>${STK.map(s=>`<button class='${stickers()[sel]===s?'on':''}' data-act='k2-stk' data-d='${sel}' data-s='${s}'>${s}</button>`).join('')}${stickers()[sel]?`<button data-act='k2-stk' data-d='${sel}' data-s=''>✕</button>`:''}</div>`;
return h.slice(0,g)+gmonth(y,m,sel)+stk+(end>0?h.slice(end):'')};
/* ---------- Zeitleiste (Tagesplan) gehört zum Kalender, nicht mehr oben auf Home ---------- */
const t0=views.today;views.today=()=>t0().replace(/<button class='pl-home'[\s\S]*?<span class='more-arrow'>›<\/span><\/button>/,'');
const p0=views.plan;if(p0)views.plan=()=>{let h=p0();const sel=(h.match(/class='pl-wd on[^']*' data-act='pl-day' data-d='(\d{4}-\d\d-\d\d)'/)||[])[1]||isoD(new Date());const st=stickers()[sel];
return `<div class='chips vsw'>${[['Tag','day'],['3 Tage','d3'],['Woche','week'],['Monat','month'],['Jahr','year']].map(([n,v])=>`<button data-act='k2-cv' data-v='${v}'>${n}</button>`).join('')}<button class='on'>Zeitleiste</button></div>`+h.replace(`<div class='pl-week'>`,`<div class='pl-tools'>${st?`<span class='pl-stk'>${st}</span>`:''}<button class='tag' data-act='k2-stkpick' data-d='${sel}'>${st?'Sticker ändern':'＋ Sticker'}</button><button class='tag' data-act='k2-photo' data-d='${sel}'>＋ Foto-Erinnerung</button><button class='tag' data-act='go' data-v='album'>Album</button></div><div class='pl-week'>`)};
/* ---------- Termine mit der Familie teilen ---------- */
new MutationObserver(()=>{const d=document.getElementById('dlg');if(!d||!d.classList.contains('evx')||d.querySelector('#k2-share'))return;const side=d.querySelector('.evx-side');if(!side||!(window.lyFam&&lyFam.on()))return;
const id=(d.querySelector(`[data-act='x-saveEv']`)||{dataset:{}}).dataset.id;if(id)return;const w=document.createElement('label');w.className='evx-chk k2-share';w.innerHTML=`<input type='checkbox' id='k2-share'> Mit der Familie teilen`;side.prepend(w)}).observe(document.getElementById('dlg'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='x-saveEv']`);if(!b)return;const d=document.getElementById('dlg');const c=d.querySelector('#k2-share');if(!c||!c.checked||!(window.lyFam&&lyFam.on()))return;
const t=(d.querySelector('#x-t').value||'').trim(),dd=d.querySelector('#x-d').value,ad=d.querySelector('#evx-allday');const tm=ad&&ad.checked?'':d.querySelector('#x-s').value;if(!t||!dd)return;
lyFam.add({k:'fev',t,d:dd,time:tm,place:(d.querySelector('#x-place')||{}).value||''}).then(()=>{try{ban('Mit der Familie geteilt: '+t)}catch(x){}}).catch(()=>{})},true);
/* ---------- Album: Foto-Erinnerungen pro Tag (nur auf diesem Gerät gespeichert) ---------- */
let DB=null;const db=()=>DB||(DB=new Promise((ok,no)=>{const r=indexedDB.open('lyAlbum',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('p',m),s=t.objectStore('p');const r=f(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})};
const meK=()=>{try{return localStorage.getItem('lyfeel.owner')||''}catch(e){return ''}};const phMine=()=>PH.filter(p=>meK()?p.o===meK():!p.o);const phOld=()=>meK()?PH.filter(p=>!p.o):[];
let PH=[];const loadPh=async()=>{try{PH=(await tx('readonly',s=>s.getAll()))||[];PH.sort((a,b)=>b.d.localeCompare(a.d)||b.at-a.at)}catch(e){PH=[]}if(view==='album')render()};loadPh();
const shrink=(file,max)=>new Promise(ok=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.82))};im.src=fr.result};fr.readAsDataURL(file)});
let albumD='';const pickPhoto=d=>{albumD=d;let f=document.getElementById('k2-file');if(!f){f=document.createElement('input');f.type='file';f.accept='image/*';f.multiple=true;f.id='k2-file';f.style.display='none';document.body.appendChild(f);f.onchange=async()=>{for(const file of f.files){const img=await shrink(file,1600);await tx('readwrite',s=>s.put({id:uid(),d:albumD,img,at:Date.now(),txt:'',o:meK()}))}f.value='';await loadPh();try{ban('Foto im Album gespeichert')}catch(x){}}}f.click()};
views.album=()=>{const by={};phMine().forEach(p=>{(by[p.d]=by[p.d]||[]).push(p)});const ds=Object.keys(by).sort().reverse();
return back('Album')+`<p class='sub'>Erinnerungen des Tages – die Fotos bleiben nur auf diesem Gerät.</p><button class='add pri' data-act='k2-photo' data-d='${isoD(new Date())}'>＋ Foto für heute</button>`
+(phOld().length?`<button class='add' data-act='k2-old'>Alte Fotos von diesem Gerät prüfen (${phOld().length})</button>`:'')
+(ds.length?ds.map(d=>`<h2>${new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} ${stickers()[d]||''}</h2><div class='k2-al'>`+by[d].map(p=>`<button class='k2-ph' data-act='k2-view' data-id='${p.id}' style="background-image:url('${p.img}')"></button>`).join('')+`</div>`).join(''):`<p class='empty'>Noch keine Fotos. Halte schöne Momente fest!</p>`)};
try{['album'].forEach(v=>{if(!SUB.includes(v))SUB.push(v)})}catch(e){}
const AI=`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><rect x='3.5' y='5' width='17' height='14' rx='2.5'/><circle cx='9' cy='10' r='1.8'/><path d='M20.5 16l-5-5-8 8'/></svg>`;
const mo=views.more;views.more=()=>mo().replace(/<div class=.more-grid.>/,m=>m+`<button class='more-card' data-act='go' data-v='album'><span class='more-icon'>${AI}</span><span class='more-copy'><b>Album</b><small>Foto-Erinnerungen pro Tag</small></span><span class='more-arrow'>›</span></button>`);
/* ---------- Klicks ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest(`[data-act^='k2-']`);if(!b)return;e.stopPropagation();const a=b.dataset.act;
if(a==='k2-task'){const t=(S.tasks||[]).find(z=>z.id===b.dataset.id);if(t){t.done=!t.done;save()}if(dlg.open)dlg.close();render()}
else if(a==='k2-cv'){view='cal';const x=document.createElement('button');x.dataset.act='x-cv';x.dataset.v=b.dataset.v;x.style.display='none';document.body.appendChild(x);x.click();x.remove()}
else if(a==='k2-plus'){const d=b.dataset.d||isoD(new Date());open(`<h2>Neu im Kalender</h2><div class='fm-plus'>${[['x-newEv','📅','Termin'],['newTask','✅','Aufgabe'],['z-school-homework','📚','Hausaufgabe'],['z-school-test','📝','Test'],['m-newR','⏰','Erinnerung'],['k2-stkpick','🎉','Sticker'],['k2-photo','📷','Foto-Erinnerung']].map(([x,i,n])=>`<button data-act='${x}' data-d='${d}'><span>${i}</span>${n}</button>`).join('')}</div>`+(window.lyFamPlus?lyFamPlus():'')+`<div class='btns'><button data-act='close'>Schließen</button></div>`)}
else if(a==='k2-gotasks'){dlg.close();view='tasks';render()}
else if(a==='k2-stk'){const s=b.dataset.s,d=b.dataset.d;if(s)stickers()[d]=s;else delete stickers()[d];save();if(dlg.open)dlg.close();render()}
else if(a==='k2-stkpick'){const d=b.dataset.d;open(`<h2>Sticker für ${new Date(d+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'long'})}</h2><div class='gm-stk big'>${STK.map(s=>`<button data-act='k2-stk' data-d='${d}' data-s='${s}'>${s}</button>`).join('')}<button data-act='k2-stk' data-d='${d}' data-s=''>✕</button></div><div class='btns'><button data-act='close'>Schließen</button></div>`)}
else if(a==='k2-photo')pickPhoto(b.dataset.d||isoD(new Date()));
else if(a==='k2-old'){const o=phOld();open(`<h2>Alte Fotos prüfen</h2><p class='sub'>Diese ${o.length} Fotos wurden gespeichert, bevor Fotos einem Konto zugeordnet wurden. Übernimm nur die, die zu deinem Konto gehören. Nichts wird gelöscht.</p>`+o.map(p=>`<div class='row'><div style="width:56px;height:56px;border-radius:10px;background:url('${p.img}') center/cover"></div><small>${p.d}</small><button class='tag' data-act='k2-adopt' data-id='${p.id}'>Übernehmen</button></div>`).join('')+`<div class='btns'><button class='pri' data-act='close'>Schließen</button></div>`)}
else if(a==='k2-adopt'){const p=PH.find(z=>z.id===b.dataset.id);if(p&&meK()&&!p.o){await tx('readwrite',s=>s.put({...p,o:meK()}));await loadPh();if(dlg.open)dlg.close();if(phOld().length){const t=document.createElement('button');t.dataset.act='k2-old';document.body.appendChild(t);t.click();t.remove()}else render()}}
else if(a==='k2-view'){const p=PH.find(z=>z.id===b.dataset.id);if(!p)return;open(`<img src='${p.img}' alt='' style='width:100%;border-radius:18px;display:block'><p class='sub'>${new Date(p.d+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p><div class='btns'><button data-act='k2-delph' data-id='${p.id}'>Löschen</button><button class='pri' data-act='close'>Schließen</button></div>`)}
else if(a==='k2-delph'){await tx('readwrite',s=>s.delete(b.dataset.id));dlg.close();await loadPh()}},true);
/* ---------- Widgets für Home ---------- */
const DEFS=window.HOME_DEFS;
if(DEFS){
DEFS.mini_month={cat:'Kalender',n:'Monatskalender',d:'Der ganze Monat auf einen Blick, mit Punkten für Termine.',link:'cal',sz:'m',r:()=>{const t=new Date(),y=t.getFullYear(),m=t.getMonth(),T=isoD(t);const off=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();let g=['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<i>${x}</i>`).join('');for(let i=0;i<off;i++)g+='<span></span>';
for(let d=1;d<=n;d++){const s=y+'-'+pad2(m+1)+'-'+pad2(d),L=evsOn(s)||[];g+=`<button class='mm-d ${s===T?'today':''}' data-act='h-day' data-d='${s}'>${stickers()[s]||d}<em>${L.slice(0,3).map(e=>`<b style='background:${e.c||'#7c3aed'}'></b>`).join('')}</em></button>`}
return `<div class='mm'><p class='mm-t'>${t.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</p><div class='mm-g'>${g}</div></div>`}};
DEFS.glance={cat:'Kalender',n:'Heute & diese Woche',d:'Was heute ansteht und was die Woche bringt.',link:'cal',sz:'m',r:()=>{const L=[];for(let i=0;i<7;i++){const d=addDay(isoD(new Date()),i);L.push([d,(evsOn(d)||[]).slice().sort((a,b)=>(a.time||'').localeCompare(b.time||''))])}
return `<div class='gl'>`+L.map(([d,l],i)=>`<div class='gl-r ${i?'':'gl-now'}'><b>${i?new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric'}):'Heute'}</b><span>${l.length?l.slice(0,i?2:4).map(e=>`<span class='gl-e'><i style='background:${e.c||'#7c3aed'}'></i>${e.time?e.time+' ':''}${esc(e.t)}</span>`).join(''):'<span class="gl-free">frei</span>'}${l.length>(i?2:4)?`<span class='gl-free'>+${l.length-(i?2:4)}</span>`:''}</span></div>`).join('')+`</div>`}};
DEFS.dayplan={cat:'Kalender',n:'Zeitleiste',d:'Dein Tag wie bei Structured – die nächsten Punkte.',link:'plan',sz:'m',r:()=>{const d=isoD(new Date()),now=pad2(new Date().getHours())+':'+pad2(new Date().getMinutes());const l=(evsOn(d)||[]).filter(e=>e.time).concat((S.tasks||[]).filter(t=>t.d===d&&t.time).map(t=>({t:t.t,time:t.time,c:'#0ea5e9'}))).sort((a,b)=>a.time.localeCompare(b.time));const nx=l.filter(e=>e.time>=now).slice(0,4);
return nx.length?`<div class='dp'>`+nx.map(e=>`<div class='dp-r'><span>${e.time}</span><i style='background:${e.c||'#7c3aed'}'></i><b>${esc(e.t)}</b></div>`).join('')+`</div>`:`<p class='empty'>Für heute ist nichts mehr geplant.</p>`}};
const H=()=>S.home&&S.home.layouts&&S.home.layouts.find(l=>l.id===S.home.act);
setTimeout(()=>{try{if(S.set&&S.set.w2)return;const L=H();if(!L)return;['mini_month','glance'].forEach(k=>{if(!L.widgets.some(w=>w.type===k))L.widgets.push({id:uid(),type:k,size:'m'})});S.set=S.set||{};S.set.w2=1;save();if(view==='today')render()}catch(e){}},1500)}
const st=document.createElement('style');st.textContent=`
.gm{border:1px solid var(--line);border-radius:24px;overflow:hidden;background:var(--surface,var(--soft));margin-top:10px}
.gm-head{display:grid;grid-template-columns:repeat(7,1fr);border-bottom:1px solid var(--line)}.gm-head div{padding:10px 8px;font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--mut);text-transform:uppercase;text-align:center}
.gm-week{display:grid;grid-template-columns:repeat(7,1fr);border-bottom:1px solid var(--line)}.gm-week:last-child{border-bottom:0}
.gm-day{min-height:118px;padding:6px 0 8px;border-right:1px solid var(--line);cursor:pointer;display:flex;flex-direction:column;gap:3px;min-width:0;transition:background .2s}.gm-day:nth-child(7n){border-right:0}
.gm-day:hover{background:color-mix(in srgb,var(--fg) 4%,transparent)}.gm-day.out{opacity:.45}.gm-day.sel{background:color-mix(in srgb,var(--accent,#7c3aed) 12%,transparent)}
.gm-num{display:flex;align-items:center;justify-content:center;gap:4px;font-size:13px;font-weight:600;height:26px}.gm-num span{min-width:26px;height:26px;border-radius:50%;display:grid;place-items:center}
.gm-day.today .gm-num span{background:var(--accent,#7c3aed);color:#fff}.gm-st{font-style:normal;font-size:16px;line-height:1}
.gm-bar{display:block;height:20px;margin:0 6px;padding:0 8px;border:0;border-radius:6px;background:var(--c);color:#fff;font:inherit;font-size:12px;font-weight:600;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;min-width:0}
.gm-bar.cont-l{margin-left:-1px;border-top-left-radius:0;border-bottom-left-radius:0}.gm-bar.cont-r{margin-right:-1px;border-top-right-radius:0;border-bottom-right-radius:0}.gm-bar.gm-empty{background:none;pointer-events:none}.gm-bar.done{opacity:.55;text-decoration:line-through}
.gm-ln{display:flex;align-items:center;gap:5px;margin:0 6px;padding:1px 4px;border:0;background:none;color:var(--fg);font:inherit;font-size:12px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;border-radius:6px;min-width:0}.gm-ln:hover{background:var(--soft)}
.gm-ln i{width:8px;height:8px;border-radius:50%;flex:none}.gm-ln b{font-weight:600;overflow:hidden;text-overflow:ellipsis}.gm-ln.done{opacity:.5;text-decoration:line-through}
.gm-more{font-size:11px;color:var(--mut);margin:0 10px}
@media(max-width:700px){.gm-day{min-height:84px}.gm-ln{font-size:0;gap:0;justify-content:center}.gm-ln i{width:7px;height:7px}.gm-bar{font-size:10px;height:16px;padding:0 4px;margin:0 2px}.gm-bar.cont-l{margin-left:-1px}.gm-bar.cont-r{margin-right:-1px}}
.gm-stk{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:12px 0}.gm-stk span{color:var(--mut);font-size:13px;margin-right:4px}.gm-stk button{width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--soft);font-size:19px;cursor:pointer}.gm-stk button.on{border-color:var(--accent,#7c3aed);background:color-mix(in srgb,var(--accent,#7c3aed) 22%,transparent)}.gm-stk.big button{width:54px;height:54px;font-size:28px}
.pl-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.pl-stk{font-size:30px}
.k2-share{margin-bottom:14px!important;padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--soft)}
.k2-al{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.k2-ph{aspect-ratio:1;border:0;border-radius:18px;background-size:cover;background-position:center;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.mm-t{margin:0 0 8px;font-weight:700;text-transform:capitalize}.mm-g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.mm-g i{font-style:normal;font-size:11px;color:var(--mut)}
.mm-d{border:0;background:none;color:var(--fg);font:inherit;font-size:13px;padding:5px 0 3px;border-radius:10px;cursor:pointer;display:grid;justify-items:center;gap:1px}.mm-d:hover{background:var(--soft)}.mm-d.today{background:var(--accent,#7c3aed);color:#fff}.mm-d em{display:flex;gap:2px;height:5px}.mm-d em b{width:5px;height:5px;border-radius:50%}
.gl{display:grid;gap:6px}.gl-r{display:grid;grid-template-columns:62px 1fr;gap:8px;align-items:start;padding:6px 0;border-bottom:1px solid var(--line)}.gl-r:last-child{border:0}.gl-r>b{font-size:13px}.gl-r.gl-now>b{color:var(--accent,#7c3aed)}.gl-r>span{display:flex;flex-wrap:wrap;gap:4px 10px}
.gl-e{display:inline-flex;align-items:center;gap:5px;font-size:13px}.gl-e i{width:7px;height:7px;border-radius:50%}.gl-free{color:var(--mut);font-size:13px}
header.is-cal .hslot{min-width:0;overflow:hidden}.hslot .mhead{min-width:0}.hslot .mhead h1{min-width:0;overflow:hidden;text-overflow:ellipsis}header .hsearch{flex:none}
#main:has(.vsw [data-act="x-cv"]),#main:has(.vsw [data-act="k2-cv"]){padding-top:6px!important}
#main .vsw{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;position:sticky;top:0;z-index:6;padding:6px!important;border-radius:999px;background:color-mix(in srgb,var(--bg) 70%,transparent);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}#main .vsw::-webkit-scrollbar{display:none}#main .vsw button{flex:none}
.dp{display:grid;gap:8px}.dp-r{display:grid;grid-template-columns:44px 10px 1fr;gap:8px;align-items:center}.dp-r span{font-size:13px;color:var(--mut);font-weight:600}.dp-r i{width:10px;height:10px;border-radius:50%}.dp-r b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;document.head.appendChild(st);
})();
