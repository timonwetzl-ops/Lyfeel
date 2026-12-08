/* LYFEEL – Design: Hintergründe, Karten, Ecken und Logo (Seite Mehr › Design).
   Außerdem: Kalender-Kopf (Monat und Menü) oben in der Leiste, am großen Bildschirm Kalender-Menü fest am Rand,
   Widgets auf Home lückenlos sortiert. */
(()=>{
const BGS={night:['Nacht','#060816','#f3f4fb','99,102,241','168,85,247','14,165,233','#8b8cf8','#5b5bd6'],lavendel:['Lavendel','#120d1d','#f7f3fc','167,139,250','216,180,254','244,114,182','#c4b5fd','#7c3aed'],aurora:['Polarlicht','#04120f','#effaf6','16,185,129','45,212,191','139,92,246','#34d399','#059669'],ocean:['Ozean','#031019','#eef8fb','37,99,235','6,182,212','20,184,166','#38bdf8','#0284c7'],sunset:['Abendrot','#160a10','#fff4ef','249,115,22','236,72,153','168,85,247','#fb923c','#ea580c'],graphit:['Graphit','#0b0b0d','#f4f4f5','120,120,135','82,82,91','161,161,170','#d4d4d8','#3f3f46']};
const OPT={bg:[...Object.entries(BGS).map(([k,v])=>[k,v[0]]),['glow','Farbwelt'],['plain','Schlicht']],cards:[['glass','Glas'],['solid','Fest']],rad:[['round','Rund'],['normal','Normal'],['sharp','Eckig']],logo:[['text','Schrift'],['img','Bild']]};
const DEF={bg:'night',cards:'glass',rad:'round',logo:'text'};
const get=k=>((S.set||{})[k])||DEF[k];
const apply=()=>{const r=document.documentElement;['bg','cards','rad','logo'].forEach(k=>r.setAttribute('data-'+k,get(k)))};
apply();
const chipsOf=k=>`<div class='chips'>`+OPT[k].map(([v,n])=>`<button class='${get(k)===v?'on':''}' data-act='ds-opt' data-k='${k}' data-v='${v}'>${n}</button>`).join('')+`</div>`;
const prev=k=>{const b=BGS[k];if(b)return `background:radial-gradient(60px 40px at 20% 10%,rgb(${b[3]}),transparent 70%),radial-gradient(60px 40px at 85% 35%,rgb(${b[4]}),transparent 70%),radial-gradient(70px 40px at 50% 115%,rgb(${b[5]}),transparent 70%),${b[1]}`;return k==='glow'?'background:radial-gradient(70px 45px at 15% 10%,var(--accent,#888),transparent 75%),var(--bg)':'background:var(--bg)'};
const bgGrid=()=>`<div class='bg-grid'>`+OPT.bg.map(([k,n])=>`<button class='bg-choice ${get('bg')===k?'on':''}' data-act='ds-opt' data-k='bg' data-v='${k}'><i class='bg-prev' style='${prev(k)}'></i><b>${n}</b></button>`).join('')+`</div>`;
const ICO=`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 3a9 9 0 100 18c1.2 0 1.8-.8 1.8-1.7 0-1.1-.9-1.5-.9-2.4 0-.9.8-1.6 1.8-1.6H17a4 4 0 004-4c0-4.6-4-8.3-9-8.3z'/><circle cx='7.5' cy='11' r='1.1'/><circle cx='10' cy='7' r='1.1'/><circle cx='15' cy='7.5' r='1.1'/></svg>`;
/* Eigene Design-Seite */
views.design=()=>{let dar='';try{const h=views.set(),a=h.indexOf('<h2>Darstellung</h2>');if(a>=0){const rest=h.slice(a+20),b=rest.indexOf('<h2>');dar=b>=0?rest.slice(0,b):rest}}catch(e){}
return back('Design')+`<p class='sub'>Alles rund ums Aussehen von LYFEEL. Änderungen siehst du sofort.</p><h2>Hintergrund</h2>`+bgGrid()+`<h2>Hell oder dunkel, Farbwelt und Schrift</h2>`+dar+`<h2>Karten</h2>`+chipsOf('cards')+`<h2>Ecken</h2>`+chipsOf('rad')+`<h2>Logo oben</h2>`+chipsOf('logo')+`<h2>Startseite</h2><p class='sub'>Widgets anordnen und Größen ändern.</p><button class='add' data-act='h-gohome'>Home bearbeiten</button>`};
const s0=views.set;
views.set=()=>{const h=s0(),link=`<h2>Design</h2><p class='sub'>Hintergrund, Farben, Karten und Logo.</p><button class='add' data-act='go' data-v='design'>Design öffnen</button>`,i=h.indexOf('<h2>Darstellung</h2>');return i<0?h+link:h.slice(0,i)+link+h.slice(i)};
const m0=views.more;
views.more=()=>m0().replace(/<div class=.more-grid.>/,m=>m+`<button class='more-card' data-act='go' data-v='design'><span class='more-icon'>${ICO}</span><span class='more-copy'><b>Design</b><small>Hintergründe, Farben und Look</small></span><span class='more-arrow'>›</span></button>`);
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='ds-opt']`);if(!b)return;S.set={...(S.set||{}),[b.dataset.k]:b.dataset.v};save();apply();render()});
/* Kopfzeile: Schrift-Logo, im Kalender Menü-Knopf und Monat oben */
function header(){const hd=document.querySelector('header');if(!hd)return;if(!hd.querySelector('.lywm')){const s=document.createElement('span');s.className='lywm';s.textContent='LYFEEL';const lg=hd.querySelector('.logo');if(lg)lg.after(s);else hd.prepend(s)}
let slot=hd.querySelector('.hslot');if(!slot){slot=document.createElement('div');slot.className='hslot';hd.querySelector('.lywm').after(slot)}slot.innerHTML='';
const cal=view==='cal';hd.classList.toggle('is-cal',cal);if(!cal)return;const m=document.getElementById('main');if(!m)return;const b=m.querySelector('.calf-btn'),mh=m.querySelector('.mhead');if(b)slot.appendChild(b);if(mh)slot.appendChild(mh)}
/* Großer Bildschirm: Kalender-Menü fest am Rand */
const wide=()=>window.matchMedia('(min-width:1180px)').matches;
function dock(){const w=document.getElementById('calf'),on=view==='cal'&&wide();document.documentElement.classList.toggle('calf-docked',on);
if(on){if(!(w&&w.classList.contains('dock'))){const t=document.querySelector('.calf-btn');if(t)t.click();const w2=document.getElementById('calf');if(w2)w2.classList.add('dock','open')}const p=document.querySelector('#calf .calf-pan'),mm=document.getElementById('main');if(p&&mm)p.style.left=(mm.getBoundingClientRect().left+14)+'px'}else if(w&&w.classList.contains('dock')){w.classList.remove('dock','open');const p=w.querySelector('.calf-pan');if(p)p.style.left=''}}
window.addEventListener('resize',()=>{try{dock()}catch(e){}});
const r0=render;render=()=>{apply();r0();try{header();dock()}catch(e){console.warn(e)}};
try{header()}catch(e){}
let css='';
for(const [k,v] of Object.entries(BGS)){const [n,dk,lt,a,b,c,ad,al]=v;
css+=`html[data-bg=${k}]{background:radial-gradient(70vw 55vh at 38% -4%,rgba(${a},.55),transparent 60%),radial-gradient(60vw 50vh at 72% 22%,rgba(${b},.42),transparent 60%),radial-gradient(80vw 55vh at 50% 108%,rgba(${c},.30),transparent 62%),${dk};background-attachment:fixed;min-height:100%}`;
css+=`html[data-bg=${k}][data-theme=light]{background:radial-gradient(70vw 55vh at 38% -4%,rgba(${a},.34),transparent 60%),radial-gradient(60vw 50vh at 72% 22%,rgba(${b},.28),transparent 60%),radial-gradient(80vw 55vh at 50% 108%,rgba(${c},.24),transparent 62%),${lt};background-attachment:fixed}`;
css+=`html[data-bg=${k}][data-theme=dark]{--bg:${dk}!important;--fg:#f5f6ff!important;--mut:#a3a8c6!important;--line:rgba(255,255,255,.10)!important;--soft:rgba(255,255,255,.07)!important;--surface:rgba(255,255,255,.06)!important;--accent:${ad}!important}`;
css+=`html[data-bg=${k}][data-theme=light]{--bg:${lt}!important;--fg:#141733!important;--mut:#5d6385!important;--line:rgba(20,24,60,.10)!important;--soft:rgba(255,255,255,.72)!important;--surface:rgba(255,255,255,.66)!important;--accent:${al}!important}`}
const st=document.createElement('style');st.textContent=css+`
html[data-bg=glow]{background:radial-gradient(70vw 55vh at 38% -4%,color-mix(in srgb,var(--accent) 45%,transparent),transparent 60%),radial-gradient(60vw 50vh at 70% 30%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 60%),var(--bg);background-attachment:fixed;min-height:100%}
html[data-bg=glow][data-theme=dark]{--line:rgba(255,255,255,.10)!important;--soft:rgba(255,255,255,.07)!important;--surface:rgba(255,255,255,.06)!important}
html[data-bg=glow][data-theme=light]{--line:rgba(0,0,0,.08)!important;--soft:rgba(255,255,255,.66)!important;--surface:rgba(255,255,255,.62)!important}
html:not([data-bg=plain]) body{background:transparent!important}
html:not([data-bg=plain])[data-cards=glass] :is(main .row,main .soon,.w,.more-card,.school-hero,.school-action,.subject-card,.sum div,.calf-btn,.palette-choice,.bg-choice,.chips button){backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%)}
html:not([data-bg=plain]) :is(nav,header){background:color-mix(in srgb,var(--bg) 55%,transparent)!important;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
html:not([data-bg=plain]) :is(dialog,.calf-pan){background:color-mix(in srgb,var(--bg) 94%,var(--accent) 6%)!important}
html[data-cards=solid][data-theme=dark]{--soft:#181b2e!important;--surface:#14172a!important}html[data-cards=solid][data-theme=light]{--soft:#ffffff!important;--surface:#ffffff!important}
html[data-rad=round] :is(.w,main .row,main .soon,.more-card,.school-hero,.school-action,.subject-card,.sum div,.palette-choice,.bg-choice){border-radius:22px!important}html[data-rad=round] dialog{border-radius:24px!important}
html[data-rad=sharp] :is(.w,main .row,main .soon,.more-card,.school-hero,.school-action,.subject-card,.sum div,.palette-choice,.bg-choice,dialog,.chips button,.add,.calf-btn){border-radius:6px!important}
html[data-logo=text] header .logo{display:none!important}html[data-logo=img] .lywm{display:none}
.lywm{font-weight:700;letter-spacing:.34em;font-size:17px;line-height:1;white-space:nowrap;background:linear-gradient(90deg,var(--fg) 30%,var(--accent,var(--fg)));-webkit-background-clip:text;background-clip:text;color:transparent}
header{gap:12px}.hslot{flex:1;display:flex;align-items:center;gap:10px;min-width:0}
.hslot .mhead{flex:1;margin:0!important;display:flex;align-items:center;justify-content:center;gap:6px}.hslot .mhead h1{font-size:18px!important;margin:0!important;white-space:nowrap}
.hslot .calf-btn{margin:0;padding:7px 10px}
@media(max-width:700px){header.is-cal .lywm{display:none}.hslot .calf-btn span:last-child{display:none}}
html.calf-docked .hslot .calf-btn{display:none}
@media(min-width:1180px){#calf.dock{inset:auto;pointer-events:none}#calf.dock .calf-bg{display:none}#calf.dock .calf-pan{position:fixed;top:84px;bottom:90px;left:max(12px,calc(50% - 320px - 304px));width:284px;transform:none!important;border:1px solid var(--line);border-radius:20px;pointer-events:auto;padding-top:18px}#calf.dock .calf-x{display:none}html.calf-docked #main{padding-left:316px!important}}
.hgrid{grid-auto-flow:row dense!important;align-items:stretch!important}
.bg-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:6px}@media(max-width:560px){.bg-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bg-choice{display:grid;gap:6px;text-align:left;padding:9px;border:1px solid var(--line);border-radius:12px;background:var(--surface,var(--soft))}.bg-choice.on{border:2px solid var(--accent,var(--fg));padding:8px}.bg-choice b{font-size:12px}
.bg-prev{display:block;height:48px;border-radius:8px;border:1px solid var(--line)}
`;document.head.appendChild(st);
})();
