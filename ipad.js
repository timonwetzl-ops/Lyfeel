/* LYFEEL – iPad: Multitasking (Split View, Slide Over, Stage Manager) und Tastatur.
   Nach Apples Leitlinien: Layout passt sich jeder Fensterbreite an, nichts wird abgeschnitten,
   Tastaturkürzel sind auffindbar. Nur Darstellung und Hilfe, keine Daten. */
(()=>{
const st=document.createElement('style');st.textContent=`
/* Kalender: ganztägige Termine in schmalen Fenstern nicht über den Tag hinaus */
.tg-head.adr>div{min-width:0;overflow:hidden}
.tg-head.adr .ev.ad{display:block;max-width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-sizing:border-box}
/* Einstellungen in halber/drittel Fensterbreite (Split View): alle Bereiche sichtbar statt seitlich wischen */
@media (min-width:440px) and (max-width:760px){
 .st-nav:not(#_){flex-wrap:wrap!important;overflow:visible!important;border-radius:22px!important;justify-content:flex-start}
 .st-nav:not(#_) button{flex:0 0 auto!important}
}
/* Slide Over / sehr schmal: Einstellungs-Leiste darf seitlich wischen, aber mit sichtbarem Rand */
@media (max-width:439px){.st-nav:not(#_){scroll-snap-type:x proximity;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}}
.ly-keys{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:8px 0 4px}.ly-keys kbd{font:600 13px/1 inherit;padding:6px 9px;border-radius:8px;border:1px solid var(--line);background:var(--soft);text-align:center;min-width:22px}
`;document.head.appendChild(st);

/* Tastaturkürzel auffindbar machen: „?“ zeigt die Liste (wie das Halten von ⌘ auf dem iPad) */
const KEYS=[['N','Neu eintragen'],['H','Home'],['K','Kalender'],['A','Aufgaben'],['E','Home bearbeiten (auf Home)'],['Esc','Fenster schließen'],['?','Diese Liste']];
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||(typeof dlg!=='undefined'&&dlg.open)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')||e.target.isContentEditable)return;
  if(e.key==='?'){e.preventDefault();open(`<h2>Tastaturkürzel</h2><p class='sub'>Mit einer Tastatur am iPad oder Computer.</p><div class='ly-keys'>${KEYS.map(([k,t])=>`<kbd>${k}</kbd><span>${t}</span>`).join('')}</div><div class='btns'><button class='pri' data-act='close'>OK</button></div>`)}
});
})();
