// Decided once at startup so nothing swaps mid-session.
const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches
const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()

// Internal: renders the sphere alone on a transparent canvas, used to generate /orbs/*.webp
export const ORB_SHOT = params.has('orbshot')

// Phones and tablets open with a pre-rendered sphere (MobileOrb) so the first paint never waits on Three.js.
export const USE_STATIC_ORB = !ORB_SHOT && (mq('(pointer: coarse)') || window.innerWidth < 860)

// ...then upgrade to the live 3D scene once the page has settled, unless the device or user asks us not to.
const nav = typeof navigator !== 'undefined' ? navigator : {}
export const UPGRADE_TO_3D =
  USE_STATIC_ORB &&
  !params.has('static') &&
  !mq('(prefers-reduced-motion: reduce)') &&
  !nav.connection?.saveData &&
  (nav.deviceMemory ?? 4) > 2 &&
  (nav.hardwareConcurrency ?? 4) > 2

// Touch screens: cards play a one-off 3D entrance (see .depth-ready in index.css). Set before first paint so they never flash.
export const DEPTH_CARDS = USE_STATIC_ORB && !mq('(prefers-reduced-motion: reduce)')
if (DEPTH_CARDS) document.documentElement.classList.add('depth-ready')