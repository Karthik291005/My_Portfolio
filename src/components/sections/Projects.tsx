import { useEffect, useMemo, useState } from 'react'
import { LayoutGrid, Orbit, Search, X } from 'lucide-react'
import { AnimatePresence, animate, m, useMotionValue, useMotionValueEvent } from 'motion/react'
import { categories, projects, type Category } from '../../content/projects'
import { prefersReducedMotion } from '../../hooks/environment'
import { formations } from '../../lattice/formations'
import { METALS } from '../../lattice/geometry'
import { live } from '../../state/live'
import { setState, useStore } from '../../state/store'
import { Stage } from '../stage/Stage'
import { Reveal } from '../ui/Reveal'
import { ProjectCard } from '../projects/ProjectCard'
import { ProjectOrbit, wraps, type OrbitControls } from '../projects/ProjectOrbit'

const mod = (a: number, n: number) => ((a % n) + n) % n

/** One shared position turns the cards and the ring of atoms together. */
function useOrbit(count: number): OrbitControls {
  const pos = useMotionValue(0)
  const [front, setFront] = useState(0)

  useMotionValueEvent(pos, 'change', (p) => {
    live.orbitPos = p
    if (count) setFront(mod(Math.round(p), count))
  })

  const clamp = (p: number) => (wraps(count) ? p : Math.max(0, Math.min(count - 1, p)))
  const run = (target: number, velocity = 0) => {
    if (prefersReducedMotion()) pos.set(target)
    else animate(pos, target, { type: 'spring', stiffness: 120, damping: 20, velocity })
  }
  return {
    pos,
    front: Math.min(front, Math.max(0, count - 1)),
    goTo: (index) => {
      if (!wraps(count)) return run(clamp(index))
      const p = Math.round(pos.get())
      let delta = mod(index - p, count)
      if (delta > count / 2) delta -= count
      run(p + delta)
    },
    nudge: (cards) => {
      pos.stop()
      const next = pos.get() + cards
      const limit = clamp(next)
      pos.set(limit + (next - limit) * 0.35) // rubber band past the ends
    },
    settle: (velocity) => run(clamp(Math.round(pos.get() + Math.max(-2.4, Math.min(2.4, velocity * 0.22)))), velocity),
  }
}

export function Projects() {
  const scene = useStore('scene')
  const skill = useStore('skillFilter')
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'orbit' | 'grid'>('orbit')

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return projects.filter((p) => {
      const text = [p.title, p.category, p.date, p.summary, ...p.details, ...p.tools].join(' ').toLowerCase()
      return (category === 'All' || p.category === category) && (!skill || p.tools.includes(skill)) && words.every((w) => text.includes(w))
    })
  }, [category, query, skill])

  const controls = useOrbit(shown.length)
  const { pos, goTo, nudge, settle } = controls
  const key = shown.map((p) => p.id).join()

  useEffect(() => {
    pos.stop()
    pos.set(0)
    live.orbitCount = shown.length
  }, [key, pos, shown.length])

  useEffect(() => {
    if (prefersReducedMotion()) setView('grid')
  }, [])

  // A skill chosen on the crystal should not be hidden by an older filter.
  useEffect(() => {
    if (!skill) return
    setCategory('All')
    setQuery('')
  }, [skill])

  const clear = () => {
    setCategory('All')
    setQuery('')
    setState({ skillFilter: null })
  }

  return (
    <section id="projects" data-chapter="orbit" aria-labelledby="projects-title" className="py-20 md:py-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 id="projects-title" className="text-[clamp(2.4rem,5vw,3.75rem)]">
            Project observatory
          </h2>
          <p className="mx-auto mt-4 max-w-[52ch] text-muted">
            Eight projects across full-stack Java, client websites and machine learning research.
          </p>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <label className="relative w-full sm:w-64">
            <span className="sr-only">Search projects</span>
            <Search size={18} aria-hidden="true" className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input type="search" className="search-input !pl-10" placeholder="Search by name or tool" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <div role="group" aria-label="Filter by category" className="flex flex-wrap justify-center gap-2">
            {(['All', ...categories] as const).map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Layout" className="flex gap-2">
            <button type="button" className="chip gap-2" aria-pressed={view === 'orbit'} onClick={() => setView('orbit')}>
              <Orbit size={16} aria-hidden="true" /> Orbit
            </button>
            <button type="button" className="chip gap-2" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
              <LayoutGrid size={16} aria-hidden="true" /> Grid
            </button>
          </div>
        </div>

        <div className="mt-4 flex min-h-10 items-center justify-center gap-3 text-sm text-muted">
          <p role="status">
            {shown.length === projects.length ? 'Showing all 8 projects' : `Showing ${shown.length} of ${projects.length} projects`}
          </p>
          {skill && (
            <button type="button" className="chip gap-2" onClick={() => setState({ skillFilter: null })} aria-label={`Remove filter: uses ${skill}`}>
              Uses {skill} <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        {scene !== 'off' && (
          <>
            <Stage
              formation="orbit"
              className="mx-auto h-36 max-w-3xl sm:h-48"
              onDragX={(dx) => nudge((-dx / 300) * (shown.length / (Math.PI * 2)))}
              onDragEnd={(v) => settle((-v / 300) * (shown.length / (Math.PI * 2)))}
              onTapAtom={(atom) => atom >= METALS && atom - METALS < shown.length && goTo(atom - METALS)}
            />
            <p className="caption mt-5 text-center">{formations.orbit.caption}</p>
          </>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="wrap py-16 text-center">
          <p className="text-lg font-semibold">No project matches that search.</p>
          <button type="button" className="btn mt-4" onClick={clear}>
            Clear search and filters
          </button>
        </div>
      ) : view === 'orbit' ? (
        <div className="mt-4">
          <ProjectOrbit items={shown} controls={controls} />
        </div>
      ) : (
        <ul className="wrap mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <m.li
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.3 }}
                onPointerEnter={(e) => e.pointerType === 'mouse' && goTo(i)}
              >
                <ProjectCard project={p} />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}
