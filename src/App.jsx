import { lazy, startTransition, Suspense, useEffect, useState } from 'react'
import { LazyMotion, MotionConfig } from 'framer-motion'
import { ThemeProvider } from './lib/theme'
import { initSmoothScroll } from './lib/scroll'
import { DEPTH_CARDS, UPGRADE_TO_3D, USE_STATIC_ORB } from './lib/device'
import Nav from './components/Nav'
import Hero from './components/Hero'
import MobileOrb from './components/MobileOrb'
import { About, Certifications, Contact, Experience, Projects, Skills } from './components/Sections'

// Three.js lives in its own chunk, fetched only once the page is idle. Phones show a picture of the sphere until then.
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
  const [live, setLive] = useState(false) // the live scene has drawn its first frame
  const [orbGone, setOrbGone] = useState(false)
  const [settled, setSettled] = useState(false) // page loaded and quiet: safe to boot WebGL on a phone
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
    else if (UPGRADE_TO_3D) {
      const go = () => setTimeout(() => whenIdle(() => setSettled(true)), 900)
      if (document.readyState === 'complete') go()
      else window.addEventListener('load', go, { once: true })
    }
    return () => cancelAnimationFrame(id)
  }, [])

  // Touch screens: mark each card as it first enters the screen, which plays its 3D entrance once.
  useEffect(() => {
    if (!DEPTH_CARDS) return
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0 // cards arriving together cascade in
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.style.transitionDelay = `${Math.min(n++, 5) * 70}ms`
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    )
    document.querySelectorAll('.card:not(.in), .edu-card:not(.in), .stats:not(.in)').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [sectionsReady])

  // Phones: boot the live scene only while the hero is on screen, so the one-off start-up cost never lands mid-scroll.
  useEffect(() => {
    if (settled && !pastHero && !load3D && hasWebGL()) setLoad3D(true)
  }, [settled, pastHero, load3D])
  useEffect(() => {
    if (!live || !USE_STATIC_ORB) return
    const id = setTimeout(() => setOrbGone(true), 1400) // after the crossfade the picture is dropped entirely
    return () => clearTimeout(id)
  }, [live])

  return (
    <ThemeProvider>
      <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <div className="bg-layer" aria-hidden="true" />
        <div className={`canvas-layer ${layerReady ? 'ready' : ''} ${pastHero ? 'past-hero' : ''} ${live ? 'live' : ''}`} aria-hidden="true">
          {USE_STATIC_ORB && !orbGone && <MobileOrb />}
          {load3D && (
            <div className="scene-wrap">
              <Suspense fallback={null}>
                <Scene pastHero={pastHero} onReady={() => setLive(true)} />
              </Suspense>
            </div>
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
