import { useCallback, useEffect, useImperativeHandle, useRef } from 'react'
import { exploreState, TAU, wrap } from '../lib/explore'
import { KIND_LABEL } from '../lib/items'
import Card from './Card'

/*
 * The room. Cards ride a ring around the sphere in real CSS 3D (one preserve-3d context), so the
 * browser sorts them in depth: the ones behind pass behind the sphere, the ones in front cover it.
 * Each frame writes one transform and one opacity per card: compositor work, no layout or paint.
 * The curved grid of the room is a 2D canvas drawn in the same frame.
 * Scroll, drag, swipe or arrow keys turn the ring; it drifts on its own when left alone.
 */
const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const AUTO = reduceMotion ? 0 : 0.045 // rad/s drift
const FRICTION = 2.6

// deterministic scatter so the layout is the same on every visit
const rand = (i, s) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return x - Math.floor(x)
}

function layoutFor(w, h) {
  const phone = w < 700
  return {
    w, h, phone,
    P: phone ? 820 : 1800, // perspective distance: lower = far cards shrink more
    R: phone ? Math.min(w * 0.55, 230) : Math.min(w * 0.34, 540),
    ys: phone ? h * 0.205 : h * 0.215,
  }
}

export default function Explore({ items, filter, paused, onOpen, center, apiRef, themeKey }) {
  const stage = useRef()
  const room = useRef()
  const cards = useRef([])
  const L = useRef(layoutFor(window.innerWidth, window.innerHeight))
  const st = useRef({ target: null, dragging: false, moved: 0, introStart: performance.now(), roomInk: '0,0,0' })
  const N = items.length
  const base = useRef(items.map((_, i) => ({
    th: (i * TAU) / N,
    // two bands, above and below the sphere, so its middle stays clear
    y: (i % 2 ? 1 : -1) * (0.5 + 0.5 * rand(i, 1)),
    r: 0.86 + 0.28 * rand(i, 2), // some nearer, some further
    tilt: (rand(i, 3) * 2 - 1) * 4,
    dim: 1,
  })))

  // which items match the filter
  useEffect(() => {
    base.current.forEach((b, i) => (b.dim = filter === 'all' || items[i].kind === filter ? 1 : 0.1))
    if (filter !== 'all') {
      const i = items.findIndex((it) => it.kind === filter)
      if (i >= 0) bringToFront(i)
    }
  }, [filter]) // eslint-disable-line react-hooks/exhaustive-deps

  const bringToFront = useCallback((i) => {
    const a = base.current[i].th + exploreState.spin
    st.current.target = exploreState.spin - wrap(a)
    exploreState.vel = 0
  }, [])
  const frontIndex = () => {
    let best = 0
    let bc = -2
    base.current.forEach((b, i) => {
      const c = Math.cos(b.th + exploreState.spin)
      if (b.dim === 1 && c > bc) (bc = c), (best = i)
    })
    return best
  }
  const step = useCallback((dir) => {
    // next matching card around the ring
    const order = base.current.map((b, i) => [wrap(b.th + exploreState.spin), i]).filter(([, i]) => base.current[i].dim === 1)
    order.sort((p, q) => p[0] - q[0])
    const cur = order.findIndex(([, i]) => i === frontIndex())
    const next = order[(cur - dir + order.length) % order.length]
    if (next) bringToFront(next[1])
  }, [bringToFront])
  useImperativeHandle(apiRef, () => ({ bringToFront, step }), [bringToFront, step])

  // theme: re-read the ink for the room's grid
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const c = getComputedStyle(document.documentElement).getPropertyValue('--text').trim()
      const m = c.match(/^#([0-9a-f]{6})$/i)
      st.current.roomInk = m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16)).join(',') : '0,0,0'
    })
    return () => cancelAnimationFrame(id)
  }, [themeKey])

  // the frame loop
  useEffect(() => {
    let raf
    let last = performance.now()
    const cv = room.current
    const ctx = cv.getContext('2d')
    const size = () => {
      L.current = layoutFor(window.innerWidth, window.innerHeight)
      stage.current.style.setProperty('--vw', `${L.current.w}px`)
      stage.current.style.setProperty('--vh', `${L.current.h}px`)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(L.current.w * dpr)
      cv.height = Math.round(L.current.h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    window.addEventListener('resize', size)

    const drawRoom = (spin, rf) => {
      const { w, h, P, R } = L.current
      const Rr = R * 2.2
      const Hh = h * 0.62
      const cx = w / 2
      const cy = h / 2
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      const ink = st.current.roomInk
      const proj = (phi, y) => {
        const x = Rr * Math.sin(phi)
        const z = Rr * Math.cos(phi)
        const s = P / (P - z)
        return [cx + x * s, cy + y * s, z]
      }
      // vertical seams of the curved wall (back half only)
      const seams = 28
      for (let k = 0; k < seams; k++) {
        const phi = (k * TAU) / seams + spin
        const c = Math.cos(phi)
        if (c > 0.2) continue
        const a = (0.05 + 0.09 * (0.2 - c)) * rf
        ctx.strokeStyle = `rgba(${ink},${a.toFixed(3)})`
        const [x1, y1] = proj(phi, -Hh)
        const [x2, y2] = proj(phi, Hh)
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
      // rings: ceiling, two bands, floor
      for (const y of [-Hh, -Hh / 3, Hh / 3, Hh]) {
        ctx.strokeStyle = `rgba(${ink},${(0.09 * rf).toFixed(3)})`
        ctx.beginPath()
        let first = true
        for (let t = Math.PI * 0.42; t <= Math.PI * 1.58; t += 0.05) {
          const [x, yy] = proj(t, y)
          first ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy)
          first = false
        }
        ctx.stroke()
      }
    }

    const ease = (t) => 1 - Math.pow(1 - t, 3)
    const prev = [] // last written style per card: unchanged values are not written again
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const s = st.current
      const intro = reduceMotion ? 1 : ease(Math.min(1, (now - s.introStart) / 1700))
      // while nobody touches it the room only drifts: 30 fps on phones, 60 on computers is plenty for
      // under half a pixel of movement a frame; interaction gets every frame the screen can show
      const busy = s.dragging || s.target != null || Math.abs(exploreState.vel) > 0.05 || intro < 1
      if (!busy && now - last < (L.current.phone ? 32 : 15)) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (s.target != null) {
        exploreState.spin += (s.target - exploreState.spin) * (1 - Math.exp(-dt * 6))
        if (Math.abs(s.target - exploreState.spin) < 0.0005) s.target = null
      } else if (!s.dragging) {
        exploreState.spin += exploreState.vel * dt
        exploreState.vel *= Math.exp(-dt * FRICTION)
        if (!paused && Math.abs(exploreState.vel) < 0.2) exploreState.spin += AUTO * dt
      }

      const { R, ys } = L.current
      const spin = exploreState.spin - (1 - intro) * 1.4
      const rf = 0.35 + 0.65 * intro
      for (let i = 0; i < N; i++) {
        const el = cards.current[i]
        if (!el) continue
        const b = base.current[i]
        const a = b.th + spin
        const sn = Math.sin(a)
        const cs = Math.cos(a)
        const x = R * b.r * rf * sn
        const z = R * b.r * rf * cs
        const y = ys * b.y * rf
        const depth = Math.pow((cs + 1) / 2, 1.6)
        const tf = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(-sn * 24).toFixed(1)}deg) rotateZ(${b.tilt.toFixed(2)}deg) scale(${b.dim === 1 ? 1 : 0.86})`
        const op = ((0.1 + 0.9 * depth) * b.dim * intro).toFixed(2)
        const p = prev[i] || (prev[i] = {})
        if (p.tf !== tf) el.style.transform = p.tf = tf
        if (p.op !== op) el.style.opacity = p.op = op
      }
      drawRoom(spin, intro)
    }
    raf = requestAnimationFrame(frame)
    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [N, paused])

  // input: wheel, drag / swipe, keys
  useEffect(() => {
    const el = stage.current
    const s = st.current
    const onWheel = (e) => {
      if (paused) return
      e.preventDefault()
      s.target = null
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      exploreState.vel = Math.max(-6, Math.min(6, exploreState.vel + d * 0.0085))
    }
    let px = 0
    let py = 0
    let lt = 0
    const onDown = (e) => {
      if (paused || e.button > 0) return
      s.dragging = true
      s.moved = 0
      s.target = null
      px = e.clientX
      py = e.clientY
      lt = performance.now()
      exploreState.vel = 0
    }
    const onMove = (e) => {
      if (!s.dragging) return
      const dx = e.clientX - px
      const dy = e.clientY - py
      px = e.clientX
      py = e.clientY
      s.moved += Math.abs(dx) + Math.abs(dy)
      if (s.moved > 6 && !el.hasPointerCapture?.(e.pointerId)) el.setPointerCapture?.(e.pointerId)
      const now = performance.now()
      const dt = Math.max(0.008, (now - lt) / 1000)
      lt = now
      const d = (dx - dy) / (L.current.R * 1.1)
      exploreState.spin += d
      exploreState.vel = exploreState.vel * 0.5 + (d / dt) * 0.5
    }
    const onUp = () => {
      s.dragging = false
      if (performance.now() - lt > 120) exploreState.vel = 0 // held still before letting go
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [paused])

  useEffect(() => {
    if (paused) return
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, [role="menu"]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') (e.preventDefault(), step(1))
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') (e.preventDefault(), step(-1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paused, step])

  return (
    <div className="stage" ref={stage} style={{ '--persp': `${L.current.P}px` }}>
      <canvas className="room" ref={room} aria-hidden="true" />
      <div className="ring">
        <div className="core-plane" aria-hidden="true">{center}</div>
        {items.map((it, i) => (
          // each card is a link to its own address (#item-id), so any piece of work can be shared directly
          <a
            key={it.id}
            href={`#${it.id}`}
            ref={(el) => (cards.current[i] = el)}
            className={`float-card kind-${it.kind}`}
            draggable={false}
            tabIndex={filter === 'all' || it.kind === filter ? 0 : -1}
            aria-hidden={filter !== 'all' && it.kind !== filter}
            aria-label={`${KIND_LABEL[it.kind]}: ${it.title}`}
            onFocus={(e) => e.target.matches(':focus-visible') && bringToFront(i)} // keyboard focus turns the card to the front
            onClick={(e) => {
              e.preventDefault()
              if (e.detail === 0 || st.current.moved < 6) onOpen(it) // a drag that ends on a card is not a click
            }}
          >
            <Card item={it} />
          </a>
        ))}
      </div>
    </div>
  )
}
