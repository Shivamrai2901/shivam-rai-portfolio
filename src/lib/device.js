// Decided once at startup so nothing swaps mid-session.
const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches
const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()

// Internal: renders the sphere alone on a transparent canvas, used to generate /orbs/*.webp
export const ORB_SHOT = params.has('orbshot')

// Phones and tablets never download Three.js: they get a pre-rendered sphere (MobileOrb).
export const USE_STATIC_ORB = !ORB_SHOT && (mq('(pointer: coarse)') || window.innerWidth < 860)
