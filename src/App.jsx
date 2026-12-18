import { lazy, Suspense, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { ThemeProvider } from './lib/theme'
import { initSmoothScroll } from './lib/scroll'
import Nav from './components/Nav'
import Hero from './components/Hero'
import { About, Certifications, Contact, Experience, Projects, Skills } from './components/Sections'

// Three.js is split into its own chunk so text paints immediately.
const Scene = lazy(() => import('./components/Scene'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const [webgl] = useState(hasWebGL)
  const [sceneReady, setSceneReady] = useState(false)

  const [pastHero, setPastHero] = useState(false)

  useEffect(() => initSmoothScroll(), [])
  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), { rootMargin: '-35% 0px 0px 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const id = requestAnimationFrame(() => setSceneReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
      <div className="bg-layer" aria-hidden="true" />
      {webgl && (
        <div className={`canvas-layer ${sceneReady ? 'ready' : ''} ${pastHero ? 'past-hero' : ''}`} aria-hidden="true">
          <Suspense fallback={null}>
            <Scene pastHero={pastHero} />
          </Suspense>
        </div>
      )}
      <div className="noise" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Certifications />
        <Contact />
      </main>
      </MotionConfig>
    </ThemeProvider>
  )
}
