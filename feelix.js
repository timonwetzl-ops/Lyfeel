/* LYFEEL – Feelix, der KI-Helfer (Gemini über Firebase AI Logic im Projekt lyfeel-ki).
   Kann: chatten, Einträge anlegen, verschieben, löschen und abhaken, Noten eintragen, Wochen- und Lernpläne bauen,
   Fotos lesen (Stundenplan, Arbeitsblatt, Einladung) und zuhören (Spracheingabe).
   Alle Änderungen zeigt Feelix erst als Vorschlag – erst nach „Ausführen“ wird etwas geändert.
   Geburtstage, Familie und Notizen werden nie an die KI geschickt. */
(()=>{
const V='https://www.gstatic.com/firebasejs/12.8.0/';
const CFG={apiKey:'AIzaSyCIYcu6qWQBcgbU8fSIPN5B08fFCkXSgRA',authDomain:'lyfeel-ki.firebaseapp.com',projectId:'lyfeel-ki',storageBucket:'lyfeel-ki.firebasestorage.app',messagingSenderId:'926208583819',appId:'1:926208583819:web:5a514763d7f66215cc0c8e'};
const SITE='6LdyhEIuAAAAAFzGUxRHHXhUt2ayOcHwiUIzEg7j';
const MODELS=['gemini-3.5-flash','gemini-3-flash-preview','gemini-3.5-flash-lite','gemini-flash-lite-latest'];
const RULES='Du bist Feelix, der fröhliche KI-Helfer in der Planer-App LYFEEL. Du bist freundlich, motivierend, ein bisschen witzig und duzt alle. Du benutzt ab und zu ein Emoji, aber nicht zu viele. Die Nutzer können Kinder und Jugendliche sein: Antworte immer auf Deutsch, kurz, klar und altersgerecht. Du hilfst bei Terminen, Aufgaben, Schule, Noten, Lernen und Planung. Bei Hausaufgaben erklärst du Schritt für Schritt und stellst Rückfragen, aber du gibst keine fertigen Lösungen zum Abschreiben. Keine Inhalte für Erwachsene, keine Gewalt, nichts Gefährliches. Frag nie von dir aus nach Schule, Klasse, Fächern, Hausaufgaben oder Noten – nur wenn der Nutzer selbst davon anfängt oder in den Angaben unten ein Schulbereich steht. Ist jemand 16 oder älter oder erwachsen, gehst du nicht von Schule aus. Frage nie nach persönlichen Daten wie Adresse, Telefonnummer oder Passwörtern. Wenn jemand traurig ist, Angst hat oder gemobbt wird, sei einfühlsam und ermutige, mit Eltern oder einer Vertrauensperson zu sprechen; die Nummer gegen Kummer erreicht man kostenlos unter 116 111.';
const SPEC=' Antworte NUR mit einem JSON-Objekt: {"antwort": Text an den Nutzer, "aktionen": Liste}. Mögliche Aktionen: '
+'{"tun":"neu","typ":"termin|aufgabe|schule|erinnerung","titel":"...","datum":"JJJJ-MM-TT","uhrzeit":"HH:MM","dauer":Minuten,"art":"Hausaufgabe|Klassenarbeit|Test|Prüfung","fach":"..."}; '
+'{"tun":"verschieben","ref":"E1","datum":"JJJJ-MM-TT","uhrzeit":"HH:MM"}; {"tun":"loeschen","ref":"A2"}; {"tun":"erledigt","ref":"S3"}; {"tun":"umbenennen","ref":"E1","titel":"..."}; '
+'{"tun":"note","fach":"...","note":Zahl 1 bis 6,"titel":"...","gewicht":Zahl,"datum":"JJJJ-MM-TT"}. '
+'{"tun":"fach","name":"Mathe"} legt ein Schulfach an. {"tun":"profil","name":"Vorname","klasse":"7b"} speichert Name und Klasse. Bei regelmäßigen Terminen gib bei neu zusätzlich "wiederholung":"woechentlich" oder "taeglich" an. '
+'{"tun":"oeffnen","ziel":"noten|schule|kalender|aufgaben|tagesplan|wetter|familie|fokus|erinnerungen"} zeigt dem Nutzer einen Knopf, der diesen Bereich öffnet. '
+'Du bist ein Teil der App und siehst alle Einträge oben in der Liste. Sag nie, dass du etwas nicht sehen kannst. Wenn etwas fehlt (z. B. keine Noten), sag freundlich, dass in LYFEEL noch nichts eingetragen ist, und biete an, es sofort einzutragen: Der Nutzer kann dir alles in einem Satz sagen, z. B. Mathe 2, Deutsch 1 und Englisch 3. Gib dann passende note-Aktionen und einen oeffnen-Knopf mit. '
+'ref ist immer eine Kennung aus der Liste (E=Termin, A=Aufgabe, S=Schule, R=Erinnerung); erfinde keine Kennungen. '
+'Wenn der Nutzer nur etwas fragt oder plaudert, ist aktionen eine leere Liste. '
+'TAGESPLAN (Plan für heute oder für einen genannten Tag): ALLE Einträge an genau DIESEM einen Tag, jeder als typ termin mit uhrzeit und dauer, direkt hintereinander in den freien Zeiten (siehe Freie Zeiten heute), nie über bestehende Termine, bis spätestens 21:00. Mische Pflichten mit Freizeit, Hobbys, Pausen und Essen – nicht nur Lernen. '
+'WOCHENPLAN: über die nächsten 7 Tage verteilt. LERNPLAN: Lernzeiten auf die Tage vor der Prüfung verteilt, höchstens 1–2 pro Tag. '
+'Nennt der Nutzer eine Anzahl (z. B. 5 Sachen), lege genau so viele Einträge an. Sagt er „als Termin“ oder „trag das ein“, mach aus deinen zuletzt genannten Ideen termin-Aktionen am besprochenen Tag. '
+'Frag nicht erst nach, sondern schlag sofort konkrete Einträge vor – der Nutzer kann einzelne abwählen. Schreib in der antwort nur das, was auch wirklich in aktionen steht, und nenne kurz die Uhrzeiten. '
+'Wenn ein Foto dabei ist (z. B. Stundenplan, Arbeitsblatt, Einladung, Elternbrief), lies es und schlage passende Einträge vor. Bei einem Stundenplan: erkläre kurz, was du siehst, und lege nur Einträge an, wenn der Nutzer das möchte. '
+'Wichtig: Du änderst nichts selbst – der Nutzer bestätigt deine Vorschläge erst mit einem Knopf. Schreib also z. B. Ich schlage dir vor … und nie Ich habe eingetragen. Fehlt ein Datum, frag nach oder nimm das wahrscheinlichste. Halte die antwort kurz (höchstens 6 Sätze) und sag, was du vorschlägst.';
const kiUsed=()=>S.kiUse&&S.kiUse.d===iso(new Date())?S.kiUse.n:0;
let setupMode=false;const SETUP=' EINRICHTUNG LÄUFT: Du richtest LYFEEL gerade gemeinsam mit einem neuen Nutzer ein. Stelle immer nur EINE kurze Frage auf einmal, in dieser Reihenfolge: 1) Vorname und Alter, 2) NUR wenn der Nutzer jünger als 16 ist oder selbst sagt, dass er zur Schule geht: Klasse und Schulfächer – sonst überspringe die Schule komplett und frag nach Beruf oder Ausbildung, 3) feste Termine jede Woche (Training, Musikschule, Arbeit, Kurse – mit Tag und Uhrzeit), 4) anstehende Termine und Aufgaben (bei Schülern auch Tests oder Hausaufgaben), 5) Hobbys und was er gern in der Freizeit macht. Schlage nach jeder Antwort sofort passende Aktionen vor (profil, fach, neu mit wiederholung woechentlich). Wenn alles erledigt ist, sag fröhlich, dass LYFEEL fertig eingerichtet ist und was man jetzt machen kann.';
let full=false,K=null,busy=false,open_=false,hist=[],img=null,pend=null,refs={},rec=null,listening=false;
async function load(){if(K)return K;const [A,C,I]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-app-check.js'),import(V+'firebase-ai.js')]);
const app=A.getApps().find(a=>a.name==='lyfeel-ki')||A.initializeApp(CFG,'lyfeel-ki');
try{C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(SITE),isTokenAutoRefreshEnabled:true})}catch(e){}
K={I,ai:I.getAI(app,{backend:new I.GoogleAIBackend()})};return K}
async function ask(parts){const k=await load();let last;const n=kiUsed()+1;S.kiUse={d:iso(new Date()),n};save();
const start=Math.min(Math.floor((n-1)/10),MODELS.length-1);
for(const m of MODELS.slice(start)){try{const g=k.I.getGenerativeModel(k.ai,{model:m,systemInstruction:RULES,generationConfig:{responseMimeType:'application/json',maxOutputTokens:4000}});const r=await g.generateContent(parts);return r.response.text()}
catch(e){last=e;if(!/not found|404|no longer|not supported|unsupported|overload|503|unavailable|429|quota|exhausted|rate/i.test(String(e&&e.message)))break}}throw last}
const pad2=n=>String(n).padStart(2,'0');
const today=()=>{const n=new Date();return n.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' ('+iso(n)+'), '+pad2(n.getHours())+':'+pad2(n.getMinutes())+' Uhr'};
/* Kontext mit kurzen Kennungen – nur Termine, Aufgaben, Schule, Erinnerungen und Fächer */
function ctx(){refs={};const lim=new Date();lim.setDate(lim.getDate()+45);const L=iso(lim),T0=iso(new Date(Date.now()-864e5*3));const out=[];
const ev=(S.events||[]).filter(e=>e.d&&e.d>=T0&&e.d<=L).sort((a,b)=>(a.d+(a.time||'')).localeCompare(b.d+(b.time||''))).slice(0,60);
ev.forEach((e,i)=>{const r='E'+(i+1);refs[r]={k:'events',id:e.id};out.push(r+': Termin '+e.d+(e.time?' '+e.time:'')+' '+e.t)});
(S.tasks||[]).filter(t=>!t.done).slice(0,40).forEach((t,i)=>{const r='A'+(i+1);refs[r]={k:'tasks',id:t.id};out.push(r+': Aufgabe '+t.t+(t.d?' bis '+t.d:''))});
(S.school||[]).filter(x=>!x.done).slice(0,40).forEach((x,i)=>{const r='S'+(i+1);refs[r]={k:'school',id:x.id};out.push(r+': '+(x.k||'Hausaufgabe')+' '+(x.f||'')+' '+x.t+(x.d?' am '+x.d:''))});
(S.rem||[]).slice(0,30).forEach((x,i)=>{const r='R'+(i+1);refs[r]={k:'rem',id:x.id};out.push(r+': Erinnerung '+x.t+' '+(x.d||'')+' '+(x.time||''))});
const sub=((S.schoolProfile||{}).subjects||[]).join(', ');
const gr=(S.grades||[]);let gs=gr.length?' Eingetragene Noten: '+gr.slice(-40).map(g=>(g.subject||'?')+' '+g.grade+(g.title?' ('+g.title+')':'')+(g.weight&&g.weight!=1?' Gewicht '+g.weight:'')+(g.d?' am '+g.d:'')).join('; ')+'.':' Es sind noch keine Noten eingetragen.';if(!sub)gs+=' Es sind noch keine Fächer eingetragen.';if(gr.length){const by={};gr.forEach(g=>{const k=g.subject||'?';(by[k]=by[k]||[]).push(g)});gs+=' Notenschnitt pro Fach: '+Object.entries(by).map(([f,l])=>{const w=l.reduce((s,g)=>s+(g.weight||1),0);return f+' '+(l.reduce((s,g)=>s+g.grade*(g.weight||1),0)/w).toFixed(2)}).join(', ')+'.'}
return 'Jetzt ist '+today()+'.'+freeToday()+' Einträge: '+(out.length?out.join(' | '):'keine')+'.'+(sub?' Fächer: '+sub+'.':'')+gs}
function freeToday(){const d=iso(new Date()),n=new Date();let start=n.getHours()*60+n.getMinutes();start=Math.ceil((start+5)/30)*30;const END=21*60;if(start>=END)return ' Heute ist keine freie Zeit mehr bis 21 Uhr.';
const busy=[...(evsOn(d)||[]).filter(e=>e.time).map(e=>[+e.time.slice(0,2)*60+ +e.time.slice(3,5),e.dur||60]),...(S.tasks||[]).filter(t=>t.d===d&&t.time&&!t.done).map(t=>[+t.time.slice(0,2)*60+ +t.time.slice(3,5),t.dur||30])].map(([a,l])=>[a,a+l]).sort((x,y)=>x[0]-y[0]);
const free=[];let c=start;busy.forEach(([a,b])=>{if(b<=c)return;if(a>c)free.push([c,Math.min(a,END)]);c=Math.max(c,b)});if(c<END)free.push([c,END]);
const f=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');const L=free.filter(([a,b])=>b-a>=15);return L.length?' Freie Zeiten heute: '+L.map(([a,b])=>f(a)+'–'+f(b)).join(', ')+'.':' Heute ist keine freie Zeit mehr bis 21 Uhr.'}
function prompt(q){const h=hist.slice(-10).map(m=>(m.me?'Nutzer: ':'Feelix: ')+m.t).join(' | ');
const parts=[{text:ctx()+SPEC+(setupMode?SETUP:'')+(h?' Bisheriges Gespräch: '+h:'')+' Neue Nachricht: '+(q||'Schau dir das Foto an und hilf mir damit.')}];
if(img)parts.push({inlineData:{mimeType:img.type,data:img.data}});return parts}
function parse(t){t=String(t||'').trim().replace(/^```(json)?/i,'').replace(/```$/,'').trim();let o;try{o=JSON.parse(t)}catch(e){const a=t.indexOf('{'),b=t.lastIndexOf('}');o=a>=0?JSON.parse(t.slice(a,b+1)):{antwort:t}}
if(Array.isArray(o))o={antwort:'',aktionen:o};return {antwort:String(o.antwort||o.answer||''),aktionen:Array.isArray(o.aktionen)?o.aktionen:[]}}
function msg(x){console.warn('Feelix',x);const s=String(x&&x.message||x);if(/app.?check|appcheck|attest|recaptcha/i.test(s))return 'Der Schutz (App Check) hat die Anfrage blockiert. Feelix funktioniert nur auf lyfeel-26.web.app.';if(/429|quota|exhausted|rate/i.test(s))return 'Ich bin gerade total ausgelastet 😅 Versuch es in einer Minute nochmal.';if(/size|too large|payload/i.test(s))return 'Das Foto ist zu groß. Probier ein kleineres.';return 'Ups, da hat gerade etwas nicht geklappt. Versuch es gleich nochmal.'}
const GO={noten:['Noten eintragen','grade'],schule:['Schule öffnen','school'],kalender:['Kalender öffnen','cal'],aufgaben:['Aufgaben öffnen','tasks'],tagesplan:['Tagesplan öffnen','plan'],wetter:['Wetter öffnen','wetter'],familie:['Familie öffnen','fam'],fokus:['Fokus öffnen','focus'],erinnerungen:['Erinnerungen öffnen','rem']};
const T={termin:'Termin',aufgabe:'Aufgabe',schule:'Schule',erinnerung:'Erinnerung'};
const find=r=>{const x=refs[String(r||'').toUpperCase()];if(!x)return null;const l=S[x.k]||[];const it=l.find(z=>z.id===x.id);return it?{...x,it}:null};
function label(a){const f=find(a.ref);const nm=f?'„'+(f.it.t||'')+'“':'';
if(a.tun==='neu')return '＋ '+(T[a.typ]||'Aufgabe')+': '+(a.titel||'')+([a.fach,a.typ==='schule'?a.art:'',a.datum?nice(a.datum):'',a.uhrzeit].filter(Boolean).length?' · '+[a.fach,a.typ==='schule'?a.art:'',a.datum?nice(a.datum):'',a.uhrzeit].filter(Boolean).join(' · '):'');
if(a.tun==='verschieben')return '↪ Verschieben: '+nm+' auf '+(a.datum?nice(a.datum):'')+(a.uhrzeit?' '+a.uhrzeit:'');
if(a.tun==='loeschen')return '🗑 Löschen: '+nm;
if(a.tun==='erledigt')return '✓ Abhaken: '+nm;
if(a.tun==='umbenennen')return '✎ Umbenennen: '+nm+' → „'+(a.titel||'')+'“';
if(a.tun==='fach')return '📘 Fach anlegen: '+(a.name||'');
if(a.tun==='profil')return '👤 Profil: '+[a.name,a.klasse?'Klasse '+a.klasse:''].filter(Boolean).join(', ');
if(a.tun==='note')return '★ Note '+a.note+' in '+(a.fach||'')+(a.titel?' ('+a.titel+')':'')+((a.gewicht&&a.gewicht!=1)?' · Gewicht '+a.gewicht:'');
return ''}
const valid=a=>a&&a.tun!=='oeffnen'&&(a.tun==='neu'||a.tun==='note'||a.tun==='fach'||a.tun==='profil'?true:!!find(a.ref))&&(a.tun!=='note'||(Number(a.note)>=1&&Number(a.note)<=6))&&!!label(a);
function run(a){const d=/^\d{4}-\d\d-\d\d$/.test(a.datum||'')?a.datum:'',h=/^\d\d:\d\d$/.test(a.uhrzeit||'')?a.uhrzeit:'',t=String(a.titel||'').trim()||'Eintrag';
if(a.tun==='fach'){const f=String(a.name||'').trim();if(!f)return;S.schoolProfile=S.schoolProfile||{name:'',grade:'',subjects:[]};S.schoolProfile.subjects=S.schoolProfile.subjects||[];if(!S.schoolProfile.subjects.some(x=>x.toLowerCase()===f.toLowerCase()))S.schoolProfile.subjects.push(f);return}
if(a.tun==='profil'){if(a.name){S.home=S.home||{};S.home.name=String(a.name);S.schoolProfile=S.schoolProfile||{name:'',grade:'',subjects:[]};S.schoolProfile.name=String(a.name)}if(a.klasse){S.schoolProfile=S.schoolProfile||{name:'',grade:'',subjects:[]};S.schoolProfile.grade=String(a.klasse)}return}
const rep=/woch/i.test(a.wiederholung||'')?'weekly':/tag|tägl/i.test(a.wiederholung||'')?'daily':'none';
if(a.tun==='neu'){if(a.typ==='termin')S.events.push({id:uid(),t,d:d||iso(new Date()),time:h,dur:h?(Number(a.dauer)||60):0,c:'#2a5bd7',cal:'',repeat:rep});
else if(a.typ==='schule'){const f=String(a.fach||'').trim();S.school.push({id:uid(),f,t,k:a.art||'Hausaufgabe',d,done:false,note:''});const p=S.schoolProfile;if(f&&p&&p.subjects&&!p.subjects.some(x=>x.toLowerCase()===f.toLowerCase()))p.subjects.push(f)}
else if(a.typ==='erinnerung'){S.rem=S.rem||[];S.rem.push({id:uid(),t,d:d||iso(new Date()),time:h||'09:00',rep:'once',last:''})}
else S.tasks.push({id:uid(),t,d,p:2,done:false});return}
if(a.tun==='note'){S.grades=S.grades||[];const f=String(a.fach||'').trim()||'Allgemein';S.grades.push({id:uid(),subject:f,title:String(a.titel||'').trim(),grade:Number(a.note),d:d||iso(new Date()),weight:Number(a.gewicht)||1,kind:'Note'});const p=S.schoolProfile;if(p&&p.subjects&&!p.subjects.some(x=>x.toLowerCase()===f.toLowerCase()))p.subjects.push(f);return}
const f=find(a.ref);if(!f)return;const it=f.it;
if(a.tun==='loeschen'){S[f.k]=S[f.k].filter(z=>z.id!==it.id);return}
if(a.tun==='erledigt'){if(f.k==='tasks'||f.k==='school')it.done=true;else if(f.k==='rem')S.rem=S.rem.filter(z=>z.id!==it.id);return}
if(a.tun==='umbenennen'){if(a.titel)it.t=String(a.titel);return}
if(a.tun==='verschieben'){if(d)it.d=d;if(h&&(f.k==='events'||f.k==='rem'))it.time=h}}
/* Bild verkleinern und als Base64 merken */
function pick(file){if(!file)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const m=1400,s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',.85);img={type:'image/jpeg',data:u.split(',')[1],url:u};draw()};im.src=fr.result};fr.readAsDataURL(file)}
/* Spracheingabe */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let voice=false,talkMode=false,silT=null,finalTxt='';try{voice=localStorage.getItem('fxVoice')==='1'}catch(e){}
const SPK=`<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 9v6h4l5 4V5L8 9z'/><path d='M16.5 8.5a5 5 0 0 1 0 7'/><path d='M19 6a8.5 8.5 0 0 1 0 12'/></svg>`;
const inEl=()=>document.getElementById('fx-in');
function speak(t,force){if((!voice&&!force)||!('speechSynthesis' in window))return;try{const clean=String(t).replace(/\*\*/g,'').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/\s+/g,' ').trim().slice(0,1200);if(!clean)return;speechSynthesis.cancel();const parts=clean.match(/[^.!?:\n]+[.!?:]*/g)||[clean];const chunks=[];let cur='';parts.forEach(p=>{if((cur+p).length>170&&cur){chunks.push(cur);cur=p}else cur+=p});if(cur.trim())chunks.push(cur);
const v=speechSynthesis.getVoices().filter(x=>/^de/i.test(x.lang));const best=v.find(x=>/google|natural|neural|anna|petra|katja|conrad/i.test(x.name))||v[0];
window.__fxq=chunks.map((c,k)=>{const u=new SpeechSynthesisUtterance(c.trim());u.lang='de-DE';u.rate=1.02;if(best)u.voice=best;if(k===chunks.length-1)u.onend=()=>{if(talkMode&&open_&&!busy)setTimeout(()=>{if(!listening)mic(true)},300)};return u});
setTimeout(()=>{try{speechSynthesis.resume()}catch(e){}window.__fxq.forEach(u=>speechSynthesis.speak(u))},90)}catch(e){}}
let micOk=false;
function mic(auto){if(!SR){say('Dein Browser kann leider keine Spracheingabe. In Chrome, Edge oder Safari klappt es.');return}
if(listening&&rec){talkMode=false;rec.stop();return}
const md=navigator.mediaDevices;
if(md&&md.getUserMedia&&!micOk){md.getUserMedia({audio:true}).then(st=>{st.getTracks().forEach(t=>t.stop());micOk=true;micStart(auto)}).catch(e=>{talkMode=false;say(/NotFound|Devices/i.test(String(e&&e.name))?'Ich finde kein Mikrofon.':'Bitte erlaube das Mikrofon: Klick links neben der Adresse auf das Schloss und stell Mikrofon auf Erlauben. Danach tippe nochmal aufs Mikrofon.')});return}
micStart(auto)}
function micStart(auto){if(!SR){say('Dein Browser kann leider keine Spracheingabe. In Chrome, Edge oder Safari klappt es.');return}
if(listening&&rec){talkMode=false;rec.stop();return}try{speechSynthesis.cancel()}catch(e){}
rec=new SR();rec.lang='de-DE';rec.interimResults=true;rec.continuous=true;rec.maxAlternatives=1;finalTxt='';let sentOk=false;
const done=()=>{clearTimeout(silT);try{rec.stop()}catch(e){}};
rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)finalTxt+=(finalTxt?' ':'')+r[0].transcript.trim();else interim+=r[0].transcript}const el=inEl();if(el)el.value=(finalTxt+(interim?' '+interim:'')).trim();clearTimeout(silT);silT=setTimeout(done,finalTxt&&!interim?1300:2200)};
rec.onerror=ev=>{const m={'not-allowed':'Bitte erlaube das Mikrofon: Klick links neben der Adresse auf das Schloss und stell Mikrofon auf Erlauben.','service-not-allowed':'Bitte erlaube das Mikrofon in den Browser-Einstellungen.','no-speech':'Ich habe nichts gehört. Tipp nochmal aufs Mikrofon und sprich los.','audio-capture':'Ich finde kein Mikrofon.','network':'Für die Spracheingabe braucht dein Browser Internet.','language-not-supported':'Deutsche Spracheingabe wird von deinem Browser nicht unterstützt.'}[ev.error];if(m)say(m);talkMode=false};
rec.onend=()=>{listening=false;clearTimeout(silT);draw();const el=inEl();const v=(el&&el.value||'').trim();if(v&&!sentOk){sentOk=true;send()}};
listening=true;talkMode=talkMode||!!auto||voice;draw();try{rec.start()}catch(e){listening=false;draw()}}
function say(t){hist.push({me:false,t});draw()}
async function send(){if(busy)return;const inp=document.getElementById('fx-in');const q=((inp&&inp.value)||'').trim();if(!q&&!img)return;
hist.push({me:true,t:q||'(Foto)',img:img&&img.url});if(inp)inp.value='';busy=true;pend=null;draw();
try{const r=parse(await ask(prompt(q)));img=null;const go=r.aktionen.filter(a=>a&&a.tun==='oeffnen'&&GO[a.ziel]).map(a=>a.ziel).filter((z,i,l)=>l.indexOf(z)===i);const ok=r.aktionen.filter(valid);const txt=r.antwort||(ok.length?'Hier ist mein Vorschlag:':'Hmm, dazu fällt mir gerade nichts ein.');hist.push({me:false,t:txt,go});speak(txt);if(ok.length)pend=ok.map(a=>({...a,on:true}))}
catch(x){hist.push({me:false,t:msg(x),err:true})}busy=false;draw()}
const FACE=`<svg viewBox='0 0 40 40' aria-hidden='true'><defs><radialGradient id='fxg' cx='.35' cy='.3' r='.85'><stop offset='0' stop-color='#c4b5fd'/><stop offset='.45' stop-color='#7c3aed'/><stop offset='1' stop-color='#312e81'/></radialGradient><radialGradient id='fxh' cx='.35' cy='.22' r='.45'><stop offset='0' stop-color='#fff' stop-opacity='.55'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient></defs><circle cx='20' cy='20' r='18' fill='url(#fxg)'/><circle cx='20' cy='20' r='18' fill='url(#fxh)'/><g class='fxeyes'><rect class='fxe' x='13.2' y='15.5' width='4' height='8' rx='2' fill='#fff'/><rect class='fxe' x='22.8' y='15.5' width='4' height='8' rx='2' fill='#fff'/></g></svg>`;
const pupil=()=>{const p=typeof S!=="undefined"&&S&&S.schoolProfile;return !!(p&&((p.subjects&&p.subjects.length)||p.grade))};
const IDEAS_ALL=[['📅','Was steht diese Woche an?'],['🗓','Mach mir einen Wochenplan'],['📚','Mach mir einen Lernplan für meine nächste Arbeit'],['✅','Welche Aufgaben sind am dringendsten?'],['🧮','Wie stehe ich in meinen Fächern?'],['💡','Gib mir einen Lerntipp']];
const ideas=()=>IDEAS_ALL.filter((x,i)=>pupil()||![2,4,5].includes(i));
/* Was ist neu – Feelix zeigt neue Funktionen einmal von selbst und jederzeit über „Was ist neu?“ */
const NEWS_V='2026-12-16';
const NEWS='✨ **Das ist neu in LYFEEL:**\n\n🗓 **Neuer Termin wie bei Google:** Tippe im Kalender auf Plus und Termin. Es erscheint direkt ein Zeitblock, den du mit den Punkten aufziehen und verschieben kannst. Unten gibst du Titel und Zeit ein. „Zeitraum wählen“ gibt es nicht mehr.\n\n🧹 **Übersichtlicher:** Leere Karten auf der Startseite sind jetzt kleiner.\n\n🎤 **Sprechen und Vorlesen** wurden verbessert, und Schul-Vorschläge erscheinen nur noch, wenn du einen Schulbereich hast.\n\n🎨 **Neuer Feinschliff:** Alle Knöpfe und Eingabefelder sehen jetzt überall gleich aus, leere Seiten haben ein schönes Symbol, und beim Wechseln gleitet alles weich herein.\n\n📱 **Handy und Tablet:** Mehr, Familie, Termine und Fenster passen jetzt viel besser auf kleine Bildschirme.\n\n🧩 **Neue Widgets:** Auf der Startseite gibt es jetzt Wetter, Frag Feelix, Countdown, Familie heute, Familientermine, Ämtchen und die Einkaufsliste. Tippe oben auf den Stift und dann auf + Widget.\n\n➕ **Plus-Knopf:** In Familie und im Kalender findest du hinter dem + alles zum Neu-Anlegen und alle Bereiche.\n\n🗓 **Kalender-Ansichten:** Tag, 3 Tage, Woche, Monat und Jahr stehen immer in einer Zeile.\n\n🖥 **Feelix im Vollbild:** Wenn du mich unter „Mehr“ öffnest, bin ich groß.\n\n🤖 **Einrichtung mit Feelix:** Neue Nutzer können LYFEEL einfach im Gespräch mit mir einrichten.';
function showNews(){open_=true;hist.push({me:false,t:NEWS});pend=null;try{S.fxNews=NEWS_V;save()}catch(e){}draw();setTimeout(()=>{const l=document.getElementById('fx-log');if(l)l.scrollTop=0},50)}
let newsTry=0;const newsTimer=setInterval(()=>{newsTry++;if(newsTry>40){clearInterval(newsTimer);return}if(typeof S==='undefined'||!S)return;if(S.fxNews===NEWS_V){clearInterval(newsTimer);return}const d=document.getElementById('dlg');if(document.getElementById('gate')||(d&&d.open)||open_)return;clearInterval(newsTimer);showNews()},3000);
const fmt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
function draw(){let el=document.getElementById('fx');if(!el){el=document.createElement('div');el.id='fx';document.body.appendChild(el)}
let fab=document.getElementById('fx-fab');if(!fab){fab=document.createElement('button');fab.id='fx-fab';fab.setAttribute('aria-label','Feelix öffnen');fab.dataset.act='fx-toggle';fab.innerHTML=FACE;document.body.appendChild(fab)}
fab.classList.toggle('hide',open_||!!(S.set&&S.set.fxFab==='off')||!!document.getElementById('gate'));document.documentElement.classList.toggle('fx-open',open_);
el.className=open_?(full?'on full':'on'):'';if(!open_){el.innerHTML='';return}
const keep=(document.getElementById('fx-in')||{}).value||'';
el.innerHTML=`<div class='fx-back' data-act='fx-toggle'></div><section class='fx-sheet' role='dialog' aria-label='Feelix'><header class='fx-top'><span class='fx-face'>${FACE}</span><div><b>Feelix</b><small>${busy?'denkt nach …':listening?'hört zu …':'dein KI-Helfer'}</small></div><button class='fx-x ${voice?'on':''}' data-act='fx-voice' title='${voice?'Vorlesen aus':'Antworten vorlesen'}' aria-label='Vorlesen'>${SPK}</button><button class='fx-x' data-act='fx-clear' title='Neues Gespräch'>↺</button><button class='fx-x' data-act='fx-toggle' aria-label='Schließen'>×</button></header>`
+`<div class='fx-log' id='fx-log'>`+(hist.length?'':`<div class='fx-hi'><span class='fx-big'>${FACE}</span><b>Hey, ich bin Feelix!</b><p>Sag mir einfach, was du brauchst – ich trage ein, verschiebe, hake ab, mache Pläne und lese Fotos von Stundenplänen oder Arbeitsblättern.</p></div><div class='fx-ideas'><button data-act='fx-news'>✨ Was ist neu?</button>${ideas().map(([i,t])=>`<button data-act='fx-idea' data-t='${esc(t)}'>${i} ${esc(t)}</button>`).join('')}</div>`)
+hist.map(m=>`<div class='fx-m ${m.me?'me':''} ${m.err?'err':''}'>${m.img?`<img src='${m.img}' alt=''>`:''}${fmt(m.t)}${m.go&&m.go.length?`<span class='fx-go'>${m.go.map(z=>`<button data-act='fx-go' data-z='${z}'>${GO[z][0]} ›</button>`).join('')}</span>`:''}</div>`).join('')
+(busy?`<div class='fx-m fx-dots'><i></i><i></i><i></i></div>`:'')
+(pend?`<div class='fx-plan'><b>Feelix schlägt vor:</b>${pend.map((a,i)=>`<label class='fx-act'><input type='checkbox' data-act='fx-chk' data-i='${i}' ${a.on?'checked':''}><span>${esc(label(a))}</span></label>`).join('')}<div class='fx-btns'><button data-act='fx-no'>Verwerfen</button><button class='pri' data-act='fx-do'>Ausführen (${pend.filter(a=>a.on).length})</button></div></div>`:'')+`</div>`
+(img?`<div class='fx-img'><img src='${img.url}' alt='Foto'><span>Foto angehängt</span><button data-act='fx-noimg'>×</button></div>`:'')
+`<div class='fx-bar'><button class='fx-ic' data-act='fx-photo' title='Foto' aria-label='Foto hinzufügen'>📷</button><input id='fx-in' placeholder='${listening?'Ich höre zu …':'Schreib Feelix …'}' autocomplete='off' enterkeyhint='send'><button class='fx-ic ${listening?'rec':''}' data-act='fx-mic' title='Sprechen' aria-label='Sprechen'>🎤</button><button class='fx-send' data-act='fx-send' aria-label='Senden'>➤</button></div>`
+(setupMode?`<p class='fx-note'><b>Einrichtung mit Feelix</b> · Wenn du fertig bist, tippe oben auf ×.</p>`:'')+`<p class='fx-note'>Feelix nutzt Google Gemini. KI kann Fehler machen – prüfe wichtige Dinge. Keine Adressen, Telefonnummern oder Passwörter eingeben. Heute ${kiUsed()} Nachrichten.</p><input type='file' id='fx-file' accept='image/*' hidden></section>`;
const i=document.getElementById('fx-in');i.value=keep;const lg=document.getElementById('fx-log');lg.scrollTop=lg.scrollHeight;
document.getElementById('fx-file').onchange=e=>pick(e.target.files[0]);if(!busy&&!listening&&matchMedia('(pointer:fine)').matches)i.focus()}
window.lyFeelix={setup:()=>{setupMode=true;full=true;open_=true;hist=[{me:false,t:'Hallo, ich bin Feelix! 👋 Ich richte LYFEEL jetzt mit dir ein – du kannst einfach schreiben oder aufs Mikrofon tippen. Wie heißt du und in welche Klasse gehst du?'}];pend=null;draw()},open:t=>{open_=true;draw();if(t){const i=document.getElementById('fx-in');if(i){i.value=t;send()}}},draw};
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act^='fx-']`);if(!b)return;const a=b.dataset.act;
if(a==='fx-chk'){pend[+b.dataset.i].on=b.checked;const p=document.querySelector(`[data-act='fx-do']`);if(p)p.textContent='Ausführen ('+pend.filter(x=>x.on).length+')';return}
e.preventDefault();
if(a==='fx-toggle'){open_=!open_;if(!open_){full=false;setupMode=false}draw()}
else if(a==='fx-full'){open_=true;full=true;draw()}
else if(a==='fx-clear'){hist=[];pend=null;img=null;draw()}
else if(a==='fx-send')send();
else if(a==='fx-idea'){const i=document.getElementById('fx-in');i.value=b.dataset.t;send()}
else if(a==='fx-news')showNews();
else if(a==='fx-photo')document.getElementById('fx-file').click();
else if(a==='fx-noimg'){img=null;draw()}
else if(a==='fx-mic'){talkMode=false;mic()}
else if(a==='fx-voice'){voice=!voice;try{localStorage.setItem('fxVoice',voice?'1':'0')}catch(x){}if(!voice)try{speechSynthesis.cancel()}catch(x){}if(voice)speak('Okay, ich lese dir meine Antworten jetzt vor.',true);draw()}
else if(a==='fx-go'){const g=GO[b.dataset.z];if(!g)return;open_=false;full=false;draw();if(g[1]==='fam-star'){const x=document.createElement('button');x.dataset.act='fm-tab';x.dataset.t='star';x.style.display='none';document.body.appendChild(x);x.click();x.remove()}else if(g[1]==='grade'){view='school';render();const x=document.createElement('button');x.dataset.act='z-school-grade';x.style.display='none';document.body.appendChild(x);x.click();x.remove()}else{view=g[1];render()}}
else if(a==='fx-no'){pend=null;hist.push({me:false,t:'Okay, nichts geändert 👍'});draw()}
else if(a==='fx-do'){const l=(pend||[]).filter(x=>x.on);l.forEach(x=>{try{run(x)}catch(err){console.warn(err)}});save();pend=null;hist.push({me:false,t:l.length?'Erledigt! '+l.length+(l.length===1?' Änderung':' Änderungen')+' gemacht ✨':'Okay, nichts geändert.'});draw();try{render()}catch(err){}}});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='fx-in'&&e.key==='Enter'){e.preventDefault();send()}if(e.key==='Escape'&&open_){open_=false;full=false;draw()}});
/* Assistent-Seite: großer Feelix-Einstieg oben */
const a0=views.ai;views.ai=()=>{let h=a0();const card=`<button class='fx-card' data-act='fx-toggle'><span class='fx-face'>${FACE}</span><span><b>Mit Feelix sprechen</b><small>Eintragen, verschieben, Pläne, Fotos, Sprache</small></span><span class='more-arrow'>›</span></button>`;const i=h.indexOf('</h1>');return i>=0?h.slice(0,i+5)+card+h.slice(i+5):card+h};
const r0=render;render=function(){r0.apply(this,arguments);draw()};
const st=document.createElement('style');st.textContent=`
#fx-fab{position:fixed;right:18px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:60;width:54px;height:54px;border-radius:50%;border:0;padding:0;background:none;box-shadow:0 8px 28px rgba(124,58,237,.55),0 0 0 1px rgba(255,255,255,.12);cursor:pointer;transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .2s,box-shadow .3s;animation:fxbob 4s ease-in-out infinite}
#fx-fab:hover{transform:scale(1.08);box-shadow:0 10px 36px rgba(124,58,237,.75),0 0 0 1px rgba(255,255,255,.2)}#fx-fab:active{transform:scale(.92)}#fx-fab.hide{opacity:0;pointer-events:none;transform:scale(.6)}#fx-fab svg{width:100%;height:100%;display:block}
g.fxeyes{transition:transform .12s ease-out}.fx-go{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.fx-go button{border:0;background:var(--accent,#7c3aed);color:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}.fx-x.on{background:var(--accent,#7c3aed);color:#fff;border-color:transparent}.fx-x svg{vertical-align:middle}.fxe{transform-box:fill-box;transform-origin:center;animation:fxblink 5s infinite}@keyframes fxblink{0%,44%,50%,100%{transform:scaleY(1)}47%{transform:scaleY(.12)}}
@keyframes fxbob{0%,100%{translate:0 0}50%{translate:0 -4px}}
#fx.on{position:fixed;inset:0;z-index:200}.fx-back{position:absolute;inset:0;background:rgba(5,6,20,.45);backdrop-filter:blur(3px);animation:fxfade .25s}
.fx-sheet{position:absolute;right:max(12px,calc(50% - 320px));left:max(12px,calc(50% - 320px));bottom:12px;top:max(12px,8vh);display:flex;flex-direction:column;border-radius:28px;background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:blur(30px) saturate(170%);-webkit-backdrop-filter:blur(30px) saturate(170%);border:1px solid var(--line);box-shadow:0 30px 80px rgba(0,0,0,.45);overflow:hidden;animation:fxup .45s cubic-bezier(.2,1.2,.3,1)}
@media(min-width:900px){.fx-sheet{left:auto;right:24px;width:420px;top:24px;bottom:24px}}
@keyframes fxup{from{transform:translateY(40px) scale(.96);opacity:0}}@keyframes fxfade{from{opacity:0}}
.fx-top{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;border-bottom:1px solid var(--line)}.fx-top div{flex:1;display:grid}.fx-top small{color:var(--mut);font-size:12px}
.fx-face{width:38px;height:38px;flex:none;display:inline-block}.fx-face svg,.fx-big svg{width:100%;height:100%}
.fx-x{background:var(--soft);border:1px solid var(--line);color:var(--fg);width:34px;height:34px;border-radius:50%;font-size:18px;cursor:pointer}
.fx-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px}
.fx-hi{text-align:center;padding:10px 6px}.fx-big{width:84px;height:84px;display:block;margin:4px auto 8px;animation:fxbob 3s ease-in-out infinite}.fx-hi p{color:var(--mut);font-size:14px;margin:6px 0 0}
.fx-ideas{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}.fx-ideas button{border:1px solid var(--line);background:var(--soft);color:var(--fg);border-radius:999px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer}
.fx-m{align-self:flex-start;max-width:86%;padding:10px 14px;border-radius:20px 20px 20px 6px;background:var(--soft);border:1px solid var(--line);line-height:1.45;animation:fxfade .3s}
.fx-m.me{align-self:flex-end;border-radius:20px 20px 6px 20px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;border:0}.fx-m.err{border-color:#f87171}
.fx-m img{display:block;max-width:180px;border-radius:12px;margin-bottom:6px}
.fx-dots{display:flex;gap:5px}.fx-dots i{width:7px;height:7px;border-radius:50%;background:var(--mut);animation:fxdot 1s infinite}.fx-dots i:nth-child(2){animation-delay:.15s}.fx-dots i:nth-child(3){animation-delay:.3s}
@keyframes fxdot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
.fx-plan{border:1px solid color-mix(in srgb,var(--accent,#7c3aed) 50%,transparent);background:color-mix(in srgb,var(--accent,#7c3aed) 10%,transparent);border-radius:18px;padding:12px;display:grid;gap:6px}
.fx-act{display:flex!important;gap:10px;align-items:flex-start;font-size:14px;margin:0!important;cursor:pointer}.fx-act input{width:18px!important;height:18px;flex:none;display:inline-block!important;margin:2px 0 0!important;padding:0!important;accent-color:#7c3aed}
#fx-file,#ix-file{display:none!important}
.fx-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}.fx-btns button,.fx-img button{border:1px solid var(--line);background:var(--soft);color:var(--fg);border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer}.fx-btns .pri{background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;border:0}
.fx-img{display:flex;align-items:center;gap:10px;padding:8px 14px;border-top:1px solid var(--line)}.fx-img img{width:44px;height:44px;object-fit:cover;border-radius:10px}.fx-img span{flex:1;font-size:13px;color:var(--mut)}
.fx-bar{display:flex;gap:6px;align-items:center;padding:10px 12px 4px;border-top:1px solid var(--line)}.fx-bar input{flex:1;margin:0;border-radius:999px}
.fx-ic,.fx-send{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--soft);font-size:17px;cursor:pointer;color:var(--fg)}
.fx-send{background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;border:0}.fx-ic.rec{background:#ef4444;color:#fff;animation:fxpulse 1s infinite}
@keyframes fxpulse{0%{box-shadow:0 0 0 0 rgba(239,68,68,.6)}100%{box-shadow:0 0 0 14px rgba(239,68,68,0)}}
.fx-note{font-size:11px;color:var(--mut);text-align:center;margin:4px 12px 10px}
.fx-card{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;margin:6px 0 14px;border-radius:20px;border:1px solid var(--line);background:linear-gradient(135deg,color-mix(in srgb,#7c3aed 22%,transparent),color-mix(in srgb,#22d3ee 14%,transparent));color:var(--fg);font:inherit;cursor:pointer}
.fx-card>span:nth-child(2){flex:1;display:grid}.fx-card small{color:var(--mut)}
#fx.full .fx-sheet{inset:0!important;left:0!important;right:0!important;top:0!important;bottom:0!important;width:auto!important;border-radius:0!important;border:0!important;animation:fxfade .3s}#fx.full .fx-log,#fx.full .fx-bar,#fx.full .fx-note,#fx.full .fx-img{width:100%;max-width:860px;margin-left:auto;margin-right:auto;box-sizing:border-box}#fx.full .fx-top{padding:18px max(18px,calc(50% - 430px))}#fx.full .fx-m{font-size:16px}#fx.full .fx-big{width:120px;height:120px}
html.fx-open body{overflow:hidden}
.fx-setupbtn{display:flex;align-items:center;gap:12px;width:100%;margin:16px 0 4px;padding:14px 16px;border-radius:20px;border:1px solid color-mix(in srgb,#7c3aed 50%,transparent);background:linear-gradient(135deg,color-mix(in srgb,#7c3aed 24%,transparent),color-mix(in srgb,#22d3ee 14%,transparent));color:var(--fg);font:inherit;text-align:left;cursor:pointer}.fx-setupbtn>span:last-child{display:grid}.fx-setupbtn small{color:var(--mut)}`;document.head.appendChild(st);
setTimeout(()=>{try{render()}catch(e){draw()}},300);
/* Einrichtung: Knopf „Mit Feelix einrichten“ im Start-Assistenten */
new MutationObserver(()=>{const d=document.getElementById('dlg');if(!d||!d.querySelector('.ob')||d.querySelector('.fx-setupbtn'))return;const w=d.querySelector('.setup-welcome')||(d.querySelector('.ob h2')&&/willkommen|hallo|hi/i.test(d.querySelector('.ob h2').textContent)?d.querySelector('.ob h2').parentElement:null);if(!w)return;const b=document.createElement('button');b.className='fx-setupbtn';b.type='button';b.innerHTML=`<span class='fx-face'>${FACE}</span><span><b>Mit Feelix einrichten</b><small>Einfach erzählen statt klicken – Feelix trägt alles ein</small></span>`;b.onclick=()=>{S.onb=true;save();d.close();window.lyFeelix.setup()};w.appendChild(b)}).observe(document.getElementById('dlg'),{childList:true,subtree:true});
/* Augen schauen zur Maus */
let mx=null,my=null,eyeRaf=0;const look=()=>{eyeRaf=0;document.querySelectorAll('.fxeyes').forEach(g=>{const s=g.ownerSVGElement;if(!s)return;const r=s.getBoundingClientRect();if(!r.width)return;const cx=r.left+r.width/2,cy=r.top+r.height/2,dx=mx-cx,dy=my-cy,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/90);g.style.transform='translate('+(dx/d*5.2*k).toFixed(2)+'px,'+(dy/d*4.6*k).toFixed(2)+'px)'})};
document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!eyeRaf)eyeRaf=requestAnimationFrame(look)},{passive:true});
new MutationObserver(()=>{const f=document.getElementById('fx-fab');if(f)f.classList.toggle('hide',open_||!!(S.set&&S.set.fxFab==='off')||!!document.getElementById('gate'))}).observe(document.body,{childList:true});
})();
