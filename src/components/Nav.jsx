import { useEffect, useState } from 'react'
import { Menu, X, Download } from 'lucide-react'
import { PROFILE } from '../lib/data'

const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
]

export default function Nav() {
  const [light, setLight] = useState(false)
  const [open, setOpen] = useState(false)

  // Dark pill over the hero, light pill over the cream page.
  useEffect(() => {
    const mark = document.getElementById('hero-end')
    if (!mark || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setLight(e.boundingClientRect.top < 40), {
      threshold: [0, 1],
      rootMargin: '-40px 0px 0px 0px',
    })
    io.observe(mark)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`nav ${light ? 'is-light' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav-bar">
        <a className="nav-logo" href="#top" onClick={() => setOpen(false)}>
          <span className="logo-mark" aria-hidden="true">SR</span>
          <span>Shivam Rai</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>
        <a className="nav-cta" href={PROFILE.resume} download>
          <Download size={16} aria-hidden="true" />
          <span>Résumé</span>
        </a>
        <button
          className="nav-menu"
          type="button"
          aria-expanded={open}
          aria-controls="nav-sheet"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <nav id="nav-sheet" className="nav-sheet" aria-label="Sections" hidden={!open}>
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
        ))}
      </nav>
    </header>
  )
}
