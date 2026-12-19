import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Check, FileDown, Palette } from 'lucide-react'
import { THEMES, THEME_KEYS } from '../lib/themes'
import { useTheme } from '../lib/theme'
import { PROFILE } from '../lib/data'

export function ThemeSwitcher() {
  const { key, setKey } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="theme-switch" ref={ref}>
      <button className="icon-btn" aria-label="Change colour theme" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Palette size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            className="theme-menu"
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="theme-menu-title">Colour palette</p>
            {THEME_KEYS.map((k) => {
              const t = THEMES[k]
              return (
                <button
                  key={k}
                  role="menuitemradio"
                  aria-checked={key === k}
                  className={`theme-option ${key === k ? 'active' : ''}`}
                  onClick={() => setKey(k)}
                >
                  <span className="swatches">
                    {t.swatch.map((c) => (
                      <span key={c} style={{ background: c }} />
                    ))}
                  </span>
                  <span className="theme-name">{t.label}</span>
                  {key === k && <Check size={15} />}
                </button>
              )
            })}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Header({ view, onView, onHome }) {
  const is = (t) => view?.type === t
  return (
    <header className="hdr">
      <button className="logo" onClick={onHome} aria-label="Shivam Rai, back to the room">
        <span className="logo-mark">SR</span>
        <span className="logo-text">Shivam Rai</span>
      </button>
      <nav className="hdr-nav" aria-label="Primary">
        {[['about', 'About'], ['contact', 'Contact'], ['index', 'Index']].map(([t, label]) => (
          <button key={t} className={`hdr-link ${is(t) ? 'on' : ''}`} aria-pressed={is(t)} onClick={() => onView(is(t) ? null : { type: t })}>
            {label}
          </button>
        ))}
      </nav>
      <div className="hdr-actions">
        <ThemeSwitcher />
        <a href={PROFILE.resume} className="btn btn-accent btn-small hide-sm" target="_blank" rel="noreferrer">
          <FileDown size={16} /> Résumé
        </a>
      </div>
    </header>
  )
}