import { ExternalLink } from 'lucide-react'
import type { Project } from '../../content/projects'
import { setState } from '../../state/store'
import { BrandIcon } from '../ui/BrandIcons'
import { Artwork } from './Artwork'

export function ProjectVisual({ project, sizes, className = '' }: { project: Project; sizes: string; className?: string }) {
  const { visual } = project
  const base = `${import.meta.env.BASE_URL}projects/`
  return (
    <figure>
      <div className={`aspect-[16/10] w-full overflow-hidden bg-navy ${className}`}>
        {visual.kind === 'screenshot' ? (
          <img
            src={`${base}${visual.file}-640.webp`}
            srcSet={`${base}${visual.file}-640.webp 640w, ${base}${visual.file}-1200.webp 1200w`}
            sizes={sizes}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            draggable={false}
            alt={visual.alt}
            className="size-full object-cover object-top"
          />
        ) : (
          <div role="img" aria-label={visual.alt} className="size-full">
            <Artwork name={visual.art} />
          </div>
        )}
      </div>
      <figcaption className="border-b border-line px-5 py-2 text-xs font-semibold text-muted sm:px-6">
        {visual.kind === 'screenshot' ? 'Screenshot of the live site' : 'Concept artwork, not a screenshot'}
      </figcaption>
    </figure>
  )
}

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.demo && (
        <a
          className="btn"
          href={project.demo}
          target="_blank"
          rel="noopener"
          draggable={false}
          aria-label={`Live demo of ${project.title}`}
        >
          <ExternalLink size={16} aria-hidden="true" /> Live demo
        </a>
      )}
      <a
        className="btn"
        href={project.repo}
        target="_blank"
        rel="noopener"
        draggable={false}
        aria-label={`Source code of ${project.title}`}
      >
        <BrandIcon name="github" size={16} /> Code
      </a>
    </>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface">
      <ProjectVisual project={project} sizes="(max-width: 640px) 90vw, 480px" />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-sm text-muted">
          <span className="font-semibold text-accent-text">{project.category}</span>
          {' · '}
          {project.date}
        </p>
        <h3 className="mt-1 text-xl font-bold leading-snug">{project.title}</h3>
        <p className="mt-2 flex-1 text-[0.95rem] text-muted">{project.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setState({ openProject: project.id })}
            aria-label={`Details of ${project.title}`}
          >
            Details
          </button>
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  )
}
