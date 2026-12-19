// Renders the 3D core for every theme as a seamless 8s loop for phones:
//   public/orbs/<theme>.mp4   H.264, colour on top and alpha (as grey) below ("stacked alpha"),
//                              composited back to transparent by src/components/OrbVideo.jsx
//   public/orbs/<theme>.webp  frame 0 as a transparent still: shown instantly, and the fallback
//
// Why stacked alpha: every phone decodes plain H.264 in hardware; video with a real alpha channel
// is software-decoded in Chrome and not playable on iPhone.
//
//   npm run build && npx vite preview --port 4173      (in one terminal)
//   npm i --no-save puppeteer-core ffmpeg-static
//   node scripts/render-orb-loop.mjs http://localhost:4173/ "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" [theme]
import puppeteer from 'puppeteer-core'
import ffmpeg from 'ffmpeg-static'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { THEME_KEYS } from '../src/lib/themes.js'
import { LOOP_SECONDS } from '../src/lib/loop.js'

const [, , url = 'http://localhost:4173/', chrome, only] = process.argv
const OUT = 'public/orbs'
const SIZE = 900 // css px square, the same framing as the stills; captured at 2x then downscaled
const VIDEO = 960 // each half of the stacked video
const STILL = 1200
const FPS = 30
const FRAMES = Number(process.env.FRAMES || LOOP_SECONDS * FPS)
mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'],
})
for (const key of only ? [only] : THEME_KEYS) {
  const dir = join(tmpdir(), `orbloop-${key}`)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const page = await browser.newPage()
  await page.setViewport({ width: SIZE, height: SIZE, deviceScaleFactor: 2 })
  await page.goto(`${url}?orbloop&theme=${key}`, { waitUntil: 'networkidle0' })
  await page.addStyleTag({
    content: `html, body { background: transparent !important; }
      .bg-layer, .noise, header, main { display: none !important; }
      .canvas-layer, .scene-wrap { opacity: 1 !important; transition: none !important; }`,
  })
  await page.waitForFunction(() => window.__orbReady)
  await new Promise((r) => setTimeout(r, 1500)) // let the page's background transition finish fading to transparent
  await page.evaluate(() => window.__orbFrame(0)) // warm up shaders
  await page.screenshot({ path: join(dir, 'warmup.png'), omitBackground: true }) // the first capture can miss the transparent background
  for (let i = 0; i < FRAMES; i++) {
    await page.evaluate((t) => window.__orbFrame(t), i / FPS)
    await page.screenshot({ path: join(dir, `f${String(i).padStart(4, '0')}.png`), omitBackground: true })
  }
  await page.close()

  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-i', join(dir, 'f0000.png'),
    '-vf', `scale=${STILL}:${STILL}:flags=lanczos,format=yuva420p`,
    '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6',
    join(OUT, `${key}.webp`),
  ])
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%04d.png'),
    '-filter_complex',
    `[0:v]scale=${VIDEO}:${VIDEO}:flags=lanczos,format=gbrap,split[a][b];` +
      `[a]premultiply=inplace=1,format=gbrp[c];[b]alphaextract,format=gbrp[al];` +
      `[c][al]vstack=inputs=2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`,
    '-map', '[v]', '-an',
    '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', process.env.CRF || '30', '-profile:v', 'high', '-level', '5.1', '-bf', '4',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-g', String(FRAMES), '-movflags', '+faststart',
    join(OUT, `${key}.mp4`),
  ])
  if (!process.env.KEEP) rmSync(dir, { recursive: true, force: true })
  console.log('rendered', key)
}
await browser.close()
