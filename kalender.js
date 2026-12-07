/* LYFEEL – Kalender-Bereiche (z. B. Privat, Schule, Familie, Arbeit) und Stundenplan im Kalender.
   Jeder Termin kann einem Bereich zugeordnet werden. Bereiche lassen sich in den Einstellungen
   ein- und ausblenden. Der Stundenplan (Foto aus Schule) kann im Kalender angezeigt werden. */
(()=>{
const DEFAULT=[{id:'privat',n:'Privat',c:'#2a5bd7'},{id:'schule',n:'Schule',c:'#6d72a8'},{id:'familie',n:'Familie',c:'#15803d'},{id:'arbeit',n:'Arbeit',c:'#c2410c'}];
const cals=()=>{if(!S.cals||!S.cals.length)S.cals=DEFAULT.map(x=>({...x,on:true}));return S.cals};
const calOf=id=>cals().find(x=>x.id===id);
let pick='';

/* Ist der Bereich eines Termins eingeschaltet? Termine ohne Bereich sind immer sichtbar. */
window.lyCalOn=e=>{if(!e.cal)return true;const c=calOf(e.cal);return !c||c.on!==false};

/* Auswahl im Termin-Fenster: ausklappbar */
const pickHtml=()=>{const c=calOf(pick);
  return `<details class="cal-pick" id="cal-pick"><summary>Kalender: <b>${c?esc(c.n):'Kein Bereich'}</b>${c?`<span class="dot" style="background:${c.c}"></span>`:''}</summary>
  <div class="chips">${[{id:'',n:'Kein Bereich',c:'transparent'},...cals()].map(x=>`<button class="${x.id===pick?'on':''}" data-act="cal-pick" data-k="${x.id}">${x.id?`<span class="dot" style="background:${x.c}"></span>`:''}${esc(x.n)}</button>`).join('')}</div></details>`};
window.lyCalPick=e=>{pick=(e&&e.cal)||'';return pickHtml()};
window.lyCalVal=()=>pick;

/* Einstellungen */
window.lyCalSettings=()=>{const tt=!!((S.schoolProfile||{}).timetable),show=!!(S.set&&S.set.ttCal);
  return `<p class="sub" style="margin-top:18px">Kalender-Bereiche</p>`+cals().map(x=>`<div class="row"><i style="background:${x.c}"></i><div><b>${esc(x.n)}</b></div><button class="tag ${x.on!==false?'hi':''}" data-act="cal-tog" data-k="${x.id}">${x.on!==false?'Sichtbar':'Ausgeblendet'}</button>${DEFAULT.some(d=>d.id===x.id)?'':`<button class="x" aria-label="Bereich löschen" data-act="cal-del" data-k="${x.id}">×</button>`}</div>`).join('')
  +`<button class="add" data-act="cal-new">Bereich hinzufügen</button>`
  +`<div class="row"><div><b>Stundenplan im Kalender</b><small>${tt?'Zeigt dein Stundenplan-Foto an Schultagen (Montag bis Freitag).':'Füge zuerst unter Schule ein Foto vom Stundenplan hinzu.'}</small></div><button class="tag ${show?'hi':''}" data-act="cal-tt">${show?'An':'Aus'}</button></div>`};

/* Stundenplan unter dem Kalender anzeigen */
const ttDay=()=>{const d=new Date((typeof sel!=='undefined'&&sel?sel:iso(new Date()))+'T12:00').getDay();return d>=1&&d<=5};
const ttBlock=()=>{const t=(S.schoolProfile||{}).timetable;if(!t||!(S.set&&S.set.ttCal)||!ttDay())return '';
  return `<div class="cal-tt"><h2>Stundenplan</h2><button class="tt-open" data-act="tt-big" aria-label="Stundenplan groß anzeigen"><img class="tt-img" src="${t}" alt="Dein Stundenplan"></button></div>`};
if(window.views&&views.cal){const c0=views.cal;views.cal=()=>c0()+ttBlock()}
else if(typeof views!=='undefined'&&views.cal){const c0=views.cal;views.cal=()=>c0()+ttBlock()}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="cal-"]');if(!b)return;
  const a=b.dataset.act,k=b.dataset.k;
  if(a==='cal-pick'){pick=k;const el=$('#cal-pick');if(el){el.outerHTML=pickHtml()}return}
  if(a==='cal-tog'){const c=calOf(k);if(c){c.on=c.on===false;save();render()}}
  else if(a==='cal-del'){S.cals=cals().filter(x=>x.id!==k);S.events.forEach(x=>{if(x.cal===k)x.cal=''});save();render()}
  else if(a==='cal-tt'){S.set={...(S.set||{}),ttCal:!(S.set&&S.set.ttCal)};save();render()}
  else if(a==='cal-new'){open(`<h2>Neuer Kalender-Bereich</h2><label>Name<input id="cal-n" placeholder="z. B. Sport" autocomplete="off"></label><p class="sub" style="margin-top:12px">Farbe</p><div class="chips" id="cal-cols">${['#2a5bd7','#6d72a8','#15803d','#c2410c','#7c3aed','#be185d','#0e7490','#a05a2c'].map((c,i)=>`<button class="${i?'':'on'}" data-act="cal-col" data-k="${c}"><span class="dot" style="background:${c}"></span></button>`).join('')}</div><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="cal-save">Speichern</button></div>`)}
  else if(a==='cal-col'){document.querySelectorAll('#cal-cols button').forEach(x=>x.classList.toggle('on',x===b))}
  else if(a==='cal-save'){const n=(($('#cal-n')||{}).value||'').trim();if(!n){$('#cal-n').focus();return}
    const c=(document.querySelector('#cal-cols button.on')||{}).dataset.k||'#2a5bd7';cals().push({id:uid(),n,c,on:true});save();dlg.close();render()}
});

const st=document.createElement('style');st.textContent=`
.cal-pick{margin-top:14px;border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.cal-pick summary{cursor:pointer;color:var(--mut);font-size:14px;display:flex;align-items:center;gap:8px}
.cal-pick summary b{color:var(--fg)}.cal-pick .chips{margin-top:10px}
.cal-pick .dot,#cal-cols .dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle}
.cal-tt{margin-top:8px}
`;document.head.appendChild(st);
})();
