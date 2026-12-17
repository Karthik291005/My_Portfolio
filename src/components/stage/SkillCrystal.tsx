import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { METALS, cellBonds, projectCell } from '../../lattice/geometry'
import { siteOf, siteSkills } from '../../content/skills'
import { live } from '../../state/live'
import { getState, setState, useStore } from '../../state/store'

const flat = projectCell(0.62, 0.42)
const order = flat.map((_, i) => i).sort((a, b) => flat[a].z - flat[b].z)

/** Selects a skill and sends a pulse through the bonds from its atom. */
export function selectSkill(skill: string | null) {
  const next = skill === getState().selectedSkill ? null : skill
  live.pulseAtom = siteOf(next)
  setState({ selectedSkill: next })
}

/** Static drawing of the crystal: loading state, and the version without WebGL. */
export function CrystalDrawing({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-1.25 -1.25 2.5 2.5" aria-hidden="true" className={className}>
      <g stroke="#6f85ff" strokeOpacity="0.55" strokeWidth="0.016">
        {cellBonds.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={flat[a].x} y1={flat[a].y} x2={flat[b].x} y2={flat[b].y} />
        ))}
      </g>
      {order.map((i) => (
        <circle
          key={i}
          cx={flat[i].x}
          cy={flat[i].y}
          r={i < METALS ? 0.075 : 0.055}
          fill={i < METALS ? '#5a73f5' : '#ffb020'}
          opacity={0.6 + (flat[i].z + 1.1) * 0.18}
        />
      ))}
    </svg>
  )
}

/**
 * One real button per atom. The scene moves them with the atoms; without the
 * scene they sit on the static drawing. One tab stop, arrow keys to travel.
 */
export function AtomLabels() {
  const scene = useStore('scene')
  const selected = useStore('selectedSkill')
  const [current, setCurrent] = useState(8)
  const isLive = scene === 'on'
  const group = useRef<HTMLDivElement>(null)

  // The scene writes styles straight to the buttons; hand them back when it stops.
  useEffect(() => {
    if (isLive) return
    group.current?.querySelectorAll('button').forEach((b) => {
      b.style.transform = b.style.opacity = b.style.visibility = ''
    })
  }, [isLive])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (current + step + siteSkills.length) % siteSkills.length
    setCurrent(next)
    e.currentTarget.querySelectorAll('button')[next].focus({ preventScroll: true })
  }

  return (
    <div ref={group} role="group" aria-label="Skill atoms. Use the arrow keys to move between skills." onKeyDown={onKeyDown}>
      {siteSkills.map((skill, i) => (
        <button
          key={skill}
          type="button"
          data-atom={i}
          data-live={isLive || undefined}
          aria-pressed={selected === skill}
          tabIndex={i === current ? 0 : -1}
          className="atom-label"
          style={{ '--x': flat[i].x, '--y': flat[i].y } as CSSProperties}
          onFocus={() => {
            setCurrent(i)
            live.facing = i
          }}
          onBlur={() => (live.facing = -1)}
          onClick={() => selectSkill(skill)}
        >
          {skill}
        </button>
      ))}
    </div>
  )
}
