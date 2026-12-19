import { useEffect } from 'react'

// Cards sit on an invisible drum. While a card is in the middle of the screen
// it is flat. Near the top edge it rolls back and away over the drum; near
// the bottom edge it is still curled under and unrolls toward you as it rises.
// Scrolling down rolls cards away, scrolling up opens them back out.
export function useRoll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = [...document.querySelectorAll('[data-roll]')]
    if (!els.length) return

    const live = new Set()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) live.add(e.target)
          else live.delete(e.target)
        }
        queue()
      },
      { rootMargin: '25% 0px 25% 0px' }
    )
    els.forEach((el) => io.observe(el))

    let raf = 0
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    function frame() {
      raf = 0
      const vh = window.innerHeight
      const phone = window.innerWidth < 720
      const R = phone ? 420 : 760 // drum radius
      const MAX = phone ? 62 : 70 // degrees at the very edge
      const zone = vh * (phone ? 0.5 : 0.48)

      // read everything first, then write, so layout is not thrashed
      const rects = []
      for (const el of live) rects.push([el, el.getBoundingClientRect()])

      for (const [el, r] of rects) {
        const enter = Math.min(1, Math.max(0, (r.top - (vh - zone)) / zone))
        const exit = Math.min(1, Math.max(0, (zone - r.bottom) / zone))
        const t = enter - exit // +1 curled under the bottom, -1 rolled over the top
        if (Math.abs(t) < 0.002) {
          if (el.style.transform) {
            el.style.transform = ''
            el.style.opacity = ''
          }
          continue
        }
        const e = t * Math.abs(t) * 0.35 + t * 0.65 // ease in toward the edges
        const deg = -e * MAX
        const rad = (deg * Math.PI) / 180
        const z = -R * (1 - Math.cos(rad))
        const y = e * (phone ? 50 : 80)
        const s = 1 - Math.abs(e) * 0.08
        el.style.transform =
          `perspective(1300px) translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `rotateX(${deg.toFixed(2)}deg) scale(${s.toFixed(3)})`
        el.style.opacity = (1 - Math.abs(e) * 0.75).toFixed(3)
        // roll over the top edge from the bottom hinge, open from the top hinge
        el.style.transformOrigin = t < 0 ? '50% 100%' : '50% 0%'
      }
    }

    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    queue()
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      els.forEach((el) => {
        el.style.transform = ''
        el.style.opacity = ''
      })
    }
  }, [])
}

// Replays the glow burst each time a section scrolls into view.
export function useBurst() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bursts = [...document.querySelectorAll('.burst')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const b = e.target.querySelector('.burst')
          if (!b) continue
          if (e.isIntersecting) b.classList.add('go')
          else b.classList.remove('go')
        }
      },
      { rootMargin: '-28% 0px -28% 0px' }
    )
    bursts.forEach((b) => io.observe(b.parentElement))
    return () => io.disconnect()
  }, [])
}
