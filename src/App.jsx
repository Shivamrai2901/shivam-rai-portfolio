import { useEffect } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import { useRoll, useBurst } from './lib/roll'
import { Glance, Craft, Experience, Skills, Certs, Contact, Footer } from './components/Sections'

// Fade sections up once as they enter the viewport. One observer for the page.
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
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export default function App() {
  useReveal()
  useRoll()
  useBurst()
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Glance />
        <Craft />
        <Experience />
        <Skills />
        <Certs />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
