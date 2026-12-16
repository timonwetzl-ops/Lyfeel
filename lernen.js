/* LYFEEL – Lernkarten: Stapel, Karten anlegen, Abfragen mit Wiederholung (Leitner-System).
   Zugang: Schule → Lernkarten und Mehr → Lernkarten. Daten in S.cards. */
(()=>{
if(window.__lk)return;window.__lk=1;
const pad=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>isoD(new Date());
const inDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoD(d)};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STEP=[0,1,3,7,14];
const cards=()=>{S.cards=S.cards||[];return S.cards};
const isDue=c=>!c.due||c.due<=today();
const decks=()=>{const m={};cards().forEach(c=>{const d=m[c.deck]=m[c.deck]||{n:0,d:0};d.n++;if(isDue(c))d.d++});return m};
const subs=()=>{const p=(typeof S!=='undefined'&&S.schoolProfile)||{};const l=p.subjects||p.faecher||[];return l.map(x=>typeof x==='string'?x:(x&&(x.n||x.name))).filter(Boolean)};
let ses=null,lastDeck='';

const st=document.createElement('style');st.textContent=`
.lk-card{margin:12px 0;padding:14px 15px;border-radius:16px;background:var(--surface,rgba(255,255,255,.06));box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.1))}
.lk-card h3{margin:0 0 10px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}
.lk-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line,rgba(255,255,255,.08))}
.lk-row:first-of-type{border-top:0}
.lk-row small{display:block;opacity:.65;margin-top:2px}
.lk-b{min-height:42px;padding:0 16px;border-radius:13px;border:0;background:color-mix(in srgb,var(--fg) 10%,transparent);color:var(--fg);font-size:15px;font-weight:650;cursor:pointer;transition:transform .15s cubic-bezier(.2,.8,.2,1)}
.lk-b:active{transform:scale(.96)}
.lk-b.go{background:linear-gradient(135deg,#8b5cf6,#4f46e5 55%,#0ea5e9);color:#fff}
.lk-b.ok{background:#16a34a;color:#fff}.lk-b.no{background:#dc2626;color:#fff}
.lk-in{width:100%;box-sizing:border-box;margin:6px 0 10px;padding:11px 12px;border-radius:13px;border:0;background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg);font-size:16px;font-family:inherit;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg) 10%,transparent)}
textarea.lk-in{min-height:64px;resize:vertical}
.lk-face{min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:22px 16px;border-radius:22px;background:var(--surface,rgba(255,255,255,.07));box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.12));font-size:20px;line-height:1.35;white-space:pre-wrap;animation:lkIn .28s cubic-bezier(.2,.8,.2,1)}
.lk-face small{font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.6}
.lk-face .a{padding-top:12px;border-top:1px dashed var(--line,rgba(255,255,255,.2));width:100%;color:#a5b4fc}
.lk-acts{display:flex;gap:10px;margin-top:14px}.lk-acts .lk-b{flex:1;min-height:50px}
.lk-bar{height:6px;border-radius:3px;background:color-mix(in srgb,var(--fg) 10%,transparent);overflow:hidden;margin:6px 0 14px}
.lk-bar i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#818cf8);transition:width .3s cubic-bezier(.2,.8,.2,1)}
.lk-x{border:0;background:transparent;color:var(--fg);opacity:.55;font-size:20px;cursor:pointer;padding:6px 10px}
.lk-lnk{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:12px 0;padding:14px 15px;border-radius:16px;border:0;text-align:left;color:var(--fg);background:var(--surface,rgba(255,255,255,.06));box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.1));font-size:15px;cursor:pointer}
.lk-lnk small{opacity:.65;display:block;margin-top:2px}
@keyframes lkIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.lk-face{animation:none}}
`;document.head.appendChild(st);

const dueAll=()=>cards().filter(isDue).length;
const linkCard=()=>{const n=cards().length,d=dueAll();return `<button class="lk-lnk" data-act="go" data-v="cards"><span><b>🗂 Lernkarten</b><small>${n?`${n} Karten · ${d} heute fällig`:'Karteikarten zum Lernen anlegen'}</small></span><span>›</span></button>`};

function runHtml(){
  const all=ses.ids.length;
  if(ses.i>=all){
    return `<div class="lk-card"><h3>Geschafft</h3><p style="font-size:18px;margin:0 0 6px"><b>${ses.ok}</b> gewusst · <b>${ses.no}</b> nochmal</p><p class="sub">Karten, die du nicht wusstest, kommen beim nächsten Üben wieder dran. Gewusste kommen nach und nach seltener.</p><button class="lk-b go" style="width:100%" data-act="lk-end">Fertig</button></div>`;
  }
  const c=cards().find(x=>x.id===ses.ids[ses.i]);
  if(!c){ses.i++;return runHtml()}
  return `<div class="lk-bar"><i style="width:${Math.round(ses.i/all*100)}%"></i></div>
  <p class="sub" style="margin:0 0 8px">${E(c.deck)} · Karte ${ses.i+1} von ${all}</p>
  <div class="lk-face"><small>Frage</small><div>${E(c.q)}</div>${ses.show?`<div class="a"><small>Antwort</small><div>${E(c.a)}</div></div>`:''}</div>
  ${ses.show?`<div class="lk-acts"><button class="lk-b no" data-act="lk-no">Nochmal</button><button class="lk-b ok" data-act="lk-yes">Gewusst</button></div>`:`<div class="lk-acts"><button class="lk-b go" data-act="lk-show">Antwort zeigen</button></div>`}
  <p style="text-align:center;margin-top:14px"><button class="lk-x" style="font-size:14px;text-decoration:underline" data-act="lk-end">Abbrechen</button></p>`;
}

views.cards=()=>{
  const head=back('Lernkarten');
  if(ses)return head+runHtml();
  const dk=decks(),names=Object.keys(dk).sort();
  const opts=[...new Set([...subs(),...names])].map(n=>`<option value="${E(n)}">`).join('');
  let h=head+`<p class="sub">Karteikarten zum Üben. Was du weißt, kommt seltener dran, was nicht, bald wieder.</p>`;
  if(names.length){
    const d=dueAll();
    h+=`<div class="lk-card"><h3>Stapel</h3>${names.map(n=>`<div class="lk-row"><div><b>${E(n)}</b><small>${dk[n].n} Karten · ${dk[n].d} fällig</small></div><button class="lk-b ${dk[n].d?'go':''}" data-act="lk-go" data-deck="${E(n)}">Lernen</button></div>`).join('')}</div>`;
    if(names.length>1&&d)h+=`<button class="lk-b go" style="width:100%" data-act="lk-go" data-deck="*">Alle fälligen lernen (${d})</button>`;
  }else h+=`<div class="lk-card"><p style="margin:0">Noch keine Karten. Lege unten die erste an, zum Beispiel Vokabeln oder Fragen für eine Arbeit.</p></div>`;
  h+=`<div class="lk-card"><h3>Neue Karte</h3>
  <label>Stapel (z. B. Fach)<input class="lk-in" id="lk-deck" list="lk-decks" value="${E(lastDeck)}" placeholder="Englisch Vokabeln" autocomplete="off"></label><datalist id="lk-decks">${opts}</datalist>
  <label>Frage<textarea class="lk-in" id="lk-q" placeholder="Was heißt „Hund“ auf Englisch?"></textarea></label>
  <label>Antwort<textarea class="lk-in" id="lk-a" placeholder="dog"></textarea></label>
  <button class="lk-b go" style="width:100%" data-act="lk-add">Karte speichern</button></div>`;
  if(cards().length){
    h+=`<details class="lk-card"><summary style="cursor:pointer"><b>Alle Karten verwalten (${cards().length})</b></summary>${cards().slice().sort((a,b)=>a.deck.localeCompare(b.deck)).map(c=>`<div class="lk-row"><div style="min-width:0"><b style="white-space:normal">${E(c.q)}</b><small>${E(c.deck)} · ${E(c.a)}</small></div><button class="lk-x" aria-label="Karte löschen" data-act="lk-del" data-id="${E(c.id)}">×</button></div>`).join('')}</details>`;
  }
  return h;
};

const wrap=(name,fn)=>{const hv=()=>{if(typeof views==='undefined'||!views[name]||views[name].__lk)return false;const c=views[name];const w=function(){let h=c.apply(this,arguments);try{if(typeof h==='string')h=fn(h)||h}catch(e){}return h};w.__lk=1;views[name]=w;return true};hv();let n=0;const iv=setInterval(()=>{hv();if(++n>40)clearInterval(iv)},250)};
wrap('school',h=>{const k='<div class="chips school-tabs">';const i=h.indexOf(k);return i>=0?h.slice(0,i)+linkCard()+h.slice(i):h+linkCard()});
wrap('more',h=>h.replace(/<div class=.more-grid.>/,m=>m+`<button class='more-card' data-act='go' data-v='cards'><span class='more-icon'>🗂</span><span class='more-copy'><b>Lernkarten</b><small>Karteikarten zum Lernen</small></span><span class='more-arrow'>›</span></button>`));

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest("[data-act^='lk-']");if(!b)return;
  const a=b.dataset.act,get=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
  if(a==='lk-add'){
    const deck=get('lk-deck')||'Allgemein',q=get('lk-q'),an=get('lk-a');
    if(!q||!an){const el=document.getElementById(q?'lk-a':'lk-q');if(el)el.focus();return}
    cards().push({id:'lk'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),deck,q,a:an,box:0,due:today()});
    lastDeck=deck;save();render();setTimeout(()=>{const el=document.getElementById('lk-q');if(el)el.focus()},60);
  }else if(a==='lk-del'){S.cards=cards().filter(c=>c.id!==b.dataset.id);save();render();
  }else if(a==='lk-go'){
    const d=b.dataset.deck;let l=cards().filter(c=>(d==='*'||c.deck===d)&&isDue(c));
    if(!l.length)l=cards().filter(c=>d==='*'||c.deck===d);
    ses={ids:shuffle(l.map(c=>c.id)),i:0,show:false,ok:0,no:0};render();
  }else if(a==='lk-show'){if(ses){ses.show=true;render()}
  }else if(a==='lk-yes'||a==='lk-no'){
    if(!ses)return;const c=cards().find(x=>x.id===ses.ids[ses.i]);
    if(c){if(a==='lk-yes'){c.box=Math.min(4,(c.box||0)+1);c.due=inDays(STEP[c.box]);ses.ok++}else{c.box=0;c.due=today();ses.no++}}
    ses.i++;ses.show=false;save();render();
  }else if(a==='lk-end'){ses=null;render()}
});
})();
