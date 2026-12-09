/* LYFEEL – Design: Hintergründe, Karten, Ecken, Logo, untere Leiste (Liquid Glass). Seite Mehr › Design.
   Außerdem: Kalender-Kopf oben in der Leiste, Kalender-Menü am großen Bildschirm fest am Rand, Widgets lückenlos. */
(()=>{
const BGS={night:['Nacht','#060816','#f3f4fb','99,102,241','168,85,247','14,165,233','#8b8cf8','#5b5bd6'],lavendel:['Lavendel','#120d1d','#f7f3fc','167,139,250','216,180,254','244,114,182','#c4b5fd','#7c3aed'],aurora:['Polarlicht','#04120f','#effaf6','16,185,129','45,212,191','139,92,246','#34d399','#059669'],ocean:['Ozean','#031019','#eef8fb','37,99,235','6,182,212','20,184,166','#38bdf8','#0284c7'],sunset:['Abendrot','#160a10','#fff4ef','249,115,22','236,72,153','168,85,247','#fb923c','#ea580c'],graphit:['Graphit','#0b0b0d','#f4f4f5','120,120,135','82,82,91','161,161,170','#d4d4d8','#3f3f46'],rose:['Rosé','#1a0b12','#fff1f5','244,114,182','251,113,133','192,132,252','#f9a8d4','#db2777'],wald:['Wald','#06120a','#f0f8f1','34,197,94','132,204,22','20,184,166','#86efac','#15803d'],gold:['Gold','#141006','#fffaeb','245,158,11','234,179,8','249,115,22','#fcd34d','#b45309'],bonbon:['Bonbon','#100a1c','#fdf4ff','236,72,153','59,130,246','250,204,21','#f0abfc','#a21caf'],tiefsee:['Tiefsee','#020617','#eff6ff','30,64,175','76,29,149','8,145,178','#93c5fd','#1d4ed8'],kirsche:['Kirsche','#14060a','#fff1f2','225,29,72','190,18,60','251,146,60','#fda4af','#be123c'],minze:['Minze','#03130f','#ecfdf5','45,212,191','110,231,183','56,189,248','#5eead4','#0f766e']};
const OPT={bg:[...Object.entries(BGS).map(([k,v])=>[k,v[0]]),['glow','Farbwelt'],['plain','Schlicht']],cards:[['glass','Glas'],['solid','Fest']],rad:[['round','Rund'],['normal','Normal'],['sharp','Eckig']],logo:[['text','Schrift'],['img','Bild']],navstyle:[['liquid','Liquid Glass'],['classic','Klassisch']],glassmode:[['clear','Klar'],['frost','Mattiert'],['strong','Kräftig (gut lesbar)']],font:[['grotesk','Modern'],['rund','Rund'],['klassisch','Klassisch'],['mono','Technik']],anim:[['off','Aus'],['on','Sanft bewegt']]};
const DEF={bg:'night',cards:'glass',rad:'round',logo:'text',navstyle:'liquid',glassmode:'frost',font:'grotesk',anim:'off'};
const get=k=>((S.set||{})[k])||DEF[k];
const apply=()=>{const r=document.documentElement;Object.keys(DEF).forEach(k=>r.setAttribute('data-'+k,get(k)))};
apply();
const chipsOf=k=>`<div class='chips'>`+OPT[k].map(([v,n])=>`<button class='${get(k)===v?'on':''}' data-act='ds-opt' data-k='${k}' data-v='${v}'>${n}</button>`).join('')+`</div>`;
const prev=k=>{const b=BGS[k];if(b)return `background:radial-gradient(60px 40px at 20% 10%,rgb(${b[3]}),transparent 70%),radial-gradient(60px 40px at 85% 35%,rgb(${b[4]}),transparent 70%),radial-gradient(70px 40px at 50% 115%,rgb(${b[5]}),transparent 70%),${b[1]}`;return k==='glow'?'background:radial-gradient(70px 45px at 15% 10%,var(--accent,#888),transparent 75%),var(--bg)':'background:var(--bg)'};
const bgGrid=()=>`<div class='bg-grid'>`+OPT.bg.map(([k,n])=>`<button class='bg-choice ${get('bg')===k?'on':''}' data-act='ds-opt' data-k='bg' data-v='${k}'><i class='bg-prev' style='${prev(k)}'></i><b>${n}</b></button>`).join('')+`</div>`;
const ICO=`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 3a9 9 0 100 18c1.2 0 1.8-.8 1.8-1.7 0-1.1-.9-1.5-.9-2.4 0-.9.8-1.6 1.8-1.6H17a4 4 0 004-4c0-4.6-4-8.3-9-8.3z'/><circle cx='7.5' cy='11' r='1.1'/><circle cx='10' cy='7' r='1.1'/><circle cx='15' cy='7.5' r='1.1'/></svg>`;
/* Design-Seite */
views.design=()=>{let dar='';try{const h=views.set(),a=h.indexOf('<h2>Darstellung</h2>');if(a>=0){const rest=h.slice(a+20),b=rest.indexOf('<h2>');dar=b>=0?rest.slice(0,b):rest}}catch(e){}
return back('Design')+`<p class='sub'>Alles rund ums Aussehen von LYFEEL. Änderungen siehst du sofort.</p><h2>Hintergrund</h2>`+bgGrid()+`<h2>Hell oder dunkel, Farbwelt und Schrift</h2>`+dar+`<h2>Bewegter Hintergrund</h2>`+chipsOf('anim')+`<h2>Schrift</h2>`+chipsOf('font')+`<h2>Karten</h2>`+chipsOf('cards')+`<h2>Ecken</h2>`+chipsOf('rad')+`<h2>Untere Leiste</h2>`+chipsOf('navstyle')+`<p class='sub' style='margin-top:12px'>Glas</p>`+chipsOf('glassmode')+`<h2>Logo oben</h2>`+chipsOf('logo')+`<h2>Startseite</h2><p class='sub'>Widgets anordnen und Größen ändern.</p><button class='add' data-act='h-gohome'>Home bearbeiten</button>`};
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
if(on){if(!(w&&w.classList.contains('dock'))){const t=document.querySelector('.calf-btn');if(t)t.click();const w2=document.getElementById('calf');if(w2)w2.classList.add('dock','open')}const p=document.querySelector('#calf .calf-pan'),mm=document.getElementById('main');if(p&&mm)p.style.left=(mm.getBoundingClientRect().left+14)+'px'}
else if(w&&w.classList.contains('dock')){w.classList.remove('dock','open');const p=w.querySelector('.calf-pan');if(p)p.style.left=''}}
/* Liquid Glass: Glas-Linse mit Feder-Physik. Sie streckt sich beim Bewegen wie ein Tropfen,
   hebt sich beim Antippen an und folgt beim Ziehen dem Finger. */
const LG={pop:0,x:0,w:60,vx:0,vw:0,tx:0,tw:60,l:1,raf:0,drag:null,init:false,ro:null};
function lgEl(){const n=document.querySelector('nav');if(!n)return null;let p=n.querySelector('.lgpill');if(get('navstyle')!=='liquid'){if(p)p.remove();return null}
if(!p){p=document.createElement('i');p.className='lgpill';n.prepend(p);LG.init=false}
if(!LG.ro&&window.ResizeObserver){LG.ro=new ResizeObserver(()=>{try{pill()}catch(x){}});LG.ro.observe(n)}return {n,p}}
function lgTick(){const e=lgEl();if(!e){LG.raf=0;return}
LG.vx=(LG.vx+(LG.tx-LG.x)*0.11)*0.72;LG.vw=(LG.vw+(LG.tw-LG.w)*0.11)*0.72;LG.x+=LG.vx;LG.w+=LG.vw;
const sp=Math.abs(LG.vx),pop=performance.now()-LG.pop<320,lt=LG.drag?1.3:pop?1.34:1+Math.min(.1,sp/40);LG.l+=(lt-LG.l)*.22;
const sx=LG.l*(1+Math.min(.3,sp/50)),sy=LG.l*(1-Math.min(.18,sp/85));
e.p.style.width=LG.w+'px';e.p.style.transform=`translateX(${LG.x}px) scale(${sx},${sy})`;e.p.classList.toggle('lift',!!LG.drag||sp>2||pop);
const still=!LG.drag&&!pop&&Math.abs(LG.tx-LG.x)<.3&&Math.abs(LG.tw-LG.w)<.3&&sp<.05&&Math.abs(LG.l-1)<.003;
if(still){LG.x=LG.tx;LG.w=LG.tw;LG.l=1;e.p.style.width=LG.w+'px';e.p.style.transform=`translateX(${LG.x}px)`;e.p.classList.remove('lift');LG.raf=0;return}
LG.raf=requestAnimationFrame(lgTick)}
const lgRun=()=>{if(!LG.raf)LG.raf=requestAnimationFrame(lgTick)};
function pill(){const e=lgEl();if(!e)return;const b=e.n.querySelector('button.on');if(!b){e.p.style.opacity='0';return}e.p.style.opacity='1';if(LG.init&&Math.abs(LG.tx-b.offsetLeft)>2)LG.pop=performance.now();LG.tx=b.offsetLeft;LG.tw=b.offsetWidth;
if(!LG.init){LG.x=LG.tx;LG.w=LG.tw;LG.init=true;e.p.style.width=LG.w+'px';e.p.style.transform=`translateX(${LG.x}px)`;return}lgRun()}
document.addEventListener('pointerdown',ev=>{if(!ev.target.closest('nav'))return;const e=lgEl();if(!e)return;LG.drag={x0:ev.clientX,moved:false};LG.pop=performance.now();lgRun()});
document.addEventListener('pointermove',ev=>{if(!LG.drag)return;if(!(ev.buttons&1)){lgUp();return}const e=lgEl();if(!e)return;if(!LG.drag.moved&&Math.abs(ev.clientX-LG.drag.x0)<6)return;LG.drag.moved=true;const r=e.n.getBoundingClientRect();LG.tx=Math.max(5,Math.min(r.width-LG.tw-5,ev.clientX-r.left-LG.tw/2));lgRun()});
const lgUp=()=>{const d=LG.drag;LG.drag=null;if(!d)return;const e=lgEl();if(!e)return;if(!d.moved){lgRun();return}
const cx=LG.tx+LG.tw/2;let best=null,bd=1e9;e.n.querySelectorAll('button').forEach(b=>{const c=b.offsetLeft+b.offsetWidth/2;if(Math.abs(c-cx)<bd){bd=Math.abs(c-cx);best=b}});
if(best&&!best.classList.contains('on'))best.click();else pill()};
document.addEventListener('pointerup',lgUp);window.addEventListener('blur',lgUp);document.addEventListener('pointercancel',lgUp);
/* Beim Runterscrollen wird die Leiste schmal (nur Symbole), beim Hochscrollen wieder groß */
let lastY=0;document.addEventListener('scroll',e=>{const t=e.target;if(!t||t.id!=='main')return;const y=t.scrollTop;if(y>lastY+4&&y>60)document.documentElement.classList.add('nav-mini');else if(y<lastY-4||y<30)document.documentElement.classList.remove('nav-mini');lastY=y},true);
window.addEventListener('resize',()=>{try{dock();pill()}catch(e){}});
const r0=render;render=()=>{apply();r0();try{header();dock();pill()}catch(e){console.warn(e)}};
try{header()}catch(e){}setTimeout(()=>{try{pill()}catch(e){}},300);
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
@media(max-width:700px){header.is-cal .lywm{font-size:13px;letter-spacing:.22em}.hslot .mhead h1{font-size:15px!important}.hslot .calf-btn span:last-child{display:none}}
html.calf-docked .hslot .calf-btn{display:none}
@media(min-width:1180px){#calf.dock{inset:auto;pointer-events:none}#calf.dock .calf-bg{display:none}#calf.dock .calf-pan{position:fixed;top:84px;bottom:90px;width:284px;transform:none!important;border:1px solid var(--line);border-radius:20px;pointer-events:auto;padding-top:18px}#calf.dock .calf-x{display:none}html.calf-docked #main{padding-left:316px!important}}
.hgrid{grid-auto-flow:row dense!important;align-items:stretch!important}
.bg-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:6px}@media(max-width:560px){.bg-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bg-choice{display:grid;gap:6px;text-align:left;padding:9px;border:1px solid var(--line);border-radius:12px;background:var(--surface,var(--soft))}.bg-choice.on{border:2px solid var(--accent,var(--fg));padding:8px}.bg-choice b{font-size:12px}
.bg-prev{display:block;height:48px;border-radius:8px;border:1px solid var(--line)}
html[data-navstyle=liquid] nav{position:fixed!important;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);width:min(520px,calc(100% - 32px));border-radius:999px!important;border:0!important;background:rgba(255,255,255,.07)!important;backdrop-filter:blur(22px) saturate(190%) brightness(1.06)!important;-webkit-backdrop-filter:blur(22px) saturate(190%) brightness(1.06)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.26),inset 0 -1px 0 rgba(255,255,255,.05),inset 0 0 0 .5px rgba(255,255,255,.14),0 12px 40px rgba(0,0,0,.36)!important;padding:5px!important;z-index:30;touch-action:none;transition:width .55s cubic-bezier(.2,.9,.25,1),padding .35s}
html[data-navstyle=liquid][data-theme=light] nav{background:rgba(255,255,255,.5)!important;box-shadow:inset 0 1px 0 #fff,inset 0 0 0 .5px rgba(20,24,60,.08),0 12px 34px rgba(20,24,60,.14)!important}
html[data-navstyle=liquid][data-glassmode=clear] nav{background:rgba(255,255,255,.02)!important;backdrop-filter:blur(7px) saturate(170%) brightness(1.1)!important;-webkit-backdrop-filter:blur(7px) saturate(170%) brightness(1.1)!important}
html[data-navstyle=liquid][data-glassmode=strong][data-theme=dark] nav{background:rgba(16,18,36,.82)!important}html[data-navstyle=liquid][data-glassmode=strong][data-theme=light] nav{background:rgba(255,255,255,.92)!important}
html[data-navstyle=liquid] nav button{position:relative;z-index:2;border-radius:999px;padding:7px 2px!important;color:var(--fg)!important;opacity:.7;transition:opacity .3s,color .3s;-webkit-tap-highlight-color:transparent}
html[data-navstyle=liquid] nav button.on{opacity:1;color:var(--accent,var(--fg))!important;font-weight:600}
.lgpill{position:absolute;top:5px;bottom:5px;left:0;width:60px;border-radius:999px;background:rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 -1px 1px rgba(255,255,255,.06),inset 0 0 0 .5px rgba(255,255,255,.16);pointer-events:none;z-index:1;transform-origin:center;will-change:transform,width;transition:background .35s,box-shadow .35s,top .35s,bottom .35s}
.lgpill.lift{background:rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 0 0 .5px rgba(255,255,255,.32),0 10px 26px rgba(0,0,0,.32)}
html[data-theme=light] .lgpill{background:rgba(255,255,255,.78);box-shadow:inset 0 1px 0 #fff,0 2px 10px rgba(20,24,60,.10)}html[data-theme=light] .lgpill.lift{background:rgba(255,255,255,.95);box-shadow:inset 0 1px 0 #fff,0 10px 26px rgba(20,24,60,.2)}
html[data-navstyle=liquid] nav button,html[data-navstyle=liquid] nav button:hover,html[data-navstyle=liquid] nav button:focus,html[data-navstyle=liquid] nav button.on{background:transparent!important;outline:none!important;box-shadow:none!important;border:0!important}html[data-navstyle=liquid] nav button:focus-visible svg{filter:drop-shadow(0 0 5px var(--accent,#fff))}html[data-navstyle=liquid] nav button svg{transition:transform .4s cubic-bezier(.3,1.7,.5,1)}html[data-navstyle=liquid] nav button.on svg{transform:scale(1.14)}html[data-navstyle=liquid] nav button:active svg{transform:scale(1.28)}html.nav-mini[data-navstyle=liquid] nav{width:min(300px,calc(100% - 32px))}html.nav-mini[data-navstyle=liquid] nav button span{display:none}
html[data-navstyle=liquid] main{padding-bottom:120px!important}
html[data-navstyle=liquid] header{margin:10px 12px 0;border-radius:999px;border:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 .5px rgba(255,255,255,.12)}
html[data-navstyle=liquid][data-theme=light] header{box-shadow:inset 0 1px 0 #fff,inset 0 0 0 .5px rgba(20,24,60,.08)}
html[data-font=rund] body,html[data-font=rund] :is(button,input,select,textarea){font-family:ui-rounded,'SF Pro Rounded','Nunito','Varela Round',system-ui,sans-serif!important}
html[data-font=klassisch] body,html[data-font=klassisch] :is(button,input,select,textarea){font-family:Georgia,'Iowan Old Style','Times New Roman',serif!important}
html[data-font=mono] body,html[data-font=mono] :is(button,input,select,textarea){font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace!important;letter-spacing:-.01em}
html[data-anim=on] body::before{content:'';position:fixed;inset:-20%;z-index:-1;pointer-events:none;background:radial-gradient(35vw 35vw at 30% 30%,color-mix(in srgb,var(--accent,#7c3aed) 30%,transparent),transparent 70%),radial-gradient(30vw 30vw at 70% 60%,color-mix(in srgb,#22d3ee 22%,transparent),transparent 70%);filter:blur(30px);animation:lyDrift 24s ease-in-out infinite alternate}
@keyframes lyDrift{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(6%,4%) rotate(8deg)}100%{transform:translate(-5%,6%) rotate(-6deg)}}
@media(prefers-reduced-motion:reduce){html[data-anim=on] body::before{animation:none}}
`;document.head.appendChild(st);
})();
