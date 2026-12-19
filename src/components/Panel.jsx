import { useEffect, useRef } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowLeft, ArrowRight, FileDown, Mail, X } from 'lucide-react'
import { EDUCATION, PROFILE, STATS } from '../lib/data'
import { ITEMS, KIND_LABEL, KINDS } from '../lib/items'
import { GithubIcon, KaggleIcon, LinkedinIcon } from './ui'

const ease = [0.16, 1, 0.3, 1]

function ItemView({ item, onOpen }) {
  // step through the same kind of work
  const same = ITEMS.filter((it) => it.kind === item.kind)
  const i = same.indexOf(item)
  const prev = same[(i - 1 + same.length) % same.length]
  const next = same[(i + 1) % same.length]
  return (
    <>
      <p className="pn-kind">{KIND_LABEL[item.kind]}</p>
      <h2 className="pn-title" tabIndex={-1}>{item.title}</h2>
      <p className="pn-sub">
        {item.sub}
        {item.period && item.kind !== 'education' && <> · {item.period}</>}
      </p>
      {item.face.type === 'metric' && (
        <p className="pn-metric"><strong>{item.face.value}</strong> {item.face.label}</p>
      )}
      {item.face.type === 'cert' && item.face.code && <p className="pn-metric"><strong>{item.face.code}</strong></p>}
      {item.flow && (
        <ol className="pn-flow" aria-label="Pipeline stages">
          {item.flow.map((s) => (
            <li key={s.label} className={`tier-${s.label.toLowerCase()}`}>
              <b>{s.label}</b>
              <span>{s.sub}</span>
            </li>
          ))}
        </ol>
      )}
      {item.points && (
        <ul className="pn-points">
          {item.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {item.tags && (
        <ul className="chips" aria-label="Tools">
          {item.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      {same.length > 1 && <nav className="pn-steps" aria-label="More work">
        <button className="btn btn-ghost btn-small" onClick={() => onOpen(prev)}>
          <ArrowLeft size={16} /> {prev.title}
        </button>
        <button className="btn btn-ghost btn-small" onClick={() => onOpen(next)}>
          {next.title} <ArrowRight size={16} />
        </button>
      </nav>}
    </>
  )
}

function AboutView() {
  return (
    <>
      <h2 className="pn-title" tabIndex={-1}>About</h2>
      <p className="pn-lede">{PROFILE.summary}</p>
      <ul className="pn-stats">
        {STATS.map((s) => (
          <li key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
      <p className="pn-sub">
        {EDUCATION.degree}, {EDUCATION.school}, {EDUCATION.period}
      </p>
      <a href={PROFILE.resume} className="btn btn-accent" target="_blank" rel="noreferrer">
        <FileDown size={17} /> Download résumé
      </a>
    </>
  )
}

function ContactView() {
  return (
    <>
      <h2 className="pn-title" tabIndex={-1}>Contact</h2>
      <p className="pn-lede">Open to data engineering roles and freelance data work. Email is the fastest way to reach me.</p>
      <a href={`mailto:${PROFILE.email}`} className="btn btn-accent pn-wide">
        <Mail size={17} /> {PROFILE.email}
      </a>
      <div className="pn-links">
        <a className="btn btn-ghost" href={PROFILE.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon /> LinkedIn</a>
        <a className="btn btn-ghost" href={PROFILE.github} target="_blank" rel="noreferrer"><GithubIcon /> GitHub</a>
        <a className="btn btn-ghost" href={PROFILE.kaggle} target="_blank" rel="noreferrer"><KaggleIcon /> Kaggle</a>
        <a className="btn btn-ghost" href={PROFILE.resume} target="_blank" rel="noreferrer"><FileDown size={17} /> Résumé</a>
      </div>
      <p className="pn-sub">{PROFILE.location}</p>
    </>
  )
}

function IndexView({ onOpen }) {
  const groups = [...KINDS.slice(1), ['education', 'Education']]
  return (
    <>
      <h2 className="pn-title" tabIndex={-1}>Index</h2>
      <p className="pn-lede">Everything in the room, as a plain list.</p>
      {groups.map(([k, label]) => (
        <section key={k} className="pn-group">
          <h3>{label}</h3>
          <ul>
            {ITEMS.filter((it) => it.kind === k).map((it) => (
              <li key={it.id}>
                <button onClick={() => onOpen(it)}>
                  <span>{it.title}</span>
                  <span className="pn-group-sub">{it.sub}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

export default function Panel({ view, onClose, onOpen }) {
  const ref = useRef()
  const returnTo = useRef(null)

  // focus moves into the sheet and comes back where it was; Escape closes
  useEffect(() => {
    if (!view) return
    returnTo.current ??= document.activeElement
    const id = requestAnimationFrame(() => ref.current?.querySelector('.pn-title')?.focus({ preventScroll: true }))
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [view, onClose])
  useEffect(() => {
    if (view) return
    returnTo.current?.focus?.({ preventScroll: true })
    returnTo.current = null
  }, [view])

  const key = view && (view.type === 'item' ? view.item.id : view.type)
  return (
    <AnimatePresence>
      {view && (
        <m.div
          className="pn-scrim"
          key="scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        />
      )}
      {view && (
        <m.aside
          className="panel"
          key="panel"
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={view.type === 'item' ? view.item.title : view.type}
          initial={{ opacity: 0, x: 40, y: 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.45, ease }}
        >
          <button className="icon-btn pn-close" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
          <m.div key={key} className="pn-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }}>
            {view.type === 'item' && <ItemView item={view.item} onOpen={onOpen} />}
            {view.type === 'about' && <AboutView />}
            {view.type === 'contact' && <ContactView />}
            {view.type === 'index' && <IndexView onOpen={onOpen} />}
          </m.div>
        </m.aside>
      )}
    </AnimatePresence>
  )
}
