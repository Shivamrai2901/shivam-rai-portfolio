import { useEffect, useRef, useState } from 'react'
import { Check, Database, Layers, Sparkles, Table2 } from 'lucide-react'
import { LAYERS, ROLLING } from '../lib/data'
import { onScroll, REDUCED } from '../lib/scroll'

const LAYER_ICONS = { bronze: Database, silver: Layers, gold: Sparkles, serve: Table2 }

// "Data engineer building ___": the word rolls up, earlier words fade above it.
function Roll() {
  const [k, setK] = useState(0)
  useEffect(() => {
    if (REDUCED) return
    const id = setInterval(() => setK((v) => v + 1), 2200)
    return () => clearInterval(id)
  }, [])
  const n = ROLLING.length
  const items = []
  for (let i = k - 2; i <= k + 1; i++) items.push(i)
  return (
    <p className="roll">
      <span className="roll-lead">Data engineer building</span>
      <span className="roll-win" aria-live="off">
        <span className="sr-only">{ROLLING.join(', ')}</span>
        {items.map((i) => {
          const d = i - k
          const word = ROLLING[((i % n) + n) % n]
          return (
            <span
              key={i}
              aria-hidden="true"
              className={`roll-word ${d === 0 ? 'is-on' : ''}`}
              style={{ transform: `translateY(${d * 1.25}em)`, opacity: d === 0 ? 1 : d < 0 ? Math.max(0, 0.42 + d * 0.12) : 0 }}
            >
              {word}
            </span>
          )
        })}
      </span>
    </p>
  )
}

function SqlCard() {
  return (
    <div className="fcard fcard-sql">
      <span className="fcard-bar"><i /><i /><i /><b>gold.sql</b></span>
      <pre>
        <span className="k">SELECT</span> fund,{'\n'}  <span className="f">AVG</span>(nav_return){'\n'}<span className="k">FROM</span> gold.returns{'\n'}<span className="k">GROUP BY</span> fund;
      </pre>
    </div>
  )
}
function MetricCard() {
  return (
    <div className="fcard fcard-metric">
      <span className="fm-num">78.75</span>
      <span className="fm-unit">%</span>
      <span className="fm-label">churn model accuracy</span>
    </div>
  )
}
function LayerCard() {
  return (
    <div className="fcard fcard-layers">
      <span className="fl-row fl-b">bronze</span>
      <span className="fl-row fl-s">silver</span>
      <span className="fl-row fl-g">gold</span>
    </div>
  )
}
function ChartCard() {
  return (
    <div className="fcard fcard-chart">
      <span className="fc-title">Sales</span>
      <span className="fc-bars">{[40, 66, 52, 84, 60, 92].map((h, i) => <i key={i} style={{ '--h': `${h}%` }} />)}</span>
    </div>
  )
}
function CertCard() {
  return (
    <div className="fcard fcard-cert">
      <span className="fx-code">DP-700</span>
      <span className="fx-name">Fabric Data Engineer Associate</span>
    </div>
  )
}
function CheckCard() {
  return (
    <div className="fcard fcard-check">
      {['nulls', 'duplicates', 'schema drift'].map((c) => (
        <span key={c}><Check size={12} aria-hidden="true" />{c}</span>
      ))}
    </div>
  )
}

// Everything that floats around the headline. speed: how fast it rises with the scroll.
const FLOATS = [
  { id: 'f1', speed: 0.18, el: <img src="/clay/db.webp" alt="" width="452" height="505" /> },
  { id: 'f2', speed: 0.55, el: <SqlCard /> },
  { id: 'f3', speed: 0.32, el: <span className="pill">PySpark</span> },
  { id: 'f4', speed: 0.42, el: <MetricCard /> },
  { id: 'f5', speed: 0.7, el: <LayerCard /> },
  { id: 'f6', speed: 0.26, el: <img src="/clay/ring.webp" alt="" width="524" height="416" /> },
  { id: 'f7', speed: 0.5, el: <span className="pill">ADF · daily</span> },
  { id: 'f8', speed: 0.62, el: <ChartCard /> },
  { id: 'f9', speed: 0.36, el: <img src="/clay/blob.webp" alt="" width="524" height="472" /> },
  { id: 'f10', speed: 0.8, el: <CertCard /> },
  { id: 'f11', speed: 0.46, el: <span className="pill">Star schema</span> },
  { id: 'f12', speed: 0.58, el: <CheckCard /> },
  { id: 'f13', speed: 0.3, el: <img src="/clay/pipe.webp" alt="" width="522" height="449" /> },
]

function LayerPicker() {
  const [cur, setCur] = useState(0)
  const [auto, setAuto] = useState(!REDUCED)
  const [seen, setSeen] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || !seen) return
    const id = setTimeout(() => setCur((c) => (c + 1) % LAYERS.length), 3600)
    return () => clearTimeout(id)
  }, [auto, seen, cur])

  const L = LAYERS[cur]
  return (
    <div className="picker" ref={box}>
      <p className="picker-label" id="picker-label">Pick a layer</p>
      <div className="picker-opts" role="radiogroup" aria-labelledby="picker-label">
        {LAYERS.map((l, i) => {
          const Icon = LAYER_ICONS[l.id]
          return (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={i === cur}
              className={i === cur ? 'on' : ''}
              onClick={() => {
                setAuto(false)
                setCur(i)
              }}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{l.label}</span>
            </button>
          )
        })}
      </div>
      <h2 className="picker-say" key={L.id} aria-live="polite">
        <span className="dim">{L.dim}</span>
        <span>{L.bright}</span>
      </h2>
      <p className="picker-sub" key={`${L.id}-s`}>{L.sub}</p>
    </div>
  )
}

export default function Hero() {
  const root = useRef(null)
  const title = useRef(null)

  useEffect(() => {
    if (REDUCED) return
    const els = [...root.current.querySelectorAll('[data-speed]')].map((el) => ({ el, s: Number(el.dataset.speed), last: -1 }))
    const h = title.current
    let lastT = -1
    return onScroll((y, vh) => {
      if (y > vh * 2.2) return
      for (const f of els) {
        const v = Math.round(y * f.s)
        if (v === f.last) continue
        f.last = v
        f.el.style.transform = `translate3d(0, ${-v}px, 0)`
      }
      const t = Math.round(Math.min(1, y / (vh * 0.9)) * 100) / 100
      if (t !== lastT) {
        lastT = t
        h.style.opacity = String(1 - t * 0.72)
        h.style.transform = `translate3d(0, ${t * 60}px, 0) scale(${1 - t * 0.06})`
      }
    })
  }, [])

  return (
    <section className="hero" id="top" ref={root}>
      <svg className="rings" viewBox="0 0 1000 1000" aria-hidden="true">
        {[140, 240, 340, 440, 540, 640].map((r) => <circle key={r} cx="500" cy="500" r={r} />)}
      </svg>
      <div className="hero-head">
        <Roll />
        <h1 className="mega" ref={title}>
          <span>Data that</span> <span>flows</span>
        </h1>
      </div>
      <div className="floats" aria-hidden="true">
        {FLOATS.map((f) => (
          <div key={f.id} className={`float ${f.id}`} data-speed={f.speed}>
            <div className="bob">{f.el}</div>
          </div>
        ))}
      </div>
      <LayerPicker />
    </section>
  )
}
