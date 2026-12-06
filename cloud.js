const G='https://www.gstatic.com/firebasejs/10.14.1/';
const C={ready:false,off:false,user:null,ids:[],fams:[],cur:null,mem:[],req:[],shop:[],err:'',mail:''};
const refresh=()=>{if(view==='fam')render()};
const ERR={'auth/invalid-credential':'E-Mail oder Passwort stimmt nicht.','auth/email-already-in-use':'Diese E-Mail ist schon registriert.','auth/weak-password':'Das Passwort braucht mindestens 6 Zeichen.','auth/invalid-email':'Die E-Mail-Adresse ist ungültig.','auth/missing-password':'Bitte gib ein Passwort ein.','auth/network-request-failed':'Keine Internetverbindung.','permission-denied':'Dafür fehlt die Berechtigung.'};
const bad=m=>{throw new Error('!'+m)};
const fail=e=>{
  C.err=ERR[e&&e.code]||(e&&e.message&&e.message[0]==='!'?e.message.slice(1):'Das hat nicht geklappt. Versuche es noch einmal.');
  if(dlg.open){let p=dlg.querySelector('.err');if(!p){p=document.createElement('p');p.className='err';dlg.prepend(p)}p.textContent=C.err}else refresh();
};

(async()=>{
let cfg;
try{({firebaseConfig:cfg}=await import('./firebase-config.js'));if(!cfg||!cfg.apiKey||cfg.apiKey.startsWith('HIER'))throw 0}
catch(e){C.off=true;C.ready=true;refresh();return}
const [A,U,F]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
const app=A.initializeApp(cfg),au=U.getAuth(app),db=F.getFirestore(app);
const {doc,getDoc,setDoc,deleteDoc,collection,onSnapshot,writeBatch,arrayUnion,arrayRemove,serverTimestamp}=F;
const D=(...p)=>doc(db,...p),K=(...p)=>collection(db,...p),me=()=>C.user.uid;
const myName=()=>C.user.displayName||C.user.email;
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
U.onAuthStateChanged(au,u=>{
  uu();stopF();Object.assign(C,{user:u,ids:[],fams:[],cur:null,mem:[],req:[],shop:[],ready:true});
  if(u)uu=onSnapshot(D('users',u.uid),s=>{C.ids=(s.data()||{}).fids||[];loadFams()},()=>{});
  refresh();
});

window.cloudView=()=>{
  const H='<h1>Familie</h1>',er=C.err?`<p class="err">${esc(C.err)}</p>`:'';
  if(!C.ready)return H+'<p class="empty">Lädt …</p>';
  if(C.off)return H+'<p class="empty">Die Cloud ist noch nicht verbunden. Trage deine Firebase-Daten in die Datei firebase-config.js ein.</p>';
  if(!C.user)return H+'<p class="sub">Melde dich an, um mit deiner Familie zu teilen.</p>'+er+`<label>Name (nur beim Registrieren)<input id="c-name" autocomplete="name"></label><label>E-Mail<input id="c-mail" type="email" autocomplete="email" value="${esc(C.mail)}"></label><label>Passwort (mindestens 6 Zeichen)<input id="c-pw" type="password" autocomplete="current-password"></label><button class="add pri" data-act="c-login">Anmelden</button> <button class="add" data-act="c-reg">Registrieren</button>`;
  const f=C.fams.find(x=>x.id===C.cur),adm=C.mem.some(m=>m.id===me()&&m.admin);
  let h=H+`<p class="sub">${esc(myName())}</p>`+er;
  h+=`<div class="chips">${C.fams.map(x=>`<button class="${x.id===C.cur?'on':''}" data-act="c-sel" data-id="${x.id}">${esc(x.name)}</button>`).join('')}<button data-act="c-newfam">+ Neue Familie</button><button data-act="c-join">Mit Code beitreten</button></div>`;
  if(!f)h+='<p class="empty">Du bist noch in keiner Familie. Erstelle eine oder tritt mit einem Code bei.</p>';
  else if(f.pending)h+='<p class="empty">Deine Anfrage wartet darauf, dass ein Admin sie bestätigt.</p>';
  else{
    if(adm){
      h+=`<h2>Familiencode</h2><p><b style="font-size:28px;letter-spacing:.2em">${f.code}</b></p><p class="sub">Gib den Code weiter. Jeden Beitritt musst du bestätigen.</p>`;
      if(C.req.length)h+='<h2>Anfragen</h2>'+C.req.map(r=>`<div class="row"><div><b>${esc(r.name)}</b><small>möchte beitreten</small></div><button class="tag hi" data-act="c-ok" data-id="${r.id}">Annehmen</button><button class="x" aria-label="Ablehnen" data-act="c-no" data-id="${r.id}">×</button></div>`).join('');
    }
    h+='<h2>Mitglieder</h2>'+C.mem.map(m=>`<div class="row"><div><b>${esc(m.name)}</b>${m.admin?'<small>Admin</small>':''}</div>${adm&&m.id!==me()?`<button class="tag" data-act="c-adm" data-id="${m.id}">${m.admin?'Admin entziehen':'Zum Admin machen'}</button><button class="x" aria-label="Entfernen" data-act="c-rm" data-id="${m.id}">×</button>`:''}</div>`).join('');
    h+='<h2>Einkaufsliste</h2>'+(C.shop.length?C.shop.map(s=>`<div class="row ${s.done?'done':''}"><button class="chk" aria-label="Erledigt umschalten" data-act="c-tgl" data-id="${s.id}">${s.done?'✓':''}</button><div><b>${esc(s.t)}</b><small>${esc(s.by||'')}</small></div><button class="x" aria-label="Eintrag löschen" data-act="c-dels" data-id="${s.id}">×</button></div>`).join(''):'<p class="empty">Die Liste ist leer.</p>')+`<label>Neuer Eintrag<input id="c-shop" autocomplete="off"></label><button class="add" data-act="c-addshop">Hinzufügen</button><br><button class="add" data-act="c-leave">Familie verlassen</button>`;
  }
  return h+'<br><button class="add" data-act="c-out">Abmelden</button>';
};

document.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-act^="c-"]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,v=s=>(($(s)||{}).value||'').trim(),fid=C.cur;
  C.err='';
  try{
    if(a==='c-login'){C.mail=v('#c-mail');await U.signInWithEmailAndPassword(au,C.mail,$('#c-pw').value)}
    else if(a==='c-reg'){C.mail=v('#c-mail');const n=v('#c-name');if(!n)bad('Bitte gib deinen Namen ein.');
      const r=await U.createUserWithEmailAndPassword(au,C.mail,$('#c-pw').value);await U.updateProfile(r.user,{displayName:n});
      await setDoc(D('users',r.user.uid),{name:n,fids:[]},{merge:true});refresh()}
    else if(a==='c-out')await U.signOut(au);
    else if(a==='c-sel'){C.cur=id;watch();refresh()}
    else if(a==='c-newfam')open('<h2>Neue Familie</h2><label>Name der Familie<input id="c-fn" autocomplete="off"></label>'+btns('c-savefam'));
    else if(a==='c-savefam'){const n=v('#c-fn');if(!n)bad('Bitte gib einen Namen ein.');
      let code;for(let i=0;i<30&&!code;i++){const c=String(Math.floor(Math.random()*10000)).padStart(4,'0');if(!(await getDoc(D('codes',c))).exists())code=c}
      if(!code)bad('Gerade ist kein Code frei.');
      const f=doc(K('families')),w=writeBatch(db);
      w.set(f,{name:n,code,createdBy:me()});w.set(D('families',f.id,'members',me()),{name:myName(),admin:true});
      w.set(D('codes',code),{fid:f.id});w.set(D('users',me()),{fids:arrayUnion(f.id)},{merge:true});
      await w.commit();C.cur=f.id;dlg.close()}
    else if(a==='c-join')open('<h2>Mit Code beitreten</h2><label>Familiencode (4 Ziffern)<input id="c-cd" inputmode="numeric" maxlength="4" autocomplete="off"></label>'+btns('c-savejoin'));
    else if(a==='c-savejoin'){const code=v('#c-cd');if(!/^\d{4}$/.test(code))bad('Der Code hat 4 Ziffern.');
      const s=await getDoc(D('codes',code));if(!s.exists())bad('Diesen Code gibt es nicht.');
      const t=s.data().fid;if(C.ids.includes(t))bad('Du bist dort schon dabei oder hast schon angefragt.');
      const w=writeBatch(db);w.set(D('families',t,'requests',me()),{name:myName(),at:serverTimestamp()});
      w.set(D('users',me()),{fids:arrayUnion(t)},{merge:true});await w.commit();C.cur=t;dlg.close()}
    else if(a==='c-ok'){const r=C.req.find(x=>x.id===id),w=writeBatch(db);
      w.set(D('families',fid,'members',id),{name:r.name,admin:false});w.delete(D('families',fid,'requests',id));await w.commit()}
    else if(a==='c-no')await deleteDoc(D('families',fid,'requests',id));
    else if(a==='c-adm'||a==='c-rm'){const m=C.mem.find(x=>x.id===id);
      if(m.admin&&C.mem.filter(x=>x.admin).length<2)bad('Es muss mindestens ein Admin bleiben.');
      if(a==='c-adm')await setDoc(D('families',fid,'members',id),{admin:!m.admin},{merge:true});else await deleteDoc(D('families',fid,'members',id))}
    else if(a==='c-leave'){const ad=C.mem.filter(x=>x.admin);
      if(C.mem.length>1&&ad.length===1&&ad[0].id===me())bad('Ernenne zuerst jemand anderen zum Admin.');
      open(`<h2>Familie verlassen?</h2><p class="sub">${C.mem.length>1?'Du verlierst den Zugriff auf die gemeinsamen Inhalte.':'Du bist das letzte Mitglied. Die Familie wird dabei gelöscht.'}</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="c-leave2">Ja, verlassen</button></div>`)}
    else if(a==='c-leave2'){const f=C.fams.find(x=>x.id===fid),w=writeBatch(db);
      if(C.mem.length<=1){C.shop.forEach(s=>w.delete(D('families',fid,'shopping',s.id)));C.req.forEach(r=>w.delete(D('families',fid,'requests',r.id)));w.delete(D('codes',f.code))}
      w.delete(D('families',fid,'members',me()));if(C.mem.length<=1)w.delete(D('families',fid));
      w.set(D('users',me()),{fids:arrayRemove(fid)},{merge:true});await w.commit();C.cur=null;dlg.close()}
    else if(a==='c-addshop'){const t=v('#c-shop');if(t)await setDoc(doc(K('families',fid,'shopping')),{t,done:false,by:myName()})}
    else if(a==='c-tgl'){const s=C.shop.find(x=>x.id===id);await setDoc(D('families',fid,'shopping',id),{done:!s.done},{merge:true})}
    else if(a==='c-dels')await deleteDoc(D('families',fid,'shopping',id));
  }catch(e){fail(e)}
});
})();
