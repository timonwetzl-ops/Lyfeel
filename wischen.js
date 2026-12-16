/* LYFEEL – Zurück-Wischen wie bei iOS: Die Seite folgt dem Finger, dahinter ist schon die vorige Seite zu sehen.
   Loslassen weit genug = zurück, sonst federt die Seite wieder zurück. Gilt auch für Fenster (#dlg) und Feelix. */
(()=>{
if(window.__wi)return;window.__wi=1;
let s=null,g=null;
const SKIP='.tg,.tg-col,.chips,.qc-sheet,.qc-blk,input,textarea,select,[contenteditable],canvas,.ev,.dd-on,.mm,.year,.hz,.scroll-x';
const EASE='transform .26s cubic-bezier(.2,.8,.2,1),filter .26s ease';
const hScroll=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&n.scrollWidth>n.clientWidth+4)return true}return false};
function solid(){
  for(const el of [document.body,document.documentElement]){const c=getComputedStyle(el).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c}
  const m=(getComputedStyle(document.body).color.match(/\d+/g)||[255,255,255]).map(Number);
  return (m[0]+m[1]+m[2])>384?'#0b0b14':'#f5f5f7';
}
function target(){
  const dlg=document.getElementById('dlg');
  if(dlg&&dlg.open)return{el:dlg,go:()=>{try{dlg.close()}catch(x){}}};
  const fx=document.querySelector('#fx.on .fx-back');
  if(fx)return{el:document.getElementById('fx'),go:()=>fx.click()};
  const q=document.querySelector('.qc-sheet .qc-x');
  if(q)return{el:q.closest('.qc-sheet'),go:()=>q.click()};
  const b=document.querySelector('#main .back,main .back,.back[data-act]');
  const main=document.getElementById('main');
  if(b&&main)return{el:main,go:()=>b.click(),back:b,main:true};
  return null;
}
function ghostFor(t){
  if(!t.main)return null;
  const b=t.back;let h=null;
  try{if(b.dataset.act==='go'&&b.dataset.v&&typeof views!=='undefined'&&views[b.dataset.v])h=views[b.dataset.v]()}catch(e){h=null}
  const bg=solid();
  const el=document.createElement('main');el.id='main';el.setAttribute('aria-hidden','true');
  el.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;overflow:hidden;z-index:4;pointer-events:none;margin:0 auto;background:'+bg+';will-change:transform,filter';
  if(h)el.innerHTML=h;
  t.main.insertAdjacentElement('afterend',el);
  return el;
}
function prep(t){
  const e=t.el;e.style.transition='none';e.style.willChange='transform';
  if(t.main){e.style.position='relative';e.style.zIndex='5';e.style.background=solid();e.style.boxShadow='-14px 0 36px rgba(0,0,0,.28)'}
  g={t,ghost:ghostFor(t),w:window.innerWidth,last:[0,Date.now()],v:0};
}
function setX(dx){
  const p=Math.min(1,Math.max(0,dx/g.w));
  g.t.el.style.transform='translateX('+dx+'px)';
  if(g.ghost){g.ghost.style.transform='translateX('+(-28*(1-p))+'%)';g.ghost.style.filter='brightness('+(0.72+0.28*p)+')'}
}
function clean(){
  if(!g)return;const e=g.t.el;
  e.style.transition='';e.style.transform='';e.style.willChange='';
  if(g.t.main){e.style.position='';e.style.zIndex='';e.style.background='';e.style.boxShadow=''}
  if(g.ghost)g.ghost.remove();
  g=null;
}
document.addEventListener('touchstart',e=>{
  s=null;if(g||e.touches.length!==1)return;
  const t=e.touches[0],el=e.target;
  const edge=t.clientX<30;
  if(!edge&&(el.closest&&el.closest(SKIP)||hScroll(el)))return;
  s={x:t.clientX,y:t.clientY,t:Date.now(),edge,on:false,dead:false};
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!s||s.dead)return;const t=e.touches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
  if(!s.on){
    if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)*0.7){s.dead=true;return}
    if(dx<12||Math.abs(dy)>dx*0.6)return;
    if(document.querySelector('.dd-on')){s.dead=true;return}
    const tg=target();if(!tg){s.dead=true;return}
    s.on=true;prep(tg);
  }
  if(!g)return;
  if(e.cancelable)e.preventDefault();
  const x=Math.max(0,dx),now=Date.now();
  g.v=(x-g.last[0])/Math.max(1,now-g.last[1]);g.last=[x,now];
  setX(x);
},{passive:false});
function end(e){
  if(!s)return;const on=s.on;s=null;if(!on||!g)return;
  const x=g.last[0],w=g.w,tg=g.t;
  const commit=x>w*0.38||(g.v>0.45&&x>40);
  const el=tg.el;el.style.transition=EASE;if(g.ghost)g.ghost.style.transition=EASE;
  if(commit){
    el.style.transform='translateX('+w+'px)';
    if(g.ghost){g.ghost.style.transform='translateX(0)';g.ghost.style.filter='brightness(1)'}
    setTimeout(()=>{clean();try{tg.go()}catch(x){}},250);
  }else{
    setX(0);
    setTimeout(clean,270);
  }
}
document.addEventListener('touchend',end,{passive:true});
document.addEventListener('touchcancel',e=>{if(g){g.t.el.style.transition=EASE;setX(0);setTimeout(clean,270)}s=null},{passive:true});
})();
