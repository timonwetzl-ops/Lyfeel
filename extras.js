/* LYFEEL – Extras: Noten-Rechner mit Zeugnis-Prognose, Statistiken, Wetter auf Home,
   Kalender verbinden (.ics importieren und exportieren), als App installieren (PWA). */
(()=>{
const T0=()=>iso(new Date());
const G=()=>S.grades||(S.grades=[]);
const subs=()=>{const a=((S.schoolProfile||{}).subjects||[]).slice();G().forEach(g=>{if(g.subject&&!a.some(x=>x.toLowerCase()===g.subject.toLowerCase()))a.push(g.subject)});return a};
const avg=l=>{const w=l.reduce((s,g)=>s+(Number(g.weight)||1),0);return w?l.reduce((s,g)=>s+Number(g.grade)*(Number(g.weight)||1),0)/w:null};
const f2=n=>n==null?'–':n.toFixed(2).replace('.',',');
const zeug=n=>n==null?'–':String(Math.min(6,Math.max(1,Math.round(n-0.0001))));
const col=n=>n==null?'var(--mut)':n<=1.5?'#22c55e':n<=2.5?'#84cc16':n<=3.5?'#eab308':n<=4.5?'#f97316':'#ef4444';
const bySub=s=>G().filter(g=>(g.subject||'').toLowerCase()===s.toLowerCase());
let gSel='',gTarget=2,gW=1;
/* ---------- Noten-Rechner ---------- */
views.grades=()=>{const ss=subs();if(!gSel||!ss.includes(gSel))gSel=ss[0]||'';
const all=ss.map(s=>({s,a:avg(bySub(s)),n:bySub(s).length})).filter(x=>x.n);
const ges=all.length?all.reduce((t,x)=>t+x.a,0)/all.length:null;
let h=back('Noten-Rechner')+`<p class='sub'>Dein Schnitt, deine Zeugnis-Prognose und was du noch brauchst.</p>`;
h+=`<div class='gx-hero'><div><small>Gesamtschnitt</small><b style='color:${col(ges)}'>${f2(ges)}</b></div><div><small>Fächer mit Noten</small><b>${all.length}</b></div><div><small>Noten</small><b>${G().length}</b></div></div>`;
h+=`<button class='add pri' data-act='z-school-grade'>＋ Note eintragen</button> <button class='add' data-act='gx-ask'>Feelix fragen</button>`;
h+=`<h2>Zeugnis-Prognose</h2>`+(all.length?`<div class='gx-list'>`+all.map(x=>`<div class='gx-row'><b>${esc(x.s)}</b><span class='gx-bar'><i style='width:${Math.max(6,(6-x.a)/5*100)}%;background:${col(x.a)}'></i></span><span class='gx-avg'>${f2(x.a)}</span><span class='gx-z' style='background:${col(x.a)}'>${zeug(x.a)}</span></div>`).join('')+`</div><p class='sub' style='font-size:12px'>Gewichteter Schnitt pro Fach, gerundet zur Zeugnisnote. Die echte Zeugnisnote legt die Lehrkraft fest.</p>`:`<p class='empty'>Noch keine Noten. Trag welche ein, dann siehst du hier deine Prognose.</p>`);
if(ss.length){const l=bySub(gSel),sum=l.reduce((s,g)=>s+Number(g.grade)*(Number(g.weight)||1),0),W=l.reduce((s,g)=>s+(Number(g.weight)||1),0);
const need=(gTarget*(W+gW)-sum)/gW;let res;
if(!l.length)res=`Du hast in ${esc(gSel)} noch keine Note. Mit einer ${f2(gTarget)} wärst du genau bei deinem Ziel.`;
else if(need<1)res=`Ziel ${f2(gTarget)} ist mit einer Note leider nicht mehr erreichbar – selbst eine 1 bringt dich nur auf ${f2((sum+gW)/(W+gW))}. Mehrere gute Noten helfen!`;
else if(need>6)res=`Entspannt! Selbst mit einer 6 bleibst du bei ${f2((sum+6*gW)/(W+gW))} – dein Ziel schaffst du sicher.`;
else res=`Du brauchst mindestens eine <b style='color:${col(need)}'>${f2(Math.floor(need*100)/100)}</b> in der nächsten Note, um in ${esc(gSel)} auf ${f2(gTarget)} zu kommen.`;
h+=`<h2>Was brauche ich noch?</h2><div class='gx-calc'><label>Fach<select id='gx-s'>${ss.map(s=>`<option ${s===gSel?'selected':''}>${esc(s)}</option>`).join('')}</select></label><label>Mein Ziel-Schnitt<input id='gx-t' type='number' min='1' max='6' step='0.1' value='${gTarget}'></label><label>Gewicht der nächsten Note<select id='gx-w'>${[[0.5,'halb'],[1,'normal'],[2,'doppelt (z. B. Klassenarbeit)'],[3,'dreifach']].map(([v,n])=>`<option value='${v}' ${v==gW?'selected':''}>${n}</option>`).join('')}</select></label><p class='gx-res'>${res}</p></div>`;
h+=`<h2>Noten in ${esc(gSel)}</h2>`+(l.length?l.slice().sort((a,b)=>(b.d||'').localeCompare(a.d||'')).map(g=>`<div class='row'><div><b>${esc(g.title||'Note')}</b><small>${g.d?nice(g.d):''}${(g.weight&&g.weight!=1)?' · Gewicht '+g.weight:''}</small></div><span class='gx-z' style='background:${col(g.grade)}'>${g.grade}</span><button class='x' aria-label='Löschen' data-act='z-grade-del' data-id='${g.id}'>×</button></div>`).join(''):`<p class='empty'>Keine Noten in diesem Fach.</p>`)}
else h+=`<p class='empty'>Leg zuerst unter Schule deine Fächer an.</p>`;
return h};
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if(id==='gx-s'){gSel=e.target.value;render()}else if(id==='gx-t'){const v=Number(String(e.target.value).replace(',','.'));if(v>=1&&v<=6){gTarget=v;render()}}else if(id==='gx-w'){gW=Number(e.target.value)||1;render()}});
/* ---------- Statistiken ---------- */
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
views.stats=()=>{const t=new Date(),days=[...Array(7)].map((_,i)=>addD(t,i-6)),fo=S.focus||[];
const fmin=d=>fo.filter(x=>x.d===iso(d)).reduce((s,x)=>s+(x.min||0),0),fm=days.map(fmin),fmax=Math.max(30,...fm);
const tk=S.tasks||[],sc=S.school||[],dn=tk.filter(x=>x.done).length,sdn=sc.filter(x=>x.done).length;
const m0=iso(new Date(t.getFullYear(),t.getMonth(),1)),m1=iso(new Date(t.getFullYear(),t.getMonth()+1,0));
const evm=(S.events||[]).filter(e=>e.d>=m0&&e.d<=m1).length;
const wk=fm.reduce((a,b)=>a+b,0),tot=fo.reduce((s,x)=>s+(x.min||0),0);
let streak=0;for(let i=0;i<365;i++){if(fmin(addD(t,-i))>0)streak++;else if(i>0)break}
const card=(n,l,c)=>`<div class='st-c'><b${c?` style='color:${c}'`:''}>${n}</b><small>${l}</small></div>`;
let h=back('Statistiken')+`<p class='sub'>Deine Woche in Zahlen.</p><div class='st-g'>`+card(dn,'Aufgaben erledigt','#22c55e')+card(tk.length-dn,'Aufgaben offen')+card(sdn,'Schulsachen erledigt','#22c55e')+card(sc.length-sdn,'Schulsachen offen')+card(evm,'Termine diesen Monat')+card(streak+(streak===1?' Tag':' Tage'),'Fokus-Serie','#f97316')+`</div>`;
h+=`<h2>Fokus der letzten 7 Tage · ${wk} Min.</h2><div class='st-bars'>`+days.map((d,i)=>`<div><span style='height:${Math.round(fm[i]/fmax*100)}%'><em>${fm[i]||''}</em></span><small>${d.toLocaleDateString('de-DE',{weekday:'short'})}</small></div>`).join('')+`</div><p class='sub' style='font-size:12px'>Insgesamt ${Math.round(tot/60*10)/10} Stunden Fokus.</p>`;
const g=G().slice().filter(x=>x.d).sort((a,b)=>a.d.localeCompare(b.d));
if(g.length>1){const W=320,H=120,pts=g.map((x,i)=>{const run=avg(g.slice(0,i+1));return [10+i*(W-20)/(g.length-1),10+(run-1)/5*(H-20)]});
h+=`<h2>Notenverlauf (Schnitt)</h2><svg class='st-line' viewBox='0 0 ${W} ${H}'>${[1,2,3,4,5,6].map(n=>`<line x1='0' x2='${W}' y1='${10+(n-1)/5*(H-20)}' y2='${10+(n-1)/5*(H-20)}' stroke='currentColor' opacity='.12'/><text x='2' y='${8+(n-1)/5*(H-20)}' font-size='8' fill='currentColor' opacity='.5'>${n}</text>`).join('')}<polyline fill='none' stroke='var(--accent,#7c3aed)' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' points='${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}'/>${pts.map(p=>`<circle cx='${p[0].toFixed(1)}' cy='${p[1].toFixed(1)}' r='3' fill='var(--accent,#7c3aed)'/>`).join('')}</svg><p class='sub' style='font-size:12px'>Oben = besser. Aktueller Schnitt aller Noten: ${f2(avg(g))}</p>`}
const ks={};sc.forEach(x=>{const k=x.f||'Ohne Fach';ks[k]=(ks[k]||0)+1});const ke=Object.entries(ks).sort((a,b)=>b[1]-a[1]).slice(0,6),km=Math.max(1,...ke.map(x=>x[1]));
if(ke.length)h+=`<h2>Schulsachen nach Fach</h2>`+ke.map(([k,n])=>`<div class='gx-row'><b>${esc(k)}</b><span class='gx-bar'><i style='width:${n/km*100}%;background:var(--accent,#7c3aed)'></i></span><span class='gx-avg'>${n}</span></div>`).join('');
return h};
/* ---------- Wetter auf Home (Open-Meteo, ohne Schlüssel) ---------- */
const WMO={0:['☀️','Sonnig'],1:['🌤','Meist sonnig'],2:['⛅','Teils bewölkt'],3:['☁️','Bewölkt'],45:['🌫','Nebel'],48:['🌫','Nebel'],51:['🌦','Niesel'],53:['🌦','Niesel'],55:['🌦','Niesel'],56:['🌧','Eisregen'],57:['🌧','Eisregen'],61:['🌧','Regen'],63:['🌧','Regen'],65:['🌧','Starker Regen'],66:['🌧','Eisregen'],67:['🌧','Eisregen'],71:['🌨','Schnee'],73:['🌨','Schnee'],75:['❄️','Viel Schnee'],77:['🌨','Schneegriesel'],80:['🌦','Schauer'],81:['🌦','Schauer'],82:['⛈','Starke Schauer'],85:['🌨','Schneeschauer'],86:['🌨','Schneeschauer'],95:['⛈','Gewitter'],96:['⛈','Gewitter'],99:['⛈','Gewitter']};
const wm=c=>WMO[c]||['🌡',''];let WX=null,wxAt=0,wxBusy=false;
const wxSet=()=>(S.set||{}).wx;
async function wxLoad(){const w=wxSet();if(!w||!w.lat||wxBusy)return;if(WX&&Date.now()-wxAt<18e5&&WX.key===w.lat+','+w.lon)return;wxBusy=true;
try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${w.lat}&longitude=${w.lon}&current=temperature_2m,weather_code,apparent_temperature,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=4`);const j=await r.json();WX={...j,key:w.lat+','+w.lon};wxAt=Date.now()}catch(e){WX={err:1,key:''}}wxBusy=false;wxPaint()}
function wxHtml(){const w=wxSet();if(!w)return `<button class='wx wx-set' data-act='wx-cfg'><span>🌤</span><span><b>Wetter anzeigen</b><small>Ort festlegen</small></span><span class='more-arrow'>›</span></button>`;if(w.off)return '';
if(!WX||!WX.current)return `<div class='wx'><span>🌡</span><span><b>${esc(w.name||'Wetter')}</b><small>${WX&&WX.err?'Wetter gerade nicht erreichbar':'Lädt …'}</small></span></div>`;
const c=WX.current,d=WX.daily,[i,n]=wm(c.weather_code),rain=d.precipitation_probability_max[0];
const tip=rain>=60?'Regenschirm einpacken! ☔':c.temperature_2m<=3?'Warm anziehen, es ist kalt! 🧣':c.temperature_2m>=26?'Viel trinken, es wird heiß! 💧':'';
return `<div class='wx' data-act='wx-cfg'><span class='wx-i'>${i}</span><span class='wx-m'><b>${Math.round(c.temperature_2m)}° <small>${n}</small></b><small>${esc(w.name||'')} · ${Math.round(d.temperature_2m_min[0])}° bis ${Math.round(d.temperature_2m_max[0])}° · Regen ${rain}%</small>${tip?`<small class='wx-tip'>${tip}</small>`:''}</span><span class='wx-days'>${[1,2,3].map(k=>`<span><small>${new Date(d.time[k]+'T12:00').toLocaleDateString('de-DE',{weekday:'short'})}</small>${wm(d.weather_code[k])[0]}<small>${Math.round(d.temperature_2m_max[k])}°</small></span>`).join('')}</span></div>`}
function wxPaint(){const el=document.getElementById('wx-slot');if(el)el.innerHTML=wxHtml()}
const t0=views.today;views.today=()=>{const h=t0();const w=wxSet();if(w&&w.off)return h;setTimeout(wxLoad,0);const slot=`<div id='wx-slot'>${wxHtml()}</div>`;const i=h.indexOf(`<div class=\x22hgrid`);return i>=0?h.slice(0,i)+slot+h.slice(i):slot+h};
async function geo(q){const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language=de&name='+encodeURIComponent(q));const j=await r.json();return j.results||[]}
document.addEventListener('click',async e=>{const b=e.target.closest(`[data-act^='wx-']`);if(!b)return;const a=b.dataset.act;
const setW=v=>{S.set={...(S.set||{}),wx:v};save();WX=null};
if(a==='wx-cfg'){const w=wxSet()||{};open(`<h2>Wetter</h2><p class='sub'>Für welchen Ort soll das Wetter auf Home erscheinen?</p><div class='ki-quick'><input id='wx-q' placeholder='Stadt, z. B. Plauen' value='${esc(w.name||'')}' autocomplete='off'><button class='add pri' data-act='wx-find'>Suchen</button></div><div id='wx-res'></div><button class='add' data-act='wx-here' style='margin-top:10px'>📍 Meinen Standort benutzen</button><div class='btns'>${w.lat&&!w.off?`<button data-act='wx-off'>Ausblenden</button>`:''}<button data-act='close'>Schließen</button></div>`)}
else if(a==='wx-find'){const q=(($('#wx-q')||{}).value||'').trim();if(!q)return;const box=$('#wx-res');box.innerHTML=`<p class='sub'>Suche …</p>`;try{const l=await geo(q);box.innerHTML=l.length?l.map(p=>`<button class='soon go' data-act='wx-pick' data-lat='${p.latitude}' data-lon='${p.longitude}' data-n='${esc(p.name)}'><span>${esc(p.name)}<small style='display:block;color:var(--mut)'>${esc([p.admin1,p.country].filter(Boolean).join(', '))}</small></span><span>›</span></button>`).join(''):`<p class='empty'>Nichts gefunden.</p>`}catch(x){box.innerHTML=`<p class='err'>Keine Verbindung.</p>`}}
else if(a==='wx-pick'){setW({name:b.dataset.n,lat:+b.dataset.lat,lon:+b.dataset.lon});dlg.close();render()}
else if(a==='wx-here'){if(!navigator.geolocation)return;b.textContent='Standort wird ermittelt …';navigator.geolocation.getCurrentPosition(p=>{setW({name:'Mein Standort',lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100});dlg.close();render()},()=>{b.textContent='Standort nicht erlaubt – bitte Stadt suchen'},{timeout:10000})}
else if(a==='wx-off'){setW({...(wxSet()||{}),off:true});dlg.close();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='wx-q'){e.preventDefault();const b=document.querySelector(`[data-act='wx-find']`);if(b)b.click()}});
/* ---------- Kalender verbinden: .ics importieren und exportieren ---------- */
const unfold=t=>t.replace(/\r?\n[ \t]/g,'');
const icsD=v=>{const m=String(v||'').match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/);if(!m)return null;if(!m[4])return {d:m[1]+'-'+m[2]+'-'+m[3],time:''};
let dt=m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]);return {d:iso(dt),time:String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0'),at:dt}};
const unesc=s=>String(s||'').replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').trim();
function icsParse(txt){const out=[];const lines=unfold(txt).split(/\r?\n/);let cur=null;
for(const L of lines){if(L==='BEGIN:VEVENT')cur={};else if(L==='END:VEVENT'){if(cur&&cur.s)out.push(cur);cur=null}else if(cur){const i=L.indexOf(':');if(i<0)continue;const k=L.slice(0,i).split(';')[0].toUpperCase(),v=L.slice(i+1);
if(k==='DTSTART')cur.s=icsD(v);else if(k==='DTEND')cur.e=icsD(v);else if(k==='SUMMARY')cur.t=unesc(v);else if(k==='UID')cur.u=v;else if(k==='RRULE')cur.r=v}}return out}
let icsMsg='';
views.icsx=()=>back('Kalender verbinden')+`<p class='sub'>Hol Termine aus Google Kalender, Apple Kalender oder Outlook zu LYFEEL – oder nimm deine LYFEEL-Termine mit.</p>`
+`<h2>Termine importieren</h2><div class='ix-steps'><p><b>Google Kalender:</b> Am Computer auf calendar.google.com › Zahnrad › Einstellungen › Importieren und exportieren › Exportieren. Die ZIP-Datei entpacken.</p><p><b>Apple Kalender:</b> Am Mac in Kalender › Ablage › Exportieren. Am iPhone einen Termin teilen oder über iCloud exportieren.</p><p><b>Outlook:</b> Kalender › Freigeben › als .ics speichern.</p></div><button class='add pri' data-act='ix-pick'>📥 .ics-Datei auswählen</button><input type='file' id='ix-file' accept='.ics,text/calendar' hidden>`+(icsMsg?`<p class='ki-done'>${esc(icsMsg)}</p>`:'')
+`<h2>Termine exportieren</h2><p class='sub'>Lädt alle LYFEEL-Termine, Schulsachen mit Datum und Erinnerungen als .ics-Datei herunter. Die kannst du in Google, Apple oder Outlook importieren.</p><button class='add' data-act='ix-exp'>📤 Als .ics herunterladen</button>`
+`<h2>Importierte Termine</h2><p class='sub'>${(S.events||[]).filter(e=>e.ics).length} importierte Termine.</p>`+((S.events||[]).some(e=>e.ics)?`<button class='add' data-act='ix-del'>Importierte Termine entfernen</button>`:'');
const pad=n=>String(n).padStart(2,'0');
const icsEsc=s=>String(s||'').replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n');
const stamp=d=>d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+'T'+pad(d.getUTCHours())+pad(d.getUTCMinutes())+'00Z';
function icsBuild(){const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LYFEEL//DE','CALSCALE:GREGORIAN','X-WR-CALNAME:LYFEEL'],now=stamp(new Date());
const ev=(u,t,d,time,dur)=>{L.push('BEGIN:VEVENT','UID:'+u+'@lyfeel','DTSTAMP:'+now,'SUMMARY:'+icsEsc(t));const D=d.replace(/-/g,'');
if(time){const s=new Date(d+'T'+time),e=new Date(s.getTime()+(dur||60)*6e4);L.push('DTSTART:'+stamp(s),'DTEND:'+stamp(e))}else{const n=new Date(d+'T12:00');n.setDate(n.getDate()+1);L.push('DTSTART;VALUE=DATE:'+D,'DTEND;VALUE=DATE:'+iso(n).replace(/-/g,''))}L.push('END:VEVENT')};
(S.events||[]).filter(e=>e.d&&!e.ics).forEach(e=>ev(e.id,e.t,e.d,e.time,e.dur));
(S.school||[]).filter(x=>x.d).forEach(x=>ev('s'+x.id,(x.k||'Schule')+(x.f?' '+x.f:'')+': '+x.t,x.d,'',0));
(S.rem||[]).filter(x=>x.d).forEach(x=>ev('r'+x.id,'Erinnerung: '+x.t,x.d,x.time,15));
L.push('END:VCALENDAR');return L.join('\r\n')}
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act^='ix-']`);if(!b)return;const a=b.dataset.act;
if(a==='ix-pick'){const f=$('#ix-file');f.onchange=()=>{const file=f.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{const l=icsParse(String(r.result));let n=0,sk=0;const have=new Set((S.events||[]).map(e=>e.ics).filter(Boolean));const lo=iso(addD(new Date(),-60));
l.forEach(x=>{if(!x.s||x.s.d<lo){sk++;return}const key=(x.u||'')+'|'+x.s.d;if(have.has(key)){sk++;return}have.add(key);let dur=0;if(x.s.time&&x.e&&x.e.at)dur=Math.max(15,Math.round((x.e.at-x.s.at)/6e4));S.events.push({id:uid(),t:x.t||'Termin',d:x.s.d,time:x.s.time,dur:x.s.time?(dur||60):0,c:'#0ea5e9',cal:'',ics:key});n++});
save();icsMsg=n+' Termine importiert'+(sk?', '+sk+' übersprungen (alt oder schon vorhanden)':'')+'.';render()};r.readAsText(file)};f.click()}
else if(a==='ix-exp'){const bl=new Blob([icsBuild()],{type:'text/calendar'}),u=URL.createObjectURL(bl),x=document.createElement('a');x.href=u;x.download='lyfeel-termine.ics';document.body.appendChild(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
else if(a==='ix-del'){S.events=S.events.filter(e=>!e.ics);save();icsMsg='Importierte Termine entfernt.';render()}});
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='gx-ask']`);if(b&&window.lyFeelix)lyFeelix.open('Wie stehe ich in meinen Fächern und wo sollte ich mich verbessern?')});
/* ---------- Als App installieren (PWA) ---------- */
let inst=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(view==='more')render()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
document.addEventListener('click',async e=>{const b=e.target.closest(`[data-act='pwa-inst']`);if(!b)return;
if(inst){inst.prompt();try{await inst.userChoice}catch(x){}inst=null;render();return}
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);open(`<h2>LYFEEL als App</h2><p class='sub'>${ios?'In Safari unten auf Teilen (Quadrat mit Pfeil) tippen, dann „Zum Home-Bildschirm“.':'Im Browser-Menü (⋮) auf „App installieren“ oder „Zum Startbildschirm hinzufügen“ tippen.'}</p><p class='sub'>Dann startet LYFEEL wie eine richtige App, im Vollbild und auch ohne Internet.</p><div class='btns'><button class='pri' data-act='close'>Okay</button></div>`)});
/* ---------- Karten unter Mehr ---------- */
const IC={fx:`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z'/><path d='M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z'/></svg>`,st:`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 20h16'/><path d='M7 16v-4'/><path d='M12 16V6'/><path d='M17 16V9'/></svg>`,ix:`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1'/><path d='M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'/></svg>`,pw:`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><rect x='7' y='3' width='10' height='18' rx='2.5'/><path d='M11 18h2'/></svg>`,wx:`<svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='8.5' cy='8.5' r='3'/><path d='M8.5 2.5v1M3.5 8.5h-1M4.8 4.8l-.7-.7M12.2 4.8l.7-.7'/><path d='M9 20h8.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.4 1.6A2.8 2.8 0 0 0 9 20z'/></svg>`};
const cardM=(act,v,ic,n,d)=>`<button class='more-card' data-act='${act}' ${v?`data-v='${v}'`:''}><span class='more-icon'>${ic}</span><span class='more-copy'><b>${n}</b><small>${d}</small></span><span class='more-arrow'>›</span></button>`;
const mm=views.more;views.more=()=>mm().replace(/<button[^>]*data-v=[\x22']ai[\x22'][^>]*>[\s\S]*?<\/button>/,'').replace(/<div class=.more-grid.>/,m=>m+cardM('fx-toggle','',IC.fx,'Feelix','Dein KI-Helfer')+cardM('go','stats',IC.st,'Statistiken','Deine Woche in Zahlen')+cardM('go','icsx',IC.ix,'Kalender verbinden','Google, Apple, Outlook')+cardM('wx-cfg','',IC.wx,'Wetter','Ort für Home festlegen')+(standalone()?'':cardM('pwa-inst','',IC.pw,'Als App installieren','Auf den Startbildschirm')));
try{['grades','stats','icsx'].forEach(v=>{if(!SUB.includes(v))SUB.push(v)})}catch(e){}
const st=document.createElement('style');st.textContent=`
.gx-hero{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.gx-hero div,.st-c{padding:14px;border-radius:18px;background:var(--surface,var(--soft));border:1px solid var(--line);display:grid;gap:2px}.gx-hero small,.st-c small{color:var(--mut);font-size:12px}.gx-hero b{font-size:26px}
.gx-list{display:grid;gap:8px}.gx-row{display:grid;grid-template-columns:minmax(80px,1.2fr) 2fr auto auto;gap:10px;align-items:center;padding:8px 0}.gx-row b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gx-bar{height:10px;border-radius:99px;background:var(--soft);overflow:hidden;display:block}.gx-bar i{display:block;height:100%;border-radius:99px;transition:width .6s}
.gx-avg{font-variant-numeric:tabular-nums;color:var(--mut);font-size:14px}.gx-z{min-width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:700}
.gx-calc{padding:14px;border-radius:20px;background:var(--surface,var(--soft));border:1px solid var(--line)}.gx-res{margin:10px 0 0;font-size:16px;line-height:1.5}
.st-g{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.st-c b{font-size:24px}
.st-bars{display:flex;gap:8px;align-items:flex-end;height:150px;padding:10px;border-radius:20px;background:var(--surface,var(--soft));border:1px solid var(--line)}.st-bars div{flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end;gap:4px}
.st-bars span{width:100%;max-width:34px;min-height:4px;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,var(--accent,#7c3aed),color-mix(in srgb,var(--accent,#7c3aed) 40%,transparent));position:relative;transition:height .6s}.st-bars em{position:absolute;top:-17px;left:0;right:0;text-align:center;font-size:11px;font-style:normal;color:var(--mut)}.st-bars small{font-size:11px;color:var(--mut)}
.st-line{width:100%;height:auto;color:var(--fg);padding:8px;border-radius:20px;background:var(--surface,var(--soft));border:1px solid var(--line)}
.wx{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;margin:4px 0 12px;border-radius:22px;border:1px solid var(--line);background:linear-gradient(135deg,color-mix(in srgb,#38bdf8 18%,transparent),color-mix(in srgb,#a78bfa 12%,transparent));color:var(--fg);font:inherit;text-align:left;cursor:pointer}
.wx>span:first-child{font-size:30px}.wx .wx-m,.wx-set>span:nth-child(2){flex:1;display:grid;gap:1px}.wx b{font-size:20px}.wx b small{font-size:14px;font-weight:500;color:var(--mut)}.wx small{color:var(--mut);font-size:12px}.wx .wx-tip{color:var(--fg)}
.wx-days{display:flex;gap:10px}.wx-days>span{display:grid;justify-items:center;font-size:18px}.wx-days small{font-size:11px}
@media(max-width:420px){.wx-days{display:none}}
#main .more-card{background:color-mix(in srgb,var(--bg) 90%,#fff 5%)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.ix-steps{display:grid;gap:6px;font-size:14px;color:var(--mut);margin-bottom:10px}.ix-steps p{margin:0}.ix-steps b{color:var(--fg)}`;document.head.appendChild(st);
})();
