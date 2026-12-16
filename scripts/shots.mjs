// Screenshot desktop (1920x1080) e telefono (390x844) delle pagine principali. Serve `npm run serve` attivo.
import { chromium } from 'playwright'
const pages = ['', 'gioco', 'download', 'database', 'progetto', 'video', 'documento', 'crediti', 'presenta']
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const vps = { desk: { width: 1920, height: 1080 }, mob: { width: 390, height: 844 } }
for (const [k, vp] of Object.entries(vps)) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: k === 'mob', hasTouch: k === 'mob' })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(String(e)))
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  for (const pg of pages) {
    await p.goto(`http://localhost:4173/${pg ? pg + '/' : ''}`, { waitUntil: 'networkidle' })
    await p.waitForTimeout(900)
    // forza la comparsa dei contenuti animati allo scroll
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) } window.scrollTo(0, 0) })
    await p.waitForTimeout(500)
    await p.screenshot({ path: `shots/${k}_${pg || 'home'}.png`, fullPage: pg !== 'presenta' })
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
    console.log(k, pg || 'home', ov ? 'OVERFLOW-X' : 'ok')
  }
  if (k === 'desk') {
    await p.goto('http://localhost:4173/presenta/', { waitUntil: 'networkidle' })
    for (let i = 1; i < 12; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600); await p.screenshot({ path: `shots/slide_${String(i + 1).padStart(2, '0')}.png` }) }
  }
  console.log(k, 'errori console:', errs.length, errs.slice(0, 3))
  await ctx.close()
}
await b.close()
