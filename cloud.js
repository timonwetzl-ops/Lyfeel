const G='https://www.gstatic.com/firebasejs/10.14.1/';
const C={ready:false,off:false,user:null,ids:[],fams:[],cur:null,mem:[],req:[],shop:[],err:'',mail:''};
const refresh=()=>{if(['fam','cal','plan','today'].includes(view)&&!(dlg&&dlg.open))render()};
const ERR={'auth/invalid-credential':'E-Mail oder Passwort stimmt nicht.','auth/email-already-in-use':'Diese E-Mail ist schon registriert.','auth/weak-password':'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.','auth/invalid-email':'Die E-Mail-Adresse ist ungültig.','auth/missing-password':'Bitte gib ein Passwort ein.','auth/network-request-failed':'Keine Internetverbindung.','permission-denied':'Dafür fehlt die Berechtigung.','auth/popup-closed-by-user':'Die Anmeldung wurde abgebrochen.','auth/cancelled-popup-request':'Die Anmeldung wurde abgebrochen.','auth/unauthorized-domain':'Diese Webadresse ist in Firebase noch nicht freigegeben (Authentication › Einstellungen › Autorisierte Domains).','auth/operation-not-allowed':'Diese Anmeldeart ist in Firebase noch nicht eingeschaltet.','auth/account-exists-with-different-credential':'Mit dieser E-Mail gibt es schon ein Konto mit einer anderen Anmeldeart. Melde dich so an wie beim ersten Mal.','auth/too-many-requests':'Zu viele Versuche. Warte ein paar Minuten und versuche es dann noch einmal.','auth/user-disabled':'Dieses Konto ist gesperrt.','auth/requires-recent-login':'Bitte melde dich zur Sicherheit erneut an und versuche es noch einmal.','auth/user-not-found':'E-Mail oder Passwort stimmt nicht.','auth/wrong-password':'E-Mail oder Passwort stimmt nicht.'};
const bad=m=>{throw new Error('!'+m)};
const newCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint32Array(8);crypto.getRandomValues(r);return Array.from(r,x=>A[x%A.length]).join('')};
const pwCheck=(pw,mail,name)=>{if(!pw)bad('Bitte gib ein Passwort ein.');if(pw.length<8)bad('Das Passwort braucht mindestens 8 Zeichen.');if(pw.length>128)bad('Das Passwort darf höchstens 128 Zeichen lang sein.');
  const l=pw.toLowerCase();if(l===String(mail||'').toLowerCase()||(name&&l===String(name).toLowerCase()))bad('Das Passwort darf nicht gleich deiner E-Mail oder deinem Namen sein.');if(/^(.)\1+$/.test(pw))bad('Bitte nimm ein Passwort mit verschiedenen Zeichen.')};
const verifyMail=u=>{try{U.sendEmailVerification(u).then(()=>ban0('Wir haben dir eine E-Mail zur Bestätigung geschickt. Schau in dein Postfach, auch im Spam-Ordner.')).catch(()=>{})}catch(e){}};
document.addEventListener('click',e=>{if(e.target.closest('[data-act="c-retry"]'))location.reload()});
const fail=e=>{console.warn(e);
  C.err=ERR[e&&e.code]||(e&&e.code?'Das hat nicht geklappt ('+e.code+').':'')||(e&&e.message&&e.message[0]==='!'?e.message.slice(1):'Das hat nicht geklappt. Versuche es noch einmal.');
  if(window.lyfeelGateRefresh&&$('#gate')&&!C.user){window.lyfeelGateRefresh()}
  else if(dlg.open){let p=dlg.querySelector('.err');if(!p){p=document.createElement('p');p.className='err';dlg.prepend(p)}p.textContent=C.err}else refresh();
};

(async()=>{
let cfg;
try{({firebaseConfig:cfg}=await import('./firebase-config.js'));if(!cfg||!cfg.apiKey||cfg.apiKey.startsWith('HIER'))throw 0}
catch(e){C.off=true;C.ready=true;refresh();gateMsg('Die Cloud ist noch nicht eingerichtet. Trage deine Firebase-Daten in die Datei firebase-config.js ein.');return}
let A,U,F;
try{[A,U,F]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')])}
catch(e){gateMsg('LYFEEL braucht beim ersten Start eine Internetverbindung.',true);return}
const app=A.initializeApp(cfg),au=U.getAuth(app),db=F.getFirestore(app);
const {doc,getDoc,setDoc,deleteDoc,collection,onSnapshot,writeBatch,arrayUnion,arrayRemove,serverTimestamp}=F;
const D=(...p)=>doc(db,...p),K=(...p)=>collection(db,...p),me=()=>C.user.uid;
const myName=()=>C.user.displayName||C.user.email;
window.lyFam={C,on:()=>!!(C.user&&C.cur&&C.fams.some(x=>x.id===C.cur&&!x.pending)),me:()=>C.user?C.user.uid:'',name:()=>C.user?myName():'',members:()=>C.mem.map(m=>m.name).filter(Boolean),items:k=>C.shop.filter(x=>x.k===k),add:o=>setDoc(doc(K('families',C.cur,'shopping')),{done:false,...o,by:myName(),uid:C.user.uid,at:Date.now()}),put:(id,o)=>setDoc(D('families',C.cur,'shopping',id),o,{merge:true}),del:id=>deleteDoc(D('families',C.cur,'shopping',id)),addShop:t=>setDoc(doc(K('families',C.cur,'shopping')),{t,done:false,by:myName()})};
let fw=[],uu=()=>{};
const stopF=()=>{fw.forEach(f=>f());fw=[]};

function watch(){
  stopF();C.mem=[];C.req=[];C.shop=[];
  const f=C.fams.find(x=>x.id===C.cur);if(!f)return;
  const id=f.id;
  if(f.pending){fw.push(onSnapshot(D('families',id,'members',me()),s=>{if(s.exists())loadFams()},()=>{}));return}
  fw.push(onSnapshot(K('families',id,'members'),s=>{C.mem=s.docs.map(d=>({id:d.id,...d.data()}));refresh()},()=>{}));
  fw.push(onSnapshot(K('families',id,'shopping'),s=>{C.shop=s.docs.map(d=>({id:d.id,...d.data()}));refresh()},()=>{}));
  fw.push(onSnapshot(K('families',id,'requests'),s=>{C.req=s.docs.map(d=>({id:d.id,...d.data()}));refresh()},()=>{}));
}
async function loadFams(){
  const out=await Promise.all(C.ids.map(async id=>{try{
    const m=await getDoc(D('families',id,'members',me()));
    if(m.exists()){const f=(await getDoc(D('families',id))).data();return {id,name:f.name,code:f.code}}
    const r=await getDoc(D('families',id,'requests',me()));
    return r.exists()?{id,pending:true,name:'Anfrage offen'}:null;
  }catch(e){return null}}));
  C.fams=out.filter(Boolean);
  if(!C.fams.find(f=>f.id===C.cur))C.cur=(C.fams.find(f=>!f.pending)||C.fams[0]||{}).id||null;
  watch();refresh();
}
U.getRedirectResult(au).then(r=>{if(r&&r.user)return ensureUser(r.user)}).catch(fail);
async function ensureUser(u){
  const n=u.displayName||(u.email||'').split('@')[0]||'Ich';
  if(!u.displayName)try{await U.updateProfile(u,{displayName:n})}catch(e){}
  await setDoc(D('users',u.uid),{name:n},{merge:true});
}
async function social(kind){
  let pr;
  if(kind==='google'){pr=new U.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'})}
  else{pr=new U.OAuthProvider('apple.com');pr.addScope('email');pr.addScope('name');pr.setCustomParameters({locale:'de_DE'})}
  try{const r=await U.signInWithPopup(au,pr);await ensureUser(r.user);refresh()}
  catch(e){if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')){await U.signInWithRedirect(au,pr);return}throw e}
}
/* ---------- Anmelde-Bildschirm (Pflicht) ---------- */
let gMode='login';
const gateEl=()=>{let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g)}return g};
const gateHtml=()=>{const er=C.err?`<p class="err">${esc(C.err)}</p>`:'',reg=gMode==='reg';
  return `<div class="gate-in"><img class="logofull" src="logo-voll.png" alt="LYFEEL"><h1>${reg?'Konto erstellen':'Willkommen'}</h1><p class="sub">${reg?'Leg dein LYFEEL-Konto an. Deine Daten sind dann auf allen Geräten da.':'Melde dich an, damit deine Daten sicher in deinem Konto liegen.'}</p>${er}
  <div class="gate-alt"><button data-act="c-google">Mit Google ${reg?'registrieren':'anmelden'}</button><button data-act="c-apple">Mit Apple ${reg?'registrieren':'anmelden'}</button></div>
  <p class="gate-or">oder mit E-Mail</p>
  ${reg?'<label>Dein Name<input id="g-name" autocomplete="given-name"></label>':''}
  <label>E-Mail<input id="g-mail" type="email" autocomplete="email" value="${esc(C.mail)}"></label>
  <label>Passwort${reg?' (mindestens 8 Zeichen)':''}<input id="g-pw" type="password" autocomplete="${reg?'new-password':'current-password'}"></label>
  <button class="gate-main" data-act="${reg?'c-greg':'c-glogin'}">${reg?'Registrieren':'Anmelden'}</button>
  ${reg?'':'<button class="gate-link" data-act="c-gforgot">Passwort vergessen?</button><br>'}
  <button class="gate-link" data-act="c-gmode">${reg?'Ich habe schon ein Konto':'Noch kein Konto? Jetzt registrieren'}</button></div>`};
const showGate=()=>{gateEl().innerHTML=gateHtml()};
const hideGate=()=>{const g=$('#gate');if(g)g.remove()};
window.lyfeelGateRefresh=()=>{if($('#gate')&&!C.user)showGate()};

/* ---------- Alle Daten im Konto speichern ---------- */
const OWN='lyfeel.owner',DATA=uid=>D('users',uid,'data','main');
let pushT=null,lastPushed='',syncUid=null,keepLocal=false,unsubData=()=>{};
const syncSet=st=>{window.lySync={s:st,at:st==='ok'?Date.now():(window.lySync||{}).at};try{if(view==='set'&&!(dlg&&dlg.open))render()}catch(e){}};
window.addEventListener('online',()=>{if(syncUid){syncSet((window.lySync||{}).s||'ok');pushNow()}});window.addEventListener('offline',()=>syncSet((window.lySync||{}).s||'ok'));
const pushNow=async()=>{clearTimeout(pushT);pushT=null;if(!syncUid)return true;const j=JSON.stringify(S);if(j===lastPushed)return true;
  if(lastPushed&&window.lySicherung&&!window.lySicherung.erlaubt(lastPushed,j))return false;
  if(j.length>900000){ban0('Deine Daten sind zu groß für die Cloud. Lösche alte Einträge oder Dateien.');return false}
  lastPushed=j;try{await Promise.race([setDoc(DATA(syncUid),{json:j,at:serverTimestamp()}),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),10000))]);syncSet('ok');return true}catch(e){lastPushed='';syncSet('err');console.warn('Sync',e);return false}};
window.lyfeelPush=()=>{if(!syncUid)return;clearTimeout(pushT);pushT=setTimeout(pushNow,1200)};
window.lyfeelFlush=()=>pushNow();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pushNow()});
const ban0=t=>{if($('#ban'))return;const b=document.createElement('div');b.id='ban';b.innerHTML=`<span>${esc(t)}</span><button data-act="m-okban">OK</button>`;document.body.prepend(b)};
const applyRemote=j=>{if(window.lySicherung)window.lySicherung.vorUeberschreiben(JSON.stringify(S));localStorage.setItem(KEY,j);const o=JSON.parse(j);Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,EMPTY(),o)};
async function startSync(u){
  const local=localStorage.getItem(KEY)||'',owner=localStorage.getItem(OWN);
  gateMsg0('Angemeldet als '+(u.displayName||u.email||'')+'. Deine Daten werden geladen …');
  let remote,why='';
  try{const s=await Promise.race([getDoc(DATA(u.uid)),new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),15000))]);remote=s.exists()?s.data().json:null}
  catch(e){remote=undefined;why=e&&e.code||'';console.warn('Laden',e)}
  if(why==='permission-denied'){gateMsg('Angemeldet, aber Firebase lässt LYFEEL deine Daten nicht lesen. Bitte veröffentliche die neuen Regeln in der Firebase-Konsole (Firestore › Regeln) und versuche es dann nochmal.',true,true);return}
  if(remote===undefined){ /* offline */
    if(owner!==u.uid){gateMsg('Deine Daten konnten nicht geladen werden'+(why?' ('+why+')':'')+'. Prüfe deine Internetverbindung und versuche es nochmal.',true,true);return}
    if(owner!==u.uid){gateMsg('Bitte verbinde dich einmal mit dem Internet, damit LYFEEL deine Daten laden kann.',true);return}
  }else if(remote===null){ /* erstes Mal: lokale Daten hochladen, aber nie die eines anderen Kontos */
    if(owner&&owner!==u.uid){localStorage.removeItem(KEY);localStorage.setItem(OWN,u.uid);location.reload();return}
    localStorage.setItem(OWN,u.uid);syncUid=u.uid;await pushNow();
  }else{
    if(remote!==local){if(local&&window.lySicherung)await Promise.race([window.lySicherung.vorUeberschreiben(local),new Promise(r=>setTimeout(r,2000))]);if(local&&!owner)localStorage.setItem(KEY+'.vor-anmeldung',local);localStorage.setItem(KEY,remote);localStorage.setItem(OWN,u.uid);location.reload();return}
    localStorage.setItem(OWN,u.uid);
  }
  syncUid=u.uid;lastPushed=JSON.stringify(S);syncSet('ok');
  unsubData=onSnapshot(DATA(u.uid),s=>{if(!s.exists()||s.metadata.hasPendingWrites)return;const j=s.data().json;
    if(j===lastPushed||j===JSON.stringify(S))return;lastPushed=j;applyRemote(j);if(!dlg.open)render()},()=>{});
  hideGate();
  if(!S.onb&&window.lyfeelStartSetup)window.lyfeelStartSetup(u);
}
let hadUser=false;
U.onAuthStateChanged(au,u=>{
  if(u){if(!hadUser){hadUser=true;startSync(u).catch(e=>{console.warn(e);gateMsg("Da ist etwas schiefgelaufen ("+((e&&(e.code||e.message))||"unbekannt")+").",true,true)})}}
  else{if(hadUser){unsubData();syncUid=null;if(!keepLocal)localStorage.removeItem(KEY);localStorage.removeItem(OWN);location.reload();return}showGate()}

  uu();stopF();Object.assign(C,{user:u,ids:[],fams:[],cur:null,mem:[],req:[],shop:[],ready:true});
  if(u)uu=onSnapshot(D('users',u.uid),s=>{C.ids=(s.data()||{}).fids||[];loadFams()},()=>{});
  refresh();
});

function gateMsg0(t){let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g)}g.innerHTML=`<div class="gate-in"><img class="logofull" src="logo-voll.png" alt="LYFEEL"><p class="sub">${esc(t)}</p></div>`}
function gateMsg(t,retry,out){let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g)}g.innerHTML=`<div class="gate-in"><img class="logofull" src="logo-voll.png" alt="LYFEEL"><p class="err">${esc(t)}</p>${retry?'<button class="gate-main" data-act="c-retry">Nochmal versuchen</button>':''}${out?'<button class="gate-link" data-act="c-out">Abmelden</button>':''}</div>`}
async function newFam(n){if(!n)bad('Bitte gib einen Namen ein.');
  let code;for(let i=0;i<30&&!code;i++){const c=newCode();if(!(await getDoc(D('codes',c))).exists())code=c}
  if(!code)bad('Gerade ist kein Code frei.');
  const f=doc(K('families')),w=writeBatch(db);
  w.set(f,{name:n,code,createdBy:me()});w.set(D('families',f.id,'members',me()),{name:myName(),admin:true});
  w.set(D('codes',code),{fid:f.id});w.set(D('users',me()),{fids:arrayUnion(f.id)},{merge:true});
  await w.commit();C.cur=f.id;return code}
async function joinFam(code){code=String(code||'').trim().toUpperCase();if(!/^(\d{4}|[A-HJ-NP-Z2-9]{8})$/.test(code))bad('Dieser Code ist nicht gültig. Neue Codes haben 8 Zeichen, ältere 4 Ziffern.');
  const s=await getDoc(D('codes',code));if(!s.exists())bad('Diesen Code gibt es nicht.');
  const t=s.data().fid;if(C.ids.includes(t))bad('Du bist dort schon dabei oder hast schon angefragt.');
  const w=writeBatch(db);w.set(D('families',t,'requests',me()),{name:myName(),at:serverTimestamp()});
  w.set(D('users',me()),{fids:arrayUnion(t)},{merge:true});await w.commit();C.cur=t}
const msg=e=>ERR[e&&e.code]||(e&&e.message&&e.message[0]==='!'?e.message.slice(1):'Das hat nicht geklappt. Versuche es noch einmal.');
window.lyfeelFamily={create:async n=>{try{return {code:await newFam(n)}}catch(e){return {err:msg(e)}}},join:async c=>{try{await joinFam(c);return {}}catch(e){return {err:msg(e)}}}};
window.cloudView=()=>{
  const H='<h1>Familie</h1>',er=C.err?`<p class="err">${esc(C.err)}</p>`:'';
  if(!C.ready)return H+'<p class="empty">Lädt …</p>';
  if(C.off)return H+'<p class="empty">Die Cloud ist noch nicht verbunden. Trage deine Firebase-Daten in die Datei firebase-config.js ein.</p>';
  if(!C.user)return H+'<p class="sub">Melde dich an, um mit deiner Familie zu teilen.</p>'+er+`<label>Name (nur beim Registrieren)<input id="c-name" autocomplete="name"></label><label>E-Mail<input id="c-mail" type="email" autocomplete="email" value="${esc(C.mail)}"></label><label>Passwort (neues Konto: mindestens 8 Zeichen)<input id="c-pw" type="password" autocomplete="current-password"></label><button class="add pri" data-act="c-login">Anmelden</button> <button class="add" data-act="c-reg">Registrieren</button><p class="sub" style="margin-top:18px">oder</p><button class="add" data-act="c-google">Mit Google anmelden</button> <button class="add" data-act="c-apple">Mit Apple anmelden</button>`;
  const f=C.fams.find(x=>x.id===C.cur),adm=C.mem.some(m=>m.id===me()&&m.admin);
  let h=H+`<p class="sub">${esc(myName())}</p>`+er;
  h+=`<div class="chips">${C.fams.map(x=>`<button class="${x.id===C.cur?'on':''}" data-act="c-sel" data-id="${x.id}">${esc(x.name)}</button>`).join('')}<button data-act="c-newfam">+ Neue Familie</button><button data-act="c-join">Mit Code beitreten</button></div>`;
  if(!f)h+='<p class="empty">Du bist noch in keiner Familie. Erstelle eine oder tritt mit einem Code bei.</p>';
  else if(f.pending)h+='<p class="empty">Deine Anfrage wartet darauf, dass ein Admin sie bestätigt.</p>';
  else{
    if(adm){
      h+=`<h2>Familiencode</h2><p><b style="font-size:28px;letter-spacing:.2em">${f.code}</b></p><p class="sub">Gib den Code weiter. Jeden Beitritt musst du bestätigen.</p>${f.code&&f.code.length<8?'<p class="sub"><b>Dein Code ist kurz und alt.</b> Erzeuge einen neuen, sicheren Code mit 8 Zeichen.</p>':''}<button class="tag" data-act="c-newcode">Neuen Familiencode erstellen</button>`;
      if(C.req.length)h+='<h2>Anfragen</h2>'+C.req.map(r=>`<div class="row"><div><b>${esc(r.name)}</b><small>möchte beitreten</small></div><button class="tag hi" data-act="c-ok" data-id="${r.id}">Annehmen</button><button class="x" aria-label="Ablehnen" data-act="c-no" data-id="${r.id}">×</button></div>`).join('');
    }
    h+='<h2>Mitglieder</h2>'+C.mem.map(m=>`<div class="row"><div><b>${esc(m.name)}</b>${m.admin?'<small>Admin</small>':''}</div>${adm&&m.id!==me()?`<button class="tag" data-act="c-adm" data-id="${m.id}">${m.admin?'Admin entziehen':'Zum Admin machen'}</button><button class="x" aria-label="Entfernen" data-act="c-rm" data-id="${m.id}">×</button>`:''}</div>`).join('');
    const PIN=C.shop.filter(x=>x.pin).sort((x,y)=>(y.at||0)-(x.at||0)),SH=C.shop.filter(x=>!x.pin&&!x.k);
    h+='<h2>Einkaufsliste</h2>'+(SH.length?SH.map(s=>`<div class="row ${s.done?'done':''}"><button class="chk" aria-label="Erledigt umschalten" data-act="c-tgl" data-id="${s.id}">${s.done?'✓':''}</button><div><b>${esc(s.t)}</b><small>${esc(s.by||'')}</small></div><button class="x" aria-label="Eintrag löschen" data-act="c-dels" data-id="${s.id}">×</button></div>`).join(''):'<p class="empty">Die Liste ist leer.</p>')+`<label>Neuer Eintrag<input id="c-shop" autocomplete="off"></label><button class="add" data-act="c-addshop">Hinzufügen</button>`;
    h+='<h2>Pinnwand</h2><p class="sub">Zettel für alle in der Familie.</p><div class="pinw">'+(PIN.length?PIN.map(x=>`<div class="pinz" style="--pc:${esc(x.col||'#fde68a')}"><p>${esc(x.t).replace(/\n/g,'<br>')}</p><small>${esc(x.by||'')}${x.at?' · '+new Date(x.at).toLocaleDateString('de-DE',{day:'numeric',month:'short'}):''}</small><button class="x" aria-label="Zettel abnehmen" data-act="c-delpin" data-id="${x.id}">×</button></div>`).join(''):'<p class="empty">Noch keine Zettel. Häng den ersten auf!</p>')+'</div>';
    h+=`<label>Neuer Zettel<textarea id="c-pin" rows="2" maxlength="300" placeholder="z. B. Denkt an den Elternabend am Donnerstag!"></textarea></label><div class="chips pincol">${['#fde68a','#fbcfe8','#bfdbfe','#bbf7d0','#ddd6fe'].map((c,i)=>`<button class="${i?'':'on'}" data-act="c-pcol" data-c="${c}" style="background:${c}" aria-label="Farbe"></button>`).join('')}</div><button class="add pri" data-act="c-addpin">📌 Anpinnen</button><br><button class="add" data-act="c-leave">Familie verlassen</button>`;
  }
  return h+'<br><button class="add" data-act="c-out">Abmelden</button>';
};

async function reauth(u){
  const ids=(u.providerData||[]).map(x=>x.providerId);
  if(ids.includes('password')){const pw=($('#c-dpw')||{}).value||'';if(!pw)bad('Bitte gib dein Passwort ein.');await U.reauthenticateWithCredential(u,U.EmailAuthProvider.credential(u.email,pw))}
  else if(ids.includes('google.com')){const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await U.reauthenticateWithPopup(u,p)}
  else if(ids.includes('apple.com')){await U.reauthenticateWithPopup(u,new U.OAuthProvider('apple.com'))}
  else bad('Für dieses Konto geht das Löschen gerade nicht. Melde dich ab und wieder an und versuche es nochmal.');
}
async function delAccount(u){
  const uid=u.uid,plan=[];
  for(const fid of [...new Set(C.ids)]){
    let mem=[],isMem=false;
    try{const ms=await F.getDocs(K('families',fid,'members'));mem=ms.docs.map(d=>({id:d.id,...d.data()}));isMem=mem.some(m=>m.id===uid)}catch(e){isMem=false}
    const rest=mem.filter(m=>m.id!==uid);
    if(isMem&&rest.length&&!rest.some(m=>m.admin))bad('In einer deiner Familien bist du der einzige Admin. Ernenne zuerst jemand anderen zum Admin oder verlasse die Familie. Es wurde nichts gelöscht.');
    plan.push({fid,isMem,last:isMem&&!rest.length});
  }
  /* ab hier wird gelöscht: nichts mehr hochladen */
  clearTimeout(pushT);pushT=null;unsubData();syncUid=null;keepLocal=true;
  try{
    for(const p of plan){
      const w=writeBatch(db);
      if(!p.isMem){w.delete(D('families',p.fid,'requests',uid))}
      else if(p.last){
        const fs=await getDoc(D('families',p.fid));
        (await F.getDocs(K('families',p.fid,'shopping'))).docs.forEach(d=>w.delete(d.ref));
        (await F.getDocs(K('families',p.fid,'requests'))).docs.forEach(d=>w.delete(d.ref));
        const cd=fs.exists()?fs.data().code:null;if(cd)w.delete(D('codes',cd));
        w.delete(D('families',p.fid,'members',uid));w.delete(D('families',p.fid));
      }else w.delete(D('families',p.fid,'members',uid));
      try{await w.commit()}catch(e){if(!(e&&e.code==='permission-denied'&&!p.isMem))throw e}
    }
    const w2=writeBatch(db);w2.delete(DATA(uid));w2.delete(D('users',uid));await w2.commit();
    await U.deleteUser(u);
  }catch(e){keepLocal=false;console.warn('Konto löschen',e);throw e}
}
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-act^="c-"]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,v=s=>(($(s)||{}).value||'').trim(),fid=C.cur;
  C.err='';
  try{
    if(a==='c-login'){C.mail=v('#c-mail');await U.signInWithEmailAndPassword(au,C.mail,$('#c-pw').value)}
    else if(a==='c-reg'){C.mail=v('#c-mail');const n=v('#c-name');if(!n)bad('Bitte gib deinen Namen ein.');pwCheck($('#c-pw').value,C.mail,n);
      const r=await U.createUserWithEmailAndPassword(au,C.mail,$('#c-pw').value);await U.updateProfile(r.user,{displayName:n});verifyMail(r.user);
      await setDoc(D('users',r.user.uid),{name:n,fids:[]},{merge:true});refresh()}
    else if(a==='c-google')await social('google');
    else if(a==='c-apple')await social('apple');
    else if(a==='c-out'){if(!(await pushNow())){const t='Abmelden gerade nicht möglich: Deine letzten Änderungen konnten noch nicht gespeichert werden. Prüfe deine Internetverbindung und versuche es gleich noch einmal, sonst gehen sie verloren.';if(window.lyfeelGateRefresh&&$('#gate')&&!C.user)gateMsg(t,true,true);else ban0(t);return}await U.signOut(au)}
    else if(a==='c-del'){const pwd=C.user&&(C.user.providerData||[]).some(x=>x.providerId==='password');
      open('<h2>Konto löschen?</h2><p class="sub">Dein Konto und deine Daten in der Cloud werden endgültig gelöscht. Du verlässt alle Familien; Familien, in denen du allein bist, werden gelöscht. Deine Daten auf diesem Gerät bleiben erhalten. Das kann nicht rückgängig gemacht werden. Tipp: Mach vorher unter „Backup und Daten“ einen Export.</p>'+(pwd?'<label>Dein Passwort<input id="c-dpw" type="password" autocomplete="current-password"></label>':'<p class="sub">Du meldest dich zur Bestätigung noch einmal mit deinem Anbieter an.</p>')+'<label>Tippe LÖSCHEN zur Bestätigung<input id="c-dtx" autocomplete="off"></label><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="c-del2">Konto endgültig löschen</button></div>')}
    else if(a==='c-del2'){if(v('#c-dtx').toUpperCase()!=='LÖSCHEN')bad('Bitte tippe zur Bestätigung LÖSCHEN.');
      const u=C.user;if(!u)bad('Du bist nicht angemeldet.');await reauth(u);await delAccount(u)}
    else if(a==='c-gmode'){gMode=gMode==='reg'?'login':'reg';C.mail=v('#g-mail');showGate()}
    else if(a==='c-glogin'){C.mail=v('#g-mail');await U.signInWithEmailAndPassword(au,C.mail,$('#g-pw').value)}
    else if(a==='c-greg'){C.mail=v('#g-mail');const n=v('#g-name');if(!n)bad('Bitte gib deinen Namen ein.');pwCheck($('#g-pw').value,C.mail,n);window.lyfeelPendingName=n;
      const r=await U.createUserWithEmailAndPassword(au,C.mail,$('#g-pw').value);await U.updateProfile(r.user,{displayName:n});verifyMail(r.user);
      await setDoc(D('users',r.user.uid),{name:n,fids:[]},{merge:true})}
    else if(a==='c-gforgot'){C.mail=v('#g-mail');if(!C.mail)bad('Gib oben deine E-Mail ein, dann schicken wir dir einen Link.');
      try{await U.sendPasswordResetEmail(au,C.mail)}catch(e){if(!(e&&e.code==='auth/user-not-found'))throw e}
      C.err='Falls es zu dieser E-Mail ein Konto gibt, haben wir einen Link zum Zurücksetzen geschickt. Schau in dein Postfach, auch im Spam-Ordner.';showGate()}
    else if(a==='c-sel'){C.cur=id;watch();refresh()}
    else if(a==='c-newfam')open('<h2>Neue Familie</h2><label>Name der Familie<input id="c-fn" autocomplete="off"></label>'+btns('c-savefam'));
    else if(a==='c-savefam'){await newFam(v('#c-fn'));dlg.close()}
    else if(a==='c-join')open('<h2>Mit Code beitreten</h2><label>Familiencode<input id="c-cd" maxlength="8" autocapitalize="characters" autocomplete="off"></label>'+btns('c-savejoin'));
    else if(a==='c-savejoin'){await joinFam(v('#c-cd'));dlg.close()}
    else if(a==='c-ok'){if(C.mem.length>=9)bad('Eine Familie kann höchstens 9 Personen haben. Du kannst für weitere Personen eine zweite Familie anlegen.');const r=C.req.find(x=>x.id===id),w=writeBatch(db);
      w.set(D('families',fid,'members',id),{name:r.name,admin:false});w.delete(D('families',fid,'requests',id));await w.commit()}
    else if(a==='c-no')await deleteDoc(D('families',fid,'requests',id));
    else if(a==='c-adm'||a==='c-rm'){const m=C.mem.find(x=>x.id===id);
      if(m.admin&&C.mem.filter(x=>x.admin).length<2)bad('Es muss mindestens ein Admin bleiben.');
      if(a==='c-adm')await setDoc(D('families',fid,'members',id),{admin:!m.admin},{merge:true});else await deleteDoc(D('families',fid,'members',id))}
    else if(a==='c-leave'){const ad=C.mem.filter(x=>x.admin);
      if(C.mem.length>1&&ad.length===1&&ad[0].id===me())bad('Ernenne zuerst jemand anderen zum Admin.');
      open(`<h2>Familie verlassen?</h2><p class="sub">${C.mem.length>1?'Du verlierst den Zugriff auf die gemeinsamen Inhalte.':'Du bist das letzte Mitglied. Die Familie wird dabei gelöscht.'}</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="c-leave2">Ja, verlassen</button></div>`)}
    else if(a==='c-newcode'){const f=C.fams.find(x=>x.id===fid);if(!f||!C.mem.some(x=>x.id===me()&&x.admin))bad('Nur Admins können einen neuen Code erstellen.');
      open(`<h2>Neuen Familiencode erstellen?</h2><p class="sub">Der bisherige Code funktioniert danach nicht mehr. Alle Mitglieder und bestehende Beitrittsanfragen bleiben unverändert. Wer beitreten will, braucht den neuen Code.</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="c-newcode2">Ja, neuen Code erstellen</button></div>`)}
    else if(a==='c-newcode2'){const f=C.fams.find(x=>x.id===fid);if(!f||!C.mem.some(x=>x.id===me()&&x.admin))bad('Nur Admins können einen neuen Code erstellen.');
      let code;for(let i=0;i<30&&!code;i++){const c=newCode();if(!(await getDoc(D('codes',c))).exists())code=c}
      if(!code)bad('Gerade ist kein Code frei.');
      const w=writeBatch(db);if(f.code)w.delete(D('codes',f.code));w.set(D('codes',code),{fid});w.set(D('families',fid),{code},{merge:true});await w.commit();f.code=code;dlg.close()}
    else if(a==='c-leave2'){const f=C.fams.find(x=>x.id===fid),w=writeBatch(db);
      if(C.mem.length<=1){C.shop.forEach(s=>w.delete(D('families',fid,'shopping',s.id)));C.req.forEach(r=>w.delete(D('families',fid,'requests',r.id)));w.delete(D('codes',f.code))}
      w.delete(D('families',fid,'members',me()));if(C.mem.length<=1)w.delete(D('families',fid));
      w.set(D('users',me()),{fids:arrayRemove(fid)},{merge:true});await w.commit();C.cur=null;dlg.close()}
    else if(a==='c-addshop'){const t=v('#c-shop');if(t)await setDoc(doc(K('families',fid,'shopping')),{t,done:false,by:myName()})}
    else if(a==='c-tgl'){const s=C.shop.find(x=>x.id===id);await setDoc(D('families',fid,'shopping',id),{done:!s.done},{merge:true})}
    else if(a==='c-dels')await deleteDoc(D('families',fid,'shopping',id));
    else if(a==='c-pcol'){document.querySelectorAll('.pincol button').forEach(x=>x.classList.toggle('on',x===b))}
    else if(a==='c-addpin'){const t=v('#c-pin');if(!t)return;const on=document.querySelector('.pincol button.on');await setDoc(doc(K('families',fid,'shopping')),{pin:true,t,done:false,by:myName(),col:on?on.dataset.c:'#fde68a',at:Date.now()})}
    else if(a==='c-delpin')await deleteDoc(D('families',fid,'shopping',id));
  }catch(e){fail(e)}
});
})();

{const st=document.createElement('style');st.textContent='.pinw{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0 12px}.pinz{position:relative;background:var(--pc);color:#1f2937;padding:14px 14px 10px;border-radius:6px 6px 18px 6px;box-shadow:0 8px 18px rgba(0,0,0,.18);transform:rotate(-1.2deg);min-height:90px;display:flex;flex-direction:column}.pinz:nth-child(2n){transform:rotate(1.4deg)}.pinz:before{content:"📌";position:absolute;top:-10px;left:50%;translate:-50% 0}.pinz p{margin:4px 0 8px;flex:1;line-height:1.4;font-weight:500}.pinz small{color:#4b5563;font-size:11px}.pinz .x{position:absolute;top:4px;right:4px;color:#374151}.pincol button{width:30px;height:30px;border-radius:50%;padding:0;border:2px solid transparent}.pincol button.on{border-color:var(--fg)}';document.head.appendChild(st)}
