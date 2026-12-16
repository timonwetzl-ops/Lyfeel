/* LYFEEL – Kalender: Wischen links/rechts blättert (Tag, 3 Tage, Woche, Monat, Jahr).
   Terminfeld unten: am Griff hochziehen = Details, runterziehen = wieder kompakt (Titel leer = schließen). */
(()=>{
if(window.__kw)return;window.__kw=1;
const SKIP='input,textarea,select,[contenteditable],.chips,.vsw,.qc-sheet,.qc-blk,.ev,.ev-h,nav,header,.fab,.hz,.scroll-x';
let s=null;
const calOn=()=>{try{return view==='cal'&&!(dlg&&dlg.open)&&!document.querySelector('.qc-sheet')}catch(e){return false}};
document.addEventListener('touchstart',e=>{
  s=null;if(e.touches.length!==1||!calOn())return;
  const t=e.touches[0],el=e.target;
  if(t.clientX<24||t.clientX>window.innerWidth-8)return;
  if(!el.closest||!el.closest('#main')||el.closest(SKIP))return;
  s={x:t.clientX,y:t.clientY,t:Date.now()};
},{passive:true});
document.addEventListener('touchend',e=>{
  const o=s;s=null;if(!o||!calOn())return;
  const t=e.changedTouches[0],dx=t.clientX-o.x,dy=t.clientY-o.y;
  if(Date.now()-o.t>800||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2)return;
  const dir=dx<0?1:-1;
  const b=document.querySelector('header [data-act="x-step"][data-d="'+dir+'"],#main [data-act="x-step"][data-d="'+dir+'"]');
  if(!b)return;
  b.click();
  const m=document.getElementById('main');
  try{if(m&&m.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)m.animate([{transform:'translateX('+(dir*36)+'px)',opacity:.4},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(x){}
},{passive:true});

/* Terminfeld: Griff ziehen */
let g=null;
document.addEventListener('pointerdown',e=>{
  const h=e.target.closest&&e.target.closest('.qc-grab');if(!h)return;
  g={y:e.clientY,id:e.pointerId};try{h.setPointerCapture(e.pointerId)}catch(x){}
},true);
const end=e=>{
  const o=g;g=null;if(!o)return;
  const sh=document.querySelector('.qc-sheet');if(!sh)return;
  const dy=e.clientY-o.y,compact=sh.classList.contains('compact');
  if(Math.abs(dy)<8){sh.classList.toggle('compact');return}
  if(dy<-20&&compact)sh.classList.remove('compact');
  else if(dy>20&&!compact)sh.classList.add('compact');
  else if(dy>20&&compact){const ti=sh.querySelector('.qc-title');if(!ti||!ti.value.trim()){const x=sh.querySelector('.qc-x');if(x)x.click()}}
};
document.addEventListener('pointerup',end,true);
document.addEventListener('pointercancel',()=>{g=null},true);
})();
