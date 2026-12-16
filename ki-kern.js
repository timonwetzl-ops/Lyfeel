/* LYFEEL – KI-Kern: der EINE Ort für den KI-Aufruf. Feelix (feelix.js) und der Assistent (ki.js) rufen nur noch LyKI.generate().
   Anbieter heute: Google Gemini über Firebase AI Logic (Projekt lyfeel-ki, App Check). Der Anbieter steht in PROV und wird in KI.provider gewählt.
   Cloudflare ist NUR VORBEREITET (url leer = nicht eingerichtet, nicht aktiv). Kein bezahlter Fallback.
   Freigabe: Feelix läuft erst, wenn ein Erwachsener es auf diesem Gerät freigegeben hat (Häkchen „18 oder älter“ + eigene PIN).
   Das ist eine Selbstauskunft und eine Zugangssperre, KEINE Altersprüfung und ersetzt keine Anbieter-Freigabe. */
(()=>{
const KI={aktiv:true,provider:'gemini'};/* aktiv:false = KI-Pause: Feelix zeigt nur einen freundlichen Hinweis, es wird kein Anbieter aufgerufen */
const V='https://www.gstatic.com/firebasejs/12.8.0/';
const CFG={apiKey:'AIzaSyCIYcu6qWQBcgbU8fSIPN5B08fFCkXSgRA',authDomain:'lyfeel-ki.firebaseapp.com',projectId:'lyfeel-ki',storageBucket:'lyfeel-ki.firebasestorage.app',messagingSenderId:'926208583819',appId:'1:926208583819:web:5a514763d7f66215cc0c8e'};
const SITE='6LdyhEIuAAAAAFzGUxRHHXhUt2ayOcHwiUIzEg7j';
const MODELS=['gemini-3.5-flash','gemini-3-flash-preview','gemini-3.5-flash-lite','gemini-flash-lite-latest'];
const T_MODELL=45000,T_GESAMT=100000;/* Zeitgrenzen in ms: je Modell und insgesamt */
let K=null;
const wait=(p,ms)=>{let t;return Promise.race([p,new Promise((_,r)=>{t=setTimeout(()=>r(new Error('Zeitüberschreitung')),ms)})]).finally(()=>clearTimeout(t))};
/* Pro Person und Tag: Nachricht 1-10 bestes Modell, ab 11 eins runter, ab 21 noch eins usw. */
const used=()=>S.kiUse&&S.kiUse.d===iso(new Date())?S.kiUse.n:0;
async function load(){if(K)return K;const [A,C,I]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-app-check.js'),import(V+'firebase-ai.js')]);
const app=A.getApps().find(a=>a.name==='lyfeel-ki')||A.initializeApp(CFG,'lyfeel-ki');
try{C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(SITE),isTokenAutoRefreshEnabled:true})}catch(e){}
K={I,ai:I.getAI(app,{backend:new I.GoogleAIBackend()})};return K}
/* ---- Anbieter ---- */
async function gemini(o,n){const k=await load();let last;const t0=Date.now();
const start=Math.min(Math.floor((n-1)/10),MODELS.length-1);
for(const m of MODELS.slice(start)){if(Date.now()-t0>T_GESAMT)break;try{const g=k.I.getGenerativeModel(k.ai,{model:m,systemInstruction:o.system,generationConfig:o.config});const r=await wait(g.generateContent(o.parts),T_MODELL);const t=r.response.text();if(!String(t||'').trim()){const c=r.response.candidates&&r.response.candidates[0];throw new Error('Leere Antwort ('+(c&&c.finishReason||'unbekannt')+')')}return t}
catch(e){last=e;if(!/leere antwort|zeitüberschreitung|not found|404|no longer|not supported|unsupported|overload|503|unavailable|429|quota|exhausted|rate/i.test(String(e&&e.message)))break}}throw last||new Error('Zeitüberschreitung')}
/* Cloudflare Workers AI über einen eigenen Worker (noch nicht eingerichtet, nicht aktiv). Der Worker hält alles Geheimnis, im Browser liegt kein Schlüssel. */
async function cloudflare(o){const u=PROV.cloudflare.url;if(!u)throw new Error('Anbieter nicht eingerichtet');
const parts=Array.isArray(o.parts)?o.parts:[o.parts];if(parts.some(p=>p&&typeof p==='object'&&p.inlineData))throw new Error('Fotos werden von diesem Anbieter nicht unterstützt');
const text=parts.map(p=>typeof p==='string'?p:(p&&p.text)||'').join('\n');
const c=new AbortController();const t=setTimeout(()=>c.abort(),T_MODELL);
try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({system:o.system||'',text,json:!!(o.config&&o.config.responseMimeType==='application/json'),max:(o.config&&o.config.maxOutputTokens)||900}),signal:c.signal});
if(!r.ok)throw new Error(r.status+' '+(r.status===429?'quota':'Fehler'));const d=await r.json();const x=d&&d.text;if(!String(x||'').trim())throw new Error('Leere Antwort (unbekannt)');return x}
catch(e){if(e&&e.name==='AbortError')throw new Error('Zeitüberschreitung');throw e}finally{clearTimeout(t)}}
const PROV={gemini:{anbieter:'Google Gemini',run:gemini},cloudflare:{anbieter:'Cloudflare Workers AI',url:'',run:cloudflare}};
/* ---- Freigabe durch Erwachsene (nur dieses Gerät, localStorage) ---- */
const GK='lyfeel.kiFrei';
const rd=()=>{try{return JSON.parse(localStorage.getItem(GK)||'null')}catch(e){return null}};
const wr=v=>{try{localStorage.setItem(GK,JSON.stringify(v))}catch(e){}};
const erlaubt=()=>{const g=rd();return !!(g&&g.ok&&!g.lock)};
const sha=async s=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')};
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a)};
const code=()=>{const z='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const c=rnd(8).map(x=>z[x%z.length]).join('');return c.slice(0,4)+'-'+c.slice(4)};
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
let wait_=null,mode='';
const inp=`style='width:100%;box-sizing:border-box'`,chk=`style='width:auto;margin:3px 0 0;flex:none'`;
function view(v,m){mode=v;const msg=m?`<p class='err' style='margin:8px 0 0'>${m}</p>`:'';let h;
if(v==='neu')h=`<h2>Feelix freischalten</h2><p class='sub'>Feelix ist eine KI und kann Fehler machen. Die Freischaltung ist für Erwachsene.</p>
<label style='display:flex;gap:10px;align-items:flex-start;margin-top:12px'><input type='checkbox' id='kg-18' ${chk}><span>Ich bin 18 Jahre oder älter.</span></label>
<label>Eigene PIN festlegen (4 bis 6 Ziffern)<input id='kg-p1' type='password' inputmode='numeric' maxlength='6' autocomplete='new-password' ${inp}></label>
<label>PIN wiederholen<input id='kg-p2' type='password' inputmode='numeric' maxlength='6' autocomplete='new-password' ${inp}></label>
<p class='sub' style='font-size:12px;margin-top:10px'>Mit der PIN kann Feelix später wieder gesperrt und freigegeben werden. Das ist eine Selbstauskunft und keine Altersprüfung.</p>${msg}
<div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="kg-neu">Freischalten</button></div>`;
else if(v==='code')h=`<h2>Dein Notfall-Code</h2><p class='sub'>Schreib dir diesen Code auf und bewahre ihn sicher auf. Wenn du die PIN vergisst, brauchst du ihn.</p><p style='font-size:26px;font-weight:700;letter-spacing:.12em;text-align:center;margin:16px 0'>${m}</p><div class="btns"><button class="pri" data-act="kg-fertig">Verstanden</button></div>`;
else if(v==='pin')h=`<h2>Feelix ist gesperrt</h2><p class='sub'>Gib die PIN ein, um Feelix freizuschalten.</p><label>PIN<input id='kg-p1' type='password' inputmode='numeric' maxlength='6' autocomplete='current-password' ${inp}></label>${msg}<p style='margin-top:8px'><button data-act="kg-verg" style='border:0;background:none;color:inherit;text-decoration:underline;font:inherit;font-size:13px;padding:0;cursor:pointer'>PIN vergessen?</button></p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="kg-pin">Freischalten</button></div>`;
else h=`<h2>PIN zurücksetzen</h2><p class='sub'>Gib deinen Notfall-Code und eine neue PIN ein.</p><label>Notfall-Code<input id='kg-rc' autocomplete='off' autocapitalize='characters' ${inp}></label><label>Neue PIN (4 bis 6 Ziffern)<input id='kg-p1' type='password' inputmode='numeric' maxlength='6' autocomplete='new-password' ${inp}></label>${msg}<div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="kg-reset">Zurücksetzen</button></div>`;
dlg.innerHTML=h;if(!dlg.open)dlg.showModal();const f=dlg.querySelector('#kg-18,#kg-rc,#kg-p1');if(f&&matchMedia('(pointer:fine)').matches)f.focus()}
const val=id=>((dlg.querySelector('#'+id)||{}).value||'');
const pinOk=p=>/^\d{4,6}$/.test(p);
async function neu(g){const s=rnd(8).join('-'),r=code();const h=await sha(s+':'+g.p);const rh=await sha(s+':R:'+norm(r));wr({ok:1,am:iso(new Date()),s,h,r:rh,lock:0,f:0,t:0});view('code',r)}
function fertig(ok){wait_&&(wait_.ok=ok);if(dlg.open)dlg.close()}
document.addEventListener('click',async e=>{const b=e.target.closest(`[data-act^='kg-']`);if(!b)return;e.preventDefault();const a=b.dataset.act;
if(a==='kg-neu'){if(!(dlg.querySelector('#kg-18')||{}).checked)return view('neu','Bitte bestätige, dass du 18 Jahre oder älter bist.');const p=val('kg-p1');if(!pinOk(p))return view('neu','Die PIN braucht 4 bis 6 Ziffern.');if(p!==val('kg-p2'))return view('neu','Die beiden PINs sind verschieden.');await neu({p})}
else if(a==='kg-fertig')fertig(true);
else if(a==='kg-verg')view('reset');
else if(a==='kg-pin'){const g=rd();if(!g)return view('neu');if(g.t&&Date.now()<g.t)return view('pin','Zu viele Versuche. Bitte warte ein paar Minuten.');
if(await sha(g.s+':'+val('kg-p1'))===g.h){g.lock=0;g.f=0;g.t=0;wr(g);fertig(true)}else{g.f=(g.f||0)+1;if(g.f>=5){g.t=Date.now()+5*60000;g.f=0}wr(g);view('pin',g.t&&Date.now()<g.t?'Zu viele Versuche. Bitte warte ein paar Minuten.':'Die PIN stimmt nicht.')}}
else if(a==='kg-reset'){const g=rd();if(!g)return view('neu');const p=val('kg-p1');if(!pinOk(p))return view('reset','Die PIN braucht 4 bis 6 Ziffern.');
if(await sha(g.s+':R:'+norm(val('kg-rc')))!==g.r)return view('reset','Der Notfall-Code stimmt nicht.');await neu({p})}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&/^kg-/.test(e.target.id||'')){e.preventDefault();const t=mode==='neu'?'kg-neu':mode==='pin'?'kg-pin':mode==='reset'?'kg-reset':'';const bt=t&&dlg.querySelector(`[data-act='${t}']`);if(bt)bt.click()}});
/* frage(): öffnet den Freigabe-Dialog (falls nötig) und liefert true, wenn Feelix benutzt werden darf */
function frage(){if(erlaubt())return Promise.resolve(true);if(wait_)return wait_.p;
wait_={ok:false};wait_.p=new Promise(res=>{const done=()=>{dlg.removeEventListener('close',done);const ok=erlaubt();wait_=null;res(ok)};dlg.addEventListener('close',done)});
const g=rd();view(g&&g.ok?'pin':'neu');return wait_.p}
function sperren(){const g=rd();if(g){g.lock=1;wr(g)}}
/* o = {system: Regeln, parts: Text oder Liste aus Text/Bild, config: generationConfig} → Antworttext */
async function generate(o){if(!KI.aktiv)throw new Error('Feelix macht gerade Pause');if(!erlaubt())throw new Error('Feelix ist nicht freigegeben');
const p=PROV[KI.provider];if(!p)throw new Error('Kein Anbieter');const n=used()+1;S.kiUse={d:iso(new Date()),n};save();return p.run(o,n)}
window.LyKI={generate,used,erlaubt,frage,sperren,info:()=>({anbieter:(PROV[KI.provider]||{}).anbieter||'',aktiv:KI.aktiv}),get provider(){return KI.provider}};
})();
