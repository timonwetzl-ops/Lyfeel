/* LYFEEL – Kleine neue Features in jedem Bereich:
   Heute: Tag-Check (Stimmung, Wasser, Tagesziel) · Aufgaben: Tagesfortschritt · Kalender: Termin-Vorlagen
   Schule: Countdown zur nächsten Arbeit · Finanzen: Sparziel · Familie: Pinnwand */
(()=>{
if(window.__ft)return;window.__ft=1;
const pad=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>isoD(new Date());
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=n=>(+n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const tc=()=>{S.tc=S.tc||{};S.tc.mood=S.tc.mood||{};S.tc.water=S.tc.water||{};S.tc.goal=S.tc.goal||{};return S.tc};
const st=document.createElement('style');st.textContent=`
.ft-card{margin:14px 0;padding:14px 15px;border-radius:16px;background:var(--surface,rgba(255,255,255,.06));box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.1))}
.ft-card h3{margin:0 0 10px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}
.ft-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;font-size:14.5px}
.ft-row button,.ft-btn{min-width:40px;height:38px;padding:0 12px;border-radius:12px;border:0;background:color-mix(in srgb,var(--fg) 9%,transparent);color:var(--fg);font-size:16px;font-weight:650;cursor:pointer;margin-left:6px}
.ft-row button:active,.ft-btn:active,.ft-moods button:active{transform:scale(.94)}
.ft-moods button{font-size:22px;padding:0 6px;min-width:38px;background:transparent;opacity:.55;transition:transform .15s cubic-bezier(.2,.8,.2,1),opacity .15s}
.ft-moods button.on{opacity:1;transform:scale(1.25);background:color-mix(in srgb,var(--fg) 10%,transparent)}
.ft-bar{height:8px;border-radius:4px;background:color-mix(in srgb,var(--fg) 10%,transparent);overflow:hidden;margin:2px 0 8px}
.ft-bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#38bdf8,#818cf8);transition:width .35s cubic-bezier(.2,.8,.2,1)}
.ft-goal{display:flex;align-items:center;gap:10px;margin-top:4px}
.ft-goal input[type=checkbox]{width:22px;height:22px;flex:none}
.ft-goal input.ft-in,.ft-card input.ft-in{flex:1;min-width:0;height:40px;border-radius:12px;border:0;padding:0 12px;background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg);font-size:15px}
.ft-goal.done input.ft-in{text-decoration:line-through;opacity:.6}
.ft-stats{display:flex;gap:8px;margin:2px 0 8px}
.ft-stats div{flex:1;text-align:center;padding:8px 4px;border-radius:12px;background:color-mix(in srgb,var(--fg) 7%,transparent)}
.ft-stats b{display:block;font-size:20px}.ft-stats small{opacity:.65;font-size:11.5px}
.ft-tpl{display:flex;gap:6px;flex-wrap:wrap;padding:0 0 8px}
.ft-tpl button{height:32px;padding:0 12px;border-radius:16px;border:0;background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg);font-size:13px;cursor:pointer}
.ft-pin{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line,rgba(255,255,255,.1));font-size:14.5px}
.ft-pin:first-of-type{border-top:0}.ft-pin small{display:block;opacity:.6;font-size:12px}.ft-pin span{flex:1}
.ft-pin button{border:0;background:transparent;color:var(--fg);opacity:.5;font-size:16px;cursor:pointer;min-width:32px;height:32px}
.ft-add{display:flex;gap:8px;margin-top:8px}
`;document.head.appendChild(st);

/* ---------- Heute: Tag-Check ---------- */
const dayCheck=()=>{const t=tc(),d=today(),m=t.mood[d]||0,w=t.water[d]||0,g=t.goal[d]||{t:'',done:false};
  return `<div class='ft-card' id='ft-day'><h3>Tag-Check</h3>
<div class='ft-row'><span>Wie fühlst du dich?</span><span class='ft-moods'>${['😞','🙁','😐','🙂','😄'].map((e,i)=>`<button class='${m===i+1?'on':''}' data-act='ft-mood' data-v='${i+1}' aria-label='Stimmung ${i+1} von 5'>${e}</button>`).join('')}</span></div>
<div class='ft-row'><span>Wasser · ${w} von 8 Gläsern</span><span><button data-act='ft-w' data-v='-1' aria-label='Ein Glas weniger'>−</button><button data-act='ft-w' data-v='1' aria-label='Ein Glas mehr'>+</button></span></div>
<div class='ft-bar'><i style='width:${Math.min(100,w/8*100)}%'></i></div>
<div class='ft-goal ${g.done?'done':''}'><input type='checkbox' data-act='ft-gdone' ${g.done?'checked':''} aria-label='Tagesziel erledigt'><input class='ft-in' id='ft-g' placeholder='Mein Ziel für heute' value='${E(g.t)}' maxlength='80'></div></div>`};
const wrap=(name,fn)=>{const hv=()=>{if(typeof views==='undefined'||!views[name]||views[name].__ft)return false;const c=views[name];const w=function(){let h=c.apply(this,arguments);try{if(typeof h==='string')h=fn(h)||h}catch(e){}return h};w.__ft=1;views[name]=w;return true};hv();let n=0;const iv=setInterval(()=>{if(hv()||++n>40)clearInterval(iv)},250)};
wrap('today',h=>{const k=`<button class="add" data-act="go" data-v="set">`;const i=h.indexOf(k);return i>=0?h.slice(0,i)+dayCheck()+h.slice(i):h+dayCheck()});

/* ---------- Aufgaben: Tagesfortschritt ---------- */
wrap('tasks',h=>{const d=today(),ts=(S.tasks||[]).filter(t=>!t.archived);
  const dueT=ts.filter(t=>t.d===d),doneT=dueT.filter(t=>t.done).length,late=ts.filter(t=>!t.done&&t.d&&t.d<d).length,open=ts.filter(t=>!t.done).length;
  const pct=dueT.length?Math.round(doneT/dueT.length*100):0;
  const card=`<div class='ft-card'><h3>Dein Tag</h3><div class='ft-stats'><div><b>${dueT.length-doneT}</b><small>heute offen</small></div><div><b>${late}</b><small>überfällig</small></div><div><b>${open}</b><small>offen gesamt</small></div></div>${dueT.length?`<div class='ft-bar'><i style='width:${pct}%'></i></div><small style='opacity:.7'>${doneT} von ${dueT.length} heute erledigt${pct===100?' 🎉':''}</small>`:`<small style='opacity:.7'>Heute ist nichts fällig.</small>`}</div>`;
  const m=h.match(/<p class="sub">[^<]*<\/p>/);return m?h.replace(m[0],m[0]+card):h+card});

/* ---------- Schule: Countdown zur nächsten Arbeit ---------- */
wrap('school',h=>{if(h.includes('<h3>Nächste Arbeit</h3>'))return null;const d=today();
  const list=(S.school||[]).filter(x=>!x.done&&x.d&&x.d>=d&&/arbeit|test|klausur|prüfung|schulaufgabe/i.test(x.k||'')).sort((a,b)=>a.d.localeCompare(b.d));
  const n=list[0];let body;
  if(n){const days=Math.round((new Date(n.d+'T12:00')-new Date(d+'T12:00'))/864e5);const when=days===0?'heute':days===1?'morgen':'in '+days+' Tagen';
    body=`<div class='ft-row'><span><b>${E(n.f||'Schule')}</b> · ${E(n.k||'Arbeit')}${n.t?' – '+E(n.t):''}</span><b>${when}</b></div><small style='opacity:.65'>${new Date(n.d+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</small>`}
  else body=`<small style='opacity:.7'>Keine Arbeit in Sicht. 🎉</small>`;
  const card=`<div class='ft-card'><h3>Nächste Arbeit</h3>${body}</div>`;
  const k='<div class="chips school-tabs">';const i=h.indexOf(k);return i>=0?h.slice(0,i)+card+h.slice(i):null});

/* ---------- Finanzen: Sparziel ---------- */
wrap('money',h=>{const z=S.sparziel;let card;
  if(z&&z.goal>0){const p=Math.min(100,Math.round((z.saved||0)/z.goal*100));
    card=`<div class='ft-card'><h3>Sparziel</h3><div class='ft-row'><span><b>${E(z.n||'Mein Sparziel')}</b></span><b>${eur(z.saved)} von ${eur(z.goal)}</b></div><div class='ft-bar'><i style='width:${p}%'></i></div>
<div class='ft-add'><input class='ft-in' id='ft-sv' type='number' inputmode='decimal' min='0' step='1' placeholder='Betrag in €'><button class='ft-btn' data-act='ft-sadd'>Einzahlen</button><button class='ft-btn' data-act='ft-sdel' aria-label='Sparziel löschen'>✕</button></div>${p>=100?`<small>Geschafft! 🎉</small>`:`<small style='opacity:.65'>Noch ${eur(z.goal-(z.saved||0))} bis zum Ziel.</small>`}</div>`}
  else card=`<div class='ft-card'><h3>Sparziel</h3><div class='ft-add' style='margin-top:0'><input class='ft-in' id='ft-sn' placeholder='Wofür sparst du?' maxlength='40'><input class='ft-in' id='ft-sg' type='number' inputmode='decimal' min='1' step='1' placeholder='Ziel in €' style='max-width:110px'></div><div class='ft-add'><button class='ft-btn' data-act='ft-snew' style='margin-left:0'>Sparziel anlegen</button></div></div>`;
  const i=h.indexOf('<h2>');return i>=0?h.slice(0,i)+card+h.slice(i):h+card});

/* ---------- Familie: Pinnwand ---------- */
wrap('fam',h=>{if(!(window.lyFam&&lyFam.on&&lyFam.on()))return null;const mark='<h2>Wer ist wo?</h2>';const i=h.indexOf(mark);if(i<0)return null;
  const pins=(lyFam.items('pin')||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,4);
  const card=`<div class='ft-card'><h3>📌 Pinnwand</h3>${pins.length?pins.map(p=>`<div class='ft-pin'><span>${E(p.t)}<small>${E(p.by||'')} · ${p.at?new Date(p.at).toLocaleDateString('de-DE',{day:'numeric',month:'short'}):''}</small></span>${p.uid&&p.uid===lyFam.me()?`<button data-act='ft-pdel' data-id='${E(p.id)}' aria-label='Entfernen'>✕</button>`:''}</div>`).join(''):`<small style='opacity:.7'>Noch nichts angepinnt. Schreib der Familie eine Nachricht.</small>`}<div class='ft-add'><input class='ft-in' id='ft-p' placeholder='Nachricht an die Familie' maxlength='120' autocomplete='off'><button class='ft-btn' data-act='ft-padd'>Pinnen</button></div></div>`;
  return h.slice(0,i)+card+h.slice(i)});

/* ---------- Kalender: Termin-Vorlagen im Schnell-Blatt ---------- */
const TPL=[['⚽ Training',90],['🦷 Arzt',45],['📚 Lernen',60],['👫 Treffen',90],['🍽 Essen',90]];
new MutationObserver(()=>{const sh=document.querySelector('.qc-sheet');if(!sh||sh.querySelector('.ft-tpl'))return;const chips=sh.querySelector('.qc-chips');if(!chips)return;
  const d=document.createElement('div');d.className='ft-tpl';d.innerHTML=TPL.map(([n,m])=>`<button data-act='ft-tpl' data-n='${E(n.replace(/^\S+\s/,''))}' data-m='${m}'>${E(n)}</button>`).join('');chips.parentNode.insertBefore(d,chips)}).observe(document.body,{childList:true});

/* ---------- Klicks ---------- */
const again=()=>{try{render()}catch(e){}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest(`[data-act^='ft-']`);if(!b)return;const a=b.dataset.act,d=today();
  if(a==='ft-mood'){const t=tc();t.mood[d]=t.mood[d]===+b.dataset.v?0:+b.dataset.v;save();again()}
  else if(a==='ft-w'){const t=tc();t.water[d]=Math.max(0,Math.min(20,(t.water[d]||0)+ +b.dataset.v));save();again()}
  else if(a==='ft-gdone'){const t=tc();const g=t.goal[d]=t.goal[d]||{t:'',done:false};const i=document.getElementById('ft-g');if(i)g.t=i.value.trim();g.done=b.checked;save();again()}
  else if(a==='ft-snew'){const n=(document.getElementById('ft-sn').value||'').trim()||'Mein Sparziel',g=+String(document.getElementById('ft-sg').value).replace(',','.');if(!(g>0))return document.getElementById('ft-sg').focus();S.sparziel={n,goal:g,saved:0};save();again()}
  else if(a==='ft-sadd'){const v=+String(document.getElementById('ft-sv').value).replace(',','.');if(!(v>0))return document.getElementById('ft-sv').focus();S.sparziel.saved=(S.sparziel.saved||0)+v;save();again()}
  else if(a==='ft-sdel'){S.sparziel=null;save();again()}
  else if(a==='ft-padd'){const i=document.getElementById('ft-p'),t=(i.value||'').trim();if(!t)return i.focus();i.value='';lyFam.add({k:'pin',t}).then(()=>setTimeout(again,400)).catch(()=>{})}
  else if(a==='ft-pdel'){lyFam.del(b.dataset.id).then(()=>setTimeout(again,300)).catch(()=>{})}
  else if(a==='ft-tpl'){const sh=document.querySelector('.qc-sheet');if(!sh)return;const ti=sh.querySelector('.qc-title'),s=sh.querySelector('.qc-s'),en=sh.querySelector('.qc-e');
    ti.value=b.dataset.n;ti.dispatchEvent(new Event('input'));const m=(+s.value.slice(0,2))*60+ +s.value.slice(3,5)+ +b.dataset.m,mm=Math.min(23*60+59,m);en.value=pad(Math.floor(mm/60))+':'+pad(mm%60);en.dispatchEvent(new Event('change'))}
});
document.addEventListener('change',e=>{if(e.target.id==='ft-g'){const t=tc(),d=today();const g=t.goal[d]=t.goal[d]||{t:'',done:false};g.t=e.target.value.trim();save()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const id=e.target.id;if(id==='ft-p'){const b=document.querySelector(`[data-act='ft-padd']`);b&&b.click()}else if(id==='ft-sv'){const b=document.querySelector(`[data-act='ft-sadd']`);b&&b.click()}else if(id==='ft-g')e.target.blur()});
})();
