import { useEffect, useRef } from 'react'
import { STEPS } from '../lib/data'
import { onScroll } from '../lib/scroll'

const INDEX = [
  ['Mutual fund pipeline', 'fund-pipeline'],
  ['Medallion layers', 'fund-pipeline'],
  ['Data checks in CI', 'fund-pipeline'],
  ['Star schemas', 'fund-pipeline'],
  ['Churn prediction', 'churn'],
  ['Feature engineering', 'churn'],
  ['Retention insight', 'churn'],
  ['Sales dashboard', 'sales'],
  ['DAX measures', 'sales'],
  ['Self-serve reporting', 'sales'],
]

// Big stacked list; the line nearest the middle of the screen is the dark one.
export function WorkIndex() {
  const list = useRef(null)
  useEffect(() => {
    const items = [...list.current.querySelectorAll('a')]
    let last = -1
    return onScroll((y, vh) => {
      const mid = vh * 0.5
      let best = 0
      let bd = Infinity
      items.forEach((it, i) => {
        const r = it.getBoundingClientRect()
        const d = Math.abs(r.top + r.height / 2 - mid)
        if (d < bd) {
          bd = d
          best = i
        }
      })
      if (best === last) return
      last = best
      items.forEach((it, i) => it.style.setProperty('--d', String(Math.min(4, Math.abs(i - best)))))
    })
  }, [])

  return (
    <section className="work" id="work" aria-labelledby="work-h">
      <div className="work-bar">
        <h2 id="work-h">Three projects, written up in full: the problem, what I built, and what came out of it.</h2>
        <a className="box box-lav" href="#fund-pipeline">Read the first one</a>
      </div>
      <nav className="index" ref={list} aria-label="Project topics">
        {INDEX.map(([label, id]) => (
          <a key={label} href={`#${id}`}>{label}</a>
        ))}
      </nav>
    </section>
  )
}

export function How() {
  return (
    <section className="how" id="how" aria-labelledby="how-h">
      <img className="how-clay" src="/clay/cube.webp" alt="" width="494" height="504" loading="lazy" />
      <h2 id="how-h" className="h2" data-reveal>From raw data to decisions. Every day.</h2>
      <ol className="steps">
        {STEPS.map((s) => (
          <li key={s.n} data-reveal>
            <span className={`sq sq-${s.tone}`}>{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <a className="box box-lav how-cta" href="#fund-pipeline" data-reveal>See the projects</a>
    </section>
  )
}
