import { useEffect } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Story from './components/Story'
import { WorkIndex, How } from './components/Work'
import Cases from './components/Cases'
import { Toolkit, Experience, Certs, Contact } from './components/Rest'
import { startScroll } from './lib/scroll'

// Fade blocks up once as they enter the viewport.
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// Pause CSS animations in any section that is off screen.
function usePauseOffscreen() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)),
      { rootMargin: '120px 0px' }
    )
    document.querySelectorAll('section, footer').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export default function App() {
  useReveal()
  usePauseOffscreen()
  useEffect(() => startScroll(), [])
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Story />
        <WorkIndex />
        <How />
        <Cases />
        <Toolkit />
        <Experience />
        <Certs />
      </main>
      <Contact />
    </>
  )
}
