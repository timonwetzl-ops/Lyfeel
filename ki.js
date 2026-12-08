/* LYFEEL – KI-Assistent mit Gemini (Firebase AI Logic im Projekt lyfeel-ki, geschützt durch App Check).
   1) Schnell eintragen mit normalen Sätzen  2) Chat, der die eigenen Termine, Aufgaben und Schulsachen kennt.
   Die KI wird erst geladen, wenn man sie benutzt. Geburtstage und Familiendaten werden nicht geschickt. */
(()=>{
const V='https://www.gstatic.com/firebasejs/12.8.0/';
const CFG={apiKey:'AIzaSyCIYcu6qWQBcgbU8fSIPN5B08fFCkXSgRA',authDomain:'lyfeel-ki.firebaseapp.com',projectId:'lyfeel-ki',storageBucket:'lyfeel-ki.firebasestorage.app',messagingSenderId:'926208583819',appId:'1:926208583819:web:5a514763d7f66215cc0c8e'};
const SITE='6LdyhEIuAAAAAFzGUxRHHXhUt2ayOcHwiUIzEg7j';
const MODELS=['gemini-3.5-flash','gemini-3-flash-preview','gemini-3.5-flash-lite','gemini-flash-lite-latest'];
const RULES='Du bist der freundliche Assistent der Planer-App LYFEEL. Die Nutzer können Kinder und Jugendliche sein. Antworte immer auf Deutsch, kurz, klar und altersgerecht. Hilf beim Planen von Terminen, Aufgaben, Schule und Lernen. Bei Hausaufgaben erklärst du Schritt für Schritt und stellst Rückfragen, aber du gibst keine fertigen Lösungen zum Abschreiben. Keine Inhalte für Erwachsene, keine Gewalt, nichts Gefährliches. Frage nie nach persönlichen Daten wie Adresse, Telefonnummer oder Passwörtern. Wenn jemand traurig ist, Angst hat oder gemobbt wird, sei einfühlsam und ermutige, mit Eltern oder einer Vertrauensperson zu sprechen; die Nummer gegen Kummer erreicht man kostenlos unter 116 111.';
const T={termin:'Termin',aufgabe:'Aufgabe',schule:'Schule',erinnerung:'Erinnerung'};
/* Pro Person und Tag: Nachricht 1-10 bestes Modell, ab 11 eins runter, ab 21 noch eins usw. */const kiUsed=()=>S.kiUse&&S.kiUse.d===iso(new Date())?S.kiUse.n:0;let K=null,busy=false,chat=[],qa=null,err='',note='';
async function load(){if(K)return K;const [A,C,I]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-app-check.js'),import(V+'firebase-ai.js')]);
const app=A.getApps().find(a=>a.name==='lyfeel-ki')||A.initializeApp(CFG,'lyfeel-ki');
try{C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(SITE),isTokenAutoRefreshEnabled:true})}catch(e){}
K={I,ai:I.getAI(app,{backend:new I.GoogleAIBackend()})};return K}
async function ask(prompt,json){const k=await load();let last;
const n=kiUsed()+1;S.kiUse={d:iso(new Date()),n};save();const start=Math.min(Math.floor((n-1)/10),MODELS.length-1);for(const m of MODELS.slice(start)){try{const g=k.I.getGenerativeModel(k.ai,{model:m,systemInstruction:RULES,generationConfig:json?{responseMimeType:'application/json'}:{maxOutputTokens:900}});const r=await g.generateContent(prompt);return r.response.text()}
catch(e){last=e;if(!/not found|404|no longer|not supported|unsupported|overload|503|unavailable|429|quota|exhausted|rate/i.test(String(e&&e.message)))break}}throw last}
const today=()=>{const n=new Date();return n.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' ('+iso(n)+')'};
/* Nur Termine, Aufgaben und Schule der nächsten 14 Tage – keine Geburtstage, keine Familie */
function ctx(){const end=new Date();end.setDate(end.getDate()+14);const e=iso(end),ev=[];
for(let x=new Date();iso(x)<=e;x.setDate(x.getDate()+1)){const s=iso(x);(evsOn(s)||[]).filter(z=>!z.bday&&!z.hol&&!z.rem).forEach(z=>ev.push(s+(z.time?' '+z.time:'')+' '+z.t))}
const tk=(S.tasks||[]).filter(t=>!t.done).slice(0,30).map(t=>t.t+(t.d?' (bis '+t.d+')':''));
const sc=(S.school||[]).filter(x=>!x.done).slice(0,30).map(x=>(x.k||'Aufgabe')+' '+(x.f||'')+': '+x.t+(x.d?' am '+x.d:''));
const sub=((S.schoolProfile||{}).subjects||[]).join(', ');
return 'Heute ist '+today()+'.'+(ev.length?' Termine der nächsten 14 Tage: '+ev.slice(0,40).join('; ')+'.':' Keine Termine in den nächsten 14 Tagen.')+(tk.length?' Offene Aufgaben: '+tk.join('; ')+'.':'')+(sc.length?' Schule: '+sc.join('; ')+'.':'')+(sub?' Fächer: '+sub+'.':'')}
const qprompt=q=>'Heute ist '+today()+'. Wandle diesen Satz in einen Eintrag für die Planer-App um. Antworte nur mit einem JSON-Objekt mit den Feldern typ (termin, aufgabe, schule oder erinnerung), titel, datum (JJJJ-MM-TT oder leer), uhrzeit (HH:MM oder leer), art (Hausaufgabe, Klassenarbeit, Test oder Prüfung, nur bei schule) und fach (nur bei schule). Hausaufgaben, Tests, Klassenarbeiten und Prüfungen sind typ schule. Bei erinner mich ist es eine erinnerung. Ein Treffen oder Ereignis mit Zeitpunkt ist ein termin, sonst eine aufgabe. Satz: '+q;
const cprompt=q=>ctx()+(chat.length>1?' Bisheriges Gespräch: '+chat.slice(-9,-1).map(m=>(m.me?'Nutzer: ':'Assistent: ')+m.t).join(' | '):'')+' Neue Nachricht: '+q;
function msg(x){console.warn('KI',x);const s=String(x&&x.message||x);if(/app.?check|appcheck|attest|recaptcha/i.test(s))return 'Der Schutz (App Check) hat die Anfrage blockiert. Die KI funktioniert nur auf lyfeel-26.web.app.';if(/429|quota|exhausted|rate/i.test(s))return 'Die kostenlose KI ist gerade ausgelastet. Versuch es in einer Minute nochmal.';if(/json/i.test(s))return 'Das habe ich nicht ganz verstanden. Schreib es bitte etwas genauer, z. B. Mathe-Test am Dienstag.';return 'Die KI hat gerade nicht geantwortet. Versuch es gleich nochmal.'}
function commit(o){const d=o.datum||'',t=String(o.titel||'').trim()||'Eintrag',h=o.uhrzeit||'';
if(o.typ==='termin')S.events.push({id:uid(),t,d:d||iso(new Date()),time:h,dur:h?60:0,c:'#2a5bd7',cal:''});
else if(o.typ==='schule'){const f=String(o.fach||'').trim();S.school.push({id:uid(),f,t,k:o.art||'Hausaufgabe',d,done:false,note:''});const p=S.schoolProfile;if(f&&p&&p.subjects&&!p.subjects.some(x=>x.toLowerCase()===f.toLowerCase()))p.subjects.push(f)}
else if(o.typ==='erinnerung'){S.rem=S.rem||[];S.rem.push({id:uid(),t,d:d||iso(new Date()),time:h||'09:00',rep:'once',last:''})}
else S.tasks.push({id:uid(),t,d,p:2,done:false});save()}
const a0=views.ai;
views.ai=()=>{let old='';try{old=a0().replace(back('Assistent'),'')}catch(e){}
return back('Assistent')+`<p class='sub'>Dein KI-Helfer für Termine, Aufgaben und Schule. Deine Eingaben gehen an Google Gemini – gib keine persönlichen Daten wie Adresse oder Telefonnummer ein.</p><p class='sub' style='font-size:12px'>Heute ${kiUsed()} KI-Nachrichten. Die ersten 10 am Tag laufen mit der besten KI, danach mit einer einfacheren, damit das Gratis-Kontingent für alle reicht.</p>`
+`<h2>Schnell eintragen</h2><div class='ki-quick'><input id='ki-q' placeholder='z. B. Mathe-Test nächsten Dienstag' autocomplete='off'><button class='add pri' data-act='ki-quick'>${busy==='q'?'Moment …':'Eintragen'}</button></div>`
+(qa?`<div class='ki-prev'><small>${T[qa.typ]||'Aufgabe'}</small><b>${esc(qa.titel||'')}</b><span>${[qa.fach,qa.typ==='schule'?qa.art:'',qa.datum?nice(qa.datum):'ohne Datum',qa.uhrzeit].filter(Boolean).map(esc).join(' · ')}</span><div class='btns'><button data-act='ki-no'>Verwerfen</button><button class='pri' data-act='ki-ok'>Ja, eintragen</button></div></div>`:'')
+(note?`<p class='ki-done'>${esc(note)}</p>`:'')
+`<h2>Frag den Assistenten</h2><div class='ki-chat' id='ki-chat'>`+(chat.length?chat.map(m=>`<div class='ki-msg ${m.me?'me':''}'>${esc(m.t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}</div>`).join(''):`<p class='empty'>Zum Beispiel: Was steht diese Woche an? · Mach mir einen Lernplan für die Bio-Arbeit · Erklär mir Brüche</p>`)+(busy==='c'?`<div class='ki-msg'>Moment …</div>`:'')+`</div>`
+`<div class='ki-quick'><input id='ki-c' placeholder='Deine Frage' autocomplete='off'><button class='add pri' data-act='ki-send'>Senden</button></div>`+(err?`<p class='err'>${esc(err)}</p>`:'')+(old?`<h2>Schnellcheck</h2>`+old:'')};
document.addEventListener('click',async e=>{const b=e.target.closest(`[data-act^='ki-']`);if(!b||busy)return;const a=b.dataset.act;err='';note='';
if(a==='ki-quick'){const q=(($('#ki-q')||{}).value||'').trim();if(!q)return;busy='q';render();try{let o=JSON.parse(await ask(qprompt(q),true));if(Array.isArray(o))o=o[0];qa=o||null}catch(x){err=msg(x)}busy=false;render()}
else if(a==='ki-ok'){if(qa){commit(qa);note='Eingetragen: '+(T[qa.typ]||'Aufgabe')+' „'+(qa.titel||'')+'“';qa=null}render()}
else if(a==='ki-no'){qa=null;render()}
else if(a==='ki-send'){const q=(($('#ki-c')||{}).value||'').trim();if(!q)return;chat.push({me:true,t:q});busy='c';render();try{chat.push({me:false,t:String(await ask(cprompt(q),false)).trim()})}catch(x){err=msg(x)}busy=false;render();const c=document.getElementById('ki-chat');if(c)c.scrollTop=c.scrollHeight}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const id=e.target&&e.target.id;const t=id==='ki-q'?'ki-quick':id==='ki-c'?'ki-send':'';if(!t)return;e.preventDefault();const b=document.querySelector(`[data-act='${t}']`);if(b)b.click()});
const st=document.createElement('style');st.textContent=`.ki-quick{display:flex;gap:8px;align-items:center}.ki-quick input{flex:1;margin:0}.ki-quick .add{margin:0;white-space:nowrap}
.ki-prev{margin-top:12px;padding:14px;border-radius:16px;background:var(--surface,var(--soft));border:1px solid var(--line);display:grid;gap:4px}.ki-prev small{color:var(--accent,var(--mut));font-weight:600}.ki-prev span{color:var(--mut);font-size:13px}.ki-prev .btns{margin-top:10px}
.ki-done{color:#16a34a;margin-top:10px;font-weight:600}
.ki-chat{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow-y:auto;margin-bottom:10px}
.ki-msg{align-self:flex-start;max-width:85%;padding:10px 14px;border-radius:18px 18px 18px 6px;background:var(--surface,var(--soft));border:1px solid var(--line);white-space:pre-wrap;line-height:1.45}
.ki-msg.me{align-self:flex-end;border-radius:18px 18px 6px 18px;background:var(--accent,var(--fg));color:#fff;border:0}`;document.head.appendChild(st);
})();
