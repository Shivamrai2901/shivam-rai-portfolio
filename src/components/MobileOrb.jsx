import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../lib/theme'
import { ORB_VIDEO } from '../lib/device'
import OrbVideo from './OrbVideo'

/*
 * Phones get the 3D core without running 3D: a still of the real scene (/orbs/<theme>.webp) paints
 * at once, then a seamless video loop of the same scene takes over (OrbVideo). Both are made from the
 * Three.js scene by scripts/render-orb-loop.mjs, and the loop's first frame is the still, so the
 * handover is invisible. On a theme change the new still crossfades in until its loop is ready.
 * Tilting the phone leans the sphere (Android; iOS would need a permission prompt, so it stays put).
 */
function useTiltVars(ref, enabled) {
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    let base = null
    let frame = 0
    let gx = 0
    let gy = 0
    const clamp = (v) => Math.max(-1, Math.min(1, v))
    const onOrient = (e) => {
      if (e.beta == null || e.gamma == null) return
      if (base == null) base = e.beta
      gx = clamp(e.gamma / 25)
      gy = clamp((e.beta - base) / 25)
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          el.style.setProperty('--gx', gx.toFixed(3))
          el.style.setProperty('--gy', gy.toFixed(3))
        })
    }
    window.addEventListener('deviceorientation', onOrient)
    return () => {
      window.removeEventListener('deviceorientation', onOrient)
      cancelAnimationFrame(frame)
    }
  }, [ref, enabled])
}

export default function MobileOrb({ paused = false }) {
  const { key } = useTheme()
  const [layers, setLayers] = useState([{ key, ready: false }])
  const [playing, setPlaying] = useState(false)
  const root = useRef()
  useTiltVars(root, ORB_VIDEO && !paused)

  useEffect(() => {
    setLayers((prev) => (prev.at(-1).key === key ? prev : [...prev.slice(-1), { key, ready: false }]))
  }, [key])

  const onLoad = (k) => {
    setLayers((prev) => prev.map((l) => (l.key === k ? { ...l, ready: true } : l)))
    // once the new image is in, drop the old one after the crossfade
    setTimeout(() => setLayers((prev) => (prev.length > 1 && prev.at(-1).ready ? prev.slice(-1) : prev)), 700)
  }

  return (
    <div ref={root} className={`orb ${playing ? 'playing' : ''}`} aria-hidden="true">
      <div className="orb-float">
        <div className="orb-tilt">
          {layers.map((l) => (
            <img
              key={l.key}
              className={`orb-img ${l.ready ? 'ready' : ''}`}
              src={`/orbs/${l.key}.webp`}
              alt=""
              width="900"
              height="900"
              decoding="async"
              onLoad={() => onLoad(l.key)}
            />
          ))}
          {ORB_VIDEO && <OrbVideo themeKey={key} paused={paused} onPlaying={setPlaying} />}
        </div>
      </div>
    </div>
  )
}
