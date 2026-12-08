/* LYFEEL – Hintergrund-Look: Nacht (dunkler Blau-Violett-Verlauf), Verlauf (passend zur Farbwelt) oder Schlicht.
   Karten wirken dabei wie mattes Glas. Auswahl unter Einstellungen › Hintergrund. */
(()=>{
const BG=[['night','Nacht','Blau-Violett-Verlauf'],['glow','Verlauf','Passend zur Farbwelt'],['plain','Schlicht','Ohne Verlauf']];
const cur=()=>((S.set||{}).bg)||'night';
const apply=()=>document.documentElement.setAttribute('data-bg',cur());
apply();
const s0=views.set;
views.set=()=>{const h=s0(),c=cur();const sec=`<h2>Hintergrund</h2><div class='bg-grid'>`+BG.map(([k,n,s])=>`<button class='bg-choice ${c===k?'on':''}' data-act='bg-set' data-k='${k}'><i class='bg-prev bg-prev-${k}'></i><b>${n}</b><small>${s}</small></button>`).join('')+`</div>`;const i=h.indexOf('<h2>Untere Leiste');return i<0?h+sec:h.slice(0,i)+sec+h.slice(i)};
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='bg-set']`);if(!b)return;S.set={...(S.set||{}),bg:b.dataset.k};save();apply();render()});
/* Nach dem Laden aus der Cloud den Look erneut setzen */
const r0=render;render=()=>{apply();r0()};
const G=`html[data-bg=night] :is(main .row,main .soon,.w,.more-card,.school-hero,.school-action,.subject-card,.sum div,.calf-btn,.palette-choice,.bg-choice,.chips button),html[data-bg=glow] :is(main .row,main .soon,.w,.more-card,.school-hero,.school-action,.subject-card,.sum div,.calf-btn,.palette-choice,.bg-choice,.chips button)`;
const st=document.createElement('style');st.textContent=`
html[data-bg=night]{background:radial-gradient(900px 620px at 8% -6%,rgba(99,102,241,.55),transparent 60%),radial-gradient(820px 620px at 106% 14%,rgba(168,85,247,.42),transparent 60%),radial-gradient(900px 720px at 50% 116%,rgba(14,165,233,.30),transparent 62%),#060816;background-attachment:fixed;min-height:100%}
html[data-bg=night][data-theme=light]{background:radial-gradient(900px 620px at 8% -6%,rgba(129,140,248,.38),transparent 60%),radial-gradient(820px 620px at 106% 14%,rgba(192,132,252,.32),transparent 60%),radial-gradient(900px 720px at 50% 116%,rgba(56,189,248,.26),transparent 62%),#f3f4fb;background-attachment:fixed}
html[data-bg=glow]{background:radial-gradient(900px 620px at 8% -6%,color-mix(in srgb,var(--accent) 45%,transparent),transparent 60%),radial-gradient(820px 620px at 106% 26%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 60%),var(--bg);background-attachment:fixed;min-height:100%}
html[data-bg=night] body,html[data-bg=glow] body{background:transparent!important}
html[data-bg=night][data-theme=dark]{--bg:#070a1c!important;--fg:#f5f6ff!important;--mut:#a3a8c6!important;--line:rgba(255,255,255,.10)!important;--soft:rgba(255,255,255,.07)!important;--surface:rgba(255,255,255,.06)!important;--accent:#8b8cf8!important}
html[data-bg=night][data-theme=light]{--bg:#f3f4fb!important;--fg:#141733!important;--mut:#5d6385!important;--line:rgba(20,24,60,.10)!important;--soft:rgba(255,255,255,.72)!important;--surface:rgba(255,255,255,.66)!important;--accent:#5b5bd6!important}
html[data-bg=glow][data-theme=dark]{--line:rgba(255,255,255,.10)!important;--soft:rgba(255,255,255,.07)!important;--surface:rgba(255,255,255,.06)!important}
html[data-bg=glow][data-theme=light]{--line:rgba(0,0,0,.08)!important;--soft:rgba(255,255,255,.66)!important;--surface:rgba(255,255,255,.62)!important}
${G}{backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%)}
html[data-bg=night] :is(nav,header),html[data-bg=glow] :is(nav,header){background:color-mix(in srgb,var(--bg) 55%,transparent)!important;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
html[data-bg=night] dialog,html[data-bg=night] .calf-pan{background:color-mix(in srgb,var(--bg) 92%,#6366f1 8%)!important}
.bg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:6px}
.bg-choice{display:grid;gap:4px;text-align:left;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--surface,var(--soft))}.bg-choice.on{border:2px solid var(--accent,var(--fg));padding:9px}
.bg-choice b{font-size:13px}.bg-choice small{font-size:11px;color:var(--mut)}
.bg-prev{display:block;height:44px;border-radius:8px;border:1px solid var(--line)}
.bg-prev-night{background:radial-gradient(60px 40px at 15% 10%,#6366f1,transparent 70%),radial-gradient(60px 40px at 90% 30%,#a855f7,transparent 70%),radial-gradient(60px 40px at 50% 110%,#0ea5e9,transparent 70%),#060816}
.bg-prev-glow{background:radial-gradient(70px 45px at 15% 10%,var(--accent,#888),transparent 75%),var(--bg)}
.bg-prev-plain{background:var(--bg)}
`;document.head.appendChild(st);
})();
