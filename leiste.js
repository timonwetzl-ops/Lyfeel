/* LYFEEL – Untere Leiste: beim Draufdrücken wird sie sofort wieder groß (nicht nur beim Hochscrollen). */
(()=>{
if(window.__ls)return;window.__ls=1;
const grow=e=>{if(e.target.closest&&e.target.closest('nav'))document.documentElement.classList.remove('nav-mini')};
document.addEventListener('pointerdown',grow,true);
document.addEventListener('touchstart',grow,{capture:true,passive:true});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('nav'))setTimeout(()=>document.documentElement.classList.remove('nav-mini'),0)},true);
})();
