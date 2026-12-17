import { ATOMS, METALS, cell, cellBonds, type Bond, type Vec3 } from './geometry'

/**
 * The same 22 atoms are conserved through the whole page. Each chapter only
 * rearranges them, and each arrangement says something about its chapter.
 */
export type FormationName = 'crystal' | 'core' | 'helix' | 'layers' | 'orbit' | 'summit' | 'hub' | 'chain'

export interface Formation {
  positions: Vec3[]
  bonds: Bond[]
  caption: string
  /** Resting pitch and yaw (radians) the formation returns to after a drag. */
  tilt: [number, number]
  /** Free formations keep the orientation the visitor gives them. */
  free: boolean
}

const TAU = Math.PI * 2
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i)
const metalIds = range(0, METALS)
const oxygenIds = range(METALS, ATOMS)

const ring = (n: number, r: number, y = 0, phase = 0): Vec3[] =>
  range(0, n).map((i) => {
    const a = (i / n) * TAU + phase
    return [Math.sin(a) * r, y, Math.cos(a) * r]
  })

const sphere = (n: number, r: number): Vec3[] =>
  range(0, n).map((i) => {
    const y = 1 - ((i + 0.5) / n) * 2
    const s = Math.sqrt(1 - y * y)
    const a = i * 2.39996
    return [Math.cos(a) * s * r, y * r, Math.sin(a) * s * r]
  })

const d2 = (a: Vec3, b: Vec3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
const nearest = (p: Vec3[], from: number, pool: number[], count: number): Bond[] =>
  pool
    .filter((i) => i !== from)
    .sort((a, b) => d2(p[from], p[a]) - d2(p[from], p[b]))
    .slice(0, count)
    .map((i) => [from, i])

// About: AI skills at the core, software skills as the shell around them.
const corePositions: Vec3[] = [
  ...sphere(METALS, 1.05),
  ...cell.slice(METALS).map(([x, y, z]): Vec3 => [x * 1.15, y * 1.15, z * 1.15]),
]
const coreBonds = metalIds.flatMap((m) => nearest(corePositions, m, oxygenIds, 2))

// Education: one thread that climbs.
const helixPositions = range(0, ATOMS).map((i): Vec3 => {
  const t = i / (ATOMS - 1)
  return [Math.cos(t * TAU * 2) * 0.52, (t - 0.5) * 2.2, Math.sin(t * TAU * 2) * 0.52]
})
const helixBonds = range(0, ATOMS - 1).map((i): Bond => [i, i + 1])

// Experience: layers of a message-passing network, with oxygens as the hidden layers.
const layerIds = [range(0, 7), range(14, 18), range(18, 22), range(7, 14)]
const layersPositions: Vec3[] = new Array(ATOMS)
layerIds.forEach((ids, l) =>
  ids.forEach((id, i) => {
    layersPositions[id] = [(l - 1.5) * 0.66, ((i + 0.5) / ids.length - 0.5) * 1.9, i % 2 ? 0.28 : -0.28]
  }),
)
const layersBonds: Bond[] = [
  ...layerIds[0].flatMap((i) => nearest(layersPositions, i, layerIds[1], 2)),
  ...layerIds[1].flatMap((a) => layerIds[2].map((b): Bond => [a, b])),
  ...layerIds[3].flatMap((i) => nearest(layersPositions, i, layerIds[2], 2)),
]

// Projects: eight amber atoms, one per project. The scene animates this ring live.
export const ORBIT_RADIUS = 1.08
const orbitPositions: Vec3[] = [...ring(METALS, 0.42), ...ring(8, ORBIT_RADIUS)]
const orbitBonds = metalIds.map((i): Bond => [i, (i + 1) % METALS])

// Certifications and achievements: each tier rests on the one below.
const summitPositions: Vec3[] = [
  ...ring(10, 0.95, -0.75),
  ...ring(4, 0.28, 0.38, 0.4),
  ...ring(7, 0.62, -0.18, 0.2),
  [0, 0.95, 0],
]
const summitBonds: Bond[] = [
  ...range(0, 10).flatMap((i) => nearest(summitPositions, i, range(14, 21), 2)),
  ...range(14, 21).flatMap((i) => nearest(summitPositions, i, range(10, 14), 2)),
  ...range(10, 14).map((i): Bond => [i, 21]),
]

// Leadership: one centre, eight roles, and the people around them.
const hubPositions: Vec3[] = [
  [0, 0, 0],
  ...ring(13, 1.1).map(([x, , y], i): Vec3 => [x, y, i % 2 ? 0.18 : -0.18]),
  ...ring(8, 0.56).map(([x, , y]): Vec3 => [x, y, 0]),
]
const hubBonds: Bond[] = [
  ...oxygenIds.map((o): Bond => [o, 0]),
  ...range(1, 14).flatMap((m) => nearest(hubPositions, m, oxygenIds, 1)),
]

// Work with me: four steps, linked in order.
const chainMetals = [range(0, 4), range(4, 7), range(7, 10), range(10, 14)]
const chainPositions: Vec3[] = new Array(ATOMS)
chainMetals.forEach((ids, s) => {
  const all = [...ids, 14 + s * 2, 15 + s * 2]
  sphere(all.length, 0.24).forEach((p, i) => {
    chainPositions[all[i]] = [(s - 1.5) * 0.66 + p[0], (s % 2 ? 0.3 : -0.3) + p[1], p[2]]
  })
})
const chainBonds: Bond[] = [
  ...chainMetals.flatMap((ids, s) =>
    ids.flatMap((i): Bond[] => [
      [i, 14 + s * 2],
      [i, 15 + s * 2],
    ]),
  ),
  [15, 16],
  [17, 18],
  [19, 20],
]

export const formations: Record<FormationName, Formation> = {
  crystal: {
    positions: cell,
    bonds: cellBonds,
    caption: 'Cubic ZrO₂, the crystal from my research. Each atom is a skill.',
    tilt: [0.42, 0.62],
    free: true,
  },
  core: {
    positions: corePositions,
    bonds: coreBonds,
    caption: 'Eight AI and data skills at the core, fourteen software skills around them.',
    tilt: [0.2, 0.3],
    free: false,
  },
  helix: {
    positions: helixPositions,
    bonds: helixBonds,
    caption: 'The same atoms, climbing in one thread.',
    tilt: [0.12, 0],
    free: false,
  },
  layers: {
    positions: layersPositions,
    bonds: layersBonds,
    caption: 'Rearranged as network layers, the idea behind the GNN.',
    tilt: [0.1, 0.5],
    free: false,
  },
  orbit: {
    positions: orbitPositions,
    bonds: orbitBonds,
    caption: 'One amber atom for each project. Drag to turn the ring.',
    tilt: [0.2, 0],
    free: false,
  },
  summit: {
    positions: summitPositions,
    bonds: summitBonds,
    caption: 'Each tier rests on the one below it.',
    tilt: [0.18, 0.3],
    free: false,
  },
  hub: {
    positions: hubPositions,
    bonds: hubBonds,
    caption: 'One centre, eight roles, and the people around them.',
    tilt: [0.1, 0.35],
    free: false,
  },
  chain: {
    positions: chainPositions,
    bonds: chainBonds,
    caption: 'Four steps, linked in order.',
    tilt: [0.15, 0.35],
    free: false,
  },
}

/** Room for two formations at once while one melts into the next. */
export const MAX_BONDS = Math.max(...Object.values(formations).map((f) => f.bonds.length)) * 2
