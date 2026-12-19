// Shared spin of the room, read by the desktop sphere so it turns with the cards.
export const exploreState = { spin: 0, vel: 0 }

export const TAU = Math.PI * 2
// angle wrapped to (-PI, PI]
export const wrap = (a) => a - TAU * Math.floor((a + Math.PI) / TAU)
