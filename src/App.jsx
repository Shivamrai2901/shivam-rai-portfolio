import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { LazyMotion, MotionConfig } from 'framer-motion'
import { ThemeProvider, useTheme } from './lib/theme'
import { USE_STATIC_ORB } from './lib/device'
import { ITEMS, KINDS } from './lib/items'
import { PROFILE } from './lib/data'
import Header from './components/Header'
import Explore from './components/Explore'
import Panel from './components/Panel'
import MobileOrb from './components/MobileOrb'

// Three.js lives in its own chunk, fetched by computers once the page is idle. Phones never request it (MobileOrb).
const Scene = lazy(() => import('./components/Scene'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
const loadFeatures = () => import('./lib/motion-features').then((r) => r.default)
const whenIdle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 300))

// deep links: #about, #contact, #index, or an item id
function viewFromHash() {
  const h = decodeURIComponent(window.location.hash.slice(1))
  if (['about', 'contact', 'index'].includes(h)) return { type: h }
  const item = ITEMS.find((it) => it.id === h)
  return item ? { type: 'item', item } : null
}

function Room() {
  const { key: themeKey } = useTheme()
  const [view, setView] = useState(viewFromHash)
  const [filter, setFilter] = useState('all')
  const [load3D, setLoad3D] = useState(false)
  const [live, setLive] = useState(false)
  const api = useRef()

  useEffect(() => {
    if (!USE_STATIC_ORB) whenIdle(() => hasWebGL() && setLoad3D(true))
  }, [])
  useEffect(() => {
    const id = view ? (view.type === 'item' ? view.item.id : view.type) : ''
    if (decodeURIComponent(window.location.hash.slice(1)) !== id)
      history.replaceState(null, '', id ? `#${id}` : window.location.pathname + window.location.search)
  }, [view])
  useEffect(() => {
    const onHash = () => setView(viewFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const openItem = useCallback((item) => {
    setView({ type: 'item', item })
    api.current?.bringToFront(ITEMS.indexOf(item))
  }, [])
  const close = useCallback(() => setView(null), [])
  const home = useCallback(() => (setView(null), setFilter('all')), [])

  const center = USE_STATIC_ORB ? (
    <MobileOrb />
  ) : (
    load3D && (
      <div className={`scene-wrap ${live ? 'live' : ''}`}>
        <Suspense fallback={null}>
          <Scene onReady={() => setLive(true)} />
        </Suspense>
      </div>
    )
  )

  return (
    <>
      <div className="bg-layer" aria-hidden="true" />
      <Explore items={ITEMS} filter={filter} paused={!!view} onOpen={openItem} center={center} apiRef={api} themeKey={themeKey} />
      <div className="vignette" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />

      <Header view={view} onView={setView} onHome={home} />

      <main className="caption">
        <p className="status-pill">Open to data engineering roles</p>
        <h1>{PROFILE.name}</h1>
        <p className="caption-role">
          <span className="role-long">
            {PROFILE.role} building pipelines and production data systems on AWS, Azure and Microsoft Fabric. {PROFILE.location}.
          </span>
          <span className="role-short">
            {PROFILE.role} · {PROFILE.location}
          </span>
        </p>
      </main>

      <footer className="dock">
        <div className="filters" role="toolbar" aria-label="Show">
          {KINDS.map(([k, label]) => (
            <button key={k} className={`filter ${filter === k ? 'on' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {label}
            </button>
          ))}
        </div>
        <p className="hint">
          <span className="hint-fine">Scroll, drag or use the arrow keys.</span>
          <span className="hint-touch">Swipe to turn the room.</span> Tap a card to open it.
        </p>
      </footer>

      <Panel view={view} onClose={close} onOpen={openItem} />
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion="user">
          <Room />
        </MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  )
}
