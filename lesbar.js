/* Lesbarkeit: größere Schrift, stärkere Kontraste. Wird zuletzt geladen. */
(()=>{
const st=document.createElement('style');
st.id='lesbar';
st.textContent=`
main small,.w small,.row small{font-size:13px}
.eyebrow,main h2.cat,.w h3,.home-edit-top span,.school-greeting,.sum small,.w .li span,.w .li small,.wtool button,.home-drag-note,.tag,.palette-choice span,.wd,.tg-head,nav button,nav button span,.more-copy small,.home-preset small,.school-stat small,.school-action small,.subject-card small,.kind-pill,.setup-layouts small,.setup-colors small,.w h3 button{font-size:12px!important}
.tg-labels span,.yg,.ev{font-size:11.5px!important}
.ev small{font-size:10.5px!important}
.ev,.ev b,.ev small{color:#fff!important}
[style*="#6d72a8"]{background-color:#565b91!important}
.eyebrow,.w h3,main h2.cat{font-weight:700!important}
.sub,.empty,.row small,.li small,.w .li span{color:var(--mut)!important}
::placeholder{color:var(--mut)!important;opacity:1}
input,textarea,select,.chips button,.add,.btns button,.btn,.tag,.wtool button{border-color:color-mix(in srgb,var(--fg) 38%,var(--bg))!important}
.chips button.on,.add.pri,.btn.pri,.btns .pri{border-color:var(--fg)!important}
.tg-col,.tg-cols{border-color:color-mix(in srgb,var(--fg) 22%,var(--bg))!important}
`;
document.head.appendChild(st);
})();
