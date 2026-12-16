/* LYFEEL – Wischen für „eine Seite zurück“: von links nach rechts über den Bildschirm wischen.
   Schließt zuerst ein geöffnetes Fenster, sonst geht es mit dem Zurück-Knopf der Seite eine Ebene zurück. */
(()=>{
if(window.__wi)return;window.__wi=1;
let s=null;
const SKIP='.tg,.tg-col,.chips,.qc-sheet,.qc-blk,input,textarea,select,[contenteditable],canvas,.ev,.dd-on,.mm,.year,.hz,.scroll-x';
const hScroll=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&n.scrollWidth>n.clientWidth+4)return true}return false};
document.addEventListener('touchstart',e=>{
  s=null;if(e.touches.length!==1)return;
  const t=e.touches[0],el=e.target;
  const edge=t.clientX<28;
  if(!edge&&(el.closest&&el.closest(SKIP)||hScroll(el)))return;
  s={x:t.clientX,y:t.clientY,t:Date.now(),edge};
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y,dt=Date.now()-s.t,edge=s.edge;s=null;
  if(dx<(edge?60:90)||Math.abs(dy)>Math.abs(dx)*0.45||dt>700)return;
  if(document.querySelector('.dd-on'))return;
  const dlg=document.getElementById('dlg');
  if(dlg&&dlg.open){try{dlg.close()}catch(x){}return}
  const fx=document.querySelector('#fx.on .fx-back');
  if(fx){fx.click();return}
  const q=document.querySelector('.qc-sheet .qc-x');
  if(q){q.click();return}
  const b=document.querySelector('#main .back,main .back,.back[data-act]');
  if(b){b.click();return}
},{passive:true});
})();
