/* LYFEEL – Änderungsverlauf: merkt sich lokal die letzten 100 Änderungen an Terminen, Aufgaben und Notizen.
   Nur Titel, nur auf diesem Gerät. Es wird nichts gesendet. */
(()=>{
if(window.lyVerlauf)return;
const MAXN=100;const LOG0='lyfeel.verlauf.';const LOGK=()=>{let o='';try{o=localStorage.getItem('lyfeel.owner')||''}catch(e){}return LOG0+(o||'lokal')};
const LAB={events:['Termin','Termine'],tasks:['Aufgabe','Aufgaben'],notes:['Notiz','Notizen']};
const KEYN=()=>typeof KEY==='string'?KEY:'lyfeel.v1';
const esc2=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ttl=x=>String((x&&(x.t||x.title||x.name||x.text))||'ohne Titel').replace(/\s+/g,' ').slice(0,60);
const parse=j=>{try{return JSON.parse(j)}catch(e){return null}};
const rd=()=>{try{const a=JSON.parse(localStorage.getItem(LOGK())||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
const wr=a=>{try{localStorage.setItem(LOGK(),JSON.stringify(a.slice(-MAXN)))}catch(e){}};
const maps=o=>{const m={};Object.keys(LAB).forEach(k=>{m[k]=new Map();(o&&Array.isArray(o[k])?o[k]:[]).forEach(x=>{if(x&&typeof x==='object'&&x.id!==undefined)m[k].set(String(x.id),x)})});return m};
const diff=(a,b)=>{const out=[];Object.keys(LAB).forEach(k=>{const A=a[k],B=b[k];
  B.forEach((x,id)=>{if(!A.has(id))out.push([k,'neu',ttl(x)]);else if(JSON.stringify(A.get(id))!==JSON.stringify(x))out.push([k,'geändert',ttl(x)])});
  A.forEach((x,id)=>{if(!B.has(id))out.push([k,'gelöscht',ttl(x)])})});return out};
let last=localStorage.getItem(KEYN())||'',base=maps(parse(last));
const tick=()=>{let cur;try{cur=localStorage.getItem(KEYN())||''}catch(e){return}
  if(cur===last)return;last=cur;const nb=maps(parse(cur));const d=diff(base,nb);base=nb;if(!d.length)return;
  const t=Date.now(),l=rd();
  if(d.length>20)l.push({t,k:'',a:'viele',n:d.length+' Änderungen auf einmal (z. B. Import oder Wiederherstellung)'});
  else d.forEach(x=>l.push({t,k:x[0],a:x[1],n:x[2]}));
  wr(l)};
setInterval(tick,2000);
const nice=t=>{try{return new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
const dlg=()=>{const l=rd().slice().reverse();
  const rows=l.length?l.map(x=>'<div style="margin:6px 0"><b>'+esc2(x.k?LAB[x.k][0]+' '+x.a:'Sammeländerung')+'</b>: '+esc2(x.n)+'<br><span class="sub">'+esc2(nice(x.t))+'</span></div>').join(''):'<p class="sub">Noch keine Änderungen aufgezeichnet.</p>';
  if(typeof open==='function')open('<h2>Änderungsverlauf</h2><p class="sub">Die letzten '+MAXN+' Änderungen an Terminen, Aufgaben und Notizen auf diesem Gerät. Nur Titel, nichts wird gesendet.</p>'+rows+'<div class="btns"><button class="pri" data-act="close">Schließen</button></div>')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="vl-open"]');if(b){e.preventDefault();tick();dlg()}},true);
const inject=()=>{document.querySelectorAll('[data-sb]').forEach(w=>{if(w.querySelector('[data-act="vl-open"]'))return;
  const b=document.createElement('button');b.className='add';b.dataset.act='vl-open';b.textContent='Änderungsverlauf';w.insertBefore(document.createTextNode(' '),w.querySelector('p'));w.insertBefore(b,w.querySelector('p'))})};
let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(inject,80)}).observe(document.body,{childList:true,subtree:true});
setTimeout(inject,700);
window.lyVerlauf={tick,list:rd};
})();
