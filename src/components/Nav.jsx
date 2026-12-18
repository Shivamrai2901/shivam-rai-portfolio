import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Palette, Menu, X, Check } from 'lucide-react'
import { THEMES, THEME_KEYS } from '../lib/themes'
import { useTheme } from '../lib/theme'
import { scrollTo } from '../lib/scroll'

const LINKS = [
  ['#about', 'About'],
  ['#skills', 'Skills'],
  ['#experience', 'Experience'],
  ['#projects', 'Projects'],
  ['#contact', 'Contact'],
]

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
          <motion.div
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const PILL_SPRING = { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }
const MENU_SPRING = { type: 'spring', stiffness: 360, damping: 32 }

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [hovered, setHovered] = useState(null)
  const pill = hovered ?? active // the glass pill follows the pointer, then settles back on the current section

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ;['#top', ...LINKS.map(([h]) => h)].forEach((h) => {
      const el = document.querySelector(h)
      el && io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  const go = (e, h) => {
    e.preventDefault()
    setOpen(false)
    scrollTo(h)
  }

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner container">
        <a href="#top" className="logo" onClick={(e) => go(e, '#top')} aria-label="Back to top">
          <span className="logo-mark">SR</span>
          <span className="logo-text">Shivam Rai</span>
        </a>
        <nav className="nav-links" aria-label="Primary" onPointerLeave={() => setHovered(null)}>
          {LINKS.map(([h, l]) => (
            <a
              key={h}
              href={h}
              className={pill === h ? 'on-pill' : ''}
              aria-current={active === h ? 'true' : undefined}
              onPointerEnter={() => setHovered(h)}
              onFocus={() => setHovered(h)}
              onBlur={() => setHovered(null)}
              onClick={(e) => go(e, h)}
            >
              {pill === h && <motion.span layoutId="nav-pill" className="nav-pill" transition={PILL_SPRING} />}
              <span className="nav-label">{l}</span>
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <ThemeSwitcher />
          <a className="btn btn-small btn-accent hide-sm" href="/Shivam_Rai_Resume.pdf" target="_blank" rel="noreferrer">
            Résumé
          </a>
          <button className="icon-btn show-sm" aria-label="Open menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: MENU_SPRING }}
            exit={{ opacity: 0, y: -16, scale: 0.98, transition: { duration: 0.18 } }}
          >
            {[...LINKS, ['/Shivam_Rai_Resume.pdf', 'Résumé']].map(([h, l], i) => {
              const isResume = h.endsWith('.pdf')
              return (
                <motion.a
                  key={h}
                  href={h}
                  className={active === h ? 'on-pill' : ''}
                  aria-current={active === h ? 'true' : undefined}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...MENU_SPRING, delay: 0.05 + i * 0.04 }}
                  {...(isResume ? { target: '_blank', rel: 'noreferrer' } : { onClick: (e) => go(e, h) })}
                >
                  {active === h && <motion.span layoutId="mobile-pill" className="nav-pill" transition={PILL_SPRING} />}
                  <span className="nav-label">{l}</span>
                </motion.a>
              )
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
