/* LYFEEL – Familie in Tabs: Übersicht, Termine, Ämtchen mit Punkten, Essensplan, Abstimmungen, Einkauf, Pinnwand, Mitglieder.
   Alles liegt in der gemeinsamen Familien-Sammlung (Feld k unterscheidet die Art). Familientermine erscheinen auch im eigenen Kalender. */
(()=>{
let tab='home';
const F=()=>window.lyFam;const on=()=>F()&&F().on();
const its=k=>on()?F().items(k):[];
const STAT=[['🏠','Zu Hause'],['🏫','In der Schule'],['💼','Bei der Arbeit'],['🚗','Unterwegs'],['⚽','Beim Sport'],['🧑‍🤝‍🧑','Bei Freunden'],['🛒','Einkaufen'],['😴','Schläft']];
const TABS=[['home','Übersicht'],['ev','Termine'],['chore','Ämtchen'],['meal','Essensplan'],['poll','Abstimmen'],['shop','Einkauf'],['pin','Pinnwand'],['mem','Mitglieder']];
const ago=t=>{if(!t)return '';const m=Math.round((Date.now()-t)/6e4);return m<1?'gerade eben':m<60?'vor '+m+' Min.':m<1440?'vor '+Math.round(m/60)+' Std.':'vor '+Math.round(m/1440)+' Tagen'};
const wd=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
const famEvs=()=>its('fev').filter(e=>e.d).sort((a,b)=>(a.d+(a.time||'')).localeCompare(b.d+(b.time||'')));
const evRow=e=>`<div class='row fm-ev'><i style='background:#f59e0b'></i><div><b>${esc(e.t)}</b><small>${wd(e.d)}${e.time?' · '+e.time:''}${e.place?' · '+esc(e.place):''} · von ${esc(e.by||'')}</small></div><button class='x' data-act='fm-delev' data-id='${e.id}' aria-label='Löschen'>×</button></div>`;
const choreRow=c=>`<div class='row ${c.done?'done':''}'><button class='chk' data-act='fm-chore' data-id='${c.id}' aria-label='Erledigt'>${c.done?'✓':''}</button><div><b>${esc(c.t)}</b><small>${c.who?esc(c.who):'Jemand'} · ${c.pts||1} ${(c.pts||1)==1?'Punkt':'Punkte'}${c.due?' · bis '+wd(c.due):''}</small></div><button class='x' data-act='fm-delc' data-id='${c.id}' aria-label='Löschen'>×</button></div>`;
const statusOf=uid=>its('st').find(s=>s.uid===uid);
function statusGrid(){const mem=(F().C.mem||[]);return `<div class='fm-st'>`+mem.map(m=>{const s=statusOf(m.id);const me=m.id===F().me();return `<${me?'button data-act=\x22fm-status\x22':'div'} class='fm-sc ${me?'me':''}'><span class='fm-av'>${esc((m.name||'?').slice(0,1).toUpperCase())}</span><b>${esc(m.name||'')}${me?' (du)':''}</b><small>${s?s.e+' '+esc(s.t):'Kein Status'}</small><small class='fm-ago'>${s?ago(s.at):me?'Tippe zum Setzen':''}</small></${me?'button':'div'}>`}).join('')+`</div>`}
function polls(list){return list.map(p=>{const v=p.votes||{},tot=Object.keys(v).length,mine=v[F().me()];return `<div class='fm-poll'><div class='fm-ph'><b>${esc(p.t)}</b><button class='x' data-act='fm-delp' data-id='${p.id}' aria-label='Löschen'>×</button></div>`+(p.opts||[]).map((o,i)=>{const n=Object.values(v).filter(x=>x===i).length,pc=tot?Math.round(n/tot*100):0;return `<button class='fm-opt ${mine===i?'on':''}' data-act='fm-vote' data-id='${p.id}' data-i='${i}'><i style='width:${pc}%'></i><span>${esc(o)}</span><em>${n}</em></button>`}).join('')+`<small>${tot} ${tot===1?'Stimme':'Stimmen'} · von ${esc(p.by||'')}</small></div>`}).join('')}
function score(){const m={};its('chore').filter(c=>c.done&&c.who).forEach(c=>{m[c.who]=(m[c.who]||0)+(+c.pts||1)});const e=Object.entries(m).sort((a,b)=>b[1]-a[1]);if(!e.length)return '';const mx=e[0][1];return `<div class='fm-score'>`+e.map(([n,p],i)=>`<div><span>${i===0?'🏆':''} ${esc(n)}</span><span class='gx-bar'><i style='width:${p/mx*100}%;background:var(--accent,#7c3aed)'></i></span><b>${p}</b></div>`).join('')+`</div>`}
function weekDays(){const t=new Date();const L=[];for(let i=0;i<7;i++){const x=new Date(t);x.setDate(t.getDate()+i);L.push(iso(x))}return L}
function body(sec){const T0=iso(new Date());const evs=famEvs().filter(e=>e.d>=T0);const ch=its('chore');const meals=its('meal');const mealOf=d=>meals.find(m=>m.d===d);
if(tab==='home'){const tm=mealOf(T0);return `<h2>Wer ist wo?</h2>`+statusGrid()
+`<div class='fm-two'><div class='fm-box'><h3>Nächste Familientermine</h3>${evs.slice(0,3).map(evRow).join('')||`<p class='empty'>Keine Termine.</p>`}<button class='add' data-act='fm-tab' data-t='ev'>Alle Termine</button></div>`
+`<div class='fm-box'><h3>Offene Ämtchen</h3>${ch.filter(c=>!c.done).slice(0,4).map(choreRow).join('')||`<p class='empty'>Alles erledigt 🎉</p>`}<button class='add' data-act='fm-tab' data-t='chore'>Alle Ämtchen</button></div>`
+`<div class='fm-box'><h3>Heute gibt es</h3><p class='fm-meal'>${tm?esc(tm.t):'Noch nichts geplant'}</p><button class='add' data-act='fm-tab' data-t='meal'>Essensplan</button></div>`
+`<div class='fm-box'><h3>Abstimmung</h3>${polls(its('poll').slice(-1))||`<p class='empty'>Keine Abstimmung.</p>`}<button class='add' data-act='fm-tab' data-t='poll'>Alle Abstimmungen</button></div></div>`}
if(tab==='ev')return `<h2>Familientermine</h2><p class='sub'>Diese Termine sehen alle in der Familie – auch im eigenen Kalender.</p><button class='add pri' data-act='fm-newev'>＋ Familientermin</button>`+(evs.length?evs.map(evRow).join(''):`<p class='empty'>Noch keine Familientermine.</p>`)+(famEvs().length>evs.length?`<h2>Vergangen</h2>`+famEvs().filter(e=>e.d<T0).slice(-5).reverse().map(evRow).join(''):'');
if(tab==='chore')return `<h2>Ämtchen</h2><p class='sub'>Wer macht was? Für jedes erledigte Ämtchen gibt es Punkte.</p><button class='add pri' data-act='fm-newc'>＋ Ämtchen</button>${ch.some(c=>c.done)?` <button class='add' data-act='fm-reset'>Alle wieder offen (neue Woche)</button>`:''}`+(ch.length?ch.filter(c=>!c.done).map(choreRow).join('')+ch.filter(c=>c.done).map(choreRow).join(''):`<p class='empty'>Noch keine Ämtchen.</p>`)+(score()?`<h2>Punkte</h2>`+score():'');
if(tab==='meal')return `<h2>Essensplan</h2><p class='sub'>Was gibt es diese Woche? Tippe auf einen Tag.</p><div class='fm-meals'>`+weekDays().map(d=>{const m=mealOf(d);return `<button class='fm-md' data-act='fm-meal' data-d='${d}'><small>${wd(d)}</small><b>${m?esc(m.t):'–'}</b>${m?`<em>${esc(m.by||'')}</em>`:''}</button>`}).join('')+`</div>`;
if(tab==='poll')return `<h2>Abstimmen</h2><p class='sub'>Zum Beispiel: Wohin geht der Ausflug am Sonntag?</p><button class='add pri' data-act='fm-newp'>＋ Abstimmung</button>`+(polls(its('poll').slice().reverse())||`<p class='empty'>Noch keine Abstimmung.</p>`);
if(tab==='shop')return '<h2>'+(sec['Einkaufsliste']||'Einkaufsliste</h2>');
if(tab==='pin')return '<h2>'+(sec['Pinnwand']||'Pinnwand</h2>');
if(tab==='mem')return ['Familiencode','Anfragen','Mitglieder'].filter(k=>sec[k]).map(k=>'<h2>'+sec[k]).join('')+`<br><button class='add' data-act='c-leave'>Familie verlassen</button>`;
return ''}
const LEAVE=/<br><button class=.add. data-act=.c-leave.>Familie verlassen<\/button>/;
const OUT=/<br><button class=.add. data-act=.c-out.>Abmelden<\/button>/;
views.fam=()=>{const h=vFam();if(!on())return h;const i=h.indexOf('<h2>');if(i<0)return h;const head=h.slice(0,i),rest=h.slice(i).replace(LEAVE,'').replace(OUT,'');const sec={};rest.split('<h2>').filter(Boolean).forEach(p=>{const t=p.slice(0,p.indexOf('</h2>'));sec[t]=p});
return head+`<div class='chips fm-tabs'>`+TABS.map(([k,n])=>`<button class='${tab===k?'on':''}' data-act='fm-tab' data-t='${k}'>${n}</button>`).join('')+`</div>`+body(sec)+(tab==='mem'?`<br><button class='add' data-act='c-out'>Abmelden</button>`:'')};
/* Familientermine im eigenen Kalender, Home und Tagesplan */
const ce=window.lyCalExtra;window.lyCalExtra=d=>{const a=ce?ce(d):[];if(!on())return a;return a.concat(its('fev').filter(e=>e.d===d).map(e=>({id:'fam-'+e.id,t:'Familie: '+e.t,d,time:e.time||'',dur:e.time?60:0,c:'#f59e0b',cal:'',fam:true,place:e.place||''})))};
const cs=window.lyCalShow;window.lyCalShow=e=>e&&e.fam?true:(cs?cs(e):true);
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='x-editEv'][data-id^='fam-'],[data-act='pl-open'][data-id^='fam-']`);if(!b)return;e.stopPropagation();e.preventDefault();const x=its('fev').find(z=>'fam-'+z.id===b.dataset.id);if(!x)return;open(`<h2>${esc(x.t)}</h2><p class='sub'>Familientermin · ${wd(x.d)}${x.time?' · '+x.time:''}${x.place?' · '+esc(x.place):''}</p><p class='sub'>Eingetragen von ${esc(x.by||'')}</p><div class='btns'><button data-act='close'>Schließen</button><button class='pri' data-act='fm-gofam'>Zur Familie</button></div>`)},true);
const err=x=>{console.warn(x);try{ban('Das hat nicht geklappt. Bist du online?')}catch(e){}};
const v=s=>(($(s)||{}).value||'').trim();
document.addEventListener('click',async e=>{const b=e.target.closest(`[data-act^='fm-']`);if(!b)return;const a=b.dataset.act,id=b.dataset.id;
try{
if(a==='fm-tab'){tab=b.dataset.t;render()}
else if(a==='fm-gofam'){dlg.close();view='fam';tab='ev';render()}
else if(a==='fm-status')open(`<h2>Wo bist du gerade?</h2><div class='fm-stp'>`+STAT.map(([e,t])=>`<button data-act='fm-setst' data-e='${e}' data-t='${t}'>${e} ${t}</button>`).join('')+`</div><label>Oder selbst schreiben<input id='fm-stx' placeholder='z. B. Bei Oma' autocomplete='off'></label><div class='btns'><button data-act='close'>Abbrechen</button><button class='pri' data-act='fm-setst' data-e='📍'>Speichern</button></div>`);
else if(a==='fm-setst'){const t=b.dataset.t||v('#fm-stx');if(!t)return;dlg.close();await F().put('st_'+F().me(),{k:'st',uid:F().me(),t,e:b.dataset.e||'📍',name:F().name(),by:F().name(),at:Date.now(),done:false})}
else if(a==='fm-newev')open(`<h2>Neuer Familientermin</h2><label>Was?<input id='fm-et' autocomplete='off' placeholder='z. B. Elternabend'></label><div class='two'><label>Datum<input type='date' id='fm-ed' value='${iso(new Date())}'></label><label>Uhrzeit (optional)<input type='time' id='fm-eh'></label></div><label>Ort (optional)<input id='fm-ep' autocomplete='off'></label>`+btns('fm-saveev'));
else if(a==='fm-saveev'){const t=v('#fm-et'),d=v('#fm-ed');if(!t||!d){$(t?'#fm-ed':'#fm-et').focus();return}dlg.close();await F().add({k:'fev',t,d,time:v('#fm-eh'),place:v('#fm-ep')})}
else if(a==='fm-delev')await F().del(id);
else if(a==='fm-newc'){const mem=(F().C.mem||[]).map(m=>m.name);open(`<h2>Neues Ämtchen</h2><label>Was ist zu tun?<input id='fm-ct' autocomplete='off' placeholder='z. B. Spülmaschine ausräumen'></label><label>Wer?<select id='fm-cw'><option value=''>Jemand</option>${mem.map(n=>`<option>${esc(n)}</option>`).join('')}</select></label><div class='two'><label>Punkte<select id='fm-cp'>${[1,2,3,5,10].map(p=>`<option>${p}</option>`).join('')}</select></label><label>Bis (optional)<input type='date' id='fm-cd'></label></div>`+btns('fm-savec'))}
else if(a==='fm-savec'){const t=v('#fm-ct');if(!t){$('#fm-ct').focus();return}dlg.close();await F().add({k:'chore',t,who:v('#fm-cw'),pts:+v('#fm-cp')||1,due:v('#fm-cd')})}
else if(a==='fm-chore'){const c=its('chore').find(z=>z.id===id);if(c)await F().put(id,{done:!c.done,doneBy:F().name()})}
else if(a==='fm-delc')await F().del(id);
else if(a==='fm-reset'){for(const c of its('chore').filter(z=>z.done))await F().put(c.id,{done:false})}
else if(a==='fm-meal'){const d=b.dataset.d,m=its('meal').find(z=>z.d===d);open(`<h2>Essen am ${wd(d)}</h2><label>Was gibt es?<input id='fm-mt' value='${m?esc(m.t):''}' autocomplete='off' placeholder='z. B. Spaghetti'></label><div class='btns'>${m?`<button data-act='fm-delm' data-id='${m.id}'>Löschen</button>`:''}<button data-act='close'>Abbrechen</button><button class='pri' data-act='fm-savem' data-d='${d}'>Speichern</button></div>`)}
else if(a==='fm-savem'){const t=v('#fm-mt'),d=b.dataset.d;dlg.close();if(t)await F().put('meal_'+d,{k:'meal',d,t,by:F().name(),at:Date.now(),done:false})}
else if(a==='fm-delm'){dlg.close();await F().del(id)}
else if(a==='fm-newp')open(`<h2>Neue Abstimmung</h2><label>Frage<input id='fm-pq' autocomplete='off' placeholder='z. B. Was essen wir am Sonntag?'></label>${[1,2,3,4].map(i=>`<label>Antwort ${i}${i>2?' (optional)':''}<input id='fm-po${i}' autocomplete='off'></label>`).join('')}`+btns('fm-savep'));
else if(a==='fm-savep'){const t=v('#fm-pq'),opts=[1,2,3,4].map(i=>v('#fm-po'+i)).filter(Boolean);if(!t||opts.length<2){$(t?'#fm-po2':'#fm-pq').focus();return}dlg.close();await F().add({k:'poll',t,opts,votes:{}})}
else if(a==='fm-vote'){await F().put(id,{votes:{[F().me()]:+b.dataset.i}})}
else if(a==='fm-delp')await F().del(id);
}catch(x){err(x)}});
const st=document.createElement('style');st.textContent=`
.fm-tabs{margin:14px 0 6px;flex-wrap:wrap}
.fm-st{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.fm-sc{display:grid;gap:2px;justify-items:start;text-align:left;padding:16px;border-radius:22px;border:1px solid var(--line);background:var(--surface,var(--soft));color:var(--fg);font:inherit}
button.fm-sc{cursor:pointer}.fm-sc.me{border-color:color-mix(in srgb,var(--accent,#7c3aed) 55%,transparent)}
.fm-av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#0ea5e9);color:#fff;font-weight:700;margin-bottom:6px}
.fm-sc small{color:var(--mut)}.fm-sc .fm-ago{font-size:11px}
.fm-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:16px}
.fm-box{padding:18px;border-radius:24px;border:1px solid var(--line);background:var(--surface,var(--soft))}.fm-box h3{margin:0 0 10px;font-size:15px}
.fm-meal{font-size:22px;font-weight:700;margin:6px 0 12px}
.fm-ev i{width:10px;height:10px;border-radius:50%;flex:none}
.fm-meals{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.fm-md{display:grid;gap:4px;text-align:left;padding:16px;border-radius:20px;border:1px solid var(--line);background:var(--surface,var(--soft));color:var(--fg);font:inherit;cursor:pointer;min-height:96px}.fm-md small{color:var(--mut)}.fm-md b{font-size:16px}.fm-md em{font-style:normal;color:var(--mut);font-size:11px}
.fm-poll{padding:16px;border-radius:22px;border:1px solid var(--line);background:var(--surface,var(--soft));margin:10px 0;display:grid;gap:8px}.fm-ph{display:flex;justify-content:space-between;align-items:center}.fm-poll>small{color:var(--mut)}
.fm-opt{position:relative;display:flex;justify-content:space-between;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:none;color:var(--fg);font:inherit;cursor:pointer;overflow:hidden;text-align:left}.fm-opt i{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--accent,#7c3aed) 28%,transparent);transition:width .5s}.fm-opt span,.fm-opt em{position:relative;font-style:normal}.fm-opt.on{border-color:var(--accent,#7c3aed)}
.fm-score{display:grid;gap:8px}.fm-score div{display:grid;grid-template-columns:minmax(90px,1fr) 2fr auto;gap:10px;align-items:center}
.fm-stp{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:10px}.fm-stp button{padding:12px;border-radius:14px;border:1px solid var(--line);background:var(--soft);color:var(--fg);font:inherit;cursor:pointer;text-align:left}`;document.head.appendChild(st);
})();
