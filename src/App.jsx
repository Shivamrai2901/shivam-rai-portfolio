import { lazy, startTransition, Suspense, useEffect, useState } from 'react'
import { LazyMotion, MotionConfig } from 'framer-motion'
import { ThemeProvider } from './lib/theme'
import { initSmoothScroll } from './lib/scroll'
import { USE_STATIC_ORB } from './lib/device'
import Nav from './components/Nav'
import Hero from './components/Hero'
import MobileOrb from './components/MobileOrb'
import { About, Certifications, Contact, Experience, Projects, Skills } from './components/Sections'

// Three.js lives in its own chunk. Phones never request it; computers fetch it once the page is idle.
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

const whenIdle = (fn) =>
  'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 300)

export default function App() {
  const [layerReady, setLayerReady] = useState(false)
  const [load3D, setLoad3D] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  // Hero paints first; the rest of the page renders in an interruptible transition so the first frame is not blocked.
  const [sectionsReady, setSectionsReady] = useState(() => !!window.location.hash)

  useEffect(() => initSmoothScroll(), [])
  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), { rootMargin: '-35% 0px 0px 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setLayerReady(true)
      startTransition(() => setSectionsReady(true))
    })
    if (!USE_STATIC_ORB) whenIdle(() => hasWebGL() && setLoad3D(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <ThemeProvider>
      <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <div className="bg-layer" aria-hidden="true" />
        <div className={`canvas-layer ${layerReady ? 'ready' : ''} ${pastHero ? 'past-hero' : ''}`} aria-hidden="true">
          {USE_STATIC_ORB ? (
            <MobileOrb />
          ) : (
            load3D && (
              <Suspense fallback={null}>
                <Scene pastHero={pastHero} />
              </Suspense>
            )
          )}
        </div>
        <div className="noise" aria-hidden="true" />
        <Nav sectionsReady={sectionsReady} />
        <main>
          <Hero />
          {sectionsReady && (
            <>
              <About />
              <Skills />
              <Experience />
              <Projects />
              <Certifications />
              <Contact />
            </>
          )}
        </main>
      </MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  )
}
