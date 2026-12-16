/* LYFEEL – Datensicherung: Export-Hinweis, Importvorschau (ersetzen oder zusammenführen),
   3 rollierende lokale Sicherungen (IndexedDB) und Schutz vor versehentlichem Leeren der Cloud.
   Alles bleibt auf dem Gerät. Es wird nichts gesendet. */
(()=>{
if(window.lySicherung)return;
const DB='lyfeel-backup',ST='b',MAXN=3,AUTO_MIN=30*60*1000;
const LAB={events:'Termine',tasks:'Aufgaben',notes:'Notizen',money:'Finanzen',school:'Schule',grades:'Noten',rem:'Erinnerungen',trips:'Urlaub',focus:'Fokus'};
const BAD=new Set(['__proto__','constructor','prototype']);
const esc2=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dbo=()=>new Promise((ok,no)=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(ST,{keyPath:'id',autoIncrement:true})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const tx=(db,mode,fn)=>new Promise((ok,no)=>{const t=db.transaction(ST,mode);let res;t.oncomplete=()=>ok(res);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error);res=fn(t.objectStore(ST))});
const raw=async()=>{const db=await dbo();const a=await new Promise((ok,no)=>{const r=db.transaction(ST).objectStore(ST).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});db.close();return a.sort((x,y)=>y.id-x.id)};
const mine=x=>(x.o===undefined?!own():x.o===own());
const all=async()=>(await raw()).filter(mine);
const count=o=>{let n=0;if(o&&typeof o==='object')Object.keys(LAB).forEach(k=>{if(Array.isArray(o[k]))n+=o[k].length});return n};
const own=()=>{try{return localStorage.getItem('lyfeel.owner')||''}catch(e){return ''}};
const parse=j=>{try{return JSON.parse(j)}catch(e){return null}};
const nice=t=>{try{return new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return t}};
let lastAuto=0;
let queue=Promise.resolve();
const snap=(j,w,f)=>{const r=queue.then(()=>snap0(j,w,f));queue=r.catch(()=>{});return r};
async function snap0(json,why,force){
  try{
    if(typeof json!=='string')json=JSON.stringify(S);
    const o=parse(json);if(!o||count(o)===0&&!force)return false;
    const now=Date.now();
    if(!force&&now-lastAuto<AUTO_MIN)return false;
    const db=await dbo();
    const list=await new Promise((ok,no)=>{const r=db.transaction(ST).objectStore(ST).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
    list.sort((a,b)=>b.id-a.id);
    const ml=list.filter(mine);
    if(ml.length&&ml[0].json===json){db.close();return true}
    await tx(db,'readwrite',s=>{s.add({t:new Date().toISOString(),why:why||'',n:count(o),json,o:own()});
      ml.slice(MAXN-1).forEach(x=>s.delete(x.id))});
    db.close();if(!force)lastAuto=now;return true;
  }catch(e){console.warn('Sicherung',e);return false}
}
const dayKey='lyfeel.sbTag';
const daily=()=>{try{const d=new Date().toISOString().slice(0,10)+':'+own();if(localStorage.getItem(dayKey)===d)return;
  snap(JSON.stringify(S),'Tagessicherung',true).then(ok=>{if(ok)localStorage.setItem(dayKey,d)})}catch(e){}};
setTimeout(daily,4000);

/* ---------- Schutz vor stark verkleinerten Daten (vor dem Hochladen) ---------- */
let freigabe=false,fragt=false;
const guard={
  erlaubt(vorher,nachher){
    if(freigabe){freigabe=false;return true}
    const a=count(parse(vorher)),b=count(parse(nachher));
    if(a<10||b>=a*0.2)return true;
    if(!fragt){fragt=true;
      snap(vorher,'Vor starker Verkleinerung',true).then(()=>{
        const html='<h2>Sehr viel weniger Daten?</h2><p class="sub">Dein Stand hat jetzt nur noch '+b+' statt '+a+' Einträge. Wenn du das nicht gewollt hast, stelle deinen vorherigen Stand wieder her. Er wurde vorher auf diesem Gerät gesichert.</p><div class="btns"><button data-act="sb-back">Vorherigen Stand wiederherstellen</button><button class="pri" data-act="sb-keep">Ja, so speichern</button></div>';
        if(typeof dlg!=='undefined'&&!dlg.open&&typeof open==='function')open(html);else fragt=false;
      });
    }
    return false;
  }
};

/* ---------- Dialoge ---------- */
const show=h=>{if(typeof open==='function')open(h)};
const close=()=>{try{dlg.close()}catch(e){}};
let pend=null;
const reload=async()=>{
  let ok=true;try{if(window.lyfeelFlush)ok=await window.lyfeelFlush()}catch(e){ok=false}
  if(ok)location.reload();
  else show('<h2>Gespeichert, aber noch nicht in der Cloud</h2><p class="sub">Die Daten sind auf diesem Gerät wiederhergestellt. Verbinde dich mit dem Internet und lade LYFEEL dann neu, damit sie auch in deinem Konto ankommen.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>');
};
const apply=async(obj,why)=>{
  await snap(JSON.stringify(S),why,true);
  const nu={...(typeof EMPTY==='function'?EMPTY():{}),...obj};
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,nu);
  freigabe=true;save();close();await reload();
};
const clean=o=>{const r={};Object.keys(o).forEach(k=>{if(!BAD.has(k))r[k]=o[k]});return r};
const valid=d=>{
  if(!d||typeof d!=='object'||Array.isArray(d))return 'Diese Datei ist kein LYFEEL-Backup.';
  let known=0;
  for(const k of Object.keys(LAB)){if(k in d){known++;if(!Array.isArray(d[k]))return 'Die Datei ist beschädigt ('+LAB[k]+').';
    if(d[k].some(x=>x===null||typeof x!=='object'))return 'Die Datei ist beschädigt ('+LAB[k]+').'}}
  if(!known)return 'Diese Datei ist kein LYFEEL-Backup.';
  if(JSON.stringify(d).length>900000)return 'Die Datei ist zu groß für LYFEEL.';
  return '';
};
const mergeData=(cur,inc)=>{
  const out={...cur};
  Object.keys(inc).forEach(k=>{
    if(Array.isArray(inc[k])&&Array.isArray(cur[k])){
      const ids=new Set(cur[k].filter(x=>x&&x.id!=null).map(x=>x.id));
      const have=new Set(cur[k].map(x=>JSON.stringify(x)));
      out[k]=[...cur[k],...inc[k].filter(x=>x&&typeof x==='object'&&(x.id!=null?!ids.has(x.id):!have.has(JSON.stringify(x))))];
    }else if(!(k in cur)||(Array.isArray(cur[k])&&!cur[k].length)||cur[k]==null)out[k]=inc[k];
  });
  return out;
};
const preview=(inc,meta)=>{
  const rows=Object.keys(LAB).filter(k=>Array.isArray(inc[k])||Array.isArray(S[k])).map(k=>'<tr><td>'+LAB[k]+'</td><td style="text-align:right">'+(Array.isArray(inc[k])?inc[k].length:0)+'</td><td style="text-align:right;opacity:.7">'+(Array.isArray(S[k])?S[k].length:0)+'</td></tr>').join('');
  const a=count(S),b=count(inc);
  const warn=a>=10&&b<a*0.2?'<p class="sub" style="color:#ef4444">Achtung: Die Datei enthält viel weniger Einträge als du jetzt hast.</p>':'';
  show('<h2>Backup einlesen</h2><p class="sub">'+(meta?'Erstellt am '+esc2(meta)+'. ':'')+'Vorher sichere ich deinen jetzigen Stand automatisch auf diesem Gerät.</p><table style="width:100%;margin:6px 0"><tr style="opacity:.7"><td></td><td style="text-align:right">Datei</td><td style="text-align:right">Jetzt</td></tr>'+rows+'</table>'+warn+'<p class="sub"><b>Zusammenführen</b> fügt nur neue Einträge hinzu. <b>Ersetzen</b> ersetzt alles auf diesem Gerät durch die Datei.</p><div class="btns"><button data-act="close">Abbrechen</button><button data-act="sb-merge">Zusammenführen</button><button class="pri" data-act="sb-replace">Ersetzen</button></div>');
};

document.addEventListener('change',e=>{
  if(!e.target||e.target.id!=='x-file')return;
  e.stopImmediatePropagation();
  const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  if(f.size>2000000){show('<h2>Das hat nicht geklappt</h2><p class="sub">Die Datei ist zu groß für LYFEEL.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>');return}
  f.text().then(t=>{
    const j=JSON.parse(t),d=j&&(j.daten||j.data||j),err=valid(d);
    if(err)throw err;
    pend=clean(d);preview(pend,j.exportiert?nice(j.exportiert):'');
  }).catch(m=>show('<h2>Das hat nicht geklappt</h2><p class="sub">'+esc2(typeof m==='string'?m:'Diese Datei ist kein LYFEEL-Backup.')+'</p><div class="btns"><button class="pri" data-act="close">OK</button></div>'));
},true);

let expOk=false;
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='x-exp'){
    if(expOk){expOk=false;return}
    e.stopImmediatePropagation();e.preventDefault();
    show('<h2>Backup herunterladen</h2><p class="sub">Die Datei enthält alle deine Daten im Klartext, zum Beispiel Termine, Noten, Notizen und Namen. Bewahre sie sicher auf und gib sie nicht an Fremde weiter. Sie wird nur auf dein Gerät geladen.</p><div class="btns"><button data-act="close">Abbrechen</button><button class="pri" data-act="sb-exp">Herunterladen</button></div>');
  }else if(a==='sb-exp'){
    close();expOk=true;const t=document.createElement('button');t.dataset.act='x-exp';t.style.display='none';document.body.appendChild(t);t.click();t.remove();
  }else if(a==='sb-replace'&&pend){const p=pend;pend=null;apply(p,'Vor Import (ersetzen)')}
  else if(a==='sb-merge'&&pend){const p=pend;pend=null;apply(mergeData(S,p),'Vor Import (zusammenführen)')}
  else if(a==='sb-keep'){fragt=false;freigabe=true;close();if(window.lyfeelPush)window.lyfeelPush()}
  else if(a==='sb-back'){fragt=false;all().then(l=>{const x=l.find(z=>z.why==='Vor starker Verkleinerung')||l[0];if(x)apply(parse(x.json)||{},'Vor Wiederherstellung')})}
  else if(a==='sb-list'){listDlg()}
  else if(a==='sb-chk'){pruefDlg()}
  else if(a==='sb-fix'){repariere()}
  else if(a==='sb-rest'){const id=+b.dataset.id;all().then(l=>{const x=l.find(z=>z.id===id);if(!x)return;
    const o=parse(x.json);if(!o)return;
    show('<h2>Diese Sicherung wiederherstellen?</h2><p class="sub">Stand vom '+esc2(nice(x.t))+' ('+x.n+' Einträge). Dein jetziger Stand wird vorher gesichert.</p><div class="btns"><button data-act="sb-list">Zurück</button><button class="pri" data-act="sb-rest2" data-id="'+id+'">Wiederherstellen</button></div>')})}
  else if(a==='sb-rest2'){const id=+b.dataset.id;all().then(l=>{const x=l.find(z=>z.id===id);if(x)apply(parse(x.json)||{},'Vor Wiederherstellung')})}
},true);

const listDlg=()=>all().then(l=>{
  const rows=l.length?l.map(x=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0"><span>'+esc2(nice(x.t))+'<br><span class="sub">'+x.n+' Einträge'+(x.why?' · '+esc2(x.why):'')+'</span></span><button class="add" data-act="sb-rest" data-id="'+x.id+'">Öffnen</button></div>').join(''):'<p class="sub">Noch keine Sicherung auf diesem Gerät.</p>';
  show('<h2>Sicherungen auf diesem Gerät</h2><p class="sub">Die letzten drei Stände. LYFEEL legt sie selbst an, einmal am Tag und vor riskanten Änderungen.</p>'+rows+'<div class="btns"><button class="pri" data-act="close">Schließen</button></div>');
}).catch(()=>show('<h2>Nicht verfügbar</h2><p class="sub">Dein Browser erlaubt hier keine lokalen Sicherungen. Nutze „Backup herunterladen“.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>'));

/* Datenprüfung: findet kaputte oder doppelte Einträge. Repariert nur nach Sicherung und Zustimmung. */
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const scan=d=>{const r={bad:0,noid:0,dupSame:0,dupDiff:0,date:0,total:0};
  Object.keys(LAB).forEach(k=>{if(!Array.isArray(d[k]))return;const seen=new Map();
    d[k].forEach(x=>{r.total++;if(!isObj(x)){r.bad++;return}
      if(k==='events'&&x.d!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(String(x.d)))r.date++;
      if(x.id===undefined||x.id===null||x.id===''){r.noid++;return}
      const key=String(x.id);if(seen.has(key)){(seen.get(key)===JSON.stringify(x)?r.dupSame++:r.dupDiff++)}else seen.set(key,JSON.stringify(x))});});
  return r};
const pruefDlg=()=>{const r=scan(S),n=r.bad+r.noid+r.dupSame+r.dupDiff;
  const li=[];if(r.bad)li.push(r.bad+' leere oder beschädigte Einträge');if(r.noid)li.push(r.noid+' Einträge ohne Kennung');if(r.dupSame)li.push(r.dupSame+' doppelte Einträge');if(r.dupDiff)li.push(r.dupDiff+' Einträge mit gleicher Kennung');
  const dt=r.date?'<p class="sub">Außerdem haben '+r.date+' Termine ein ungewöhnliches Datum. Die lasse ich unverändert, schau sie dir selbst an.</p>':'';
  if(!n)show('<h2>Daten geprüft</h2><p class="sub">Alles in Ordnung. '+r.total+' Einträge geprüft.</p>'+dt+'<div class="btns"><button class="pri" data-act="close">OK</button></div>');
  else show('<h2>Das habe ich gefunden</h2><p class="sub">'+li.map(esc2).join('<br>')+'</p>'+dt+'<p class="sub">Vor der Reparatur wird eine Sicherung angelegt. Gute Einträge bleiben unverändert.</p><div class="btns"><button data-act="close">Nicht jetzt</button><button class="pri" data-act="sb-fix">Reparieren</button></div>')};
const repariere=async()=>{
  try{await snap(JSON.stringify(S),'Vor Datenreparatur',true)}catch(e){}
  let nid=0;const mk=()=>'r'+Date.now().toString(36)+(nid++).toString(36);
  Object.keys(LAB).forEach(k=>{if(!Array.isArray(S[k]))return;const seen=new Map(),out=[];
    S[k].forEach(x=>{if(!isObj(x))return;
      if(x.id===undefined||x.id===null||x.id===''){x.id=mk();out.push(x);return}
      const key=String(x.id),js=JSON.stringify(x);
      if(seen.has(key)){if(seen.get(key)===js)return;x.id=mk()}else seen.set(key,js);
      out.push(x)});
    S[k]=out});
  try{save()}catch(e){}
  show('<h2>Repariert</h2><p class="sub">Die Daten sind bereinigt. Die Sicherung davor findest du unter „Sicherungen auf diesem Gerät“.</p><div class="btns"><button class="pri" data-act="close">OK</button></div>');
  try{render()}catch(e){}};

/* Zeile „Sicherungen auf diesem Gerät“ in den Abschnitt Backup und Daten einfügen */
const inject=()=>{
  const heads=[...document.querySelectorAll('main summary, main h2')].filter(x=>x.textContent.trim()==='Backup und Daten');
  heads.forEach(h=>{
    const box=h.tagName==='SUMMARY'?h.parentElement.querySelector('.stx-b'):h.parentElement;
    if(!box||box.querySelector('[data-sb]'))return;
    const btn=box.querySelector('[data-act="x-exp"]');if(!btn)return;
    const w=document.createElement('div');w.dataset.sb='1';
    w.innerHTML='<button class="add" data-act="sb-list">Sicherungen auf diesem Gerät</button> <button class="add" data-act="sb-chk">Daten prüfen</button><p class="sub" style="margin-top:6px">Backup-Dateien enthalten deine persönlichen Daten. Bewahre sie sicher auf.</p>';
    btn.insertAdjacentElement('afterend',w);
  });
};
let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(inject,60)}).observe(document.body,{childList:true,subtree:true});
setTimeout(inject,500);

window.lySicherung={pruefen:()=>scan(S),snap,list:all,erlaubt:guard.erlaubt,count,merge:mergeData,valid,vorUeberschreiben:j=>snap(j,'Vor Cloud-Stand',false)};
})();
