/**
 * The portfolio's central object: the conventional cubic fluorite cell of ZrO₂,
 * the structure used in the IIT Guwahati GNN project (4 Zr + 8 O per cell).
 * Metal atoms are drawn on every corner and face, as in a textbook cell, which
 * gives 14 metal sites and 8 oxygen sites: 22 atoms.
 */
export type Vec3 = [number, number, number]
export type Bond = [number, number]

export const ATOMS = 22
export const METALS = 14
export const HALF = 0.62 // half the cell edge, in scene units
export const CELL = HALF * 2

const corners: Vec3[] = []
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z])
const faces: Vec3[] = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 1, 0],
  [-1, 0, 0],
  [0, -1, 0],
  [0, 0, -1],
]
const oxygens: Vec3[] = corners.map(([x, y, z]) => [x / 2, y / 2, z / 2])

export const cell: Vec3[] = [...corners, ...faces, ...oxygens].map(([x, y, z]) => [x * HALF, y * HALF, z * HALF])

const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** Every oxygen bonds to its four nearest metals (the fluorite tetrahedron). */
export const cellBonds: Bond[] = []
for (let o = METALS; o < ATOMS; o++)
  for (let m = 0; m < METALS; m++) if (dist(cell[o], cell[m]) < CELL * 0.45) cellBonds.push([o, m])

export const neighbours: number[][] = Array.from({ length: ATOMS }, () => [])
for (const [a, b] of cellBonds) {
  neighbours[a].push(b)
  neighbours[b].push(a)
}

/** Bond-hops from one atom to all others. Drives the message-passing pulse. */
export function hopsFrom(start: number): number[] {
  const hops = new Array<number>(ATOMS).fill(-1)
  hops[start] = 0
  const queue = [start]
  for (let head = 0; head < queue.length; head++)
    for (const next of neighbours[queue[head]])
      if (hops[next] < 0) {
        hops[next] = hops[queue[head]] + 1
        queue.push(next)
      }
  return hops
}

/** Small deterministic generator, so layouts are identical on every visit. */
export function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

/** Orthographic projection for the static SVG version and the project artwork. */
export function projectCell(yaw: number, pitch: number) {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  const round = (n: number) => Math.round(n * 1e4) / 1e4
  return cell.map(([x, y, z]) => {
    const x1 = x * cy + z * sy
    const z1 = z * cy - x * sy
    return { x: round(x1), y: round(z1 * sp - y * cp), z: round(y * sp + z1 * cp) }
  })
}
