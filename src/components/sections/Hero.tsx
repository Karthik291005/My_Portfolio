import type { CSSProperties } from 'react'
import { ArrowDown, FileText } from 'lucide-react'
import { profile } from '../../content/profile'
import { siteSkills } from '../../content/skills'
import { live } from '../../state/live'
import { setState, useStore } from '../../state/store'
import { AtomLabels, CrystalDrawing, selectSkill } from '../stage/SkillCrystal'
import { SkillReadout } from '../stage/SkillReadout'
import { Stage } from '../stage/Stage'

const delay = (s: number) => ({ '--delay': `${s}s` }) as CSSProperties

function IntroNote() {
  const intro = useStore('intro')
  if (intro !== 'playing') return null
  return (
    <div className="intro-note panel fixed bottom-5 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-4 !rounded-full !bg-surface py-2 pr-2 pl-5">
      <p className="caption">Atoms settling into the crystal</p>
      <button type="button" className="btn" onClick={() => (live.introSkipped = true)}>
        Skip intro
      </button>
    </div>
  )
}

export function Hero() {
  const scene = useStore('scene')
  return (
    <section id="home" data-chapter="crystal" aria-label="Introduction" className="relative flex min-h-svh flex-col pt-16">
      <div className="wrap grid flex-1 content-center items-center gap-x-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="pt-8 lg:pt-0">
          <p className="intro-in flex items-center gap-2.5 text-sm font-semibold text-muted">
            <span className="size-2.5 shrink-0 rounded-full bg-[#3ddc97]" aria-hidden="true" />
            {profile.availability}
          </p>
          <h1 className="intro-in mt-4 text-[clamp(3.75rem,9.5vw,8.25rem)] leading-[0.92] tracking-[-0.02em]">
            Banda <br />
            Karthik
          </h1>
          <p className="hero-in mt-5 max-w-[34ch] text-lg leading-snug font-semibold text-accent-text sm:text-xl" style={delay(0.15)}>
            {profile.roles}
          </p>
          <p className="hero-in mt-4 max-w-[52ch] text-muted" style={delay(0.25)}>
            {profile.intro}
          </p>
          <div className="hero-in mt-7 flex flex-wrap gap-3" style={delay(0.35)}>
            <a className="btn btn-primary" href="#projects">
              See my work <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="btn" href={profile.resume} target="_blank" rel="noopener">
              <FileText size={17} aria-hidden="true" /> Resume
            </a>
            <a className="btn" href="#contact">
              Start a project
            </a>
          </div>
        </div>

        <div className="mt-6 lg:mt-0">
          <Stage
            formation="crystal"
            pullable
            className="h-[min(84vw,24rem)] lg:h-[min(64vh,38rem,42vw)]"
            onTapAtom={(i) => selectSkill(siteSkills[i])}
            onHoverAtom={(i) => setState({ hoveredSkill: i < 0 ? null : siteSkills[i] })}
          >
            {/* No transform here: it would capture the fixed-position atom labels. */}
            <div
              data-crystal={scene}
              className={`absolute inset-0 mx-auto aspect-square h-full transition-opacity duration-500 ${scene === 'on' ? 'pointer-events-none' : ''}`}
            >
              <CrystalDrawing className={`size-full transition-opacity duration-500 ${scene === 'on' ? 'opacity-0' : ''}`} />
              <AtomLabels />
            </div>
          </Stage>
          <div className="intro-in">
            <SkillReadout
              hint={
                scene === 'off'
                  ? 'Cubic ZrO₂, the crystal from my research. Pick a skill to see where I used it.'
                  : 'Drag to rotate, or pick an atom to see where I used that skill.'
              }
            />
          </div>
        </div>
      </div>

      <div className="intro-in border-t border-line/70">
        <dl className="wrap grid grid-cols-2 gap-x-6 gap-y-4 py-6 md:grid-cols-4">
          {profile.facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted">{f.label}</dt>
              <dd className="font-serif text-4xl leading-tight">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <IntroNote />
    </section>
  )
}
