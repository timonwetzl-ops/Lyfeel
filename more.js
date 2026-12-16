(()=>{
const em=t=>`<p class="empty">${t}</p>`;
const rw=(t,s,r='')=>`<div class="row"><div><b>${esc(t)}</b><small>${s}</small></div>${r}</div>`;
const xb=(act,id,lab)=>`<button class="x" aria-label="${lab}" data-act="${act}" data-id="${id}">×</button>`;
const hm=()=>{const n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes())};
const wday=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'long'});
const add=(act,t)=>`<button class="add" data-act="${act}">${t}</button>`;

/* Ton und Hinweis */
let ac;
const ctx=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}};
document.addEventListener('click',ctx,{once:true});
const beep=()=>{try{ctx();const o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);g.gain.value=.2;o.frequency.value=880;o.start();o.stop(ac.currentTime+.6)}catch(e){}};
function ban(text,ids=''){
  if($('#ban'))return;
  const b=document.createElement('div');b.id='ban';b.setAttribute('role','alert');b.dataset.ids=ids;
  b.innerHTML=`<span>${esc(text)}</span><button data-act="m-okban">OK</button>`;
  document.body.prepend(b);beep();
  try{if(S.set&&S.set.notify&&'Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification('LYFEEL',{body:text,icon:'logo-voll.png'})}catch(e){}
}

/* Erinnerungen */
const REP=[['einmalig','once'],['täglich','day'],['wöchentlich','week']];
let pickR='once';
function due(){
  const n=new Date(),d=iso(n),t=hm();
  return S.rem.filter(r=>{
    if(r.rep==='once')return !r.last&&(r.d<d||(r.d===d&&r.time<=t));
    if(r.time>t||r.last===d)return false;
    return r.d<=d&&(r.rep==='day'||new Date(r.d+'T12:00').getDay()===n.getDay());
  });
}
const fire=()=>{const l=due();if(l.length)ban(l.map(r=>r.t).join(' · '),l.map(r=>r.id).join(','))};
setInterval(fire,15000);fire();
views.rem=()=>back('Erinnerungen')+'<p class="sub">Hinweis und Ton kommen nur, solange die App geöffnet ist.</p>'
  +(S.rem.length?[...S.rem].sort((a,b)=>a.time.localeCompare(b.time)).map(r=>rw(r.t,(r.rep==='once'?nice(r.d):r.rep==='day'?'täglich':'jeden '+wday(r.d))+' · '+r.time,xb('m-delR',r.id,'Erinnerung löschen'))).join(''):em('Noch keine Erinnerungen.'))
  +add('m-newR','Erinnerung hinzufügen');
const t0=views.today;
views.today=()=>{
  const n=new Date(),d=iso(n);
  const l=S.rem.filter(r=>r.rep==='once'?r.d===d:(r.d<=d&&(r.rep==='day'||new Date(r.d+'T12:00').getDay()===n.getDay()))).sort((a,b)=>a.time.localeCompare(b.time));
  return t0()+(l.length?'<h2>Erinnerungen heute</h2>'+l.map(r=>rw(r.t,r.time)).join(''):'');
};

/* Urlaub und Freizeit */
let tripId=null;
function tripView(){
  const t=S.trips.find(x=>x.id===tripId);
  if(!t){tripId=null;return views.trips()}
  return `<button class="back" data-act="m-tback">‹ Urlaub und Freizeit</button><h1>${esc(t.name)}</h1><p class="sub">${t.from?nice(t.from):'ohne Datum'}${t.to&&t.to!==t.from?' bis '+nice(t.to):''}</p><h2>Packliste und Aufgaben</h2>`
  +(t.items.length?t.items.map(i=>`<div class="row ${i.done?'done':''}"><button class="chk" aria-label="Erledigt umschalten" data-act="m-ti" data-id="${i.id}">${i.done?'✓':''}</button><div><b>${esc(i.t)}</b></div>${xb('m-di',i.id,'Eintrag löschen')}</div>`).join(''):em('Noch nichts auf der Liste.'))
  +`<label>Neuer Eintrag<input id="m-item" autocomplete="off"></label>${add('m-ai','Hinzufügen')}<h2>Notizen</h2><textarea id="m-tn" rows="5">${esc(t.note||'')}</textarea>${add('m-tns','Notizen speichern')}`;
}
views.trips=()=>tripId?tripView():back('Urlaub und Freizeit')
  +(S.trips.length?[...S.trips].sort((a,b)=>(a.from||'9').localeCompare(b.from||'9')).map(t=>`<div class="row"><div data-act="m-open" data-id="${t.id}" style="cursor:pointer"><b>${esc(t.name)}</b><small>${t.from?nice(t.from):'ohne Datum'} · ${t.items.filter(i=>i.done).length}/${t.items.length} erledigt</small></div>${xb('m-delT',t.id,'Reise löschen')}</div>`).join(''):em('Noch nichts geplant. Lege deinen ersten Urlaub oder Ausflug an.'))
  +add('m-newT','Reise hinzufügen');

/* Dokumente und Dateien (Speicher im Browser) */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('lyfeel-docs',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
let docs=[],docsLoaded=false,docsErr='';const meD=()=>{try{return localStorage.getItem('lyfeel.owner')||''}catch(e){return ''}};const dMine=()=>docs.filter(d=>meD()?d.o===meD():!d.o);const dOld=()=>meD()?docs.filter(d=>!d.o):[];
const size=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
async function loadDocs(){
  try{docs=(await tx('readonly',s=>s.getAll()))||[];docs.sort((a,b)=>b.at-a.at)}catch(e){docsErr='Dateien lassen sich in diesem Browser nicht speichern.'}
  if(view==='docs')render();
}
views.docs=()=>{
  if(!docsLoaded){docsLoaded=true;loadDocs()}
  return back('Dokumente und Dateien')+'<p class="sub">Die Dateien liegen nur auf diesem Gerät. Maximal 15 MB pro Datei.</p>'+(docsErr?`<p class="err">${docsErr}</p>`:'')
  +(dOld().length?`<button class="add" data-act="m-oldD">Alte Dateien von diesem Gerät prüfen (${dOld().length})</button>`:'')
  +(dMine().length?dMine().map(d=>rw(d.name,size(d.size),`<button class="tag" data-act="m-getD" data-id="${d.id}">Laden</button>${xb('m-delD',d.id,'Datei löschen')}`)).join(''):em('Noch keine Dateien.'))
  +'<label class="add" style="color:var(--fg);font-size:16px;cursor:pointer">Datei hinzufügen<input type="file" id="m-file" multiple style="display:none"></label>';
};
document.addEventListener('change',async e=>{
  if(e.target.id!=='m-file')return;
  docsErr='';
  for(const f of e.target.files){
    if(f.size>15e6){docsErr=f.name+' ist größer als 15 MB.';continue}
    try{await tx('readwrite',s=>s.put({id:uid(),name:f.name,type:f.type,size:f.size,at:Date.now(),blob:f,o:meD()}))}catch(x){docsErr='Speichern hat nicht geklappt.'}
  }
  loadDocs();
});

/* Fokus */
let fz=null,pickF=null;
const mmss=s=>pad(Math.floor(s/60))+':'+pad(s%60);
function tick(){
  if(!fz)return;
  const r=Math.max(0,Math.round((fz.end-Date.now())/1000)),el=$('#ftime');
  if(el)el.textContent=mmss(r);
  if(r===0){S.focus.push({d:iso(new Date()),min:fz.m});save();const n=fz.n;fz=null;ban('Fokuszeit „'+n+'“ ist vorbei.');if(view==='focus')render()}
}
setInterval(tick,1000);
views.focus=()=>{
  const d=iso(new Date()),w=new Date();w.setDate(w.getDate()-6);
  const sum=f=>S.focus.filter(f).reduce((s,x)=>s+x.min,0);
  const head=back('Fokus');
  if(fz)return head+`<p class="sub">${esc(fz.n)} läuft</p><h1 id="ftime" style="font-size:64px">${mmss(Math.max(0,Math.round((fz.end-Date.now())/1000)))}</h1>${add('m-stop','Abbrechen')}<p class="sub" style="margin-top:14px">Lass die App geöffnet, damit der Ton am Ende kommt.</p>`;
  return head+'<h2>Fokusprofile</h2>'+S.profs.map((p,i)=>rw(p.n,p.m+' Minuten',`<button class="tag hi" data-act="m-start" data-id="${i}">Start</button>${xb('m-delP',i,'Profil löschen')}`)).join('')
  +add('m-newP','Profil hinzufügen')
  +`<h2>Statistik</h2><div class="sum"><div><small>Heute</small><b>${sum(x=>x.d===d)} Min</b></div><div><small>7 Tage</small><b>${sum(x=>x.d>=iso(w))} Min</b></div><div><small>Gesamt</small><b>${sum(()=>true)} Min</b></div></div>`
  +'<p class="sub" style="margin-top:14px">Apps oder Webseiten sperren kann eine Web-App nicht. Das geht erst in einer echten iPhone-App.</p>';
};

/* Assistent (ohne KI-Dienst) */
views.ai=()=>{
  const d=iso(new Date()),f=[],w=new Date();w.setDate(w.getDate()+7);
  const key={};
  S.events.filter(e=>e.time).forEach(e=>(key[e.d+' '+e.time]=key[e.d+' '+e.time]||[]).push(e.t));
  Object.entries(key).filter(([,v])=>v.length>1).forEach(([k,v])=>f.push(['Terminkonflikt',nice(k.slice(0,10))+' um '+k.slice(11)+': '+v.map(esc).join(' und ')]));
  const per={};S.events.forEach(e=>per[e.d]=(per[e.d]||0)+1);
  Object.entries(per).filter(([k,v])=>v>=4&&k>=d).forEach(([k,v])=>f.push(['Voller Tag',nice(k)+' hat '+v+' Termine']));
  const late=S.tasks.filter(t=>!t.done&&t.d&&t.d<d);
  if(late.length)f.push(['Überfällige Aufgaben',late.map(t=>esc(t.t)).join(', ')]);
  const sc=S.school.filter(x=>!x.done&&x.d&&x.d>=d&&x.d<=iso(w));
  if(sc.length)f.push(['Schule in 7 Tagen',sc.map(x=>esc(x.f)+' ('+x.k+')').join(', ')]);
  const free=S.tasks.filter(t=>!t.done&&!t.d).length;
  if(free>3)f.push(['Aufgaben ohne Datum',free+' offene Aufgaben haben noch kein Datum']);
  return back('Assistent')+'<p class="sub">Prüft deine Termine und Aufgaben. Das macht die App selbst, deine Daten verlassen das Gerät nicht.</p><h2>Ergebnis</h2>'
  +(f.length?f.map(x=>rw(x[0],x[1])).join(''):em('Alles in Ordnung. Keine Konflikte gefunden.'))
  +'<p class="sub" style="margin-top:18px">Ein echter KI-Assistent zum Fragen und Planen braucht einen Dienst mit Zugang, Nutzungsgrenzen und Datenschutzregeln. Das klären wir als eigenen Schritt.</p>';
};

/* Klicks */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act^="m-"]');if(!b)return;
  const a=b.dataset.act,id=b.dataset.id,v=s=>(($(s)||{}).value||'').trim();
  const T=()=>S.trips.find(x=>x.id===tripId);
  if(a==='m-okban'){const bn=$('#ban');(bn.dataset.ids||'').split(',').filter(Boolean).forEach(i=>{const r=S.rem.find(x=>x.id===i);if(r)r.last=r.rep==='once'?'x':iso(new Date())});save();bn.remove();render()}
  else if(a==='m-newR'){pickR='once';open('<h2>Neue Erinnerung</h2><label>Woran?<input id="m-t" autocomplete="off"></label><label>Datum<input type="date" id="m-d" value="'+iso(new Date())+'"></label><label>Uhrzeit<input type="time" id="m-h" value="'+hm()+'"></label><div id="m-rc">'+chips(REP,pickR,'m-rep')+'</div>'+btns('m-saveR'));$('#m-t').focus()}
  else if(a==='m-rep'){pickR=b.dataset.v;$('#m-rc').innerHTML=chips(REP,pickR,'m-rep')}
  else if(a==='m-saveR'){const t=v('#m-t'),d=v('#m-d'),h=v('#m-h');if(!t||!d||!h){$(t?'#m-d':'#m-t').focus();return}S.rem.push({id:uid(),t,d,time:h,rep:pickR,last:''});save();dlg.close();ctx();render()}
  else if(a==='m-delR'){S.rem=S.rem.filter(x=>x.id!==id);save();render()}
  else if(a==='m-newT')open('<h2>Neue Reise</h2><label>Name<input id="m-n" autocomplete="off"></label><label>Von<input type="date" id="m-f"></label><label>Bis<input type="date" id="m-to"></label>'+btns('m-saveT'));
  else if(a==='m-saveT'){const n=v('#m-n');if(!n){$('#m-n').focus();return}const f=v('#m-f'),t={id:uid(),name:n,from:f,to:v('#m-to'),items:[],note:''};
    if(f){t.ev=uid();S.events.push({id:t.ev,t:'Urlaub: '+n,d:f,time:'',c:'#15803d'})}S.trips.push(t);save();dlg.close();render()}
  else if(a==='m-open'){tripId=id;render()}
  else if(a==='m-tback'){tripId=null;render()}
  else if(a==='m-delT'){const t=S.trips.find(x=>x.id===id);if(t&&t.ev)S.events=S.events.filter(x=>x.id!==t.ev);S.trips=S.trips.filter(x=>x.id!==id);save();render()}
  else if(a==='m-ai'){const t=v('#m-item');if(t){T().items.push({id:uid(),t,done:false});save();render()}}
  else if(a==='m-ti'){const i=T().items.find(x=>x.id===id);i.done=!i.done;save();render()}
  else if(a==='m-di'){T().items=T().items.filter(x=>x.id!==id);save();render()}
  else if(a==='m-tns'){T().note=$('#m-tn').value;save();b.textContent='Gespeichert'}
  else if(a==='m-oldD'){const o=dOld();open('<h2>Alte Dateien prüfen</h2><p class="sub">Diese '+o.length+' Dateien wurden gespeichert, bevor Dateien einem Konto zugeordnet wurden. Übernimm nur die, die zu deinem Konto gehören. Nichts wird gelöscht.</p>'+o.map(d=>rw(d.name,size(d.size),'<button class="tag" data-act="m-adoptD" data-id="'+d.id+'">Übernehmen</button>')).join('')+'<div class="btns"><button class="pri" data-act="close">Schließen</button></div>')}
  else if(a==='m-adoptD'){const d=docs.find(x=>x.id===id);if(d&&meD()&&!d.o){tx('readwrite',s=>s.put({...d,o:meD()})).then(loadDocs).then(()=>{if(dlg.open)dlg.close();if(dOld().length)document.querySelector('[data-act="m-oldD"]')&&document.querySelector('[data-act="m-oldD"]').click()})}}
  else if(a==='m-getD'){const d=docs.find(x=>x.id===id);if(!d||(meD()?d.o&&d.o!==meD():d.o))return;const u=URL.createObjectURL(d.blob),l=document.createElement('a');l.href=u;l.download=d.name;l.click();setTimeout(()=>URL.revokeObjectURL(u),4000)}
  else if(a==='m-delD'){tx('readwrite',s=>s.delete(id)).then(loadDocs)}
  else if(a==='m-start'){ctx();const p=S.profs[+id];fz={n:p.n,m:p.m,end:Date.now()+p.m*60000};render()}
  else if(a==='m-stop'){fz=null;render()}
  else if(a==='m-newP')open('<h2>Neues Fokusprofil</h2><label>Name (zum Beispiel Schule)<input id="m-pn" autocomplete="off"></label><label>Minuten<input id="m-pm" type="number" inputmode="numeric" min="1" max="240"></label>'+btns('m-saveP'));
  else if(a==='m-saveP'){const n=v('#m-pn'),m=parseInt(v('#m-pm'),10);if(!n||!(m>0&&m<=240)){$(n?'#m-pm':'#m-pn').focus();return}S.profs.push({n,m});save();dlg.close();render()}
  else if(a==='m-delP'){S.profs.splice(+id,1);save();render()}
});
render();
})();
