import { X } from 'lucide-react'
import { projects } from '../../content/projects'
import { setState, useStore } from '../../state/store'
import { Dialog } from '../ui/Dialog'
import { ProjectLinks, ProjectVisual } from './ProjectCard'

export function ProjectDialog() {
  const id = useStore('openProject')
  const project = projects.find((p) => p.id === id)
  const close = () => setState({ openProject: null })
  return (
    <Dialog open={!!project} onClose={close} label={project ? project.title : 'Project'} className="sheet">
      {project && (
        <div className="relative">
          <button type="button" className="btn btn-icon absolute top-3 right-3 z-10" onClick={close} aria-label="Close project details">
            <X size={20} />
          </button>
          <ProjectVisual project={project} sizes="(max-width: 900px) 95vw, 896px" className="max-h-[44vh]" />
          <div className="p-6 sm:p-9">
            <p className="text-sm text-muted">
              <span className="font-semibold text-accent-text">{project.category}</span>
              {' · '}
              {project.date}
            </p>
            <h2 className="mt-2 text-4xl sm:text-5xl">{project.title}</h2>
            <ul className="mt-5 grid max-w-[65ch] list-disc gap-2 pl-5 marker:text-accent-text">
              {project.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <h3 className="mt-7 mb-3 font-bold">Built with</h3>
            <ul className="flex flex-wrap gap-2">
              {project.tools.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ProjectLinks project={project} />
            </div>
          </div>
        </div>
      )}
    </Dialog>
  )
}
