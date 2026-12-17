import { nav } from '../../content/nav'
import { profile } from '../../content/profile'
import { useStore } from '../../state/store'
import { useReducedMotion } from '../../hooks/environment'
import { replayIntro } from '../stage/intro'
import { setScenePreference } from '../stage/SceneHost'

export function Footer() {
  const scene = useStore('scene')
  const reduced = useReducedMotion()
  const on = scene === 'on' || scene === 'loading'
  return (
    <footer className="relative z-10 border-t border-line bg-page/85 pt-14 pb-10">
      <div className="wrap grid gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-serif text-4xl">{profile.name}</p>
          <p className="mt-2 max-w-[42ch] text-muted">AI and Data Science, LBRCE. Vijayawada, India.</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <a className="text-link py-1" href={profile.whatsapp} target="_blank" rel="noopener">
              WhatsApp
            </a>
            <a className="text-link py-1" href={`mailto:${profile.email}`}>
              Email
            </a>
            <a className="text-link py-1" href={profile.linkedin} target="_blank" rel="noopener">
              LinkedIn
            </a>
            <a className="text-link py-1" href={profile.github} target="_blank" rel="noopener">
              GitHub
            </a>
            <a className="text-link py-1" href={profile.resume} target="_blank" rel="noopener">
              Resume
            </a>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-1 text-sm">
          {nav.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="py-1.5 text-muted hover:text-ink">
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="wrap mt-10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">© 2026 {profile.name}</p>
        <div className="flex flex-wrap gap-2">
          {on && !reduced && (
            <button type="button" className="chip" onClick={replayIntro}>
              Replay intro
            </button>
          )}
          <button type="button" className="chip" onClick={() => setScenePreference(!on)}>
            {on ? 'Turn 3D off' : 'Turn 3D on'}
          </button>
        </div>
      </div>
    </footer>
  )
}
