import type { NextConfig } from 'next'

// Per GitHub Pages in sottocartella: NEXT_PUBLIC_BASE_PATH=/nome-repo npm run build
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
}
export default config
