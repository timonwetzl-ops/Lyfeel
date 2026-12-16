/* LYFEEL – Agenda-Ansicht im Kalender: Chip „Agenda“ neben Tag, 3 Tage, Woche, Monat, Jahr.
   Zeigt die nächsten 60 Tage als Liste, nach Tagen gruppiert (Termine und fällige Aufgaben). */
(()=>{
if(window.__agd)return;window.__agd=1;
const pad=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let on=false,span=60;

const st=document.createElement('style');st.textContent=`
.ag-day{margin:16px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.7;display:flex;gap:8px;align-items:baseline}
.ag-day.t{opacity:1;color:#a5b4fc}
.ag-it{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;margin:0 0 6px;border-radius:14px;border:0;text-align:left;color:var(--fg);background:var(--surface,rgba(255,255,255,.06));box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.08));cursor:pointer;font-size:15px}
.ag-it i{width:5px;align-self:stretch;border-radius:3px;flex:none}
.ag-it .tm{min-width:46px;font-variant-numeric:tabular-nums;opacity:.75;font-size:13px}
.ag-it small{display:block;opacity:.65;margin-top:1px}
.ag-more{width:100%;min-height:44px;border-radius:13px;border:0;margin:10px 0;background:color-mix(in srgb,var(--fg) 9%,transparent);color:var(--fg);font-weight:650;cursor:pointer}
`;document.head.appendChild(st);

function dayName(d,i){
  if(i===0)return 'Heute';if(i===1)return 'Morgen';
  return d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
}
function list(){
  const start=new Date();start.setHours(12,0,0,0);let h='',n=0;
  for(let i=0;i<span;i++){
    const d=new Date(start);d.setDate(d.getDate()+i);const s=isoD(d);
    let ev=[];try{ev=evsOn(s)||[]}catch(e){}
    ev=ev.slice().sort((a,b)=>(a.time||'').localeCompare(b.time||''));
    const tk=(S.tasks||[]).filter(t=>!t.done&&!t.archived&&t.d===s);
    if(!ev.length&&!tk.length)continue;
    h+=`<div class="ag-day ${i===0?'t':''}">${E(dayName(d,i))}</div>`;
    ev.forEach(e=>{n++;
      const act=e.school?'x-openSchool':'x-editEv';
      h+=`<button class="ag-it" data-act="${act}" data-id="${E(e.id)}"><i style="background:${E(e.c||'#6366f1')}"></i><span class="tm">${e.time?E(e.time):'ganztägig'}</span><span style="min-width:0"><b style="white-space:normal">${E(e.t)}</b>${e.place?`<small>${E(e.place)}</small>`:(e.school?'<small>Schule</small>':'')}</span></button>`});
    tk.forEach(t=>{n++;
      h+=`<button class="ag-it" data-act="go" data-v="tasks"><i style="background:#f59e0b"></i><span class="tm">${t.time?E(t.time):'Aufgabe'}</span><span style="min-width:0"><b style="white-space:normal">${E(t.t)}</b><small>Aufgabe</small></span></button>`});
  }
  if(!n)h=`<p class="empty" style="text-align:center;padding:30px 0;opacity:.7">In den nächsten ${span} Tagen ist nichts eingetragen.</p>`;
  return h+(span<365?`<button class="ag-more" data-act="ag-more">Weitere 60 Tage anzeigen</button>`:'');
}

const wrap=()=>{
  if(typeof views==='undefined'||!views.cal||views.cal.__agd)return false;
  const c=views.cal;
  const w=function(){
    let h=c.apply(this,arguments);
    try{
      if(typeof h!=='string'||h.includes('data-act="ag-on"'))return h;
      if(!on)return h.replace('<button data-act="x-today">Heute</button>','<button data-act="ag-on">Agenda</button><button data-act="x-today">Heute</button>');
      const chips=(h.match(/<div class="chips vsw">[\s\S]*?<\/div>/)||[''])[0].replace(/ class="on"/g,'').replace('<button data-act="x-today">Heute</button>','<button class="on" data-act="ag-on">Agenda</button><button data-act="x-today">Heute</button>');
      const fab=(h.match(/<button class="fab"[\s\S]*?<\/button>/)||[''])[0];
      return `<div class="mhead"><span></span><h1 style="font-size:20px;text-align:center">Agenda</h1><span></span></div>${chips}${list()}${fab}`;
    }catch(e){return h}
  };
  w.__agd=1;views.cal=w;return true;
};
wrap();let n=0;const iv=setInterval(()=>{wrap();if(++n>40)clearInterval(iv)},250);

document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='ag-on'){on=true;span=60;render();return}
  if(a==='ag-more'){span=Math.min(365,span+60);render();return}
  if(on&&(a==='x-cv'||a==='k2-cv'||a==='x-today'||a==='x-step'||a==='x-day'||a==='x-mon')){on=false}
},true);
})();
