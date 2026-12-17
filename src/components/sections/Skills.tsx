import { skillGroups, siteSkills } from '../../content/skills'
import { setState, useStore } from '../../state/store'
import { selectSkill } from '../stage/SkillCrystal'
import { SkillReadout } from '../stage/SkillReadout'
import { Stage } from '../stage/Stage'
import { Reveal } from '../ui/Reveal'

/** The crystal again, now as an index: list and atoms highlight each other. */
export function Skills() {
  const scene = useStore('scene')
  const selected = useStore('selectedSkill')
  const hovered = useStore('hoveredSkill')
  const hover = (skill: string | null) => setState({ hoveredSkill: skill })

  return (
    <section id="skills" data-chapter="crystal" aria-labelledby="skills-title" className="py-20 md:py-28">
      <div className={`wrap grid gap-10 lg:gap-16 ${scene === 'off' ? '' : 'lg:grid-cols-2'}`}>
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Reveal>
            <h2 id="skills-title" className="text-[clamp(2.4rem,5vw,3.75rem)]">
              Skills
            </h2>
            <p className="mt-4 max-w-[46ch] text-muted">
              The tools I use to build and ship. Pick one to see its place in the crystal and the projects that use it.
            </p>
          </Reveal>
          {scene !== 'off' && (
            <Stage
              formation="crystal"
              pullable
              className="mt-4 h-[min(80vw,22rem)] lg:h-[min(52vh,30rem)]"
              onTapAtom={(i) => selectSkill(siteSkills[i])}
              onHoverAtom={(i) => hover(i < 0 ? null : siteSkills[i])}
            />
          )}
          <SkillReadout hint={scene === 'off' ? 'Pick a skill to see where I used it.' : 'Amber atoms are my AI and data tools. Blue atoms are software and web.'} />
        </div>
        <div className="grid content-start">
          {skillGroups.map((g) => (
            <Reveal key={g.name} className="border-t border-line py-6">
              <h3 className="text-lg font-bold">{g.name}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.skills.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`chip ${hovered === s ? '!border-accent' : ''}`}
                    aria-pressed={selected === s}
                    onClick={() => selectSkill(s)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && hover(s)}
                    onPointerLeave={() => hover(null)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
