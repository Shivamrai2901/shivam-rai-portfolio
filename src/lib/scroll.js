import Lenis from 'lenis'

// One scroll loop for the whole page. Desktop gets Lenis smoothing; touch keeps native scrolling.
const subs = new Set()
let lenis = null
let started = false

export const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const FINE = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

function emit() {
  const y = window.scrollY
  const vh = window.innerHeight
  subs.forEach((f) => f(y, vh))
}

export function startScroll() {
  if (started) return
  started = true
  if (FINE && !REDUCED) {
    lenis = new Lenis({ lerp: 0.11, anchors: { offset: -72 }, wheelMultiplier: 1 })
    lenis.on('scroll', emit)
    const raf = (t) => {
      lenis.raf(t)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
  } else {
    let queued = false
    window.addEventListener(
      'scroll',
      () => {
        if (queued) return
        queued = true
        requestAnimationFrame(() => {
          queued = false
          emit()
        })
      },
      { passive: true }
    )
  }
  window.addEventListener('resize', emit)
  requestAnimationFrame(emit)
}

export function onScroll(fn) {
  subs.add(fn)
  fn(window.scrollY, window.innerHeight)
  return () => subs.delete(fn)
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -72 })
  else el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' })
}

export function lockScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start()
  document.documentElement.classList.toggle('locked', on)
}

// Progress of an element through the viewport: 0 when its top meets the bottom edge, 1 when its bottom meets the top.
export function progressOf(el, vh) {
  const r = el.getBoundingClientRect()
  return Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)))
}
