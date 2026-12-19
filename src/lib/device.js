// Decided once at startup so nothing swaps mid-session.
const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches
const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()

// Internal: renders the sphere alone on a transparent canvas, used to generate /orbs/*.webp
export const ORB_SHOT = params.has('orbshot') || params.has('orbloop')
// Internal: renders a seamless 8s loop of the sphere frame by frame, used to generate /orbs/*.mp4
export const ORB_LOOP = params.has('orbloop')
export { LOOP_SECONDS } from './loop.js'

// Phones and tablets never load Three.js: they get the pre-rendered sphere (MobileOrb).
export const USE_STATIC_ORB = !ORB_SHOT && (mq('(pointer: coarse)') || window.innerWidth < 860)

// ...then a seamless video loop of the same scene takes over, unless the user asks for less motion or data.
const nav = typeof navigator !== 'undefined' ? navigator : {}
export const ORB_VIDEO =
  USE_STATIC_ORB && !params.has('static') && !mq('(prefers-reduced-motion: reduce)') && !nav.connection?.saveData

// Touch screens: cards play a one-off 3D entrance (see .depth-ready in index.css). Set before first paint so they never flash.
export const DEPTH_CARDS = USE_STATIC_ORB && !mq('(prefers-reduced-motion: reduce)')
if (DEPTH_CARDS) document.documentElement.classList.add('depth-ready')