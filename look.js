/* LYFEEL – Look: alles etwas größer und noch mehr Liquid Glass (Glanzkante, Lichtreflex, stärkere Unschärfe). */
(()=>{
const st=document.createElement('style');st.textContent=`
/* Größer */
#main{font-size:16.5px}
#main h1{font-size:clamp(30px,4vw,40px)!important}
#main h2{font-size:19px!important;margin-top:26px!important}
.hgrid{gap:16px!important}
.hgrid .w{padding:22px!important;border-radius:28px!important;min-height:190px}
.hgrid .w :is(h3,.wh,.wt){font-size:13px!important;letter-spacing:.08em}
.hgrid .w :is(p,small,.row,li){font-size:15px}
.hgrid .w .wb button{font-size:15px!important}
#main .more-card{min-height:104px!important;padding:20px 22px!important;border-radius:26px!important}
#main .more-card .more-icon{width:50px!important;height:50px!important;border-radius:16px!important}
#main .more-card .more-copy b{font-size:17px!important}#main .more-card .more-copy small{font-size:14px!important}
#main .row{padding:16px 18px!important;border-radius:20px!important}
#dlg{padding:26px!important;border-radius:30px!important}
/* Liquid Glass */
html:not([data-bg=plain])[data-cards=glass] :is(.hgrid .w,main .row,.school-hero,.subject-card,.fm-box,.fm-sc,.fm-md,.fm-poll,.wy-card,.gx-calc,.st-c,.gx-hero div,.pl-home,.pl-wd,.evx-main,.calf-btn){
 background:linear-gradient(150deg,rgba(255,255,255,.13),rgba(255,255,255,.04) 42%,rgba(255,255,255,.07))!important;
 border:1px solid rgba(255,255,255,.16)!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.30),inset 1px 0 0 rgba(255,255,255,.08),inset 0 -1px 0 rgba(0,0,0,.18),0 14px 40px rgba(0,0,0,.28)!important;
 backdrop-filter:blur(26px) saturate(190%) brightness(1.05)!important;-webkit-backdrop-filter:blur(26px) saturate(190%) brightness(1.05)!important;position:relative}
html:not([data-bg=plain])[data-cards=glass] :is(.hgrid .w,.wy-card,.fm-box,.pl-home)::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(120% 60% at 10% 0%,rgba(255,255,255,.14),transparent 55%);mix-blend-mode:screen}
html[data-theme=light]:not([data-bg=plain])[data-cards=glass] :is(.hgrid .w,main .row,.school-hero,.subject-card,.fm-box,.fm-sc,.fm-md,.fm-poll,.wy-card,.gx-calc,.st-c,.gx-hero div,.pl-home,.pl-wd,.evx-main,.calf-btn){
 background:linear-gradient(150deg,rgba(255,255,255,.78),rgba(255,255,255,.48))!important;border-color:rgba(255,255,255,.9)!important;
 box-shadow:inset 0 1px 0 #fff,0 12px 34px rgba(30,30,80,.12)!important}
html:not([data-bg=plain]) .wy{backdrop-filter:blur(26px) saturate(190%);-webkit-backdrop-filter:blur(26px) saturate(190%);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 14px 40px rgba(0,0,0,.25)}
html:not([data-bg=plain]) #dlg{background:color-mix(in srgb,var(--bg) 72%,transparent)!important;backdrop-filter:blur(34px) saturate(190%)!important;-webkit-backdrop-filter:blur(34px) saturate(190%)!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 40px 120px rgba(0,0,0,.5)!important}
html:not([data-bg=plain]) #dlg::backdrop{background:rgba(4,6,20,.42);backdrop-filter:blur(6px)}
html:not([data-bg=plain]) header{box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.05),0 12px 36px rgba(0,0,0,.28)!important;backdrop-filter:blur(30px) saturate(200%)!important;-webkit-backdrop-filter:blur(30px) saturate(200%)!important}
html:not([data-bg=plain]) #main .more-card{box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 10px 30px rgba(0,0,0,.22)!important}
html[data-navstyle=liquid] nav{backdrop-filter:blur(30px) saturate(210%) brightness(1.08)!important;-webkit-backdrop-filter:blur(30px) saturate(210%) brightness(1.08)!important}
.fx-sheet{backdrop-filter:blur(40px) saturate(200%)!important;-webkit-backdrop-filter:blur(40px) saturate(200%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 30px 80px rgba(0,0,0,.45)!important}
/* Glanz beim Darüberfahren */
@media(hover:hover){html:not([data-bg=plain])[data-cards=glass] :is(.hgrid .w,#main .more-card,.pl-home,.wy){transition:transform .35s cubic-bezier(.2,1.3,.4,1),box-shadow .35s}
html:not([data-bg=plain])[data-cards=glass] :is(#main .more-card,.pl-home,.wy):hover{transform:translateY(-2px)}}`;document.head.appendChild(st);
})();
