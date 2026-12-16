// Unico punto da modificare per i download.
// Quando gli zip sono caricati (GitHub Releases, Drive, itch...) incolla qui l'URL pubblico.
// Finche' `url` e' vuoto (o "#") il sito mostra "Download in arrivo".
// Dimensioni e SHA-256 sono quelli dei file reali sul PC (calcolati il 2026-12-16).

export type DownloadInfo = {
  id: 'windows' | 'macos'
  label: string
  fileName: string
  url: string
  bytes: number
  sha256: string
}

export const DOWNLOADS: Record<'windows' | 'macos', DownloadInfo> = {
  windows: {
    id: 'windows',
    label: 'Windows 10/11 (64 bit)',
    fileName: 'Project Lucid.zip',
    url: '', // <-- incolla qui il link al file
    bytes: 304096155,
    sha256: '5a642f4c9d8192500bd7d79ac47a1c2f024658a71ac4224c91f4c1faa619a45b',
  },
  macos: {
    id: 'macos',
    label: 'macOS (Intel + Apple Silicon)',
    fileName: 'ProjectLucid_Mac.zip',
    url: '', // <-- incolla qui il link al file
    bytes: 315891582,
    sha256: '57cdfdeadf6077b363e109d4e7bee1ba11b9cab1042381f7f19a4540a26ee775',
  },
}

export const isAvailable = (d: DownloadInfo) => d.url.trim() !== '' && d.url.trim() !== '#'

export function formatSize(bytes: number) {
  const mib = bytes / 1048576
  return `${mib.toFixed(1).replace('.', ',')} MiB`
}
