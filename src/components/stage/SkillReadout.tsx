import { projectsUsing } from '../../content/projects'
import { groupOf } from '../../content/skills'
import { setState, useStore } from '../../state/store'

/** Filters the observatory by a skill and travels there. */
function showInProjects(skill: string) {
  setState({ skillFilter: skill })
  document.getElementById('projects')?.scrollIntoView()
}

/** Answers "where did you use this?" for the selected atom. */
export function SkillReadout({ hint }: { hint: string }) {
  const skill = useStore('selectedSkill')
  const used = skill ? projectsUsing(skill) : []
  return (
    <div aria-live="polite" className="mt-5 min-h-24 text-center">
      {!skill && <p className="caption">{hint}</p>}
      {skill && (
        <>
          <p className="text-sm text-muted">
            <strong className="text-base text-ink">{skill}</strong>
            {' · '}
            {groupOf(skill)}
            {used.length === 0 && '. In my toolkit, not tagged to a project here.'}
          </p>
          {used.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {used.slice(0, 2).map((p) => (
                <button key={p.id} type="button" className="chip" onClick={() => setState({ openProject: p.id })}>
                  {p.title}
                </button>
              ))}
              {used.length > 2 && (
                <button type="button" className="chip" onClick={() => showInProjects(skill)}>
                  All {used.length} projects
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
