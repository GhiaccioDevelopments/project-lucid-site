// Contenuti del sito. Fonti: Docs/school/*, Docs/PROGRESS.md, Docs/MAC_BUILD.md, Docs/CREDITS.md, descrizione itch
// del repo del gioco. Niente numeri o date inventati: ogni voce ha la sua fonte nel progetto Unity.

export const FEATURES = [
  { t: 'Occhi dalla webcam', d: 'La webcam stima se hai gli occhi aperti o chiusi. Chiudi gli occhi e lo schermo diventa nero: certe creature si muovono solo quando non le guardi.' },
  { t: 'Microfono', d: 'Il gioco misura solo il livello di rumore. Se parli o urli, le creature ti sentono. Nessun suono viene registrato, salvato o inviato.' },
  { t: 'Mostri con intelligenza artificiale', d: 'THE WATCHER, THE NURSE, THE PATIENT: macchine a stati con vista, udito e un regista della tensione che decide il ritmo della paura.' },
  { t: 'Sei capitoli', d: 'Dal Saint Catherine Hospital abbandonato fino a THE LAST PATIENT, con enigmi ambientali, tastierini, codici e documenti da leggere.' },
  { t: 'Quattro finali', d: 'Escape, containment, lucid e secret: sono i quattro finali previsti dal gioco e registrati nel database.' },
  { t: 'Salvataggi nel cloud', d: 'Con un account i salvataggi vanno su un database PostgreSQL (Supabase), per riprendere la partita anche da un altro PC. Verificato sul server con richieste REST; dentro al gioco non ancora provato.' },
  { t: 'Classifica e trofei', d: 'Il server misura il tempo e controlla i checkpoint: la classifica è difficile da falsificare.' },
  { t: 'Accessibile e in due lingue', d: 'Sottotitoli, opzione "riduci jumpscare", "riduci luci lampeggianti", italiano e inglese con cambio immediato.' },
]

export const CONTROLS: [string, string][] = [
  ['Muoversi', 'W A S D'],
  ['Guardarsi intorno', 'Mouse'],
  ['Correre (consuma stamina)', 'Maiusc sinistro'],
  ['Accovacciarsi', 'Ctrl sinistro'],
  ['Interagire', 'E'],
  ['Torcia', 'F'],
  ['Suggerimento', 'H'],
  ['Inventario e documenti', 'Tab'],
  ['Pausa (e Calibra webcam)', 'Esc'],
  ['Occhi chiusi senza webcam', 'Tieni premuto B'],
]

export const CHAPTERS = [
  { n: 1, t: 'Il Saint Catherine Hospital', d: 'Ingresso, reception, corridoio e archivio. Quadro elettrico, tastierino e porta chiusa a chiave. Incontri THE WATCHER, che si muove solo quando non lo guardi.' },
  { n: 2, t: 'THE NURSE', d: 'Una figura che non ti vede ma ti ascolta: ogni rumore conta.' },
  { n: 3, t: 'THE OPERATION', d: 'Una lampada scialitica, vassoi di ferri chirurgici, la posta pneumatica e un boss nel corridoio verso le scale.' },
  { n: 4, t: 'BELOW', d: 'I sotterranei: cemento, generatore, un airlock e un monitor che mostra una telecamera.' },
  { n: 5, t: 'LUCID-09', d: 'Registrazioni a tempo, nastri e un cassetto da aprire con il codice giusto, mentre THE NURSE gira per i corridoi.' },
  { n: 6, t: 'THE LAST PATIENT', d: 'Il capitolo finale, con i quattro finali del gioco.' },
]

export const TIPS = [
  'Gioca al buio e con le cuffie: l\'audio è metà del gioco.',
  'Siediti come giocherai davvero e illumina il volto di fronte prima di calibrare la webcam.',
  'Se THE WATCHER non reagisce ai tuoi occhi, premi F4: la prima riga indica il primo problema (calibrazione mancante, nessun volto, webcam non attiva).',
  'Ti serve un aiuto con un enigma? Premi H per un suggerimento discreto.',
  'Webcam e microfono non servono per finire il gioco: senza webcam THE WATCHER si muove nei blackout e quando tieni premuto B.',
]

export const TIMELINE = [
  { d: '26 novembre 2026', t: 'Si parte', x: 'Verifica dell\'ambiente, analisi degli asset, player controller con la prima stanza, schema iniziale del database e migrazioni SQL, microfono e primo THE WATCHER.' },
  { d: '27 novembre', t: 'Arte e suono del Capitolo 1', x: 'Art pass del Capitolo 1, modello 3D di THE WATCHER, musica e ambienze. Il plugin MediaPipe compila in Unity.' },
  { d: '29 novembre', t: 'Capitoli 2-6', x: 'THE NURSE, THE PATIENT, kit degli enigmi, boss, i quattro finali, art pass dei capitoli 2 e 3.' },
  { d: '30 novembre', t: 'Paura e realismo', x: 'Palpebre realistiche, jumpscare, allucinazioni, luci e passi per superficie. Test: 1555 EditMode e 13 PlayMode verdi. Primo trailer montato.' },
  { d: '1-2 dicembre', t: 'Modelli, suoni, "Paura v2"', x: 'Modelli 3D e texture dei raccoglibili (CC0 e CC-BY). Decisione: nessuna voce parlata nel gioco, solo testo e suoni. Nuovo sistema di spaventi.' },
  { d: '3-4 dicembre', t: 'Playtest e menu', x: 'Correzioni dopo il playtest, "DreadDirector", menu principale horror e immagini promozionali.' },
  { d: '5 dicembre', t: 'Boss e audio reale', x: 'Boss del Capitolo 3 e passata di suoni reali CC0 da Freesound.' },
  { d: '6 dicembre', t: 'Il database va online', x: 'Progetto Supabase reale: migrazioni applicate, test pgTAP verdi sul server, salvataggi nel cloud. EditMode 2518/2518.' },
  { d: '14 dicembre', t: 'Database sul modello E/R', x: 'Ristrutturazione del database sullo schema E/R (12 tabelle, poi 13 con GIOCA) applicata al server dopo un backup; supporto macOS; schema E/R in PDF.' },
  { d: '16 dicembre', t: 'GIOCA N:M sul database live', x: 'Schema E/R aggiornato dallo studente e relazione GIOCA N:M applicata al database live (13 tabelle). Test pgTAP sul live: 68 + 37 + 36 = 141 test verdi.' },
]

export const TOOLS = [
  { n: 'Unity 6', d: 'Motore di gioco (versione 6000.6.7f1), render URP, nuovo Input System, NavMesh per le creature.' },
  { n: 'C#', d: 'Tutto il codice di gioco, con la logica pura separata dai MonoBehaviour e testabile senza scena.' },
  { n: 'MediaPipe Face Landmarker', d: 'Riconoscimento del volto e delle palpebre sulla CPU (plugin MediaPipeUnityPlugin 0.16.3). Tutto in locale.' },
  { n: 'Supabase / PostgreSQL', d: 'Database relazionale, autenticazione (GoTrue) e API REST (PostgREST). Nessun server scritto da noi.' },
  { n: 'SQL e pgTAP', d: 'Migrazioni versionate, RLS, funzioni RPC in PL/pgSQL e test SQL con pgTAP.' },
  { n: 'Test EditMode / PlayMode', d: 'Unity Test Framework: ultimi conteggi documentati 2518 EditMode (6 dicembre) e 13 PlayMode (30 novembre), tutti verdi.' },
  { n: 'Git', d: 'Controllo di versione del progetto, con commit di checkpoint prima di ogni passo importante.' },
  { n: 'Blender', d: 'Conversione dei modelli 3D dei raccoglibili da glTF a FBX (scala reale, normali ricalcolate).' },
  { n: 'ffmpeg e Python', d: 'Montaggio del trailer e script che tagliano e trattano i suoni (numpy, scipy).' },
  { n: 'ER Studio (file .erschema)', d: 'Il diagramma E/R. Questo sito lo legge e ridisegna da solo.' },
  { n: 'Next.js, React, Tailwind', d: 'Questo sito di presentazione, statico, generato dal file E/R e dalle migrazioni SQL.' },
]

export const CREDIT_CC_BY = [
  { w: '"Death At My Heels" (musica d\'inseguimento)', a: 'Varon Kein', l: 'CC BY 3.0', u: 'https://opengameart.org/content/mc-death-at-my-heels' },
  { w: '"Key 9" (chiave)', a: 'plaggy', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/cc0-key-9-2b72a24dbf594086b02d168ea9280b89' },
  { w: '"Document File Folder - Manilla"', a: 'PolyDavid', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/free-low-poly-document-file-folder-manilla-ba725589a1074659a7007e596ccf40da' },
  { w: '"Clipboard"', a: 'tumble3D', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/clipboard-fe5adf8c480e4817a29ba334c6963eac' },
  { w: '"Pill (Capsule)" (capsula della posta pneumatica)', a: 'Kroko.blend', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/pill-capsule-93518f94ebd540c3b9da45ab67cf5590' },
  { w: '"Film Reel" (bobina)', a: 'sedayuzlu', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/film-reel-c099527235af42b4a30898e7ca66c565' },
]

export const CREDIT_CC0 = [
  { g: 'Kenney (CC0)', t: 'RPG Audio, Interface Sounds, UI SFX Set: passi, porte, serrature, tastierino, menu. www.kenney.nl' },
  { g: 'OpenGameArt (CC0)', t: 'Cleyton Kauffman (quadro elettrico), W. Forster (cardini), Cough-E (maniglia), bart (orologio).' },
  { g: 'ambientCG (CC0)', t: 'Texture "Paper 001" di Lennart Demes, ambientcg.com.' },
  {
    g: 'Freesound.org (CC0)',
    t: 'jerry.berumen, LOVEBURD, JohnsonBrandEditing, dnewtonjr, MarcusGraham325, DanJFilms, RutgerMuller, crcavol, Rudmer_Rotteveel, miekyj, Under7dude, Nox_Sound, Hazelr1ver, JeffWojo, TRP, brunoboselli, SukritSen, scruss, tt_runscript, bruno.auzet, kyles, parabolix, follytowers, moai15, baryy, se2001, qubodup, Nightflame, Mrguff, jtnewlin13, florianreichelt, Vrymaa, Sanderboah, martian, pascalcolors, xkeril, Mihacappy, FenrirFangs, nielstii, JarredGibb. Altre registrazioni CC0 (porte, impatti, foley, capitolo 3) sono elencate nel progetto in Assets/_Project/Audio/ThirdParty/SOURCES_2026-12-05.md.',
  },
]

export const CREDIT_STORE = [
  { a: 'Demon Doll G1', n: 'Modello di THE WATCHER (4 pose statiche ricavate dalle ossa)' },
  { a: 'Scary Evil Character Pack (HazemSA09)', n: 'THE NURSE' },
  { a: 'HOLLOWS - Functional Horror Props', n: 'Arredi e materiali degli ambienti' },
  { a: 'Asset pack for horror game (Crash Psycho)', n: 'Ambienti' },
  { a: 'Hospital Horror Pack (Dnk_Dev)', n: 'Ambienti' },
  { a: 'Paranormal Horror Music Pack Vol. 1 (Gil Guzman)', n: 'Musica di esplorazione' },
  { a: 'Eldritch Horror Theme (Dribs)', n: 'Tema del menu' },
  { a: 'Free Horror Ambience 2 (N91music)', n: 'Ambienze' },
]

export const CREDIT_FONTS = [
  { f: 'IM Fell English', a: 'Igino Marini', l: 'SIL OFL 1.1', n: 'Font di tutta l\'interfaccia del gioco e dei titoli di questo sito' },
  { f: 'Creepster', a: 'The Creepster Project Authors', l: 'SIL OFL 1.1', n: 'Titoli e schermate inquietanti nel gioco' },
  { f: 'Stardos Stencil', a: 'Vernon Adams', l: 'SIL OFL 1.1', n: 'Cartelli sulle porte' },
  { f: 'Special Elite', a: 'Astigmatic', l: 'Apache 2.0', n: 'Documenti, note e targhe' },
]

export const CREDIT_LIBS = [
  'MediaPipe Face Landmarker (Google, Apache 2.0) con MediaPipeUnityPlugin 0.16.3 di homuler (MIT)',
  'Unity 6 (Unity Technologies)',
  'Supabase: PostgreSQL, GoTrue, PostgREST',
  'Questo sito: Next.js, React, Tailwind CSS, Framer Motion',
]

