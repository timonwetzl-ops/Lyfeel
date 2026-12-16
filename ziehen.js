/* LYFEEL – Termine im Tagesraster verschieben: Termin gedrückt halten (Handy) bzw. anklicken und ziehen (Mac/PC),
   auf eine andere Uhrzeit oder einen anderen Tag loslassen. 15-Minuten-Raster. Wiederholende und mehrtägige Termine bleiben unverändert. */
(()=>{
if(window.__dd)return;window.__dd=1;
const HH=48,SNAP=15;
const pad=n=>String(n).padStart(2,'0');
let g=null,sup=0;

const st=document.createElement('style');st.textContent=`
.tg-col .ev{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tg-col .ev.dd-on{z-index:60;opacity:.92;box-shadow:0 14px 34px rgba(0,0,0,.45);transition:none!important;cursor:grabbing;outline:2px solid #fff}
.tg-col.dd-col{outline:2px solid #8b5cf6;outline-offset:-2px}
`;document.head.appendChild(st);

const find=id=>(typeof S!=='undefined'&&S.events||[]).find(x=>x.id===id);
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const colAt=(x,y)=>{const els=document.elementsFromPoint?document.elementsFromPoint(x,y):[];return els.find(el=>el.classList&&el.classList.contains('tg-col')&&el.dataset.d)||null};
function target(x,y){
  const col=colAt(x,y)||g.col;
  const r=col.getBoundingClientRect(),lo=+col.dataset.lo||0,dur=g.ev.dur||60;
  let m=((y-r.top)-g.grab)/HH*60+lo*60;
  m=Math.round(m/SNAP)*SNAP;m=Math.max(0,Math.min(1440-dur,m));
  return {col,d:col.dataset.d,m};
}
function mark(col){document.querySelectorAll('.tg-col.dd-col').forEach(c=>{if(c!==col)c.classList.remove('dd-col')});if(col)col.classList.add('dd-col')}
function start(){
  if(!g||g.on)return;g.on=true;g.b.classList.add('dd-on');
  try{g.b.setPointerCapture(g.pid)}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
}
function clean(){
  if(g){clearTimeout(g.t);g.b.classList.remove('dd-on');g.b.style.transform='';}
  mark(null);g=null;
}

document.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const b=e.target.closest&&e.target.closest('.tg-col .ev');
  if(!b||b.classList.contains('ad')||b.classList.contains('qc-blk')||!b.dataset.id)return;
  const ev=find(b.dataset.id);
  if(!ev||!ev.time||ev.school||(ev.repeat&&ev.repeat!=='none')||(ev.endD&&ev.endD!==ev.d))return;
  const touch=e.pointerType!=='mouse';
  g={b,ev,pid:e.pointerId,x0:e.clientX,y0:e.clientY,grab:e.clientY-b.getBoundingClientRect().top,touch,on:false,col:b.closest('.tg-col'),t:null};
  if(touch)g.t=setTimeout(start,380);
},true);

document.addEventListener('pointermove',e=>{
  if(!g||e.pointerId!==g.pid)return;
  const dx=e.clientX-g.x0,dy=e.clientY-g.y0,dist=Math.hypot(dx,dy);
  if(!g.on){
    if(g.touch){if(dist>9)clean();return}
    if(dist>6)start();else return;
  }
  e.preventDefault();
  g.b.style.transform=`translate(${dx}px,${dy}px)`;
  const t=target(e.clientX,e.clientY);mark(t.col);
  const sm=g.b.querySelector('small');if(sm)sm.textContent=hm(t.m);
},true);

document.addEventListener('touchmove',e=>{if(g&&g.on&&e.cancelable)e.preventDefault()},{passive:false,capture:true});

document.addEventListener('pointerup',e=>{
  if(!g||e.pointerId!==g.pid)return;
  if(!g.on){clean();return}
  const t=target(e.clientX,e.clientY),ev=g.ev;
  sup=Date.now();
  const changed=t.d!==ev.d||hm(t.m)!==ev.time;
  clean();
  if(changed){ev.d=t.d;ev.time=hm(t.m);if(ev.endD)ev.endD=t.d;try{save()}catch(x){}}
  render();
},true);
document.addEventListener('pointercancel',e=>{if(g&&e.pointerId===g.pid)clean()},true);
document.addEventListener('click',e=>{if(Date.now()-sup<500){e.stopPropagation();e.preventDefault()}},true);
})();
