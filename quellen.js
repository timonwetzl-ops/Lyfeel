/* LYFEEL – Seite „Quellen und Lizenzen“ (erreichbar über Einstellungen → Datenschutz).
   VORLÄUFIG: nennt nur, was im Programm nachweislich verwendet wird. Eine vollständige, rechtlich geprüfte Fassung steht noch aus. */
(()=>{
const A=(u,t)=>`<a href='${u}' target='_blank' rel='noopener noreferrer'>${t}</a>`;
views.quellen=()=>`<button class="back" data-act="go" data-v="set">‹ Einstellungen</button><h1>Quellen und Lizenzen</h1>`
+`<p class='sub q-pre'><b>Vorläufig:</b> Diese Liste ist noch nicht vollständig und wird noch rechtlich geprüft.</p>`
+`<div class='q-list'>`
+`<div class='q-it'><h3>Wetterdaten</h3><p>${A('https://open-meteo.com/','Open-Meteo.com')} · Lizenz: Creative Commons Attribution 4.0 (CC BY 4.0). ${A('https://open-meteo.com/en/licence','Lizenzhinweise von Open-Meteo')}</p></div>`
+`<div class='q-it'><h3>Schrift</h3><p>Space Grotesk · Copyright 2020 The Space Grotesk Project Authors · SIL Open Font License 1.1. ${A('fonts/OFL.txt','Lizenztext')}. Die Schrift wird von LYFEEL selbst ausgeliefert, nicht von Google-Servern.</p></div>`
+`<div class='q-it'><h3>Technik</h3><p>Google Firebase (Anmeldung, Datenbank, Hosting). Google Gemini über Firebase AI Logic (Feelix und Assistent).</p></div>`
+`</div>`;
const st=document.createElement('style');st.textContent=`.q-list{display:grid;gap:10px}.q-it{padding:14px 16px;border-radius:18px;border:1px solid var(--line);background:var(--soft)}.q-it h3{margin:0 0 6px}.q-it p{margin:0;line-height:1.55}.q-it a{color:var(--accent,#7c3aed)}.q-pre{padding:10px 12px;border-radius:12px;background:var(--soft)}`;document.head.appendChild(st);
})();
