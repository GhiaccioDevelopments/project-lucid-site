// Prefisso per file in public/ (serve solo se il sito e' ospitato in una sottocartella).
export const withBase = (p: string) => (process.env.NEXT_PUBLIC_BASE_PATH || '') + p
