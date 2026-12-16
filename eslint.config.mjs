import next from 'eslint-config-next/core-web-vitals'
const config = [...next, { ignores: ['scripts/**', '.next/**', 'out/**', 'shots/**'] }]
export default config
