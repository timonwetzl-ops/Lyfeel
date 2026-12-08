/* LYFEEL – Gesetzliche Feiertage im Kalender, je nach Bundesland.
   Ein- und ausschalten und Bundesland wählen im Kalender-Menü (drei Striche). */
(()=>{
const LAND=[['BW','Baden-Württemberg'],['BY','Bayern'],['BE','Berlin'],['BB','Brandenburg'],['HB','Bremen'],['HH','Hamburg'],['HE','Hessen'],['MV','Mecklenburg-Vorpommern'],['NI','Niedersachsen'],['NW','Nordrhein-Westfalen'],['RP','Rheinland-Pfalz'],['SL','Saarland'],['SN','Sachsen'],['ST','Sachsen-Anhalt'],['SH','Schleswig-Holstein'],['TH','Thüringen']];
const H=()=>({on:true,land:'SN',...((S.set||{}).hol||{})});
const setH=o=>{S.set={...(S.set||{}),hol:{...H(),...o}};save()};
/* Ostersonntag nach der Gauß'schen Osterformel (Gregorianisch) */
const easter=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da,12)};
const plus=(dt,n)=>{const x=new Date(dt);x.setDate(x.getDate()+n);return iso(x)};
const cache={};
const list=(y,land)=>{const key=y+land;if(cache[key])return cache[key];const E=easter(y),f=s=>y+'-'+s;const bb=new Date(y,10,22,12);while(bb.getDay()!==3)bb.setDate(bb.getDate()-1);
const all=[['Neujahr',f('01-01')],['Heilige Drei Könige',f('01-06'),'BW BY ST'],['Internationaler Frauentag',f('03-08'),'BE MV'],['Karfreitag',plus(E,-2)],['Ostersonntag',iso(E),'BB'],['Ostermontag',plus(E,1)],['Tag der Arbeit',f('05-01')],['Christi Himmelfahrt',plus(E,39)],['Pfingstsonntag',plus(E,49),'BB'],['Pfingstmontag',plus(E,50)],['Fronleichnam',plus(E,60),'BW BY HE NW RP SL'],['Mariä Himmelfahrt',f('08-15'),'SL'],['Weltkindertag',f('09-20'),'TH'],['Tag der Deutschen Einheit',f('10-03')],['Reformationstag',f('10-31'),'BB HB HH MV NI SN ST SH TH'],['Allerheiligen',f('11-01'),'BW BY NW RP SL'],['Buß- und Bettag',iso(bb),'SN'],['Heiligabend',f('12-24')],['1. Weihnachtstag',f('12-25')],['2. Weihnachtstag',f('12-26')],['Silvester',f('12-31')]];
const o={};all.filter(x=>!x[2]||x[2].split(' ').includes(land)).forEach(x=>{o[x[1]]=x[0]});return cache[key]=o};
const name=d=>{const h=H();if(!h.on)return '';return list(+d.slice(0,4),h.land)[d]||''};
window.lyHoliday=name;window.lyLands=LAND;window.lyHolSet=setH;
const p0=window.lyCalExtra;
window.lyCalExtra=d=>{const r=p0?p0(d):[];const n=name(d);return n?[{id:'hol-'+d,t:n,d,time:'',c:'#b45309',hol:true},...r]:r};
const s0=window.lyCalShow;
window.lyCalShow=e=>e.hol?H().on:(s0?s0(e):true);
/* Eintrag im Kalender-Menü */
const landName=k=>(LAND.find(x=>x[0]===k)||['',''])[1];
window.lyHolRow=()=>{const h=H();return `<button class='calf-row' data-act='calf-hol'><span class='calf-box ${h.on?'on':''}'>${h.on?'✓':''}</span><span class='calf-dot' style='background:#b45309'></span><span class='calf-txt'><b>Feiertage</b><small>${landName(h.land)}</small></span></button>`+(h.on?`<label class='calf-land'>Bundesland<select id='calf-land'>${LAND.map(([k,n])=>`<option value='${k}' ${k===h.land?'selected':''}>${n}</option>`).join('')}</select></label>`:'')};
document.addEventListener('click',e=>{if(e.target.closest(`[data-act='calf-hol']`))setH({on:!H().on})},true);
document.addEventListener('change',e=>{if(e.target.id!=='calf-land')return;setH({land:e.target.value});render();const s=e.target.closest('.calf-land'),p=s&&s.previousElementSibling,sm=p&&p.querySelector('small');if(sm)sm.textContent=landName(e.target.value)});
/* Tippen auf einen Feiertag zeigt kurz den Namen */
document.addEventListener('click',e=>{const b=e.target.closest(`[data-act='x-editEv'][data-id^='hol-']`);if(!b)return;e.stopImmediatePropagation();e.preventDefault();const d=b.dataset.id.slice(4);open(`<h2>${esc(name(d))}</h2><p class='sub'>${nice(d)} · ${['Heiligabend','Silvester'].includes(name(d))?'kein gesetzlicher Feiertag, aber oft ab mittags frei':'gesetzlicher Feiertag in '+landName(H().land)}</p><div class='btns'><button class='pri' data-act='close'>OK</button></div>`)},true);
const st=document.createElement('style');st.textContent=`.calf-land{display:block;margin:2px 0 6px 38px;font-size:12px;color:var(--mut)}.calf-land select{display:block;width:100%;margin-top:4px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);font:inherit;font-size:14px}`;document.head.appendChild(st);
})();
