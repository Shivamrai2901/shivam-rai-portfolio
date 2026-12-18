// Renders the 3D core for every theme to public/orbs/<theme>.webp (transparent), for phones.
//
// Run after changing a theme's colours or the core itself:
//   npm run build && npx vite preview --port 4173      (in one terminal)
//   npm i --no-save puppeteer-core ffmpeg-static
//   node scripts/render-orbs.mjs http://localhost:4173/ "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
import puppeteer from 'puppeteer-core'
import ffmpeg from 'ffmpeg-static'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { THEME_KEYS } from '../src/lib/themes.js'

const [, , url = 'http://localhost:4173/', chrome] = process.argv
const OUT = 'public/orbs'
const SIZE = 900 // css px square, captured at 2x then downscaled for clean edges
const FINAL = 1200
mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'],
})
for (const key of THEME_KEYS) {
  const page = await browser.newPage()
  await page.setViewport({ width: SIZE, height: SIZE, deviceScaleFactor: 2 })
  await page.goto(`${url}?orbshot&theme=${key}`, { waitUntil: 'networkidle0' })
  await page.addStyleTag({
    content: `html, body { background: transparent !important; }
      .bg-layer, .noise, header, main { display: none !important; }
      .canvas-layer { opacity: 1 !important; transition: none !important; }`,
  })
  await page.waitForSelector('canvas')
  await new Promise((r) => setTimeout(r, 2500)) // let colours settle and the stream fill its lanes
  const png = join(tmpdir(), `orb-${key}.png`)
  await page.screenshot({ path: png, omitBackground: true })
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-i', png,
    '-vf', `scale=${FINAL}:${FINAL}:flags=lanczos,format=yuva420p`,
    '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6',
    join(OUT, `${key}.webp`),
  ])
  rmSync(png)
  console.log('rendered', key)
  await page.close()
}
await browser.close()
