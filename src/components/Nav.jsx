import { useEffect, useRef, useState } from 'react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { PROFILE } from '../lib/data'
import { lockScroll } from '../lib/scroll'

const LINKS = [
  ['#work', 'Projects'],
  ['#how', 'How I work'],
  ['#toolkit', 'Toolkit'],
  ['#experience', 'Experience'],
  ['#certs', 'Certifications'],
  ['#contact', 'Contact'],
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const first = useRef(null)
  const btn = useRef(null)

  useEffect(() => {
    lockScroll(open)
    if (open) first.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape' && open) {
        setOpen(false)
        btn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className="nav">
        <a className="nbox nbox-logo" href="#top" aria-label="Shivam Rai, back to top" onClick={() => setOpen(false)}>
          <span className="wordmark">SHIVAM<b>RAI</b></span>
        </a>
        <button
          ref={btn}
          className="nbox nbox-menu"
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
        <a className="nbox nbox-green" href={PROFILE.resume} download>Résumé</a>
        <a className="nbox nbox-lav" href={`mailto:${PROFILE.email}`}>Email me</a>
      </header>

      <div id="menu" className={`menu ${open ? 'is-open' : ''}`} hidden={!open}>
        <nav aria-label="Sections" className="menu-links">
          {LINKS.map(([href, label], i) => (
            <a key={href} href={href} ref={i === 0 ? first : null} onClick={() => setOpen(false)} style={{ '--i': i }}>
              <span className="menu-no">0{i + 1}</span>
              {label}
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href={PROFILE.kaggle} target="_blank" rel="noreferrer">Kaggle <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        </div>
      </div>
    </>
  )
}
