import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy } from 'lucide-react'
import { CERTS, EDUCATION, EXPERIENCE, PROFILE, SKILLS, TOOLKIT } from '../lib/data'
import { onScroll, REDUCED } from '../lib/scroll'

// A pinned wheel of tools: as the section scrolls, the list rolls and the middle one lights up.
export function Toolkit() {
  const sec = useRef(null)
  const list = useRef(null)
  useEffect(() => {
    const items = [...list.current.children]
    if (REDUCED) return
    let last = -1
    return onScroll((y, vh) => {
      const r = sec.current.getBoundingClientRect()
      const span = r.height - vh
      if (span <= 0) return
      const p = Math.min(1, Math.max(0, -r.top / span))
      const f = Math.round(p * (items.length - 1) * 100) / 100
      if (f === last) return
      last = f
      list.current.style.transform = `translate3d(0, calc(${-f} * var(--row)), 0)`
      items.forEach((it, i) => it.style.setProperty('--d', String(Math.min(4, Math.abs(i - f)).toFixed(2))))
    })
  }, [])
  return (
    <section className="toolkit" id="toolkit" aria-labelledby="tk-h">
      <div className="tk-track" ref={sec}>
      <div className="tk-pin">
        <h2 id="tk-h" className="tk-label">My toolkit:</h2>
        <div className="tk-window">
          <ul className="tk-list" ref={list}>
            {TOOLKIT.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
        <img className="tk-clay" src="/clay/capsule.webp" alt="" width="516" height="504" loading="lazy" />
      </div>
      </div>
      <div className="skills-grid">
        {SKILLS.map((g) => (
          <div className="skill" key={g.title} data-reveal>
            <h3>{g.title}</h3>
            <p>{g.items.join(', ')}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section className="exp" id="experience" aria-labelledby="exp-h">
      <h2 id="exp-h" className="h2" data-reveal>Intern to engineer, in three companies.</h2>
      <ol className="jobs">
        {EXPERIENCE.map((j) => (
          <li className="job" key={j.company} data-reveal>
            <div className="job-when">
              <span>{j.period}</span>
              {j.current ? <span className="tag tag-green">Now</span> : null}
            </div>
            <div className="job-who">
              <h3>{j.company}</h3>
              <p>{j.role}</p>
            </div>
            <ul className="job-what">
              {j.points.map((pt) => (
                <li key={pt}><Check size={14} aria-hidden="true" />{pt}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Certs() {
  const top = CERTS.find((c) => c.highlight)
  const rest = CERTS.filter((c) => !c.highlight)
  return (
    <section className="certs" id="certs" aria-labelledby="certs-h">
      <img className="certs-clay" src="/clay/db.webp" alt="" width="452" height="505" loading="lazy" />
      <h2 id="certs-h" className="h2" data-reveal>Certified on Fabric and Azure.</h2>
      <div className="cert-cards">
        <div className="cert-main" data-reveal>
          <span className="cert-code">{top.code}</span>
          <p className="cert-name">{top.issuer} {top.name}</p>
          <ul className="cert-list">
            {rest.map((c) => (
              <li key={c.name}><Check size={15} aria-hidden="true" />{c.name}<span>{c.code ? `${c.code}, ` : ''}{c.issuer}</span></li>
            ))}
          </ul>
        </div>
        <div className="cert-edu" data-reveal>
          <p className="kicker">Education</p>
          <p className="edu-deg">{EDUCATION.degree}</p>
          <p className="edu-sch">{EDUCATION.school}</p>
          <span className="tag tag-yel">{EDUCATION.period}</span>
        </div>
      </div>
    </section>
  )
}

function CopyMail() {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="box box-ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(PROFILE.email)
          setDone(true)
          setTimeout(() => setDone(false), 1600)
        } catch {
          window.location.href = `mailto:${PROFILE.email}`
        }
      }}
    >
      {done ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite">{done ? 'Copied' : 'Copy email'}</span>
    </button>
  )
}

export function Contact() {
  return (
    <footer className="foot" id="contact">
      <div className="foot-top">
        <div className="foot-say">
          <h2 className="h2-sm">Let’s work together</h2>
          <p>Hiring for data engineering, or have a pipeline that needs fixing? Email is the fastest way to reach me.</p>
          <div className="foot-actions">
            <a className="box box-ink" href={`mailto:${PROFILE.email}`}>Email me <ArrowRight size={16} aria-hidden="true" /></a>
            <CopyMail />
          </div>
        </div>
        <img className="foot-clay" src="/clay/ring.webp" alt="" width="524" height="416" loading="lazy" />
        <div className="foot-cols">
          <div>
            <p className="foot-h">Menu</p>
            <a href="#work">Projects</a>
            <a href="#how">How I work</a>
            <a href="#toolkit">Toolkit</a>
            <a href="#experience">Experience</a>
          </div>
          <div>
            <p className="foot-h">Follow</p>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={PROFILE.kaggle} target="_blank" rel="noreferrer">Kaggle</a>
          </div>
          <a className="box box-lav foot-cv" href={PROFILE.resume} download>Résumé <span className="tag tag-ink">PDF</span></a>
        </div>
      </div>

      <div className="mark" aria-hidden="true">
        <span className="mark-word">SHIVAM</span>
        <img className="mark-clay m1" src="/clay/pipe.webp" alt="" width="522" height="449" loading="lazy" />
        <img className="mark-clay m2" src="/clay/blob.webp" alt="" width="524" height="472" loading="lazy" />
        <div className="ribbon">
          <div className="ribbon-run">
            {[0, 1].map((k) => (
              <span key={k}>
                {TOOLKIT.map((t) => <b key={t}>{t}</b>)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="foot-bar">
        <span>© {new Date().getFullYear()} Shivam Rai</span>
        <span className="foot-pills">
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={11} aria-hidden="true" /></a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={11} aria-hidden="true" /></a>
          <a href={PROFILE.kaggle} target="_blank" rel="noreferrer">Kaggle <ArrowUpRight size={11} aria-hidden="true" /></a>
        </span>
        <span className="foot-where">Based in <span className="tag tag-lav">Delhi</span><span className="tag tag-yel">India</span></span>
      </div>
    </footer>
  )
}
