/* LYFEEL — einheitlicher Premium-Look
   Diese Schicht wird nach den bisherigen Komponenten geladen und vereinheitlicht
   Abstände, Flächen, Typografie und Interaktionen. Die gewählte Farbwelt bleibt dynamisch. */
(()=>{
  const style=document.createElement('style');
  style.id='lyfeel-premium-visual';
  style.textContent=String.raw`
:root{
  --ly-radius:16px;
  --ly-radius-sm:12px;
  --ly-shadow:0 3px 14px rgba(20,22,25,.045);
  --ly-shadow-pop:0 28px 90px rgba(0,0,0,.24);
  color-scheme:light;
}
:root[data-theme="dark"]{color-scheme:dark;--ly-shadow:0 3px 18px rgba(0,0,0,.18)}
*{ -webkit-tap-highlight-color:transparent }
html{background:var(--bg);scroll-behavior:smooth}
body{
  width:100%;max-width:1180px;min-height:100dvh;margin:0 auto;
  background:var(--bg);color:var(--fg);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  font-size:var(--fs,16px);letter-spacing:-.012em;line-height:1.48;
  text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;
}
header{
  height:68px;min-height:68px;flex:none;padding:0 30px!important;gap:14px;
  background:var(--surface);border-bottom:1px solid var(--line);
}
.logo{height:19px!important;width:auto;max-width:160px;object-fit:contain;opacity:.94}
main{
  flex:1;min-height:0;width:100%;max-width:1080px;margin:0 auto;
  padding:28px 32px 52px!important;overflow-y:auto;overscroll-behavior:contain;
  scrollbar-width:thin;scrollbar-color:var(--line) transparent;
}
main h1{
  margin:8px 0 5px!important;font-size:clamp(30px,4vw,39px)!important;
  line-height:1.08!important;letter-spacing:-.055em!important;font-weight:690!important;
}
main h2{
  margin:28px 0 11px!important;color:var(--fg)!important;
  font-size:16px!important;line-height:1.25!important;font-weight:650!important;
  letter-spacing:-.025em!important;text-transform:none!important;
}
main h2.cat{margin:18px 0 8px!important;color:var(--mut)!important;font-size:11px!important;letter-spacing:.11em!important;text-transform:uppercase!important}
main p.sub,.sub{color:var(--mut);line-height:1.5}
.eyebrow{font-size:10px!important;line-height:1.2;letter-spacing:.14em!important;font-weight:650;text-transform:uppercase;color:var(--mut)}
main .back{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:7px 0;color:var(--mut);font-size:13px;font-weight:550}
main .back:active{color:var(--fg)}

/* Listen und Kennzahlen */
main .row,main .soon{
  min-height:60px;display:flex;align-items:center;gap:13px;
  margin:0 0 9px!important;padding:13px 15px!important;
  border:1px solid var(--line)!important;border-radius:var(--ly-radius-sm)!important;
  background:var(--surface)!important;box-shadow:none!important;
}
main .row>div{min-width:0}
main .row b{font-size:14px;font-weight:590;line-height:1.35}
main .row small{margin-top:3px;font-size:12px;line-height:1.35;color:var(--mut)}
main .row i{width:3px!important;min-width:3px;border-radius:5px!important}
main .row .x,.x{min-width:34px;min-height:34px;border-radius:10px;color:var(--mut);font-size:20px}
main .row .x:active,.x:active{background:var(--soft);color:var(--fg)}
.empty{padding:18px 2px!important;color:var(--mut);font-size:14px;line-height:1.5}
.sum{gap:10px!important;margin:14px 0 18px!important}
.sum>div{padding:15px!important;border:1px solid var(--line);border-radius:14px!important;background:var(--surface)!important}
.sum small{font-size:11px!important;letter-spacing:.02em}
.sum b{display:block;margin-top:4px;font-size:18px!important;font-weight:650;letter-spacing:-.035em}
.tag{padding:4px 9px!important;border-radius:8px!important;border-color:var(--line)!important;font-size:11px!important;font-weight:550;background:var(--soft)}
.chk{width:23px!important;height:23px!important;border:1.5px solid var(--mut)!important;border-radius:7px!important;background:transparent}
.done .chk{border-color:var(--fg)!important;background:var(--fg)!important}

/* Buttons und Auswahl */
.btn,.add,.btns button,.wtool button{
  min-height:43px;padding:10px 15px!important;border:1px solid var(--line)!important;
  border-radius:11px!important;background:var(--surface);color:var(--fg);
  font-size:13px!important;font-weight:570!important;letter-spacing:-.01em;
  box-shadow:none!important;transition:background .16s,border-color .16s,transform .16s;
}
.add{display:inline-flex;align-items:center;justify-content:center;gap:7px;margin:12px 7px 0 0!important}
.add.pri,.pri,.btn.pri,.btns .pri{background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important}
.add:active,.btn:active,.btns button:active,.wtool button:active{transform:scale(.985)}
.chips{gap:7px!important;margin:12px 0!important}
.chips button,.setup-modes button{
  min-height:38px;padding:8px 13px!important;border:1px solid var(--line)!important;
  border-radius:10px!important;background:var(--surface)!important;color:var(--mut);
  font-size:12px!important;font-weight:550!important;
}
.chips button.on,.setup-modes button.on{
  background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important;
  font-weight:650!important;
}
.dot{width:9px;height:9px}

/* Startseite und Widgets */
.hhead{align-items:center!important;margin:4px 0 18px!important;min-height:48px}
.hhead h1{margin:3px 0 0!important;font-size:clamp(31px,4vw,40px)!important}
.hhead .eyebrow{margin-bottom:5px}
.home-edit-icon{width:42px!important;height:42px!important;border:1px solid var(--line)!important;border-radius:13px!important;background:var(--surface)!important;color:var(--fg)!important}
.home-edit-icon.is-editing{background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important}
.hgrid{gap:14px!important;margin-top:12px!important}
.w{
  min-width:0;padding:19px!important;border:1px solid var(--line)!important;
  border-radius:18px!important;background:var(--surface)!important;
  box-shadow:var(--ly-shadow)!important;transition:border-color .16s,box-shadow .16s;
}
.w h3{margin:0 0 10px!important;color:var(--mut)!important;font-size:10px!important;font-weight:700!important;letter-spacing:.13em!important}
.w h3 button{color:var(--mut)!important}
.w .li{min-height:43px;padding:10px 0!important;border-top:1px solid var(--line)!important}
.w .li b{font-size:13px;font-weight:570}
.w .li span,.w .li small{font-size:11px;color:var(--mut)}
.w .li i{width:3px!important;border-radius:4px!important}
.w .big{font-size:31px!important;font-weight:680;letter-spacing:-.055em}
.w.edit{outline:1px dashed var(--mut)!important;outline-offset:3px}
.wtool{gap:6px!important}
.wtool button{min-height:34px;padding:6px 10px!important;font-size:11px!important}
.home-edit-panel{margin:12px 0 20px!important;padding:19px!important;border:1px solid var(--line)!important;border-radius:18px!important;background:var(--surface)!important;box-shadow:var(--ly-shadow)}
.home-edit-top b{font-size:15px!important;font-weight:650}
.home-edit-top span{color:var(--mut)!important;font-size:10px!important;text-transform:uppercase;letter-spacing:.08em}
.home-edit-panel>.sub{font-size:12px!important}
.home-preset-list{gap:8px!important}
.home-preset{min-height:72px;padding:12px!important;border:1px solid var(--line)!important;border-radius:12px!important;background:var(--bg)!important;color:var(--fg)}
.home-preset b{font-size:12px!important;font-weight:650}
.home-preset small{font-size:10px!important;line-height:1.35}
.home-accent-list button{border-radius:11px!important}
.home-accent-list button.on{border-color:var(--fg)!important;background:var(--soft)!important}
.home-drag-note{font-size:11px!important}
.qa{gap:9px!important}
.qa button{min-height:54px;padding:13px 14px!important;border:1px solid var(--line)!important;border-radius:12px!important;background:var(--surface)!important;color:var(--fg);font-size:13px!important;font-weight:560!important;text-align:left}
.qa button:active{background:var(--soft)!important}
.fab{width:56px!important;height:56px!important;border:0!important;border-radius:18px!important;background:var(--fg)!important;color:var(--bg)!important;box-shadow:0 10px 28px rgba(0,0,0,.17)!important;font-size:29px!important}
.fab.wide{width:auto!important;padding:0 22px!important;border-radius:14px!important;font-size:14px!important}

/* Bereich Mehr */
.more-head{margin:2px 0 22px!important}
.more-head h1{margin:4px 0!important}
.more-head .sub{max-width:520px;font-size:14px!important}
.more-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}
.more-card{
  min-height:104px!important;padding:17px!important;gap:13px!important;
  border:1px solid var(--line)!important;border-radius:16px!important;
  background:var(--surface)!important;box-shadow:var(--ly-shadow)!important;
}
.more-icon{width:40px!important;height:40px!important;border-radius:12px!important;background:var(--soft)!important;color:var(--fg)!important}
.more-icon svg{width:20px!important;height:20px!important}
.more-copy{gap:3px!important}
.more-copy b{font-size:13px!important;font-weight:640!important;line-height:1.3}
.more-copy small{font-size:10px!important;line-height:1.35!important;color:var(--mut)!important}
.more-arrow{font-size:20px!important;color:var(--mut)!important}
.logofull{max-width:220px!important;margin:34px auto 10px!important;opacity:.72}

/* Schule */
.school-hero{margin:12px 0 17px!important;padding:22px!important;border:1px solid var(--line)!important;border-radius:19px!important;background:var(--surface)!important;box-shadow:var(--ly-shadow)!important}
.school-greeting{font-size:10px!important;font-weight:700;letter-spacing:.13em!important}
.school-title{margin:7px 0 3px!important;font-size:26px!important;letter-spacing:-.055em!important;font-weight:680!important}
.school-hero>.sub{font-size:12px!important}
.school-stats{gap:0!important;margin-top:18px!important;padding-top:15px;border-top:1px solid var(--line)}
.school-stat{padding:4px 11px!important;background:transparent!important;border-right:1px solid var(--line);border-radius:0!important}
.school-stat:last-child{border-right:0}
.school-stat b{font-size:22px!important;font-weight:680;letter-spacing:-.05em}
.school-stat small{font-size:10px!important}
.school-tabs{gap:6px!important;padding-bottom:5px!important;margin:13px 0 18px!important}
.school-tabs button{min-height:38px}
.school-actions{gap:9px!important;margin:12px 0 20px!important}
.school-action{min-height:72px;padding:13px!important;gap:11px!important;border:1px solid var(--line)!important;border-radius:13px!important;background:var(--surface)!important;text-align:left}
.school-action .plus{width:30px;height:30px;display:grid;place-items:center;flex:none;border-radius:10px;background:var(--soft);color:var(--fg)!important;font-size:20px!important}
.school-action b{font-size:12px!important;font-weight:630!important;line-height:1.3}
.school-action small{font-size:10px!important;line-height:1.3}
.subject-grid{gap:9px!important}
.subject-card{padding:15px!important;border:1px solid var(--line)!important;border-radius:13px!important;background:var(--surface)!important}
.subject-card b{font-size:13px!important;font-weight:620}
.subject-card small{font-size:10px!important}
.grade-number{font-size:21px!important;font-weight:700!important}
.kind-pill{border-radius:7px!important;font-size:10px!important;padding:4px 7px!important}

/* Kalender */
.mhead{margin:15px 0 14px!important;gap:10px}
.mhead h1{font-size:20px!important;font-weight:650!important;letter-spacing:-.035em!important}
.arr{width:38px;height:38px;padding:0!important;border:1px solid var(--line)!important;border-radius:12px!important;background:var(--surface)!important;font-size:22px!important}
.vsw{margin:8px 0 14px!important}
.grid{gap:4px!important}
.wd{padding:7px 0!important;font-size:11px!important;font-weight:600}
.day{min-width:0;border-radius:12px!important;font-size:13px!important;gap:4px!important}
.day.today{border:1px solid var(--fg)!important}
.day.sel{background:var(--fg)!important;color:var(--bg)!important}
.dots{gap:3px!important}
.dots b{width:4px!important;height:4px!important}
.tg{margin-top:10px!important}
.tg-head{font-size:11px!important}
.tg-head b{width:32px!important;height:32px!important;line-height:32px!important;font-size:14px!important}
.tg-labels span{font-size:10px!important}
.tg-cols{border-left:1px solid var(--line)!important}
.tg-col{border-right:1px solid var(--line)!important}
.ev{border-radius:7px!important;padding:4px 5px!important;font-size:10px!important;line-height:1.25!important}
.ev b{font-weight:620}
.ev small{font-size:9px!important}
.year{gap:18px 12px!important}
.ymt{font-size:12px!important;font-weight:650!important}
.yg{font-size:10px!important}
.yg button{padding:4px 0!important;border-radius:6px!important}
.yg .t{background:var(--fg)!important;color:var(--bg)!important}

/* Dialoge und Formulare — mehr Platz, keine Mini-Popups */
dialog{
  width:min(92vw,620px)!important;max-width:620px!important;max-height:min(90dvh,850px)!important;
  padding:27px!important;border:1px solid var(--line)!important;border-radius:22px!important;
  background:var(--surface)!important;color:var(--fg)!important;box-shadow:var(--ly-shadow-pop)!important;
  overflow-y:auto!important;overscroll-behavior:contain;
}
dialog::backdrop{background:rgba(12,14,17,.46)!important;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
dialog h2{margin:0 0 7px!important;font-size:24px!important;font-weight:680!important;letter-spacing:-.045em!important;line-height:1.15!important}
dialog h3{font-size:14px!important;font-weight:650!important;letter-spacing:-.01em!important}
.dialog-intro,.form-intro{margin:5px 0 16px!important;font-size:13px!important;line-height:1.5!important}
label{display:block;margin:15px 0 0!important;color:var(--fg)!important;font-size:12px!important;font-weight:620!important;letter-spacing:.005em}
input,textarea,select{
  display:block;width:100%;min-height:48px!important;margin-top:6px!important;padding:12px 13px!important;
  border:1px solid var(--line)!important;border-radius:12px!important;
  background:var(--bg)!important;color:var(--fg)!important;
  font:500 16px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif!important;
  box-shadow:none!important;
}
textarea{min-height:96px!important;resize:vertical}
input::placeholder,textarea::placeholder{color:var(--mut);opacity:.72}
input:focus,textarea:focus,select:focus{outline:2px solid color-mix(in srgb,var(--accent) 45%,transparent)!important;outline-offset:1px;border-color:var(--accent)!important}
dialog .btns{display:flex;flex-wrap:wrap;gap:9px!important;margin:22px 0 0!important;padding:13px 0 0!important;background:var(--surface)!important;border-top:1px solid var(--line)}
.btns button{min-width:105px;min-height:46px!important}
.btns .pri{min-width:125px}
.two{gap:12px!important}

/* Einrichtung: weniger Formularcharakter, klarer Ablauf */
dialog:has(.setup-welcome){width:min(94vw,600px)!important;padding:30px!important}
.setup-welcome{padding:0 0 9px!important}
.setup-welcome h2{margin:10px 0 6px!important;font-size:29px!important;letter-spacing:-.055em!important;line-height:1.08!important}
.setup-welcome .sub{font-size:13px!important;max-width:430px}
dialog:has(.setup-welcome) h3{margin:20px 0 9px!important;font-size:12px!important;letter-spacing:.04em!important;color:var(--mut)!important}
.setup-layouts{gap:9px!important}
.setup-layouts button{min-height:84px;padding:14px!important;border:1px solid var(--line)!important;border-radius:13px!important;background:var(--bg)!important;color:var(--fg)}
.setup-layouts button.on{border:1.5px solid var(--fg)!important;background:var(--soft)!important}
.setup-layouts b{font-size:12px!important;font-weight:650}
.setup-layouts small{font-size:10px!important;line-height:1.4;margin-top:5px!important}
.setup-colors{gap:7px!important}
.setup-colors button{min-width:60px;padding:8px!important;border:1px solid var(--line)!important;border-radius:11px!important;background:var(--surface)!important}
.setup-colors button.on{border-color:var(--fg)!important;background:var(--soft)!important}
.setup-colors i{width:18px!important;height:18px!important;border:1px solid rgba(0,0,0,.12)}
.setup-colors small{font-size:9px!important;color:var(--mut)!important}
.setup-modes{gap:8px!important}
.setup-modes button{min-height:40px!important}
.setup-actions{margin-top:22px!important}

/* Einstellungen und Farbauswahl */
.palette-grid{gap:10px!important;margin-top:12px!important}
.palette-choice{min-height:88px;padding:11px!important;gap:7px!important;border:1px solid var(--line)!important;border-radius:13px!important;background:var(--surface)!important}
.palette-choice.on{padding:10px!important;border:1.5px solid var(--fg)!important;box-shadow:inset 0 0 0 1px var(--fg)}
.palette-choice i{height:43px!important;border-radius:8px!important}
.palette-choice span{font-size:11px!important;font-weight:630!important}

/* Fokuszustände und Motion */
button:focus-visible{outline:2px solid var(--accent)!important;outline-offset:3px!important}
@media(hover:hover){
  .more-card:hover,.school-action:hover,.subject-card:hover{border-color:var(--mut)!important;box-shadow:var(--ly-shadow)!important}
  main .row:hover{border-color:var(--mut)!important}
  .btn:hover,.add:hover,.btns button:hover{border-color:var(--fg)!important}
  .more-card:hover{transform:translateY(-1px)}
}
@media(min-width:850px){
  body{min-height:100dvh}
  header{padding:0 42px!important}
  main{padding:34px 42px 58px!important}
  .hgrid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:16px!important}
  .w{grid-column:span 2}.w.s{grid-column:span 1}.w.l{grid-column:span 4}
  .more-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important}
  .school-actions{grid-template-columns:repeat(4,minmax(0,1fr))!important}
  .subject-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
  nav{justify-content:center;gap:8px;padding:7px 20px env(safe-area-inset-bottom,0px)!important}
  nav button{flex:0 1 124px!important}
}
@media(max-width:600px){
  header{height:58px;min-height:58px;padding:0 19px!important}
  main{padding:22px 17px 38px!important}
  .hhead{margin-bottom:14px!important}
  .hgrid{gap:10px!important}
  .w{padding:15px!important;border-radius:15px!important}
  .more-grid{gap:9px!important}
  .more-card{min-height:100px!important;padding:12px!important;gap:9px!important;border-radius:14px!important}
  .more-icon{width:35px!important;height:35px!important;border-radius:10px!important}
  .more-copy b{font-size:12px!important}
  .more-copy small{font-size:9px!important}
  .school-hero{padding:17px!important}
  .school-title{font-size:23px!important}
  .school-stat{padding:4px 7px!important}
  .school-stat b{font-size:20px!important}
  .school-actions{grid-template-columns:repeat(2,minmax(0,1fr))!important}
  .school-action{min-height:68px;padding:10px!important}
  .school-action small{display:none}
  .setup-layouts{grid-template-columns:1fr!important}
  .setup-layouts button{min-height:61px!important}
  dialog{width:calc(100vw - 24px)!important;padding:22px!important;border-radius:19px!important}
  dialog:has(.setup-welcome){padding:23px!important}
  .two{grid-template-columns:1fr 1fr!important}
  .sum{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important}
  .sum>div{padding:11px 9px!important}
  .sum b{font-size:15px!important}
}
@media(max-width:360px){
  main{padding-left:13px!important;padding-right:13px!important}
  .more-grid{grid-template-columns:1fr!important}
  .more-card{min-height:76px!important}
  .school-actions{grid-template-columns:1fr!important}
  .sum{grid-template-columns:1fr!important}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
`;
  document.head.appendChild(style);
  document.documentElement.classList.add('lyfeel-premium');
})();
