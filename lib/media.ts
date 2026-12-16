// Video e documenti: unico punto da modificare.

// Trailer (v2) su Streamable.
export const TRAILER_EMBED = 'https://streamable.com/e/wqmpi0'
export const TRAILER_PAGE = 'https://streamable.com/wqmpi0'

// Video tutorial (3-5 minuti). Imposta UNO dei due:
//  - TUTORIAL_MP4: file in public/ (es. '/video/tutorial.mp4'), niente file pesanti nel repo se possibile
//  - TUTORIAL_EMBED: URL di embed (YouTube '.../embed/ID', Streamable '.../e/ID', ...)
// Se entrambi sono vuoti il sito mostra il segnaposto "Il video tutorial arriva presto".
export const TUTORIAL_MP4 = '/video/tutorial.mp4'
export const TUTORIAL_EMBED = ''
export const TUTORIAL_POSTER = '/img/titolo.webp'

// Documento PDF di progetto (E/R, entita' e attributi, relazioni, schermate, come abbiamo lavorato).
// Es. '/docs/Project_Lucid_documento.pdf' (file in public/docs/) oppure un URL esterno.
// Vuoto = "in arrivo".
export const PROJECT_PDF_URL = '/docs/DOCUMENTO_PROGETTO.pdf'

// Schema E/R in PDF (gia' nel sito).
export const ER_PDF_URL = '/docs/SCHEMA_ER.pdf'
