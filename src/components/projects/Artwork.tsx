import { METALS, cellBonds, projectCell } from '../../lattice/geometry'

/**
 * Original concept artwork for the projects that have no public demo. These are
 * diagrams of how each project works, never imitations of its interface.
 */
const BLUE = '#6f85ff'
const AMBER = '#ffb020'
const PALE = '#c9d1ee'
const label = { fill: PALE, fontFamily: 'var(--font-mono)', fontSize: 13 } as const

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 640 400" aria-hidden="true" className="block size-full" preserveAspectRatio="xMidYMid slice">
      <rect width="640" height="400" fill="#0a1233" />
      {children}
    </svg>
  )
}

function ChatArt() {
  const layers = ['Controller', 'Service', 'Repository']
  const tables = ['USERS', 'MESSAGE', 'ONLINE_USER']
  return (
    <Frame>
      <g fill="none" strokeWidth="2.5">
        <path d="M128 92 C 200 92 220 92 278 92" stroke={BLUE} strokeOpacity="0.35" />
        <path d="M128 92 C 200 92 220 92 278 92" stroke={AMBER} className="signal" />
        <path d="M362 92 C 420 92 440 92 512 92" stroke={BLUE} strokeOpacity="0.35" />
        <path d="M362 92 C 420 92 440 92 512 92" stroke={AMBER} className="signal" />
        <path d="M320 134 V 172" stroke={BLUE} />
        <path d="M320 296 V 318 M320 306 H 170 V 318 M320 306 H 470 V 318" stroke={BLUE} />
      </g>
      {[96, 544].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="92" r="34" fill={BLUE} />
          <path d={`M${x - 15} 80 h30 v20 h-18 l-8 8 v-8 h-4 z`} fill="#0a1233" />
          <text x={x} y="148" textAnchor="middle" {...label}>
            {i ? 'Client B' : 'Client A'}
          </text>
        </g>
      ))}
      <circle cx="320" cy="92" r="42" fill="#0a1233" stroke={AMBER} strokeWidth="3" />
      <text x="320" y="97" textAnchor="middle" {...label} fill={AMBER}>
        STOMP
      </text>
      {layers.map((name, i) => (
        <g key={name}>
          <rect x={190 + i * 14} y={172 + i * 42} width={260 - i * 28} height="34" rx="8" fill="#17235a" stroke={BLUE} />
          <text x="320" y={194 + i * 42} textAnchor="middle" {...label}>
            {name}
          </text>
        </g>
      ))}
      {tables.map((name, i) => (
        <g key={name} transform={`translate(${170 + i * 150} 318)`}>
          <path d="M-54 8 v30 a54 9 0 0 0 108 0 v-30" fill="#17235a" stroke={AMBER} />
          <ellipse cy="8" rx="54" ry="9" fill="#1f2f74" stroke={AMBER} />
          <text y="35" textAnchor="middle" {...label} fontSize={12}>
            {name}
          </text>
        </g>
      ))}
    </Frame>
  )
}

const crystal = projectCell(0.62, 0.42)
const graph = [
  [0, -78], [72, -34], [66, 44], [0, 82], [-70, 40], [-66, -38], [0, 0],
]

function CrystalArt() {
  return (
    <Frame>
      <g transform="translate(130 185) scale(96)">
        {cellBonds.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={crystal[a].x} y1={crystal[a].y} x2={crystal[b].x} y2={crystal[b].y} stroke={BLUE} strokeWidth="0.018" strokeOpacity="0.7" />
        ))}
        {crystal.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i < METALS ? 0.085 : 0.06} fill={i < METALS ? BLUE : AMBER} />
        ))}
      </g>
      <g transform="translate(355 185)" fill="none" strokeWidth="2.5">
        {graph.slice(0, 6).map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={y} x2="0" y2="0" stroke={BLUE} strokeOpacity="0.5" />
            <line x1={x} y1={y} x2="0" y2="0" stroke={AMBER} className="signal" />
            <line x1={x} y1={y} x2={graph[(i + 1) % 6][0]} y2={graph[(i + 1) % 6][1]} stroke={BLUE} strokeOpacity="0.3" />
          </g>
        ))}
        {graph.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 6 ? 20 : 12} fill={i === 6 ? AMBER : BLUE} />
        ))}
      </g>
      <path d="M236 185 h28 m-9 -8 l9 8 l-9 8 M446 185 h40 m-9 -8 l9 8 l-9 8" fill="none" stroke={PALE} strokeWidth="2.5" />
      <circle cx="550" cy="185" r="46" fill="none" stroke={AMBER} strokeWidth="3" />
      <text x="550" y="199" textAnchor="middle" fill={PALE} fontFamily="var(--font-serif)" fontSize="44">
        E
      </text>
      {[
        ['Crystal', 130],
        ['Atom-bond graph', 355],
        ['Predicted energy', 550],
      ].map(([text, x]) => (
        <text key={text} x={x} y="338" textAnchor="middle" {...label}>
          {text}
        </text>
      ))}
    </Frame>
  )
}

const floorY = (floor: number) => 354 - floor * 31
const upStops = [3, 6, 9]
const downStops = [5, 1]

function ElevatorArt() {
  const stops = [...upStops, ...downStops]
  return (
    <Frame>
      {Array.from({ length: 11 }, (_, f) => (
        <g key={f}>
          <line x1="150" x2="490" y1={floorY(f)} y2={floorY(f)} stroke={BLUE} strokeOpacity={stops.includes(f) ? 0.8 : 0.25} />
          <text x="126" y={floorY(f) + 4} textAnchor="end" {...label} fill={stops.includes(f) ? AMBER : PALE}>
            {f}
          </text>
        </g>
      ))}
      <g fill="none" strokeWidth="3">
        <path d={`M280 ${floorY(0)} V ${floorY(9)} C 280 ${floorY(10)} 360 ${floorY(10)} 360 ${floorY(9)} V ${floorY(1)}`} stroke={BLUE} strokeOpacity="0.45" />
        <path d={`M280 ${floorY(0)} V ${floorY(9)} C 280 ${floorY(10)} 360 ${floorY(10)} 360 ${floorY(9)} V ${floorY(1)}`} stroke={AMBER} className="signal" />
      </g>
      {upStops.map((f) => (
        <circle key={f} cx="280" cy={floorY(f)} r="8" fill={AMBER} />
      ))}
      {downStops.map((f) => (
        <circle key={f} cx="360" cy={floorY(f)} r="8" fill={AMBER} />
      ))}
      <rect x="258" y={floorY(0) - 27} width="44" height="27" rx="5" fill={BLUE} />
      <path d={`M280 ${floorY(0) - 20} l7 11 h-14 z`} fill="#0a1233" />
      <text x="506" y={floorY(9) + 4} {...label}>
        SCAN up
      </text>
      <text x="506" y={floorY(5) + 4} {...label}>
        then down
      </text>
    </Frame>
  )
}

const art = { chat: ChatArt, crystal: CrystalArt, elevator: ElevatorArt }

export function Artwork({ name }: { name: keyof typeof art }) {
  const Art = art[name]
  return <Art />
}
