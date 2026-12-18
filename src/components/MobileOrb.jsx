import { useEffect, useState } from 'react'
import { useTheme } from '../lib/theme'

/*
 * Phones get the 3D core as a pre-rendered transparent image (made from the real Three.js scene,
 * see scripts/render-orbs.mjs) instead of downloading and running WebGL. Motion is CSS transform
 * and opacity only, so it runs on the compositor and costs the main thread nothing.
 * On a theme change the new image fades in over the old one.
 */
export default function MobileOrb() {
  const { key } = useTheme()
  const [layers, setLayers] = useState([{ key, ready: false }])

  useEffect(() => {
    setLayers((prev) => (prev.at(-1).key === key ? prev : [...prev.slice(-1), { key, ready: false }]))
  }, [key])

  const onLoad = (k) => {
    setLayers((prev) => prev.map((l) => (l.key === k ? { ...l, ready: true } : l)))
    // once the new image is in, drop the old one after the crossfade
    setTimeout(() => setLayers((prev) => (prev.length > 1 && prev.at(-1).ready ? prev.slice(-1) : prev)), 700)
  }

  return (
    <div className="orb" aria-hidden="true">
      <div className="orb-float">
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
      </div>
    </div>
  )
}
