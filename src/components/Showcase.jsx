import { useEffect, useRef, useState } from 'react'
import { Check, Database, Layers, Sparkles, Table2 } from 'lucide-react'

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const FINE = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

const TABS = [
  { id: 'pipeline', label: 'Pipeline', title: 'Fund pipeline', status: 'In progress' },
  { id: 'churn', label: 'Churn model', title: 'Churn model', status: 'Shipped' },
  { id: 'sales', label: 'Dashboard', title: 'Sales dashboard', status: 'Shipped' },
]

const STAGE_MS = 1500
const HOLD_MS = 2600
const PIPE_MS = STAGE_MS * 4 + HOLD_MS
const TAB_MS = { pipeline: PIPE_MS, churn: 6500, sales: 6500 }

// Counts a figure up from zero when its pane opens.
function useCount(target, decimals, run) {
  const [v, setV] = useState(run && !REDUCED ? 0 : target)
  useEffect(() => {
    if (!run || REDUCED) {
      setV(target)
      return
    }
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 1100)
      setV(target * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, run])
  return v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function Num({ value, decimals = 0, suffix = '', run }) {
  const shown = useCount(value, decimals, run)
  return (
    <span className="num">
      {shown}
      {suffix}
    </span>
  )
}

/* ---------- Pipeline ---------- */

const STAGES = [
  { icon: Database, name: 'Bronze', desc: 'Raw NAV data lands in ADLS Gen2.', bullets: ['ADF daily trigger', 'Retries and alerts', 'Kept as it arrived'] },
  { icon: Layers, name: 'Silver', desc: 'Cleaned with PySpark on Databricks.', bullets: ['No nulls or dupes', 'Schema drift caught', 'Tested in CI'] },
  { icon: Sparkles, name: 'Gold', desc: 'Aggregated for fund analysis.', bullets: ['Fund returns', 'Performance views', 'Daily refresh'] },
  { icon: Table2, name: 'Azure SQL', desc: 'Star schema for analysis.', bullets: ['Fact and dimensions', 'Ready for BI'], sql: true },
]

function Schema({ drawn }) {
  return (
    <svg className={`schema ${drawn ? 'is-drawn' : ''}`} viewBox="0 0 160 84" aria-hidden="true">
      <path d="M80 42 L22 14 M80 42 L138 14 M80 42 L22 70 M80 42 L138 70" />
      <rect className="fact" x="56" y="32" width="48" height="20" rx="4" />
      <text x="80" y="45.5">fact_nav</text>
      {[
        [22, 14, 'fund'],
        [138, 14, 'date'],
        [22, 70, 'scheme'],
        [138, 70, 'amc'],
      ].map(([x, y, t]) => (
        <g key={t}>
          <rect x={x - 19} y={y - 8} width="38" height="16" rx="4" />
          <text x={x} y={y + 3.2}>{t}</text>
        </g>
      ))}
    </svg>
  )
}

function StageStatus({ state }) {
  if (state === 'done') return <span className="st st-done"><Check size={11} aria-hidden="true" />Done</span>
  if (state === 'run') return <span className="st st-run"><i aria-hidden="true" />Running</span>
  return <span className="st st-wait">Queued</span>
}

function PipelinePane({ live }) {
  // stage 0..3 is running; 4 means the whole run is complete
  const [stage, setStage] = useState(REDUCED ? 4 : 0)
  const tilt = useRef(null)

  useEffect(() => {
    if (REDUCED || !live) return
    const id = setTimeout(() => setStage((s) => (s >= 4 ? 0 : s + 1)), stage >= 4 ? HOLD_MS : STAGE_MS)
    return () => clearTimeout(id)
  }, [stage, live])

  const onMove = (e) => {
    if (!FINE || REDUCED) return
    const r = tilt.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    tilt.current.style.setProperty('--ry', `${x * 14}deg`)
    tilt.current.style.setProperty('--rx', `${-y * 10}deg`)
  }
  const onLeave = () => {
    tilt.current.style.setProperty('--ry', '0deg')
    tilt.current.style.setProperty('--rx', '0deg')
  }

  const done = stage >= 4
  const pct = done ? 100 : (stage / 4) * 100

  return (
    <>
      <div className="pane-head">
        <h3>AMFI NAV to Azure SQL, every day</h3>
        <p>Data Factory ingests it, PySpark on Databricks refines it, checks run in CI.</p>
      </div>
      <div className="runbar" aria-hidden="true">
        <span className="runbar-label mono">daily run</span>
        <span className="runbar-track">
          <span className="runbar-fill" style={{ transform: `scaleX(${pct / 100})`, transitionDuration: stage === 0 ? '0s' : '' }} />
          <span className="runbar-fill runbar-fill-live" style={{ transform: `scaleX(${done ? 1 : (stage + 1) / 4})`, transitionDuration: stage === 0 ? '0s' : '' }} />
        </span>
        <span className={`runbar-state mono ${done ? 'is-done' : ''}`}>{done ? 'complete' : `${stage + 1} of 4`}</span>
      </div>
      <div className="tickets" ref={tilt} onPointerMove={onMove} onPointerLeave={onLeave}>
        {STAGES.map((s, i) => {
          const state = done || i < stage ? 'done' : i === stage ? 'run' : 'wait'
          const Icon = s.icon
          return (
            <div key={s.name} className={`ticket ticket-${s.sql ? 'ember' : 'paper'} is-${state}`} style={{ '--i': i }}>
              <div className="ticket-top">
                <span className="ticket-row">
                  <span className="ticket-icon"><Icon size={16} aria-hidden="true" /></span>
                  <StageStatus state={state} />
                </span>
                <span className="ticket-name">{s.name}</span>
                <span className="ticket-desc">{s.desc}</span>
                {s.sql ? <Schema drawn={state !== 'wait'} /> : null}
              </div>
              <div className="ticket-perf" aria-hidden="true" />
              <ul className="ticket-list">
                {s.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------- Churn ---------- */

function ChurnPane({ live }) {
  return (
    <>
      <div className="pane-head">
        <h3>Customer churn, predicted</h3>
        <p>A telecom churn model, turned into plain retention advice.</p>
      </div>
      <div className="tiles">
        <div className="pstat pstat-ember pstat-big">
          <Num value={78.75} decimals={2} suffix="%" run={live} />
          <span>test accuracy</span>
          <span className="meter" aria-hidden="true"><span style={{ '--w': '78.75%' }} /></span>
        </div>
        <div className="pstat"><Num value={7032} run={live} /><span>telecom records</span></div>
        <div className="pstat"><Num value={30} run={live} /><span>engineered features</span></div>
        <div className="pstat"><Num value={10} run={live} /><span>churn drivers ranked</span></div>
      </div>
      <ol className="steps" aria-label="How it was built">
        {['Clean 7,032 rows', 'Engineer 30 features', 'Train and test', 'Rank top drivers'].map((s, i) => (
          <li key={s} style={{ '--i': i }}>
            <span className="step-n mono">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
    </>
  )
}

/* ---------- Sales ---------- */

function SalesPane({ live }) {
  return (
    <>
      <div className="pane-head">
        <h3>Sales and customer insights</h3>
        <p>A Power BI dashboard that took manual reporting off the team.</p>
      </div>
      <div className="tiles tiles-3">
        <div className="pstat pstat-ember pstat-big"><Num value={60} suffix="%" run={live} /><span>less manual reporting</span></div>
        <div className="pstat"><Num value={25} suffix="%" run={live} /><span>better decision accuracy</span></div>
        <div className="mini-card chart-card" aria-hidden="true">
          <div className="mini-head"><span>Sales by month</span><span className="mono">dax</span></div>
          <div className="bars">
            {[42, 68, 55, 80, 62, 90, 74].map((h, i) => (
              <span key={i} style={{ '--h': `${h}%`, '--i': i }} />
            ))}
          </div>
        </div>
      </div>
      <div className="chips-row">
        {['Power BI', 'DAX', 'SQL', 'Excel', 'Jun 2025'].map((c) => <span key={c} className="chip-dark">{c}</span>)}
      </div>
    </>
  )
}

const PANES = { pipeline: PipelinePane, churn: ChurnPane, sales: SalesPane }

export default function Showcase() {
  const [tab, setTab] = useState('pipeline')
  const [auto, setAuto] = useState(!REDUCED)
  const [seen, setSeen] = useState(false)
  const [round, setRound] = useState(0)
  const stage = useRef(null)
  const win = useRef(null)
  const tabRefs = useRef([])

  // Is the window on screen? Nothing runs while it is not.
  useEffect(() => {
    const el = stage.current
    if (!el || !('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Rotate through the projects until the visitor picks one.
  useEffect(() => {
    if (!auto || !seen) return
    const id = setTimeout(() => {
      const i = TABS.findIndex((t) => t.id === tab)
      setTab(TABS[(i + 1) % TABS.length].id)
      setRound((r) => r + 1)
    }, TAB_MS[tab])
    return () => clearTimeout(id)
  }, [auto, seen, tab, round])

  // The window starts tipped back and settles flat as it scrolls into view.
  useEffect(() => {
    const el = stage.current
    const w = win.current
    if (!el || !w || REDUCED) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < 0 || r.top > vh) return
      const k = Math.round(Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75))) * 1000) / 1000
      if (k === last) return
      last = k
      const e = 1 - Math.pow(1 - k, 3)
      w.style.transform = `perspective(1600px) rotateX(${(1 - e) * 24}deg) scale(${0.9 + e * 0.1})`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const pick = (id) => {
    setAuto(false)
    setTab(id)
  }

  const onKey = (e, i) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + TABS.length) % TABS.length
    pick(TABS[n].id)
    tabRefs.current[n]?.focus()
  }

  const cur = TABS.find((t) => t.id === tab)
  const Pane = PANES[tab]

  return (
    <div className="showcase" id="work">
      <div className="seg" role="tablist" aria-label="Projects">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(n) => (tabRefs.current[i] = n)}
            role="tab"
            type="button"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="showcase-pane"
            tabIndex={tab === t.id ? 0 : -1}
            className={tab === t.id ? 'on' : ''}
            onClick={() => pick(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {tab === t.id && auto && seen ? (
              <span key={`${tab}-${round}`} className="seg-progress" style={{ animationDuration: `${TAB_MS[tab]}ms` }} aria-hidden="true" />
            ) : null}
          </button>
        ))}
      </div>
      <div className="stage" ref={stage}>
        <div className="device" ref={win}>
          <span className="device-glow" aria-hidden="true" />
          <div className="screen">
            <div className="screen-bar">
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="screen-title">{cur.title}</span>
              <span className="screen-status"><i aria-hidden="true" />{cur.status}</span>
            </div>
            <div className="pane" id="showcase-pane" role="tabpanel" aria-labelledby={`tab-${tab}`} key={`${tab}-${round}`}>
              <Pane live={seen} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
