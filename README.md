# Project Lucid - sito di presentazione

Sito statico (Next.js 16, `output: 'export'`) per presentare il progetto in classe. Tutto in italiano.

## Link

- **Sito online:** https://ghiacciodevelopments.github.io/project-lucid-site/
- **Presentazione (slide):** https://ghiacciodevelopments.github.io/project-lucid-site/presenta/
- **Download (release v1.0):** https://github.com/GhiaccioDevelopments/project-lucid-site/releases/tag/v1.0
  - Windows: https://github.com/GhiaccioDevelopments/project-lucid-site/releases/download/v1.0/ProjectLucid_Windows.zip
  - macOS: https://github.com/GhiaccioDevelopments/project-lucid-site/releases/download/v1.0/ProjectLucid_Mac.zip
- **Documento di progetto (PDF):** https://ghiacciodevelopments.github.io/project-lucid-site/docs/DOCUMENTO_PROGETTO.pdf

Il sito si pubblica da solo su GitHub Pages a ogni push su `main` (`.github/workflows/pages.yml`).

## Comandi
- `npm run dev` / `npm run build` (la cartella `out/` si ospita ovunque) / `npm run lint`
- `npm run serve` serve `out/` su http://localhost:4173, `npm run shots` fa gli screenshot in `shots/`
- Sottocartella (GitHub Pages): `NEXT_PUBLIC_BASE_PATH=/nome-repo npm run build`

## Cosa si aggiorna e dove
| Cosa | Dove |
|---|---|
| Diagramma E/R, entita', attributi, relazioni | sostituisci `content/project-lucid.erschema` e rifai la build (`scripts/build-er.mjs` lo rilegge da solo) |
| Tabelle SQL, RPC, RLS | sostituisci `content/schema_er.sql` (copia della migration) |
| Link di download Windows/macOS | `lib/downloads.ts` (campo `url`; vuoto = "Download in arrivo") |
| Video tutorial | `lib/media.ts` (`TUTORIAL_MP4` o `TUTORIAL_EMBED`) |
| PDF di progetto | `lib/media.ts` (`PROJECT_PDF_URL`) |
| Schema E/R PDF | `public/docs/SCHEMA_ER.pdf` |
| Testi, crediti, cronologia | `lib/content.ts` |
| Slide della presentazione (`/presenta`) | `components/Presenter.tsx` |

Gli zip del gioco NON sono nel repo. Font titoli: IM Fell English (SIL OFL, `public/fonts`).
