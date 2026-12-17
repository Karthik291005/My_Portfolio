import { ATOMS, METALS, cell, hopsFrom, seeded } from '../lattice/geometry'
import { smooth } from './layout'

/**
 * The opening sequence, in seconds. Everything is a pure function of time, so
 * skipping only has to run the clock faster.
 *
 *   0.0  dust in the dark, camera close
 *   0.2  atoms fly in one by one, the seed atom first, its neighbours next
 *   1.3  a bond grows as soon as both of its atoms have landed
 *   1.7  the camera pulls back
 *   3.2  the last bond closes and a pulse runs through the finished crystal
 *   3.2  the crystal glides to its place, and the page arrives as it clears the text
 */
export const INTRO_END = 4.7
export const INTRO_REVEAL = 3.75
const TRAVEL = 1.05
const BOND = 0.42
const COMPLETE = 3.15

const hops = hopsFrom(METALS)
const random = seeded(11)
const order = Array.from({ length: ATOMS }, (_, i) => ({ i, key: hops[i] + random() * 0.9 })).sort((a, b) => a.key - b.key)
const landing = new Float32Array(ATOMS)
order.forEach(({ i }, rank) => (landing[i] = 0.2 + TRAVEL + (rank / (ATOMS - 1)) * 1.6))

/** Evenly spread directions, so atoms arrive from all around, behind the camera included. */
const start = new Float32Array(ATOMS * 3)
for (let i = 0; i < ATOMS; i++) {
  const y = 1 - (2 * (i + 0.5)) / ATOMS
  const r = Math.sqrt(1 - y * y)
  const angle = i * 2.39996
  start.set([Math.cos(angle) * r * 3.6, y * 2.6, Math.sin(angle) * r * 3.2], i * 3)
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const progress = (i: number, u: number) => clamp((u - landing[i]) / TRAVEL + 1)

export const hasStarted = (i: number, u: number) => progress(i, u) > 0
/** Small sparks in flight that swell to full atoms as they take their site. */
export const atomSize = (i: number, u: number) => smooth(0, 0.2, progress(i, u)) * (0.42 + 0.58 * smooth(landing[i] - 0.4, landing[i] + 0.1, u))

/** Offset of an atom from its site: a spiral that slows down as it lands. */
export function flight(i: number, u: number, out: Float32Array, at: number) {
  const left = (1 - progress(i, u)) ** 3
  const x = (start[i * 3] - cell[i][0]) * left
  const z = (start[i * 3 + 2] - cell[i][2]) * left
  const cos = Math.cos(left * 1.5)
  const sin = Math.sin(left * 1.5)
  out[at] = x * cos + z * sin
  out[at + 1] = (start[i * 3 + 1] - cell[i][1]) * left
  out[at + 2] = z * cos - x * sin
}

/** Bright in flight, cooling after landing, then lit once by the closing pulse. */
export function atomGlow(i: number, u: number) {
  const arriving = hasStarted(i, u) ? 0.9 * (1 - smooth(landing[i] - 0.25, landing[i] + 0.55, u)) : 0
  const age = u - COMPLETE - hops[i] * 0.07
  return Math.max(arriving, age > 0 ? Math.exp(-age * 3.6) * 0.9 : 0)
}

/** How far a bond has grown, 0 to 1. */
export const bondGrowth = (i: number, j: number, u: number) => smooth(0, 1, (u - Math.max(landing[i], landing[j]) + 0.12) / BOND)
/** The glow of a growing tip, fading after it connects. */
export const bondGlow = (i: number, j: number, u: number) => {
  const joined = u - Math.max(landing[i], landing[j]) + 0.12 - BOND
  return joined < 0 ? 1 : Math.exp(-joined * 4)
}
/** Bonds grow outwards from the atom that was there first. */
export const landedFirst = (i: number, j: number) => landing[i] <= landing[j]

/** 0 close to the seed atom, 1 at the normal viewing distance. */
export const pullBack = (u: number) => easeInOut(clamp((u - 1.5) / 2.1))
/** 0 at the centre of the screen, 1 at the crystal's place in the page. */
export const glide = (u: number) => easeInOut(clamp((u - 3.15) / 1.4))
/** Extra rotation that unwinds over the whole sequence. */
export const unwind = (u: number) => (1 - clamp(u / INTRO_END)) ** 2 * 2.2
/** The dust leaves its drift and joins the lattice. */
export const dustOrder = (u: number) => smooth(2.7, 4.5, u)
