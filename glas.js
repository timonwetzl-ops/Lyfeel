/* LYFEEL – Liquid-Glass-Leitlinien von Apple, soweit sie in einer Web-App umsetzbar sind.
   (Das echte Liquid-Glass-Material gibt es nur in nativen Apps mit SwiftUI/UIKit. Hier: gleiche Regeln mit Web-Mitteln.)
   1. Bedienungshilfen: weniger Transparenz / mehr Kontrast -> Glas wird zu festen, gut lesbaren Flächen.
   2. Scroll-Randeffekt: Inhalt blendet unter der schwebenden Leiste weich aus, damit die Leiste lesbar bleibt.
   3. Die verkleinerte Leiste (gab es schon) bleibt für Vorlese-Hilfen und Tastatur bedienbar.
   4. Überschriften in normaler Schreibweise statt GROSSBUCHSTABEN in den neuen Einstellungs-Abschnitten.
   5. Kurzbefehle der installierten App (Android/Computer): ?go=cal|tasks|plan öffnet direkt den Bereich.
   6. Vorbereitung für Widgets: window.lyWidgetData() liefert die Tagesübersicht als Daten. */
(()=>{
const st=document.createElement('style');st.textContent=`
/* 2 Scroll-Randeffekt unter der schwebenden Leiste */
@media (max-width:1023px){
 html[data-navstyle=liquid] #main{-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 118px),rgba(0,0,0,.25) calc(100% - 52px),transparent calc(100% - 14px));mask-image:linear-gradient(to bottom,#000 calc(100% - 118px),rgba(0,0,0,.25) calc(100% - 52px),transparent calc(100% - 14px))}
 /* 3 verkleinerte Leiste (gab es schon): Beschriftung nur optisch ausblenden, damit Vorlese-Hilfen sie weiter vorlesen */
 html.nav-mini[data-navstyle=liquid] nav button:not(#_){min-height:44px}
 html.nav-mini[data-navstyle=liquid] nav button span:not(#_){display:block!important;position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important}
}
/* 1 Bedienungshilfen: Transparenz reduzieren */
@media (prefers-reduced-transparency: reduce){
 html body header:not(#_),html body nav:not(#_),html body dialog:not(#_),html body .more-card:not(#_),html body .st-nav:not(#_),html body .w:not(#_),html body .row:not(#_){backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 html body header:not(#_),html body nav:not(#_),html body dialog:not(#_),html body .st-nav:not(#_){background:var(--bg)!important;border:1px solid var(--line)!important;box-shadow:0 6px 20px rgba(0,0,0,.18)!important}
 dialog::backdrop{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(0,0,0,.6)!important}
 html body main:not(#_){-webkit-mask-image:none!important;mask-image:none!important}
}
/* 1 Bedienungshilfen: Kontrast erhöhen */
@media (prefers-contrast: more){
 html body header:not(#_),html body nav:not(#_),html body dialog:not(#_),html body .st-nav:not(#_),html body .more-card:not(#_){backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:var(--bg)!important;border:1.5px solid var(--fg)!important;box-shadow:none!important}
 nav button,.more-copy small,.sub,small{color:var(--fg)!important;opacity:1!important}
 nav button.on{outline:2px solid var(--fg);outline-offset:-4px}
 html body main:not(#_){-webkit-mask-image:none!important;mask-image:none!important}
}
/* 4 Abschnittstitel in normaler Schreibweise */
.st-sub{text-transform:none!important;letter-spacing:0!important;font-size:14px!important}
`;document.head.appendChild(st);

/* 3 Tastatur: sobald die Leiste den Fokus bekommt, ist sie wieder groß; Bezeichnung für Vorlese-Hilfen */
const R=document.documentElement;
document.addEventListener('focusin',e=>{if(e.target.closest&&e.target.closest('nav'))R.classList.remove('nav-mini')});
const nv=document.querySelector('nav');if(nv&&!nv.getAttribute('aria-label'))nv.setAttribute('aria-label','Hauptnavigation');

/* 5 Kurzbefehle der installierten App (übersteht auch das Neuladen direkt nach der Anmeldung) */
try{const p=new URLSearchParams(location.search),OK=['cal','tasks','plan','today'];let g=p.get('go');
  if(g&&OK.includes(g)){sessionStorage.setItem('ly.go',g+'|'+Date.now());p.delete('go');const q=p.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash)}
  else{const r=(sessionStorage.getItem('ly.go')||'').split('|');g=r[0]&&Date.now()-(+r[1]||0)<20000?r[0]:''}
  if(g&&OK.includes(g)&&typeof views==='object'&&views[g]){const go=()=>{try{view=g;render()}catch(e){}};go();
    const stop=()=>{sessionStorage.removeItem('ly.go');document.removeEventListener('pointerdown',stop,true)};
    document.addEventListener('pointerdown',stop,true);setTimeout(()=>sessionStorage.removeItem('ly.go'),20000)}
  else sessionStorage.removeItem('ly.go')}catch(e){}

/* 6 Daten für spätere Widgets (keine persönlichen Details außer Titel/Zeit von heute) */
window.lyWidgetData=()=>{const d=iso(new Date()),now=pad(new Date().getHours())+':'+pad(new Date().getMinutes());
  let ev=[];try{ev=evsOn(d).filter(e=>!e.school).map(e=>({t:e.t,time:e.time||'',place:e.place||''})).sort((a,b)=>(a.time||'00:00').localeCompare(b.time||'00:00'))}catch(e){}
  const open=(S.tasks||[]).filter(t=>!t.done&&!t.archived),due=open.filter(t=>t.d&&t.d<=d);
  const next=ev.find(e=>e.time&&e.time>=now)||null;
  return {date:d,events:ev.slice(0,6),eventCount:ev.length,next,tasksOpen:open.length,tasksDue:due.length,tasks:due.slice(0,4).map(t=>({t:t.t}))}};
})();
