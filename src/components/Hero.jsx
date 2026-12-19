import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BadgeCheck, Check, Copy, Download, Database, Layers, Sparkles } from 'lucide-react'
import { PROFILE } from '../lib/data'

const TABS = [
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'arcas', label: 'ARCAS' },
  { id: 'churn', label: 'Churn' },
  { id: 'sales', label: 'Dashboard' },
]

function CopyEmail() {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }
  return (
    <div className="cmd">
      <a className="cmd-text" href={`mailto:${PROFILE.email}`}>
        <span className="cmd-dollar" aria-hidden="true">$</span> {PROFILE.email}
      </a>
      <button className="cmd-copy" type="button" onClick={copy} aria-label={done ? 'Email copied' : 'Copy email address'}>
        {done ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <span className="sr-only" aria-live="polite">{done ? 'Email copied' : ''}</span>
    </div>
  )
}

function Ticket({ icon: Icon, name, desc, bullets, tone = 'paper' }) {
  return (
    <div className={`ticket ticket-${tone}`}>
      <div className="ticket-top">
        {Icon ? <span className="ticket-icon"><Icon size={16} aria-hidden="true" /></span> : null}
        <span className="ticket-name">{name}</span>
        <span className="ticket-desc">{desc}</span>
      </div>
      <div className="ticket-perf" aria-hidden="true" />
      <ul className="ticket-list">
        {bullets.map((b) => <li key={b}>{b}</li>)}
      </ul>
    </div>
  )
}

function PipelinePane() {
  return (
    <>
      <div className="pane-head">
        <h3>AMFI NAV to Azure SQL, every day</h3>
        <p>Data Factory ingests it, PySpark on Databricks refines it, checks run in CI.</p>
      </div>
      <div className="tickets">
        <Ticket icon={Database} name="Bronze" desc="Raw NAV data lands in ADLS Gen2." bullets={['ADF daily trigger', 'Retries and alerts', 'Kept as it arrived']} />
        <Ticket icon={Layers} name="Silver" desc="Cleaned with PySpark on Databricks." bullets={['No nulls or dupes', 'Schema drift caught', 'Tested in CI']} />
        <Ticket icon={Sparkles} name="Gold" desc="Aggregated for fund analysis." bullets={['Fund returns', 'Performance views', 'Daily refresh']} tone="tilt" />
        <Ticket name="SQL" desc="" bullets={['Star schema', 'Azure SQL warehouse']} tone="ember" />
      </div>
    </>
  )
}

function ArcasPane() {
  const steps = [
    ['git push', 'main branch', 'Done'],
    ['GitHub Actions', 'build and ship', 'Done'],
    ['Docker', 'PostgreSQL container', 'Running'],
    ['AWS EC2', 'app server', 'Live'],
    ['AWS S3', 'document storage', 'Live'],
  ]
  return (
    <>
      <div className="pane-head">
        <h3>ARCAS Finances, live in production</h3>
        <p>A finance platform I own end to end, from schema to deploy.</p>
      </div>
      <div className="pane-split">
        <div className="mini-card">
          <div className="mini-head"><span>Deploy</span><span className="mono">ci / cd</span></div>
          <ul className="log">
            {steps.map(([a, b, s]) => (
              <li key={a}>
                <span className="log-what"><span className="mono">{a}</span><span>{b}</span></span>
                <span className="ok"><Check size={12} aria-hidden="true" />{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="pane-stats">
          <div className="pstat"><span className="num">~120</span><span>employees use it</span></div>
          <div className="pstat pstat-ember"><span className="num">~200</span><span>customers a month</span></div>
        </div>
      </div>
    </>
  )
}

function ChurnPane() {
  return (
    <>
      <div className="pane-head">
        <h3>Customer churn, predicted</h3>
        <p>A telecom churn model, turned into plain retention advice.</p>
      </div>
      <div className="tiles">
        <div className="pstat pstat-ember pstat-big"><span className="num">78.75%</span><span>test accuracy</span></div>
        <div className="pstat"><span className="num">7,032</span><span>telecom records</span></div>
        <div className="pstat"><span className="num">30</span><span>engineered features</span></div>
        <div className="pstat"><span className="num">10</span><span>churn drivers ranked</span></div>
      </div>
      <div className="chips-row">
        {['Python', 'Pandas', 'Scikit-learn', 'Matplotlib'].map((c) => <span key={c} className="chip-dark">{c}</span>)}
      </div>
    </>
  )
}

function SalesPane() {
  return (
    <>
      <div className="pane-head">
        <h3>Sales and customer insights</h3>
        <p>A Power BI dashboard that took manual reporting off the team.</p>
      </div>
      <div className="tiles tiles-3">
        <div className="pstat pstat-ember pstat-big"><span className="num">60%</span><span>less manual reporting</span></div>
        <div className="pstat"><span className="num">25%</span><span>better decision accuracy</span></div>
        <div className="mini-card chart-card" aria-hidden="true">
          <div className="mini-head"><span>Revenue by region</span><span className="mono">dax</span></div>
          <div className="bars">
            {[42, 68, 55, 80, 62, 90, 74].map((h, i) => <span key={i} style={{ '--h': `${h}%` }} />)}
          </div>
        </div>
      </div>
      <div className="chips-row">
        {['Power BI', 'DAX', 'SQL', 'Excel', 'Jun 2025'].map((c) => <span key={c} className="chip-dark">{c}</span>)}
      </div>
    </>
  )
}

const PANES = { pipeline: PipelinePane, arcas: ArcasPane, churn: ChurnPane, sales: SalesPane }
const TITLES = { pipeline: 'Fund pipeline', arcas: 'ARCAS Finances', churn: 'Churn model', sales: 'Sales dashboard' }
const STATUS = { pipeline: 'In progress', arcas: 'Live', churn: 'Shipped', sales: 'Shipped' }

function Showcase() {
  const [tab, setTab] = useState('pipeline')
  const stage = useRef(null)
  const win = useRef(null)
  const tabRefs = useRef([])

  // The window starts tipped back and settles flat as it scrolls into view.
  useEffect(() => {
    const el = stage.current
    const w = win.current
    if (!el || !w) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < 0 || r.top > vh) return
      const t = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)))
      const k = Math.round(t * 1000) / 1000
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

  const onKey = (e, i) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + TABS.length) % TABS.length
    setTab(TABS[n].id)
    tabRefs.current[n]?.focus()
  }

  const Pane = PANES[tab]
  const label = TITLES[tab]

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
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="stage" ref={stage}>
        <div className="device" ref={win}>
          <div className="screen">
            <div className="screen-bar">
              <span className="screen-title">{label}</span>
              <span className="screen-links" aria-hidden="true">
                <span>Overview</span><span>Stack</span><span>Results</span>
              </span>
              <span className="screen-status">{STATUS[tab]}</span>
            </div>
            <div className="pane" id="showcase-pane" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab}>
              <Pane />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-sky" aria-hidden="true">
        <span className="halo" />
        <span className="halo halo-2" />
        <span className="flare" />
      </div>
      <div className="hero-inner">
        <a className="badge" href="#certs">
          <span className="badge-mark"><BadgeCheck size={16} aria-hidden="true" /></span>
          <span><b>DP-700</b> Fabric Data Engineer</span>
          <ArrowRight size={14} aria-hidden="true" />
        </a>
        <h1 className="hero-title">
          <span className="line">Data pipelines that</span>{' '}
          <span className="line">hold up in production</span>
        </h1>
        <p className="hero-lede">
          I’m Shivam Rai, a data engineer in Delhi building ETL pipelines and lakehouses on Azure and AWS.
        </p>
        <div className="hero-actions">
          <CopyEmail />
          <a className="btn btn-white" href={PROFILE.resume} download>
            <span>Download résumé</span>
            <Download size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <Showcase />
      <div id="hero-end" aria-hidden="true" />
    </section>
  )
}
