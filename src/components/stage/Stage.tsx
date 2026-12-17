import { useRef, type PointerEvent, type ReactNode } from 'react'
import { live } from '../../state/live'
import { getState, setState } from '../../state/store'
import type { FormationName } from '../../lattice/formations'

interface Props {
  formation: FormationName
  className?: string
  children?: ReactNode
  /** Called with the atom under a tap or click. */
  onTapAtom?: (atom: number) => void
  /** Called with the atom under the mouse, or -1. */
  onHoverAtom?: (atom: number) => void
  /** Atoms carry skill labels, and a mouse user can grab one and stretch its bonds. */
  pullable?: boolean
  /** Replaces free rotation with a horizontal drag, in pixels and pixels per second. */
  onDragX?: (dx: number) => void
  onDragEnd?: (velocity: number) => void
}

const TURN = 0.0075 // radians per pixel
const TAP = 7 // pixels of movement still counted as a tap

function atomAt(x: number, y: number, reach: number) {
  let best = -1
  let bestScore = reach
  for (let i = 0; i < live.screen.length / 3; i++) {
    const d = Math.hypot(live.screen[i * 3] - x, live.screen[i * 3 + 1] - y)
    // Prefer the atom in front when two overlap.
    const score = d + (1 - live.screen[i * 3 + 2]) * 8
    if (d < reach && score < bestScore) {
      bestScore = score
      best = i
    }
  }
  return best
}

/**
 * The window through which a section looks into the 3D scene. It owns the
 * gestures; the scene reads this element's box and places the atoms there.
 */
export function Stage({ formation, className = '', children, onTapAtom, onHoverAtom, pullable, onDragX, onDragEnd }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ moved: 0, time: 0, vx: 0, vy: 0, pinch: 0, zoom: 1 })

  const down = (e: PointerEvent) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || getState().scene !== 'on') return
    ref.current?.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      g.pinch = Math.hypot(a.x - b.x, a.y - b.y)
      g.zoom = live.zoom
      g.moved = TAP + 1
      return
    }
    Object.assign(g, { moved: 0, time: e.timeStamp, vx: 0, vy: 0 })
    live.dragging = true
    live.spinX = live.spinY = 0
    live.lastTouch = performance.now()
    live.pointerX = e.clientX
    live.pointerY = e.clientY
    if (pullable && e.pointerType === 'mouse') live.pulled = atomAt(e.clientX, e.clientY, 20)
  }

  const move = (e: PointerEvent) => {
    const last = pointers.current.get(e.pointerId)
    if (!last) {
      if (e.pointerType === 'mouse' && onHoverAtom) onHoverAtom(atomAt(e.clientX, e.clientY, 24))
      return
    }
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    last.x = e.clientX
    last.y = e.clientY
    const g = gesture.current
    live.lastTouch = performance.now()

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      if (g.pinch > 0) live.zoom = Math.min(1.7, Math.max(0.7, (g.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / g.pinch))
      return
    }
    g.moved += Math.abs(dx) + Math.abs(dy)
    const dt = Math.max(1, e.timeStamp - g.time) / 1000
    g.time = e.timeStamp
    g.vx += (dx / dt - g.vx) * 0.4
    g.vy += (dy / dt - g.vy) * 0.4
    if (live.pulled >= 0) return
    if (onDragX) onDragX(dx)
    else {
      live.turnY += dx * TURN
      live.turnX += dy * TURN
    }
  }

  const up = (e: PointerEvent) => {
    if (!pointers.current.delete(e.pointerId) || pointers.current.size) return
    const g = gesture.current
    const cancelled = e.type === 'pointercancel'
    const flick = !cancelled && e.timeStamp - g.time < 90 && g.moved > TAP
    const wasPulling = live.pulled >= 0
    live.dragging = false
    live.pulled = -1
    live.lastTouch = performance.now()
    if (onDragX) onDragEnd?.(flick ? g.vx : 0)
    else if (flick && !wasPulling) {
      live.spinY = Math.max(-9, Math.min(9, g.vx * TURN))
      live.spinX = Math.max(-9, Math.min(9, g.vy * TURN))
    }
    if (!cancelled && g.moved <= TAP && onTapAtom) {
      const atom = atomAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 24 : 34)
      if (atom >= 0) onTapAtom(atom)
      else setState({ selectedSkill: null })
    }
  }

  return (
    <div
      ref={ref}
      data-stage={formation}
      data-labels={pullable ? '' : undefined}
      className={`relative touch-pan-y select-none cursor-grab active:cursor-grabbing ${className}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={() => onHoverAtom?.(-1)}
    >
      {children}
    </div>
  )
}
