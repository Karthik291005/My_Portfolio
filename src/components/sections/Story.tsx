import { useRef, type PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { achievements, certifications, education, experience, leadership, services, steps } from '../../content/journey'
import { profile } from '../../content/profile'
import { projects } from '../../content/projects'
import { setState } from '../../state/store'
import { Chapter } from '../layout/Chapter'
import { Reveal } from '../ui/Reveal'

function Portrait() {
  const ref = useRef<HTMLDivElement>(null)
  const tilt = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    ref.current.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`
  }
  const base = import.meta.env.BASE_URL
  return (
    <div
      className="w-44 shrink-0 [perspective:800px] sm:w-56"
      onPointerMove={tilt}
      onPointerLeave={() => ref.current && (ref.current.style.transform = '')}
    >
      <div ref={ref} className="overflow-hidden rounded-3xl border border-line transition-transform duration-300 ease-settle">
        <img
          src={`${base}karthik-400.webp`}
          srcSet={`${base}karthik-400.webp 400w, ${base}karthik-800.webp 800w`}
          sizes="224px"
          width={400}
          height={500}
          loading="lazy"
          decoding="async"
          alt="Portrait of Banda Karthik"
          className="block aspect-[4/5] w-full object-cover"
        />
      </div>
    </div>
  )
}

export function About() {
  return (
    <Chapter id="about" title="About me" formation="core">
      <div className="grid gap-8 sm:grid-cols-[auto_1fr]">
        <Reveal>
          <Portrait />
        </Reveal>
        <div className="grid gap-5 text-[1.05rem]">
          {profile.about.map((p) => (
            <Reveal key={p} as="p">
              {p}
            </Reveal>
          ))}
        </div>
      </div>
    </Chapter>
  )
}

export function Education() {
  return (
    <Chapter id="education" title="Education" formation="helix">
      <ol>
        {education.map((e) => (
          <Reveal as="li" key={e.title} className="grid gap-x-6 border-t border-line py-7 sm:grid-cols-[1fr_auto]">
            <div>
              <h3 className="text-xl font-bold">{e.title}</h3>
              <p className="text-muted">{e.place}</p>
              <p className="text-sm text-muted">{e.year}</p>
            </div>
            <p className="mt-2 font-serif text-5xl leading-none sm:mt-0 sm:text-right">
              {e.score}
              {e.note && <span className="mt-2 block font-sans text-sm font-semibold text-muted">{e.note}</span>}
            </p>
          </Reveal>
        ))}
      </ol>
    </Chapter>
  )
}

function Comparison({ label, rows }: { label: string; rows: { name: string; value: number }[] }) {
  return (
    <figure className="mt-6">
      <figcaption className="text-sm font-semibold">{label}</figcaption>
      <dl className="mt-3 grid gap-2">
        {rows.map((r, i) => (
          <div key={r.name} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-3 text-sm">
            <dt className="text-muted">{r.name}</dt>
            <dd className="contents">
              <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-line">
                <span className={`block h-full rounded-full ${i ? 'bg-accent' : 'bg-muted'}`} style={{ width: `${r.value * 100}%` }} />
              </span>
              <span className="text-right font-bold tabular-nums">{r.value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}

export function Experience() {
  return (
    <Chapter id="experience" title="Experience" lead="Two completed internships, one in research and one in Java development." formation="layers">
      <div className="grid gap-6">
        {experience.map((job) => {
          const project = projects.find((p) => p.id === job.projectId)
          return (
            <Reveal as="article" key={job.org} className="panel p-6 sm:p-8">
              <h3 className="text-2xl leading-tight font-bold">
                {job.role}, {job.org}
              </h3>
              <p className="mt-1 text-sm text-muted">{job.meta}</p>
              {job.note && <p className="text-sm font-semibold text-accent-text">{job.note}</p>}
              <ul className="mt-5 grid list-disc gap-2 pl-5 marker:text-accent-text">
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {job.comparison && <Comparison {...job.comparison} />}
              {project && (
                <button type="button" className="btn mt-6" onClick={() => setState({ openProject: project.id })}>
                  View the project
                </button>
              )}
            </Reveal>
          )
        })}
      </div>
    </Chapter>
  )
}

export function Certifications() {
  return (
    <Chapter id="certifications" title="Certifications" lead="Each entry opens the original certificate." formation="summit">
      <ul>
        {certifications.map((c) => (
          <Reveal as="li" key={c.name} className="border-t border-line">
            <a href={c.url} target="_blank" rel="noopener" className="group flex items-center justify-between gap-4 py-5">
              <span>
                <span className="block text-lg font-bold group-hover:text-accent-text">{c.name}</span>
                <span className="text-sm text-muted">
                  {c.issuer} · {c.date}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-link">
                View
                <ArrowUpRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </ul>
    </Chapter>
  )
}

export function Achievements() {
  return (
    <Chapter id="achievements" title="Achievements" formation="summit">
      <ol className="grid gap-4 sm:grid-cols-2">
        {achievements.map((a) => (
          <Reveal as="li" key={a.title} className="panel p-6">
            <h3 className="font-serif text-3xl leading-tight">{a.title}</h3>
            <p className="mt-3 text-sm text-muted">{a.detail}</p>
          </Reveal>
        ))}
      </ol>
    </Chapter>
  )
}

export function Leadership() {
  return (
    <Chapter id="leadership" title="Leadership" lead="Positions of responsibility at Lakireddy Bali Reddy College of Engineering (LBRCE)." formation="hub">
      <div className="grid gap-10">
        {leadership.map((group) => (
          <div key={group.heading}>
            <h3 className="font-serif text-3xl">{group.heading}</h3>
            <ul className="mt-3">
              {group.roles.map((r) => (
                <Reveal as="li" key={r.body} className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line py-4">
                  <span>
                    <strong className="font-bold">{r.body}</strong>
                    <span className="block text-sm text-muted">{r.role}</span>
                  </span>
                  <span className="text-sm text-muted">{r.dates}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Chapter>
  )
}

export function Services() {
  return (
    <Chapter id="services" title="Work with me" lead="Three ways I help clients, each backed by projects you can open above." formation="chain">
      <div>
        {services.map((s) => (
          <Reveal key={s.title} className="border-t border-line py-6">
            <h3 className="text-xl font-bold">{s.title}</h3>
            <p className="mt-2 max-w-[60ch] text-muted">{s.text}</p>
            <p className="mt-2 text-sm font-semibold text-accent-text">{s.tools}</p>
          </Reveal>
        ))}
      </div>
      <h3 className="mt-8 font-serif text-3xl">How it works</h3>
      <ol className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} className="flex gap-4">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-bold text-navy">
              {i + 1}
            </span>
            <span>
              <strong className="block font-bold">{s.title}</strong>
              <span className="text-sm text-muted">{s.text}</span>
            </span>
          </Reveal>
        ))}
      </ol>
    </Chapter>
  )
}
