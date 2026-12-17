import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { m, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import type { Project } from '../../content/projects'
import { ProjectCard } from './ProjectCard'

const STEP = 0.62 // radians between neighbouring cards

export interface OrbitControls {
  pos: MotionValue<number>
  front: number
  /** Turns the ring to the nearest copy of this index. */
  goTo: (index: number) => void
  /** Moves by a number of cards without settling. */
  nudge: (cards: number) => void
  /** Settles on a card, carrying momentum given in cards per second. */
  settle: (velocity: number) => void
}

/** Rings of five or more wrap around; shorter lists have two ends. */
export const wraps = (count: number) => count >= 5

function OrbitCard({ project, index, count, pos, radius, isFront }: {
  project: Project
  index: number
  count: number
  pos: MotionValue<number>
  radius: MotionValue<number>
  isFront: boolean
}) {
  const offset = useTransform(pos, (p) => {
    const raw = index - p
    return wraps(count) ? raw - Math.round(raw / count) * count : raw
  })
  const angle = useTransform(offset, (o) => Math.max(-1.5, Math.min(1.5, o * STEP)))
  const x = useTransform([angle, radius], ([a, r]: number[]) => Math.sin(a) * r)
  const z = useTransform([angle, radius], ([a, r]: number[]) => (Math.cos(a) - 1) * r)
  const rotateY = useTransform(angle, (a) => a * 46)
  const opacity = useTransform(offset, (o) => Math.max(0, Math.min(1, 2.35 - Math.abs(o))))
  const visibility = useTransform(offset, (o) => (Math.abs(o) > 2.3 ? 'hidden' : 'visible'))
  const zIndex = useTransform(offset, (o) => 50 - Math.round(Math.abs(o) * 10))

  return (
    <m.li
      inert={!isFront}
      className="col-start-1 row-start-1 w-[min(84vw,28rem)]"
      style={{ x, z, rotateY, opacity, visibility, zIndex }}
    >
      <ProjectCard project={project} />
    </m.li>
  )
}

/** Project cards on a ring you can throw. Follows the amber atoms above it. */
export function ProjectOrbit({ items, controls }: { items: Project[]; controls: OrbitControls }) {
  const { pos, front, goTo, nudge, settle } = controls
  const ref = useRef<HTMLDivElement>(null)
  const radius = useMotionValue(640)
  const drag = useRef({ id: -1, x: 0, start: 0, time: 0, v: 0, moved: false })

  useEffect(() => {
    const element = ref.current
    if (!element) return
    // Wide enough that neighbouring cards sit beside the front card, not through it.
    const observer = new ResizeObserver(() => {
      const card = element.querySelector('li')
      if (card) radius.set(card.offsetWidth * 1.72)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [radius])

  const toCards = (px: number) => -px / (STEP * radius.get())

  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { id: e.pointerId, x: e.clientX, start: e.clientX, time: e.timeStamp, v: 0, moved: false }
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    if (!d.moved) {
      if (Math.abs(e.clientX - d.start) < 7) return
      d.moved = true
      ref.current?.setPointerCapture(e.pointerId)
    }
    const dx = e.clientX - d.x
    const dt = Math.max(1, e.timeStamp - d.time) / 1000
    d.v += (dx / dt - d.v) * 0.4
    d.x = e.clientX
    d.time = e.timeStamp
    nudge(toCards(dx))
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    d.id = -1
    if (d.moved) settle(e.type === 'pointerup' && e.timeStamp - d.time < 90 ? toCards(d.v) : 0)
  }
  /** A drag must not also press the button it ended on. */
  const clickCapture = (e: MouseEvent) => {
    if (!drag.current.moved) return
    drag.current.moved = false
    e.preventDefault()
    e.stopPropagation()
  }
  /** Side cards are inert, so a click on one lands here: bring that side forward. */
  const click = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('article')) return
    const box = ref.current!.getBoundingClientRect()
    const fromCentre = e.clientX - (box.left + box.width / 2)
    if (Math.abs(fromCentre) > 180) goTo(front + Math.sign(fromCentre))
  }
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    goTo(front + step)
  }

  const atStart = !wraps(items.length) && front === 0
  const atEnd = !wraps(items.length) && front === items.length - 1

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Projects" onKeyDown={key}>
      <div
        ref={ref}
        className="touch-pan-y cursor-grab overflow-x-clip py-4 select-none active:cursor-grabbing"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClickCapture={clickCapture}
        onClick={click}
      >
        <ul className="grid justify-center [perspective:1400px]">
          {items.map((project, i) => (
            <OrbitCard key={project.id} project={project} index={i} count={items.length} pos={pos} radius={radius} isFront={i === front} />
          ))}
        </ul>
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" className="btn btn-icon disabled:opacity-40" disabled={atStart} onClick={() => goTo(front - 1)} aria-label="Previous project">
          <ChevronLeft size={20} />
        </button>
        <p aria-live="polite" className="min-w-16 text-center font-semibold tabular-nums">
          <span className="sr-only">{items[front]?.title}, project </span>
          {front + 1} / {items.length}
        </p>
        <button type="button" className="btn btn-icon disabled:opacity-40" disabled={atEnd} onClick={() => goTo(front + 1)} aria-label="Next project">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  )
}
