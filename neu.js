/* LYFEEL – Neuigkeiten (zentrale Liste). Feelix kennt NUR die Einträge, die hier stehen.
   Regel: Bei jedem Update, das live geht, hier einen Eintrag OBEN ergänzen (v = Nummer aus version.json).
   Nur tatsächlich veröffentlichte Funktionen eintragen, kurz und in einfacher Sprache. */
(()=>{
window.LY_NEU=[
{v:'2026-12-16-19',d:'31.12.2026',p:[
 'Neu: Ein Link kann das Formular für einen neuen Termin schon ausgefüllt öffnen (Titel, Datum, Von und Bis). Gespeichert wird erst, wenn du selbst auf „Speichern“ drückst.']},
{v:'2026-12-16-18',d:'17.12.2026',p:[
 'Am Handy sieht „Mehr“ jetzt aus wie ein App-Raster: Symbol oben, Name darunter, immer drei nebeneinander.',
 'Der Plus-Knopf sitzt jetzt überall genau unter Feelix.',
 'Geburtstage kannst du jetzt aus deinen Kontakten übernehmen: Mehr › Geburtstage › „Aus Kontakten übernehmen“. Du gibst dafür deine Kontakte als Datei (.vcf) frei; LYFEEL liest nur Namen und Geburtstage.',
 'Besser auf dem iPad und in schmalen Fenstern: Ganztagstermine werden sauber gekürzt, die Einstellungs-Leiste bricht um, und mit der Taste ? siehst du alle Tastaturkürzel.',
 'Der Bereich „Wege“ wurde wieder entfernt. Deine bisher gespeicherten Wege-Daten bleiben erhalten.']},
{v:'2026-12-16-17',d:'17.12.2026',p:[
 'Bessere Lesbarkeit: Wenn am Gerät „Transparenz reduzieren“ oder „Kontrast erhöhen“ eingeschaltet ist, zeigt LYFEEL feste, gut lesbare Flächen statt Glas.',
 'Die untere Leiste ist auch im verkleinerten Zustand besser bedienbar (größere Tippflächen, Vorlese-Hilfen lesen die Namen vor), und Inhalte blenden unter der Leiste weich aus.',
 'Auf Android und am Computer gibt es Kurzbefehle am App-Symbol: Kalender, Aufgaben und Tagesplan direkt öffnen.']},
{v:'2026-12-16-16',d:'17.12.2026',p:[
 'Die Seite „Mehr“ ist aufgeräumter: drei Kacheln nebeneinander, auch am Handy.',
 'Album und Dokumente findest du jetzt zusammen unter „Dateien“ (oben umschalten zwischen Fotos und Dokumenten).',
 'Neu: „Wege“ (wichtige Ziele und Strecken, verknüpft mit Terminen und Reisen). „Urlaub und Freizeit“ hat jetzt Ziel, Programm pro Tag, Packlisten-Vorlagen und einen Countdown. In „Finanzen“ gibt es Sparziele und eine Auswertung.',
 '„Als App installieren“ steht jetzt in den Einstellungen mit Anleitung für iPhone, iPad, Android und Computer. Außerdem ist „Erweitert“ in den Einstellungen besser sortiert, und Familien-Admins können einen neuen, sicheren Familiencode erstellen.']},
{v:'2026-12-16-15',d:'17.12.2026',p:[
 'Den Kalender-Import gibt es jetzt auch später: Einstellungen › Erweitert › Backup und Daten › „Kalender einrichten“. Du kannst jederzeit Termine aus Apple, Google, Outlook oder einer anderen Kalender-App (als .ics-Datei) nachladen; vorhandene Termine bleiben unverändert.']},
{v:'2026-12-16-14',d:'16.12.2026',p:[
 'Beim Einrichten kannst du angeben, welchen Kalender du bisher hattest. LYFEEL zeigt dir, wie du ihn als .ics-Datei exportierst, und holt deine Termine daraus herüber (ohne Zugriff auf dein Konto).',
 'Fotos im Album und Dateien unter Dokumente gehören jetzt zu deinem Konto. Alte Fotos und Dateien von diesem Gerät siehst du über „Alte … prüfen“ und kannst sie einzeln übernehmen.',
 'Der Änderungsverlauf zeigt die letzten Änderungen an Terminen, Aufgaben und Notizen (Einstellungen › Erweitert › Backup und Daten).',
 'Feelix weiß jetzt, was nach einem Update neu ist. Frag ihn einfach: „Was ist neu?“']},
{v:'2026-12-16-11',d:'16.12.2026',p:[
 'In den Einstellungen steht, ob alles in der Cloud gespeichert ist (Sync-Status), und „Wo sind meine Daten?“ erklärt, was wo liegt.',
 '„Daten prüfen“ findet und repariert kaputte oder doppelte Einträge (vorher wird automatisch eine Sicherung angelegt).',
 'Du kannst dein Konto selbst löschen (Einstellungen › Konto). Daten auf diesem Gerät bleiben dabei erhalten.',
 'Eine Familie kann bis zu 9 Personen haben. Familiencodes sind jetzt 8 Zeichen lang.']}
];
window.lyNeuText=()=>{try{return ' NEUIGKEITEN: Das sind die einzigen neuen Funktionen, die du kennst (neueste zuerst). Wenn der Nutzer fragt, was neu ist oder was LYFEEL kann, antworte kurz und nur daraus; erfinde nichts dazu und erwähne nichts, was hier nicht steht. Erwähne Neuigkeiten sonst nicht ungefragt. '+window.LY_NEU.slice(0,5).map(x=>x.d+': '+x.p.join(' ')).join(' | ')}catch(e){return ''}};
})();
