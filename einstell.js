/* LYFEEL – Einstellungen mit Seitenleiste (Konto, Anpassung, Kalender, Erweitert, Hilfe, Datenschutz)
   und 25 weitere Themen (insgesamt 38), einige mit schönen Mustern. */
(()=>{
/* ---------- Themen ---------- */
const TH=[
['kosmos','Kosmos','#07061a','#f5f3ff','124,58,237','236,72,153','59,130,246','#a78bfa','#6d28d9'],
['lagune','Lagune','#021614','#effcfa','20,184,166','56,189,248','16,185,129','#5eead4','#0f766e'],
['smaragd','Smaragd','#03140c','#effbf3','16,185,129','132,204,22','6,182,212','#6ee7b7','#047857'],
['rubin','Rubin','#17040a','#fff1f3','225,29,72','244,114,182','249,115,22','#fb7185','#be123c'],
['bernstein','Bernstein','#160e02','#fff8eb','245,158,11','249,115,22','234,179,8','#fbbf24','#b45309'],
['nachtblau','Nachtblau','#020819','#eff5ff','37,99,235','99,102,241','14,165,233','#93c5fd','#1e40af'],
['vulkan','Vulkan','#140705','#fff4f0','239,68,68','249,115,22','168,85,247','#fca5a5','#b91c1c'],
['beere','Beere','#120614','#fdf2fb','192,38,211','236,72,153','124,58,237','#f0abfc','#a21caf'],
['kaffee','Kaffee','#120c08','#faf5ef','161,98,7','120,53,15','217,119,6','#d6a46b','#92400e'],
['schiefer','Schiefer','#0a0d12','#f2f4f7','71,85,105','100,116,139','14,165,233','#94a3b8','#334155'],
['eisberg','Eisberg','#04111a','#f0f9ff','125,211,252','186,230,253','99,102,241','#bae6fd','#0369a1'],
['pfirsich','Pfirsich','#160b08','#fff5ef','251,146,60','251,113,133','253,186,116','#fdba74','#c2410c'],
['flieder','Flieder','#0f0a17','#faf5ff','167,139,250','196,181,253','244,114,182','#c4b5fd','#7c3aed'],
['zitrone','Zitrone','#121203','#fefce8','234,179,8','163,230,53','250,204,21','#fde047','#a16207'],
['tanne','Tanne','#04100a','#f0fdf4','21,128,61','101,163,13','13,148,136','#86efac','#166534'],
['koralle','Koralle','#170807','#fff1ee','248,113,113','251,146,60','236,72,153','#fca5a5','#dc2626'],
['tinte','Tinte','#05050b','#f4f4f8','67,56,202','30,64,175','124,58,237','#a5b4fc','#3730a3'],
['regenbogen','Regenbogen','#0a0612','#fdf4ff','239,68,68','34,197,94','59,130,246','#f9a8d4','#9333ea'],
['sakura','Sakura ✿','#16090f','#fff5f8','244,114,182','251,207,232','190,24,93','#f9a8d4','#be185d','flower'],
['sternennacht','Sternennacht ✦','#040616','#f1f3ff','79,70,229','30,64,175','168,85,247','#a5b4fc','#4338ca','star'],
['meer','Meer ≈','#021320','#effaff','14,165,233','6,182,212','59,130,246','#7dd3fc','#0369a1','wave'],
['herzen','Herzen ♥','#17060c','#fff1f4','244,63,94','251,113,133','236,72,153','#fda4af','#e11d48','heart'],
['konfetti','Konfetti','#0c0a14','#fdfaff','236,72,153','34,211,238','250,204,21','#f0abfc','#a21caf','dots'],
['schnee','Schnee ❄','#060d16','#f5faff','148,163,184','186,230,253','226,232,240','#e2e8f0','#475569','snow'],
['blätter','Blätter ❦','#06110a','#f3fbf2','74,222,128','163,230,53','34,197,94','#86efac','#15803d','leaf']];
const PAT={flower:`<g fill='white' fill-opacity='.10'><circle cx='20' cy='20' r='4'/><circle cx='26' cy='20' r='4'/><circle cx='23' cy='15' r='4'/><circle cx='23' cy='25' r='4'/><circle cx='17' cy='15' r='3'/></g><g fill='white' fill-opacity='.06'><circle cx='70' cy='70' r='3'/><circle cx='75' cy='70' r='3'/><circle cx='72' cy='66' r='3'/></g>`,
star:`<g fill='white'><circle cx='12' cy='18' r='1.2' fill-opacity='.5'/><circle cx='60' cy='8' r='.8' fill-opacity='.4'/><circle cx='80' cy='55' r='1.4' fill-opacity='.45'/><circle cx='35' cy='70' r='.9' fill-opacity='.35'/><path d='M48 40l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z' fill-opacity='.35'/></g>`,
wave:`<path d='M0 30 Q 12.5 20 25 30 T 50 30 T 75 30 T 100 30' fill='none' stroke='white' stroke-opacity='.08' stroke-width='2'/><path d='M0 70 Q 12.5 60 25 70 T 50 70 T 75 70 T 100 70' fill='none' stroke='white' stroke-opacity='.06' stroke-width='2'/>`,
heart:`<path d='M25 32c-6-5-10-8-10-12a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-4 7-10 12z' fill='white' fill-opacity='.08'/><path d='M75 82c-4-3-7-5-7-8a3.5 3.5 0 0 1 7-.7 3.5 3.5 0 0 1 7 .7c0 3-3 5-7 8z' fill='white' fill-opacity='.06'/>`,
dots:`<g fill-opacity='.35'><circle cx='10' cy='12' r='2' fill='#f472b6'/><circle cx='55' cy='25' r='2' fill='#22d3ee'/><circle cx='85' cy='60' r='2' fill='#facc15'/><circle cx='30' cy='75' r='2' fill='#a78bfa'/><rect x='70' y='15' width='4' height='2' fill='#34d399' transform='rotate(30 72 16)'/></g>`,
snow:`<g stroke='white' stroke-opacity='.18' stroke-width='1' stroke-linecap='round'><path d='M20 14v12M14 20h12M16 16l8 8M24 16l-8 8'/><path d='M72 62v8M68 66h8M69 63l6 6M75 63l-6 6'/></g>`,
leaf:`<path d='M20 30c0-10 8-16 18-16 0 10-8 16-18 16zM20 30l12-10' fill='white' fill-opacity='.07' stroke='white' stroke-opacity='.08'/><path d='M70 80c0-7 6-11 13-11 0 7-6 11-13 11z' fill='white' fill-opacity='.05'/>`};
const svgUrl=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'>${p}</svg>`)}")`;
let css='';TH.forEach(([k,n,dk,lt,a,b,c,ad,al,pat])=>{const P=pat?svgUrl(PAT[pat])+',':'';const PL=pat?svgUrl(PAT[pat].replace(/white/g,'%23'+al.slice(1)).replace(/%23/g,'#'))+',':'';
css+=`html[data-bg=${k}]{background:${P}radial-gradient(70vw 55vh at 38% -4%,rgba(${a},.55),transparent 60%),radial-gradient(60vw 50vh at 72% 22%,rgba(${b},.42),transparent 60%),radial-gradient(80vw 55vh at 50% 108%,rgba(${c},.30),transparent 62%),${dk};background-attachment:fixed;min-height:100%}`;
css+=`html[data-bg=${k}][data-theme=light]{background:${PL}radial-gradient(70vw 55vh at 38% -4%,rgba(${a},.30),transparent 60%),radial-gradient(60vw 50vh at 72% 22%,rgba(${b},.24),transparent 60%),radial-gradient(80vw 55vh at 50% 108%,rgba(${c},.20),transparent 62%),${lt};background-attachment:fixed}`;
css+=`html[data-bg=${k}][data-theme=dark]{--bg:${dk}!important;--fg:#f5f6ff!important;--mut:#a3a8c6!important;--line:rgba(255,255,255,.10)!important;--soft:rgba(255,255,255,.07)!important;--surface:rgba(255,255,255,.06)!important;--accent:${ad}!important}`;
css+=`html[data-bg=${k}][data-theme=light]{--bg:${lt}!important;--fg:#141733!important;--mut:#5d6385!important;--line:rgba(20,24,60,.10)!important;--soft:rgba(255,255,255,.72)!important;--surface:rgba(255,255,255,.66)!important;--accent:${al}!important}`});
const prev=t=>{const [k,n,dk,lt,a,b,c,ad,al,pat]=t;return `background:${pat?svgUrl(PAT[pat])+',':''}radial-gradient(60px 40px at 20% 10%,rgb(${a}),transparent 70%),radial-gradient(60px 40px at 85% 35%,rgb(${b}),transparent 70%),radial-gradient(70px 40px at 50% 115%,rgb(${c}),transparent 70%),${dk}`};
const curBg=()=>(S.set||{}).bg||'night';
const grid=()=>`<h2>Noch mehr Themen <small style='font-weight:500;color:var(--mut)'>(${TH.length} weitere, insgesamt ${TH.length+13})</small></h2><div class='bg-grid'>`+TH.map(t=>`<button class='bg-choice ${curBg()===t[0]?'on':''}' data-act='ds-opt' data-k='bg' data-v='${t[0]}'><i class='bg-prev' style="${prev(t)}"></i><b>${t[1]}</b></button>`).join('')+`</div>`;
const d0=views.design;views.design=()=>{const h=d0();const i=h.indexOf('<h2>Hell oder dunkel');return i>=0?h.slice(0,i)+grid()+h.slice(i):h+grid()};
/* ---------- Einstellungen mit Seitenleiste ---------- */
let tab='konto';
const I=p=>`<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`;
const NAV=[['konto','Konto',I(`<circle cx='12' cy='8' r='4'/><path d='M4 21a8 8 0 0 1 16 0'/>`)],['anpassung','Anpassung',I(`<path d='M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.1-.9-1.5-.9-2.4 0-.9.8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.6-4-8.3-9-8.3z'/><circle cx='7.5' cy='11' r='1'/><circle cx='12' cy='7' r='1'/>`)],['kalender','Kalender',I(`<rect x='4' y='5' width='16' height='15' rx='2'/><path d='M4 10h16M9 3v4M15 3v4'/>`)],['erweitert','Erweitert',I(`<circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'/>`)],['hilfe','Hilfe & Feedback',I(`<circle cx='12' cy='12' r='9'/><path d='M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.1'/>`)],['daten','Datenschutz',I(`<path d='M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z'/><path d='M9 12l2 2 4-4'/>`)]];
const GROUP={'Design':'anpassung','Darstellung':'anpassung','Bereiche ein- und ausblenden':'anpassung','Home':'anpassung','Kalender':'kalender','Backup und Daten':'erweitert'};
const groupOf=t=>GROUP[t]||(/Untere Leiste/.test(t)?'anpassung':/Kalender|Feiertag/.test(t)?'kalender':'erweitert');
const FAQ=[['Wie trage ich schnell etwas ein?','Tippe auf Home auf das Plus oder frag Feelix (die lila Kugel unten rechts), z. B. „Mathe-Test am Freitag“.'],['Wie teile ich Termine mit meiner Familie?','Unter Familie › Termine, oder beim Erstellen eines Termins „Mit der Familie teilen“ anhaken.'],['Wie installiere ich LYFEEL als App?','Unter Mehr › „Als App installieren“. Dann startet LYFEEL wie eine echte App.'],['Wo ist der Tagesplan?','Im Kalender oben auf „Zeitleiste“ tippen – oder das Widget „Zeitleiste“ auf Home hinzufügen.'],['Kann Feelix etwas kaputt machen?','Nein. Feelix zeigt jede Änderung erst als Vorschlag, du bestätigst mit „Ausführen“.']];
function konto(){const F=window.lyFam;const nm=F&&F.name?F.name():'';return `<h2>Konto</h2><div class='st-acc'><span class='fm-av'>${esc((nm||'?').slice(0,1).toUpperCase())}</span><div><b>${esc(nm||'Nicht angemeldet')}</b><small>${F&&F.on&&F.on()?'Mitglied einer Familie':'Keine Familie verbunden'}</small></div></div><div class='st-btns'><button class='add' data-act='go' data-v='fam'>Familie verwalten</button><button class='add' data-act='c-out'>Abmelden</button><button class='add' data-act='c-del'>Konto löschen …</button></div>`}
function kal(){const on=!(S.set&&S.set.calTasks==='off');const perm='Notification' in window?Notification.permission:'nicht unterstützt';return `<h2>Aufgaben im Kalender</h2><div class='chips'><button class='${on?'on':''}' data-act='st-ct' data-v='on'>Anzeigen</button><button class='${on?'':'on'}' data-act='st-ct' data-v='off'>Ausblenden</button></div><h2>Benachrichtigungen</h2><p class='sub'>Status: ${perm==='granted'?'erlaubt ✓':perm==='denied'?'blockiert – bitte in den Browser-Einstellungen erlauben':perm==='default'?'noch nicht erlaubt':perm}</p>${perm==='default'?`<button class='add pri' data-act='st-notif'>Benachrichtigungen erlauben</button>`:''}`}
function hilfe(){return `<h2>Hilfe & Feedback</h2>`+FAQ.map(([q,a])=>`<details class='st-faq'><summary>${q}</summary><p>${a}</p></details>`).join('')+`<p class='sub' style='margin-top:16px'>Ideen oder Fehler? Frag einfach Feelix. 💜</p>`}
function daten(){return `<h2>Datenschutz</h2><div class='st-dat'><p style='padding:10px 12px;border-radius:12px;background:var(--soft)'><b>Vorläufig:</b> Diese Datenschutzinformation ist noch nicht vollständig und wird noch rechtlich geprüft. Impressum und eine ausführliche Datenschutzerklärung fehlen noch.</p><p><b>Deine Einträge</b> (Termine, Aufgaben, Notizen …) werden in deinem LYFEEL-Konto in der Cloud bei Google Firebase gespeichert. Die Datenbank liegt in der EU; die Anmeldung (E-Mail, Google, Apple) läuft laut Google über Server in den USA. Andere Nutzer können deine Einträge nicht sehen.</p><p><b>Familie:</b> Was du in der Familie teilst, sehen alle Familienmitglieder.</p><p><b>Feelix</b> und der Assistent bekommen deine Nachrichten, Fotos, die du ihnen schickst, sowie Termine, Aufgaben, Schulsachen, Erinnerungen und Noten – nie Geburtstage, Familie oder Notizen. Die Anfragen gehen an Google Gemini. Die Spracheingabe übernimmt dein Browser; wohin er die Sprache zur Erkennung schickt, hängt vom Browser ab.</p><p><b>Fotos im Album</b> bleiben nur auf diesem Gerät. Ein hochgeladener Stundenplan wird dagegen mit deinem Konto gespeichert.</p><p><b>Wetter</b> kommt von <a href='https://open-meteo.com/' target='_blank' rel='noopener noreferrer'>Open-Meteo.com</a>; dabei werden der gewählte Ort (oder dein Suchbegriff) und technisch bedingt deine IP-Adresse übertragen.</p><p><button class='add' data-act='go' data-v='quellen'>Quellen und Lizenzen</button></p></div>`}
const s0=views.set;views.set=()=>{const h=s0();const i=h.indexOf('<h2>');const head=i>=0?h.slice(0,i):h;const secs={anpassung:'',kalender:'',erweitert:''};if(i>=0)h.slice(i).split('<h2>').filter(Boolean).forEach(p=>{const t=p.slice(0,p.indexOf('</h2>'));const g=groupOf(t);secs[g]=(secs[g]||'')+'<h2>'+p});
const body=tab==='konto'?konto():tab==='anpassung'?secs.anpassung:tab==='kalender'?kal()+secs.kalender:tab==='erweitert'?secs.erweitert:tab==='hilfe'?hilfe():daten();
return head+`<div class='st-wrap'><aside class='st-nav'>`+NAV.map(([k,n,ic])=>`<button class='${tab===k?'on':''}' data-act='st-tab' data-t='${k}'>${ic}<span>${n}</span></button>`).join('')+`</aside><section class='st-body'>${body}</section></div>`};
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act^='st-']`);if(!b)return;const a=b.dataset.act;
if(a==='st-tab'){tab=b.dataset.t;render();const m=document.getElementById('main');if(m)m.scrollTop=0}
else if(a==='st-ct'){S.set=S.set||{};S.set.calTasks=b.dataset.v;save();render()}
else if(a==='st-notif'){try{Notification.requestPermission().then(()=>render())}catch(x){}}});
const st=document.createElement('style');st.textContent=css+`
.st-wrap{display:grid;grid-template-columns:240px 1fr;gap:22px;align-items:start;margin-top:10px}
.st-nav{position:sticky;top:10px;display:grid;gap:4px;padding:10px;border-radius:24px;background:var(--surface,var(--soft));border:1px solid var(--line)}
.st-nav button{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:999px;border:0;background:none;color:var(--fg);font:inherit;font-size:15px;text-align:left;cursor:pointer}
.st-nav button svg{flex:none;color:var(--mut)}.st-nav button:hover{background:var(--soft)}
.st-nav button.on{background:var(--accent,#7c3aed);color:#fff}.st-nav button.on svg{color:#fff}
.st-body{min-width:0}.st-body>h2:first-child{margin-top:0!important}
@media(max-width:760px){.st-wrap{grid-template-columns:1fr}.st-nav{position:static;display:flex;overflow-x:auto;border-radius:999px;padding:6px}.st-nav button{flex:none;padding:10px 14px}}
.st-acc{display:flex;align-items:center;gap:14px;padding:18px;border-radius:22px;background:var(--surface,var(--soft));border:1px solid var(--line)}.st-acc div{display:grid}.st-acc small{color:var(--mut)}.st-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.st-faq{padding:14px 18px;border-radius:18px;background:var(--surface,var(--soft));border:1px solid var(--line);margin:8px 0}.st-faq summary{cursor:pointer;font-weight:600}.st-faq p{color:var(--mut);margin:10px 0 0}
.st-dat p{line-height:1.6;margin:0 0 12px}`;document.head.appendChild(st);
})();
