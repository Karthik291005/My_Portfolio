import type { ReactNode } from 'react'
import { formations, type FormationName } from '../../lattice/formations'
import { useStore } from '../../state/store'
import { Reveal } from '../ui/Reveal'
import { Stage } from '../stage/Stage'

interface Props {
  id: string
  title: string
  lead?: string
  formation: FormationName
  children: ReactNode
}

/**
 * A section whose heading stays in view beside its content, with the atoms'
 * current arrangement underneath. On small screens the atoms drift behind.
 */
export function Chapter({ id, title, lead, formation, children }: Props) {
  const scene = useStore('scene')
  return (
    <section id={id} data-chapter={formation} aria-labelledby={`${id}-title`} className="py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <h2 id={`${id}-title`} className="text-[clamp(2.4rem,5vw,3.75rem)]">
              {title}
            </h2>
            {lead && <p className="mt-4 max-w-[46ch] text-muted">{lead}</p>}
          </Reveal>
          {scene !== 'off' && (
            <div className="hidden lg:block">
              <Stage formation={formation} className="mt-4 h-[clamp(15rem,42vh,24rem)]" />
              <p className="caption max-w-[40ch]">{formations[formation].caption}</p>
            </div>
          )}
        </div>
        <div>{children}</div>
      </div>
    </section>
  )
}
