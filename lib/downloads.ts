// Unico punto da modificare per i download.
// Gli URL sono quelli della release GitHub v1.0 (che ancora non esiste).
// Per pubblicare i download basta mettere RELEASE_PUBBLICATA = true (un solo booleano) dopo aver creato la release.
// Finche' e' false il sito mostra "Download in arrivo".
// Dimensioni e SHA-256 sono quelli dei file reali sul PC (calcolati il 2026-12-16, build del 16/12).

const RELEASE_PUBBLICATA = false
const RELEASE_BASE = 'https://github.com/GhiaccioDevelopments/project-lucid-site/releases/download/v1.0'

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
    fileName: 'ProjectLucid_Windows.zip',
    url: `${RELEASE_BASE}/ProjectLucid_Windows.zip`,
    bytes: 304192083,
    sha256: '96ade69fa70f907672102edf13595c2f9db6035b6872f4a2aa18e05ec8db3222',
  },
  macos: {
    id: 'macos',
    label: 'macOS (Intel + Apple Silicon)',
    fileName: 'ProjectLucid_Mac.zip',
    url: `${RELEASE_BASE}/ProjectLucid_Mac.zip`,
    bytes: 315891582,
    sha256: '57cdfdeadf6077b363e109d4e7bee1ba11b9cab1042381f7f19a4540a26ee775',
  },
}

export const isAvailable = (d: DownloadInfo) => RELEASE_PUBBLICATA && d.url.trim() !== '' && d.url.trim() !== '#'

export function formatSize(bytes: number) {
  const mib = bytes / 1048576
  return `${mib.toFixed(1).replace('.', ',')} MiB`
}
