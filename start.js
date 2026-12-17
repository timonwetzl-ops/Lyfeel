/* LYFEEL – Ersteinrichtung nach der Anmeldung (Schritt für Schritt).
   Wird von cloud.js gestartet, sobald jemand angemeldet ist und S.onb noch fehlt. */
(()=>{
const USES=[['school','Schule'],['fam','Familie'],['work','Arbeit'],['life','Alltag'],['cal','Kalender'],['money','Finanzen'],['trips','Reisen']];
const OPTIONAL=['school','fam','money','trips'];
const NAV_AREAS=[['today','Home'],['cal','Kalender'],['tasks','Aufgaben'],['fam','Familie'],['notes','Notizen'],['rem','Erinnerungen'],['school','Schule'],['money','Finanzen'],['trips','Urlaub'],['focus','Fokus'],['bday','Geburtstage'],['docs','Dateien']];
const NAV_MAX=5;
let D0=null,step=0;

const has=k=>D0.use.includes(k);
const steps=()=>['name','use','cal',...(has('school')?['school']:[]),...(has('fam')?['fam']:[]),...(has('money')?['money']:[]),...(has('school')||has('work')?['focus']:[]),'nav','look','notify','hol','bday'];
const CATS=['Essen','Freizeit','Schule','Mobilität','Sonstiges'];
const FOCUS=[25,45,60,90];const SUBJ=['Mathe','Deutsch','Englisch','Französisch','Latein','Spanisch','Biologie','Chemie','Physik','Geschichte','Geografie','Sozialkunde','Ethik','Religion','Kunst','Musik','Sport','Informatik','Wirtschaft','Technik'];const subjList=()=>(D0.subjects||'').split(/[,;\u000a]+/).map(x=>x.trim()).filter(Boolean);const isS=x=>SUBJ.some(n=>n.toLowerCase()===x.toLowerCase());
const FIRST=[['cal_next','Termine'],['tk_today','Aufgaben'],['sc','Schule']];
/* Foto verkleinern, damit es in die Cloud passt */
const shrink=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const m=1400,f=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*f);c.height=Math.round(im.height*f);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.75,u=c.toDataURL('image/jpeg',q);while(u.length>350000&&q>.35){q-=.1;u=c.toDataURL('image/jpeg',q)}res(u)};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)});
window.lyfeelShrinkImage=shrink;
const val=id=>((document.getElementById(id)||{}).value||'').trim();

function collect(){
  const s=steps()[step];
  if(s==='name'){D0.name=val('ob-name');D0.bday=val('ob-bday')}
  if(s==='school'){D0.grade=val('ob-grade');D0.subjects=[...subjList().filter(isS),val('ob-subj')].filter(Boolean).join(', ')}
  if(s==='hol')D0.land=val('ob-land');if(s==='fam'){D0.famName=val('ob-fname');D0.famCode=val('ob-fcode')}
  if(s==='money')CATS.forEach(c=>{D0.bud[c]=val('ob-b-'+c)});
  if(s==='bday')D0.people=D0.people.map((p,i)=>({n:val('ob-pn'+i),date:val('ob-pd'+i)}));
}
const chip=(on,act,k,label)=>`<button class="${on?'on':''}" data-act="${act}" data-k="${k}">${label}</button>`;

const CALS=[['apple','Apple Kalender'],['google','Google Kalender'],['outlook','Outlook'],['other','Andere Kalender-App'],['none','Bisher keine Kalender-App']];
const CALHOW={apple:'Am Mac: Kalender › Ablage › Exportieren › Kalender-Archiv … (speichert eine .ics-Datei). Am iPhone gibt es keinen kompletten Export: Öffne icloud.com/calendar am Computer oder nutze einen Mac.',google:'Am Computer auf calendar.google.com: Zahnrad › Einstellungen › Importieren und exportieren › Exportieren. Die ZIP-Datei entpacken, darin liegt eine .ics-Datei pro Kalender.',outlook:'In Outlook: Datei › Speichern unter (oder Kalender › Freigeben › Kalender als .ics veröffentlichen/speichern). Du erhältst eine .ics-Datei.',other:'Suche in deiner Kalender-App nach „Exportieren“ oder „.ics“. Fast jede App kann ihren Kalender als .ics-Datei speichern.'};
function body(){
  const s=steps()[step],L=window.LYH||{};
  if(s==='cal')return `<h2>Welchen Kalender hattest du bisher?</h2><p class="sub">Wenn du schon einen Kalender hattest, kannst du deine Termine mitnehmen. Das ist freiwillig – du kannst auch einfach auf „Weiter“ tippen.</p>
    <div class="chips ob-chips">${CALS.map(([k,n])=>chip(D0.calApp===k,'ob-cal',k,n)).join('')}</div>
    ${D0.calApp&&D0.calApp!=='none'?`<p class="sub">${CALHOW[D0.calApp]}</p><p class="sub">LYFEEL bekommt dabei keinen Zugriff auf dein Konto. Du wählst nur die Datei aus, sie bleibt auf deinem Gerät.</p><label class="add" style="cursor:pointer">📥 .ics-Datei auswählen<input type="file" id="ob-ics" accept=".ics,text/calendar" style="display:none"></label>`:''}
    ${D0.calApp==='none'?'<p class="sub">Kein Problem, du fängst einfach neu an. Später kannst du unter Mehr › Kalender verbinden jederzeit eine Datei importieren.</p>':''}
    ${D0.icsMsg?`<p class="ki-done">${esc(D0.icsMsg)}</p>`:''}`;
  if(s==='name')return `<div class="setup-welcome"><p class="eyebrow">LYFEEL · EVERYTHING ON THE NEXT LEVEL</p><h2>Schön, dass du da bist!</h2><p class="sub">Ein paar kurze Fragen, dann ist LYFEEL ganz deins. Alles lässt sich später ändern.</p></div>
    <label>Wie heißt du?<input id="ob-name" value="${esc(D0.name)}" placeholder="Dein Vorname" autocomplete="given-name"></label>
    <label>Wann hast du Geburtstag? (freiwillig)<input id="ob-bday" type="date" value="${esc(D0.bday)}"></label>`;
  if(s==='use')return `<h2>Wofür nutzt du LYFEEL?</h2><p class="sub">Du kannst mehreres antippen. Bereiche, die du nicht brauchst, blende ich aus.</p>
    <div class="chips ob-chips">${USES.map(([k,n])=>chip(D0.use.includes(k),'ob-use',k,n)).join('')}</div>`;
  if(s==='school')return `<h2>Deine Schule</h2><p class="sub">Damit kennt LYFEEL deine Fächer für Hausaufgaben, Tests und Noten.</p>
    <label>Klasse oder Jahrgang<input id="ob-grade" value="${esc(D0.grade)}" placeholder="z. B. 8b"></label>
    <h3>Deine Fächer – tippe an, was du hast</h3><div class="chips ob-chips">${SUBJ.map(n=>{const on=subjList().some(x=>x.toLowerCase()===n.toLowerCase());return chip(on,'ob-subj',n,(on?'✓ ':'')+n)}).join('')}</div><label>Weitere Fächer (mit Kommas trennen)<textarea id="ob-subj" rows="2" placeholder="z. B. Astronomie, Darstellendes Spiel">${esc(subjList().filter(x=>!isS(x)).join(', '))}</textarea></label>
    <h3>Stundenplan (freiwillig)</h3><p class="sub">Mach ein Foto von deinem Stundenplan. Es erscheint dann im Bereich Schule.</p>
    ${D0.timetable?`<img class="tt-img" src="${D0.timetable}" alt="Dein Stundenplan">`:''}
    <label class="add" style="cursor:pointer">${D0.timetable?'Anderes Foto wählen':'Foto aufnehmen oder wählen'}<input type="file" id="ob-tt" accept="image/*" style="display:none"></label>`;
  if(s==='fam')return `<h2>Deine Familie</h2><p class="sub">Mit einer Familie teilt ihr zum Beispiel die Einkaufsliste. Eine Person legt sie an, die anderen treten mit dem Code bei.</p>
    <div class="chips ob-chips">${chip(D0.fam==='new','ob-fam','new','Neue Familie anlegen')}${chip(D0.fam==='join','ob-fam','join','Mit Code beitreten')}${chip(D0.fam==='later','ob-fam','later','Später')}</div>
    ${D0.fam==='new'?`<label>Wie heißt eure Familie?<input id="ob-fname" value="${esc(D0.famName)}" placeholder="z. B. Familie Müller"></label>`:''}
    ${D0.fam==='join'?`<label>Familiencode<input id="ob-fcode" value="${esc(D0.famCode)}" maxlength="8" autocapitalize="characters" autocomplete="off"></label>`:''}
    ${D0.famDone?`<p class="sub">${esc(D0.famDone)}</p>`:''}`;
  if(s==='money')return `<h2>Dein Geld im Monat</h2><p class="sub">Wie viel willst du pro Monat höchstens ausgeben? Lass leer, was du nicht brauchst. LYFEEL zeigt dir dann, wie viel noch übrig ist.</p>
    ${CATS.map(c=>`<label>${c} (€)<input id="ob-b-${c}" inputmode="decimal" value="${esc(D0.bud[c]||'')}" placeholder="z. B. 20"></label>`).join('')}`;
  if(s==='focus')return `<h2>Wie lange lernst oder arbeitest du am Stück?</h2><p class="sub">Danach stellt sich dein Fokus-Timer ein. Pausen kommen automatisch dazu.</p>
    <div class="chips ob-chips">${FOCUS.map(m=>chip(D0.focus===m,'ob-focus',m,m+' Minuten')).join('')}</div>`;
  if(s==='nav'){const hide=hidden();
    return `<h2>Deine untere Leiste</h2><p class="sub">Wähle bis zu ${NAV_MAX} Bereiche in der Reihenfolge, wie sie unten stehen sollen. „Mehr“ ist immer dabei.</p>
    <div class="chips ob-chips">${NAV_AREAS.filter(([k])=>!hide.includes(k)).map(([k,n])=>{const i=D0.nav.indexOf(k);return chip(i>=0,'ob-nav',k,(i>=0?(i+1)+'. ':'')+n)}).join('')}</div>`}
  if(s==='look'){const keep=D0.hadHome;
    return `<h2>Dein Look</h2><h3>Wie soll Home aussehen?</h3><div class="setup-layouts">${keep?`<button class="${D0.layout==='keep'?'on':''}" data-act="ob-layout" data-k="keep"><b>Wie bisher</b><small>Dein jetziges Home behalten</small></button>`:''}${(L.HOME_PRESETS||[]).map(p=>`<button class="${D0.layout===p.id?'on':''}" data-act="ob-layout" data-k="${p.id}"><b>${p.name}</b><small>${p.desc}</small></button>`).join('')}</div>
    <h3>Was soll Home ganz oben zeigen?</h3><div class="setup-modes">${FIRST.filter(([k])=>k!=='sc'||has('school')).map(([k,n])=>chip(D0.first===k,'ob-first',k,n)).join('')}</div>
    <h3>Farbe</h3><div class="home-accent-list setup-colors">${(L.HOME_ACCENTS||[]).map(a=>`<button class="${D0.accent===a.id?'on':''}" data-act="ob-accent" data-k="${a.id}" aria-label="${a.name}"><i style="background:${a.color}"></i><small>${a.name}</small></button>`).join('')}</div>
    <h3>Hell oder dunkel?</h3><div class="setup-modes">${[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']].map(([v,n])=>chip(D0.mode===v,'ob-mode',v,n)).join('')}</div>`}
  if(s==='notify'){const ok='Notification' in window;
    return `<h2>Erinnerungen</h2><p class="sub">Soll LYFEEL dir Mitteilungen schicken, wenn eine Erinnerung fällig ist?</p>
    ${ok?`<div class="chips ob-chips">${chip(D0.notify===true,'ob-notify','yes','Ja, gerne')}${chip(D0.notify===false,'ob-notify','no','Nein, danke')}</div>`:'<p class="err">Auf diesem Gerät kann der Browser keine Mitteilungen anzeigen. Auf dem iPhone geht das, wenn du LYFEEL über „Teilen“ › „Zum Home-Bildschirm“ hinzufügst.</p>'}
    ${D0.notifyMsg?`<p class="sub">${esc(D0.notifyMsg)}</p>`:''}<p class="sub">Mitteilungen kommen, solange LYFEEL geöffnet ist oder im Hintergrund läuft.</p>`}
  if(s==='hol')return `<h2>Feiertage</h2><p class="sub">In welchem Bundesland wohnst du? Dann zeigt LYFEEL die richtigen Feiertage im Kalender. Das kannst du später im Kalender-Menü ändern.</p><label>Bundesland<select id="ob-land">${(window.lyLands||[['SN','Sachsen']]).map(([k,n])=>`<option value="${k}" ${k===(D0.land||'SN')?'selected':''}>${n}</option>`).join('')}</select></label>`;if(s==='bday'){const pick='contacts' in navigator&&'ContactsManager' in window;
    return `<h2>Geburtstage deiner Leute</h2><p class="sub">Trag Familie und Freunde ein, dann erinnert dich LYFEEL rechtzeitig. Geht auch später unter Mehr › Geburtstage.</p>
    ${D0.people.map((p,i)=>`<div class="ob-person"><input id="ob-pn${i}" value="${esc(p.n)}" placeholder="Name" aria-label="Name"><input id="ob-pd${i}" type="date" value="${esc(p.date)}" aria-label="Geburtstag"><button class="x" data-act="ob-pdel" data-k="${i}" aria-label="Entfernen">×</button></div>`).join('')}
    <div class="chips ob-chips"><button data-act="ob-padd">+ Person</button>${pick?'<button data-act="ob-contacts">Aus Kontakten wählen</button>':''}</div>`}
  return '';
}
function draw(){
  const all=steps(),last=step===all.length-1;
  dlg.className='wide';
  dlg.innerHTML=`<div class="ob"><div class="ob-bar"><i style="width:${Math.round((step+1)/all.length*100)}%"></i></div><p class="ob-count">Schritt ${step+1} von ${all.length}</p>${D0.err?`<p class="err">${esc(D0.err)}</p>`:''}${body()}
  <div class="btns setup-actions">${step?'<button data-act="ob-back">Zurück</button>':'<span></span>'}<button class="pri" data-act="${last?'ob-done':'ob-next'}">${last?"Los geht's":'Weiter'}</button></div></div>`;
  D0.err='';
  if(!dlg.open)dlg.showModal();
}
function hidden(){return OPTIONAL.filter(k=>!D0.use.includes(k))}
function check(){
  const s=steps()[step];
  if(s==='name'&&!D0.name)return 'Bitte sag mir deinen Namen.';
  if(s==='use'&&!D0.use.length)return 'Tippe mindestens einen Bereich an.';
  if(s==='fam'&&!D0.fam)return 'Wähle eine der Möglichkeiten.';
  if(s==='nav'&&!D0.nav.length)return 'Wähle mindestens einen Bereich für die Leiste.';
  return '';
}
const md=s=>({y:+s.slice(0,4),m:+s.slice(5,7),d:+s.slice(8,10)});

async function finish(){
  const L=window.LYH,hadHome=D0.hadHome,H=L.home();
  H.name=D0.name;H.accent=D0.accent;H.setupDone=true;
  if(D0.layout!=='keep'||!hadHome){const p=L.HOME_PRESETS.find(x=>x.id===D0.layout)||L.HOME_PRESETS[0];L.lay().widgets=p.widgets.map(k=>L.mk(k))}
  if(D0.first){const w=L.lay().widgets,i=w.findIndex(x=>x.type===D0.first);const it=i>=0?w.splice(i,1)[0]:L.mk(D0.first);w.unshift(it)}
  if(has('money')){const b=CATS.map(k=>({k,l:parseFloat(String(D0.bud[k]||'').replace(',','.'))})).filter(x=>x.l>0);
    if(b.length){S.budgets=(S.budgets||[]).filter(x=>!b.some(y=>y.k===x.k));b.forEach(x=>S.budgets.push({id:uid(),...x}))}}
  if(D0.focus){S.profs=S.profs||[];const p=S.profs.find(x=>x.n==='Lernen');if(p)p.m=D0.focus;else S.profs.unshift({n:'Lernen',m:D0.focus})}
  const hide=hidden();
  S.set={...(S.set||{}),theme:D0.mode,nav:D0.nav.filter(k=>!hide.includes(k)),hide:[...new Set([...((S.set||{}).hide||[]).filter(k=>!OPTIONAL.includes(k)),...hide])],notify:!!D0.notify};
  if(D0.use.includes('school')){const subjects=[...new Set(D0.subjects.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1)))];
    const old=S.schoolProfile||{};S.schoolProfile={...old,name:D0.name,grade:D0.grade,subjects:subjects.length?subjects:(old.subjects||[]),...(D0.timetable?{timetable:D0.timetable}:{})};if(!S.schoolProfile.subjects.length)S.schoolProfile=null}
  S.bdays=S.bdays||[];
  if(D0.bday){const b=md(D0.bday);S.bdays=S.bdays.filter(x=>!x.me);S.bdays.push({id:uid(),n:D0.name,k:'Geburtstag',y:b.y,m:b.m,d:b.d,note:'Das bin ich',me:true});S.profile={...(S.profile||{}),bday:D0.bday}}
  D0.people.filter(p=>p.n&&p.date).forEach(p=>{const b=md(p.date);S.bdays.push({id:uid(),n:p.n,k:'Geburtstag',y:b.y,m:b.m,d:b.d,note:''})});
  if(D0.land&&window.lyHolSet)lyHolSet({on:true,land:D0.land});S.onb=true;save();
  dlg.innerHTML='<div class="ob"><h2>Fertig!</h2><p class="sub">LYFEEL wird eingerichtet …</p></div>';
  try{if(window.lyfeelFlush)await window.lyfeelFlush()}catch(e){}
  location.reload();
}

document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act^="ob-"]');if(!b)return;
  const a=b.dataset.act,k=b.dataset.k;collect();
  if(a==='ob-next'&&steps()[step]==='fam'&&!D0.famDone&&D0.fam!=='later'){
    const F=window.lyfeelFamily;if(!F){D0.err='Die Cloud ist gerade nicht erreichbar. Wähle „Später“.';draw();return}
    b.disabled=true;const r=D0.fam==='new'?await F.create(D0.famName):await F.join(D0.famCode);
    if(r.err){D0.err=r.err;draw();return}
    D0.famDone=D0.fam==='new'?'Familie angelegt. Euer Code ist '+r.code+'. Den findest du später auch unter Familie.':'Anfrage geschickt. Sobald ein Admin dich bestätigt, bist du dabei.';draw();return}
  if(a==='ob-next'){const er=check();if(er)D0.err=er;else{step++;if(steps()[step]==='nav')D0.nav=D0.nav.filter(x=>!hidden().includes(x))}}
  else if(a==='ob-back')step=Math.max(0,step-1);
  else if(a==='ob-cal'){D0.calApp=D0.calApp===k?'':k;D0.icsMsg=''}
  else if(a==='ob-use')D0.use=D0.use.includes(k)?D0.use.filter(x=>x!==k):[...D0.use,k];
  else if(a==='ob-nav'){if(D0.nav.includes(k))D0.nav=D0.nav.filter(x=>x!==k);else if(D0.nav.length<NAV_MAX)D0.nav=[...D0.nav,k];else D0.err='Höchstens '+NAV_MAX+' Bereiche. Tippe erst einen anderen ab.'}
  else if(a==='ob-layout')D0.layout=k;
  else if(a==='ob-accent')D0.accent=k;
  else if(a==='ob-mode')D0.mode=k;
  else if(a==='ob-first')D0.first=D0.first===k?'':k;
  else if(a==='ob-fam'){if(!D0.famDone)D0.fam=k}
  else if(a==='ob-focus')D0.focus=+k;else if(a==='ob-subj'){const l=subjList(),i=l.findIndex(x=>x.toLowerCase()===k.toLowerCase());if(i>=0)l.splice(i,1);else l.push(k);D0.subjects=l.join(', ')}
  else if(a==='ob-notify'){if(k==='no'){D0.notify=false;D0.notifyMsg=''}else{
    try{const r=await Notification.requestPermission();D0.notify=r==='granted';D0.notifyMsg=r==='granted'?'Super, Mitteilungen sind erlaubt.':'Dein Browser hat Mitteilungen blockiert. Du kannst das in den Browser-Einstellungen ändern.'}catch(x){D0.notify=false}}}
  else if(a==='ob-padd')D0.people.push({n:'',date:''});
  else if(a==='ob-pdel')D0.people.splice(+k,1);
  else if(a==='ob-contacts'){try{const l=await navigator.contacts.select(['name'],{multiple:true});
    l.forEach(c=>{const n=(c.name||[])[0];if(n&&!D0.people.some(p=>p.n===n))D0.people.push({n,date:''})});
    if(l.length)D0.err='Trag jetzt noch die Geburtstage ein. Die kann der Browser aus den Kontakten nicht lesen.'}catch(x){}}
  else if(a==='ob-done'){await finish();return}
  draw();
});
document.addEventListener('change',e=>{if(e.target.id!=='ob-ics'||!e.target.files[0]||!D0)return;collect();const r=new FileReader();r.onload=()=>{try{const q=window.lyIcsImport(r.result);D0.icsMsg=q.n+' Termine importiert'+(q.sk?', '+q.sk+' übersprungen (alt oder schon vorhanden)':'')+'.'}catch(x){D0.icsMsg='Die Datei konnte nicht gelesen werden.'}draw()};r.onerror=()=>{D0.icsMsg='Die Datei konnte nicht gelesen werden.';draw()};r.readAsText(e.target.files[0])});
document.addEventListener('change',async e=>{if(e.target.id!=='ob-tt'||!e.target.files[0])return;collect();
  try{D0.timetable=await shrink(e.target.files[0])}catch(x){D0.err='Das Foto konnte nicht geladen werden.'}draw()});
/* Stundenplan-Foto im Bereich Schule */
window.lyfeelTimetableHtml=()=>{const t=(S.schoolProfile||{}).timetable;
  return `<h2>Stundenplan</h2>${t?`<button class="tt-open" data-act="tt-big" aria-label="Stundenplan groß anzeigen"><img class="tt-img" src="${t}" alt="Dein Stundenplan"></button>`:'<p class="empty">Noch kein Foto von deinem Stundenplan.</p>'}
  <label class="add" style="cursor:pointer">${t?'Foto ändern':'Foto vom Stundenplan hinzufügen'}<input type="file" id="tt-file" accept="image/*" style="display:none"></label>${t?' <button class="add" data-act="tt-del">Foto entfernen</button>':''}`};
document.addEventListener('change',async e=>{if(e.target.id!=='tt-file'||!e.target.files[0])return;
  try{const u=await shrink(e.target.files[0]);S.schoolProfile={...(S.schoolProfile||{name:'',grade:'',subjects:[]}),timetable:u};save();render()}catch(x){}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="tt-big"],[data-act="tt-del"]');if(!b)return;
  if(b.dataset.act==='tt-del'){if(S.schoolProfile){delete S.schoolProfile.timetable;save();render()}return}
  dlg.className='wide';dlg.innerHTML=`<h2>Stundenplan</h2><img src="${S.schoolProfile.timetable}" alt="Dein Stundenplan" style="width:100%;border-radius:12px"><div class="btns"><button class="pri" data-act="close">Schließen</button></div>`;dlg.showModal()});
dlg.addEventListener('cancel',e=>{if(dlg.querySelector('.ob'))e.preventDefault()});

window.lyfeelStartSetup=u=>{
  const L=window.LYH;if(!L)return;
  const hadHome=!!(S.home&&S.home.setupDone),H=L.home(),c=S.set||{},p=S.schoolProfile||{};
  const name=H.name||(u&&u.displayName)||window.lyfeelPendingName||p.name||'';
  const hide=c.hide||[];
  D0={name:name.split(' ')[0],bday:(S.profile||{}).bday||'',use:hadHome?OPTIONAL.filter(k=>!hide.includes(k)):[],grade:p.grade||'',subjects:(p.subjects||[]).join(', '),
    nav:(c.nav||['today','cal','tasks']).slice(0,NAV_MAX),layout:hadHome?'keep':'balanced',accent:H.accent||'mono',mode:c.theme||'auto',notify:null,notifyMsg:'',people:[{n:'',date:''}],hadHome,err:'',timetable:p.timetable||'',fam:'',famName:'',famCode:'',famDone:'',bud:{},focus:((S.profs||[]).find(x=>x.n==='Lernen')||{}).m||45,first:''};
  step=0;draw();
};

const st=document.createElement('style');st.textContent=`
.ob h2{margin-top:4px}.ob h3{font-size:13px;margin:18px 0 9px;color:var(--mut)}
.ob-bar{height:4px;border-radius:2px;background:var(--line);overflow:hidden}.ob-bar i{display:block;height:100%;background:var(--fg);transition:width .25s}
.ob-count{font-size:12px;color:var(--mut);margin:8px 0 6px}
.ob-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.ob-chips button{padding:10px 14px}
.ob-person{display:grid;grid-template-columns:1fr 150px auto;gap:8px;align-items:center;margin-top:10px}.ob-person input{margin:0}
.tt-open{display:block;width:100%;padding:0}.tt-img{display:block;width:100%;max-height:340px;object-fit:contain;border-radius:12px;border:1px solid var(--line);margin:10px 0;background:var(--soft)}
.ob .btns{display:flex;justify-content:space-between;margin-top:24px}
`;document.head.appendChild(st);
/* Kalender einrichten – jederzeit aus den Einstellungen (nutzt dieselben Texte und denselben .ics-Import wie die Ersteinrichtung) */
const CD={app:'',msg:''};
const calDlg=()=>{open(`<h2>Kalender einrichten</h2><p class="sub">Welchen Kalender hattest du bisher? Du kannst deine Termine mitnehmen. Vorhandene Termine in LYFEEL bleiben unverändert.</p>
  <div class="chips ob-chips">${CALS.map(([k,n])=>chip(CD.app===k,'cd-pick',k,n)).join('')}</div>
  ${CD.app&&CD.app!=='none'?`<p class="sub">${CALHOW[CD.app]}</p><p class="sub">LYFEEL bekommt dabei keinen Zugriff auf dein Konto. Du wählst nur die Datei aus, sie bleibt auf deinem Gerät.</p><label class="add" style="cursor:pointer">📥 .ics-Datei auswählen<input type="file" id="cd-ics" accept=".ics,text/calendar" style="display:none"></label>`:''}
  ${CD.app==='none'?'<p class="sub">Kein Problem. Du kannst jederzeit später eine Datei importieren (Mehr › Kalender verbinden).</p>':''}
  ${CD.msg?`<p class="ki-done">${esc(CD.msg)}</p>`:''}
  <div class="btns"><button class="pri" data-act="close">Fertig</button></div>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="cal-setup"],[data-act="cd-pick"]');if(!b)return;
  if(b.dataset.act==='cal-setup'){CD.app='';CD.msg='';calDlg()}else{CD.app=CD.app===b.dataset.k?'':b.dataset.k;CD.msg='';calDlg()}});
document.addEventListener('change',e=>{if(e.target.id!=='cd-ics'||!e.target.files[0])return;const r=new FileReader();
  r.onload=()=>{try{const q=window.lyIcsImport(r.result);CD.msg=q.n+' Termine importiert'+(q.sk?', '+q.sk+' übersprungen (alt oder schon vorhanden)':'')+'.';render()}catch(x){CD.msg='Die Datei konnte nicht gelesen werden.'}calDlg()};
  r.onerror=()=>{CD.msg='Die Datei konnte nicht gelesen werden.';calDlg()};r.readAsText(e.target.files[0])});
})();
