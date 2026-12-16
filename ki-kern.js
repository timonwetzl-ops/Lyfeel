/* LYFEEL – KI-Kern: der EINE Ort für den KI-Aufruf. Feelix (feelix.js) und der Assistent (ki.js) rufen nur noch LyKI.generate().
   Anbieter heute: Google Gemini über Firebase AI Logic (Projekt lyfeel-ki, App Check). Technisch unverändert gegenüber vorher.
   Ein späterer Anbieterwechsel soll nur hier stattfinden. Der Firebase-Teil wird erst geladen, wenn die KI benutzt wird. */
(()=>{
const V='https://www.gstatic.com/firebasejs/12.8.0/';
const CFG={apiKey:'AIzaSyCIYcu6qWQBcgbU8fSIPN5B08fFCkXSgRA',authDomain:'lyfeel-ki.firebaseapp.com',projectId:'lyfeel-ki',storageBucket:'lyfeel-ki.firebasestorage.app',messagingSenderId:'926208583819',appId:'1:926208583819:web:5a514763d7f66215cc0c8e'};
const SITE='6LdyhEIuAAAAAFzGUxRHHXhUt2ayOcHwiUIzEg7j';
const MODELS=['gemini-3.5-flash','gemini-3-flash-preview','gemini-3.5-flash-lite','gemini-flash-lite-latest'];
let K=null;
/* Pro Person und Tag: Nachricht 1-10 bestes Modell, ab 11 eins runter, ab 21 noch eins usw. */
const used=()=>S.kiUse&&S.kiUse.d===iso(new Date())?S.kiUse.n:0;
async function load(){if(K)return K;const [A,C,I]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-app-check.js'),import(V+'firebase-ai.js')]);
const app=A.getApps().find(a=>a.name==='lyfeel-ki')||A.initializeApp(CFG,'lyfeel-ki');
try{C.initializeAppCheck(app,{provider:new C.ReCaptchaEnterpriseProvider(SITE),isTokenAutoRefreshEnabled:true})}catch(e){}
K={I,ai:I.getAI(app,{backend:new I.GoogleAIBackend()})};return K}
/* o = {system: Regeln, parts: Text oder Liste aus Text/Bild, config: generationConfig} → Antworttext */
async function generate(o){const k=await load();let last;const n=used()+1;S.kiUse={d:iso(new Date()),n};save();
const start=Math.min(Math.floor((n-1)/10),MODELS.length-1);
for(const m of MODELS.slice(start)){try{const g=k.I.getGenerativeModel(k.ai,{model:m,systemInstruction:o.system,generationConfig:o.config});const r=await g.generateContent(o.parts);const t=r.response.text();if(!String(t||'').trim()){const c=r.response.candidates&&r.response.candidates[0];throw new Error('Leere Antwort ('+(c&&c.finishReason||'unbekannt')+')')}return t}
catch(e){last=e;if(!/leere antwort|not found|404|no longer|not supported|unsupported|overload|503|unavailable|429|quota|exhausted|rate/i.test(String(e&&e.message)))break}}throw last}
window.LyKI={generate,used,provider:'gemini'};
})();
