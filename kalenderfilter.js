/* LYFEEL – Kalender-Auswahl: Menü mit drei Strichen im Kalender.
   Dort wählt man aus, welche Kalender und Einträge sichtbar sind. */
(()=>{
const DEF=[{id:'privat',n:'Privat',c:'#2a5bd7'},{id:'schule',n:'Schule',c:'#6d72a8'},{id:'familie',n:'Familie',c:'#15803d'},{id:'arbeit',n:'Arbeit',c:'#c2410c'}];
const cals=()=>{if(!S.cals||!S.cals.length)S.cals=DEF.map(x=>({...x,on:true}));return S.cals};
const F=()=>({school:true,rem:true,bday:true,none:true,...((S.set||{}).calF||{})});
const setF=k=>{const f=F();f[k]=!f[k];S.set={...(S.set||{}),calF:f};save()};
/* Filter gilt nur im Kalender, Home bleibt unverändert */
window.lyCalShow=e=>{if(view!=='cal')return true;const f=F();if(e.school)return f.school;if(e.bday)return f.bday;if(e.rem)return f.rem;if(!e.cal)return f.none;return true};
/* Erinnerungen zusätzlich im Kalender anzeigen */
window.lyCalExtra=d=>{if(view!=='cal'||!F().rem)return [];const wd=new Date(d+'T12:00').getDay();return (S.rem||[]).filter(r=>r.rep==='once'?r.d===d:(r.d<=d&&(r.rep==='day'||new Date(r.d+'T12:00').getDay()===wd))).map(r=>({id:'rem-'+r.id,t:'Erinnerung: '+r.t,d,time:r.time||'',dur:30,c:'#be185d',rem:true}))};
const row=(on,act,k,c,n,s)=>`<button class='calf-row' data-act='${act}' data-k='${k}'><span class='calf-box ${on?'on':''}'>${on?'✓':''}</span><span class='calf-dot' style='background:${c}'></span><span class='calf-txt'><b>${esc(n)}</b>${s?`<small>${s}</small>`:''}</span></button>`;
function panel(){const f=F();
return `<div class='calf-head'><b>Kalender</b><button class='calf-x' data-act='calf-close' aria-label='Schließen'>×</button></div><p class='calf-sub'>Wähle aus, was du im Kalender sehen willst.</p><h3>Meine Kalender</h3>`+cals().map(x=>row(x.on!==false,'calf-cal',x.id,x.c,x.n,'')).join('')+row(f.none,'calf-f','none','#888888','Ohne Kalender','Termine ohne Zuordnung')+`<button class='calf-add' data-act='calf-new'>+ Kalender hinzufügen</button><h3>Außerdem anzeigen</h3>`+row(f.school,'calf-f','school','#6d72a8','Hausaufgaben & Tests','Hausaufgaben, Klassenarbeiten, Tests')+row(f.rem,'calf-f','rem','#be185d','Erinnerungen','')+row(f.bday,'calf-f','bday','#a05a2c','Geburtstage','')+(window.lyHolRow?lyHolRow():'')+`<button class='calf-all' data-act='calf-all'>Alles anzeigen</button>`}
function drawer(){let w=document.getElementById('calf');if(!w){w=document.createElement('div');w.id='calf';w.innerHTML=`<div class='calf-bg' data-act='calf-close'></div><aside class='calf-pan' aria-label='Kalender auswählen'></aside>`;document.body.appendChild(w)}w.querySelector('.calf-pan').innerHTML=panel();return w}
const openD=()=>{const w=drawer();requestAnimationFrame(()=>w.classList.add('open'))};
const closeD=()=>{const w=document.getElementById('calf');if(w)w.classList.remove('open')};
const off=()=>{const f=F();return cals().filter(x=>x.on===false).length+['school','rem','bday','none'].filter(k=>!f[k]).length};
const c0=views.cal;
views.cal=()=>{const n=off();return `<button class='calf-btn' data-act='calf-open' aria-label='Kalender auswählen'><span class='calf-burger'><i></i><i></i><i></i></span><span>Kalender${n?' · '+n+' ausgeblendet':''}</span></button>`+c0()};
/* Tippen auf eine Erinnerung im Kalender öffnet den Bereich Erinnerungen */
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='x-editEv'][data-id^='rem-']`);if(!b)return;e.stopImmediatePropagation();e.preventDefault();view='rem';render();const m=document.getElementById('main');if(m)m.scrollTop=0},true);
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act^='calf-']`);if(!b)return;const a=b.dataset.act,k=b.dataset.k;
if(a==='calf-open'){openD();return}
if(a==='calf-close'){closeD();return}
if(a==='calf-new'){closeD();const t=document.createElement('button');t.dataset.act='cal-new';t.hidden=true;document.body.appendChild(t);t.click();t.remove();return}
if(a==='calf-cal'){const c=cals().find(x=>x.id===k);if(c){c.on=c.on===false;save()}}
else if(a==='calf-f')setF(k);
else if(a==='calf-all'){cals().forEach(x=>{x.on=true});S.set={...(S.set||{}),calF:{school:true,rem:true,bday:true,none:true}};save()}
render();drawer()});
const st=document.createElement('style');st.textContent=`
.calf-btn{display:inline-flex;align-items:center;gap:10px;margin:6px 0 2px;padding:8px 14px 8px 10px;border:1px solid var(--line);border-radius:999px;background:var(--soft);font-size:14px;font-weight:600}
.calf-burger{display:grid;gap:3px}.calf-burger i{display:block;width:16px;height:2px;border-radius:2px;background:currentColor}
#calf{position:fixed;inset:0;z-index:50;pointer-events:none}#calf.open{pointer-events:auto}
.calf-bg{position:absolute;inset:0;background:rgba(0,0,0,.45);opacity:0;transition:opacity .2s}#calf.open .calf-bg{opacity:1}
.calf-pan{position:absolute;top:0;bottom:0;left:0;width:min(86vw,340px);background:var(--bg);color:var(--fg);border-right:1px solid var(--line);padding:calc(env(safe-area-inset-top,0px) + 18px) 18px 24px;overflow-y:auto;transform:translateX(-100%);transition:transform .22s ease}#calf.open .calf-pan{transform:none}
.calf-head{display:flex;justify-content:space-between;align-items:center;font-size:20px}.calf-x{font-size:26px;color:var(--mut);padding:0 6px}
.calf-sub{color:var(--mut);font-size:13px;margin:4px 0 6px}
.calf-pan h3{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);margin:20px 0 6px}
.calf-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 4px;text-align:left;border-radius:10px}.calf-row:hover{background:var(--soft)}
.calf-box{width:22px;height:22px;flex:none;border:1.5px solid var(--mut);border-radius:6px;display:grid;place-items:center;font-size:14px;font-weight:700}.calf-box.on{background:var(--fg);border-color:var(--fg);color:var(--bg)}
.calf-dot{width:10px;height:10px;border-radius:50%;flex:none}.calf-txt{display:grid}.calf-txt small{color:var(--mut);font-size:12px}
.calf-add{display:block;margin-top:8px;color:var(--mut);font-size:14px;padding:8px 4px}
.calf-all{display:block;margin-top:22px;border:1.5px solid var(--fg);border-radius:999px;padding:10px 18px}
`;document.head.appendChild(st);
})();
