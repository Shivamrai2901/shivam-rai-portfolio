import { useEffect, useRef, useState } from 'react'
import { Check, Play, RotateCw, Bell, CalendarClock } from 'lucide-react'
import { PROJECTS } from '../lib/data'
import { REDUCED } from '../lib/scroll'

function useSeen(ref, threshold = 0.25) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, threshold])
  return seen
}

// Steps forward every `ms` while on screen; `count` steps then a pause, then again.
function useRun(seen, count, ms = 1200, hold = 2600) {
  const [s, setS] = useState(REDUCED ? count : 0)
  useEffect(() => {
    if (REDUCED || !seen) return
    const id = setTimeout(() => setS((v) => (v >= count ? 0 : v + 1)), s >= count ? hold : ms)
    return () => clearTimeout(id)
  }, [s, seen, count, ms, hold])
  return s
}

/* ---------------- Pipeline studio ---------------- */

const NODES = [
  ['AMFI NAV', 'Source file'],
  ['Data Factory', 'Ingest, orchestrate'],
  ['Bronze', 'Raw, ADLS Gen2'],
  ['Silver', 'Cleaned, PySpark'],
  ['Gold', 'Aggregated'],
  ['Azure SQL', 'Star schema'],
]
const CONN_DIR = ['h', 'h', 'v', 'hr', 'hr']

function PipelineStudio() {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const s = useRun(seen, NODES.length)
  const state = (i) => (s >= NODES.length || i < s ? 'done' : i === s ? 'run' : 'wait')
  return (
    <div className="studio studio-dark" ref={ref}>
      <div className="st-top">
        <span className="st-logo">SR</span>
        <span className="st-tabs"><b>Pipeline</b><span>Runs</span><span>Monitor</span></span>
        <span className="st-chip"><CalendarClock size={13} aria-hidden="true" />Daily trigger</span>
      </div>
      <div className="st-body">
        <aside className="st-side">
          <p className="st-h">Activities</p>
          <ul>
            {NODES.map(([n], i) => (
              <li key={n} className={`is-${state(i)}`}>
                <span className="st-dot" aria-hidden="true" />
                {n}
                <span className="st-state">{state(i) === 'done' ? 'Done' : state(i) === 'run' ? 'Running' : 'Queued'}</span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="st-canvas">
          <div className="flow">
            {NODES.map(([n, sub], i) => (
              <FlowPiece key={n} i={i} n={n} sub={sub} st={state(i)} />
            ))}
          </div>
        </div>
        <aside className="st-insp">
          <p className="st-h">Run settings</p>
          <dl>
            <div><dt>Trigger</dt><dd><CalendarClock size={13} aria-hidden="true" />Daily</dd></div>
            <div><dt>Retries</dt><dd><RotateCw size={13} aria-hidden="true" />On</dd></div>
            <div><dt>Alerts</dt><dd><Bell size={13} aria-hidden="true" />On failure</dd></div>
          </dl>
          <p className="st-h">Silver checks</p>
          <ul className="st-checks">
            {['Nulls', 'Duplicates', 'Schema drift'].map((c, i) => (
              <li key={c} className={s > 3 || s >= NODES.length ? 'ok' : ''} style={{ '--i': i }}>
                <Check size={12} aria-hidden="true" />{c}
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <div className="st-time" aria-hidden="true">
        <Play size={14} />
        <span className="st-track"><span className="st-fill" style={{ transform: `scaleX(${Math.min(1, s / NODES.length)})` }} /></span>
        <span className="st-count">{Math.min(s + 1, NODES.length)} / {NODES.length}</span>
      </div>
    </div>
  )
}

function FlowPiece({ i, n, sub, st }) {
  return (
    <>
      <div className={`fnode fn${i + 1} is-${st}`}>
        <b>{n}</b>
        <span>{sub}</span>
      </div>
      {i < NODES.length - 1 ? (
        <div className={`fconn fc${i + 1} fconn-${CONN_DIR[i]} ${st === 'done' ? 'is-live' : ''}`} aria-hidden="true">
          <span className="fconn-run"><i /></span>
        </div>
      ) : null}
    </>
  )
}

/* ---------------- Churn notebook ---------------- */

const CELLS = [
  { code: ['df = load_customers()', 'df = clean(df)', 'len(df)'], out: '7,032 rows' },
  { code: ['X = build_features(df)', 'X.shape[1]'], out: '30 features' },
  { code: ['model.fit(X_train, y_train)', 'model.score(X_test, y_test)'], out: 'gauge' },
  { code: ['drivers = rank_drivers(model)', 'drivers.head(10)'], out: 'drivers' },
]

function Gauge({ on }) {
  const r = 34
  const c = 2 * Math.PI * r
  return (
    <span className="gauge">
      <svg viewBox="0 0 84 84" aria-hidden="true">
        <circle cx="42" cy="42" r={r} className="g-bg" />
        <circle cx="42" cy="42" r={r} className="g-fg" style={{ strokeDasharray: c, strokeDashoffset: on ? c * (1 - 0.7875) : c }} />
      </svg>
      <span className="g-num">78.75%</span>
      <span className="g-lab">test accuracy</span>
    </span>
  )
}

function ChurnStudio() {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const s = useRun(seen, CELLS.length, 1300, 3600)
  return (
    <div className="studio studio-light" ref={ref}>
      <div className="st-top">
        <span className="st-logo">SR</span>
        <span className="st-tabs"><b>churn_model</b><span>data</span><span>charts</span></span>
        <span className="st-chip">Python 3</span>
      </div>
      <div className="nb">
        {CELLS.map((cell, i) => {
          const st = s >= CELLS.length || i < s ? 'done' : i === s ? 'run' : 'wait'
          return (
            <div key={i} className={`cell is-${st}`}>
              <span className="cell-in mono">[{st === 'wait' ? ' ' : st === 'run' ? '*' : i + 1}]</span>
              <pre className="cell-code mono">{cell.code.join('\n')}</pre>
              <div className="cell-out">
                {st !== 'done' ? null : cell.out === 'gauge' ? (
                  <Gauge on />
                ) : cell.out === 'drivers' ? (
                  <span className="drivers">
                    {Array.from({ length: 10 }, (_, k) => <i key={k} style={{ '--w': `${92 - k * 7}%`, '--k': k }} />)}
                    <em>10 churn drivers, ranked</em>
                  </span>
                ) : (
                  <span className="cell-val mono">{cell.out}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- Sales dashboard ---------------- */

function SalesStudio() {
  const ref = useRef(null)
  const seen = useSeen(ref, 0.3)
  return (
    <div className={`studio studio-dark dash ${seen ? 'is-on' : ''}`} ref={ref}>
      <div className="st-top">
        <span className="st-logo">SR</span>
        <span className="st-tabs"><b>Sales</b><span>Customers</span></span>
        <span className="st-chip">Power BI</span>
      </div>
      <div className="dash-body">
        <div className="kpi kpi-yel"><b>60%</b><span>less manual reporting</span></div>
        <div className="kpi kpi-lav"><b>25%</b><span>better decision accuracy</span></div>
        <div className="kpi kpi-dark"><b>1</b><span>dashboard instead of hand-built reports</span></div>
        <div className="panel panel-bars">
          <p>Sales trend</p>
          <span className="bars">{[38, 52, 46, 64, 58, 72, 66, 84, 78, 92].map((h, i) => <i key={i} style={{ '--h': `${h}%`, '--i': i }} />)}</span>
        </div>
        <div className="panel panel-donut">
          <p>Customer mix</p>
          <svg viewBox="0 0 42 42" aria-hidden="true">
            <circle cx="21" cy="21" r="15.9" className="d0" />
            <circle cx="21" cy="21" r="15.9" className="d1" />
            <circle cx="21" cy="21" r="15.9" className="d2" />
            <circle cx="21" cy="21" r="15.9" className="d3" />
          </svg>
        </div>
      </div>
      <p className="dash-note">Illustrative layout, not the client data</p>
    </div>
  )
}

const STUDIOS = { 'fund-pipeline': PipelineStudio, churn: ChurnStudio, sales: SalesStudio }

function Case({ p }) {
  const Studio = STUDIOS[p.id]
  return (
    <section className={`case case-${p.tone}`} id={p.id} aria-labelledby={`${p.id}-h`}>
      <div className="case-top" data-reveal>
        <span className="tag tag-lav">{p.no}</span>
        <span className="case-kind">{p.kind}</span>
        <span className={`tag ${p.status === 'In progress' ? 'tag-yel' : 'tag-green'}`}>{p.status}</span>
      </div>
      <h2 className="case-title" id={`${p.id}-h`} data-reveal>{p.title}</h2>
      <p className="case-summary" data-reveal>{p.summary}</p>
      <div className="case-studio">
        <Studio />
      </div>
      <div className="case-grid">
        <div className="case-block" data-reveal>
          <h3>The problem</h3>
          <p>{p.problem}</p>
        </div>
        <div className="case-block" data-reveal>
          <h3>What I built</h3>
          <ol className="built">
            {p.built.map(([k, v], i) => (
              <li key={k}>
                <span className={`sq sq-${['lav', 'yel', 'ink', 'green', 'pink', 'blue'][i % 6]}`}>{i + 1}</span>
                <span><b>{k}.</b> {v}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="decisions" data-reveal>
        <h3>Decisions that shaped it</h3>
        <div className="dec-row">
          {p.decisions.map(([k, v]) => (
            <div className="dec" key={k}>
              <b>{k}</b>
              <p>{v}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="results" data-reveal>
        {p.results.map(([n, l]) => (
          <div className="result" key={l}>
            <span className="result-n">{n}</span>
            <span className="result-l">{l}</span>
          </div>
        ))}
      </div>
      <ul className="stack" aria-label="Stack" data-reveal>
        {p.stack.map((s) => <li key={s}>{s}</li>)}
      </ul>
    </section>
  )
}

export default function Cases() {
  return PROJECTS.map((p) => <Case key={p.id} p={p} />)
}
