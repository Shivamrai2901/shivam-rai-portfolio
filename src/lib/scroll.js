import Lenis from 'lenis'

// Shared, mutable scroll state read by the 3D scene every frame (no React re-renders).
export const scrollState = { progress: 0, velocity: 0 }

let lenis = null

export function initSmoothScroll() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // phones and tablets: native scrolling is already smooth and costs nothing per frame
  const touch = window.matchMedia('(pointer: coarse)').matches
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    scrollState.progress = max > 0 ? window.scrollY / max : 0
  }

  if (reduce || touch) {
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }

  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 })
  lenis.on('scroll', (l) => {
    scrollState.progress = l.progress || 0
    scrollState.velocity = l.velocity || 0
  })
  let raf
  const loop = (t) => {
    lenis.raf(t)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  return () => {
    cancelAnimationFrame(raf)
    lenis.destroy()
    lenis = null
  }
}

export function scrollTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}
