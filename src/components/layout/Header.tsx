import { useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { m, useScroll, useSpring } from 'motion/react'
import { nav, primaryNav } from '../../content/nav'
import { profile } from '../../content/profile'
import { useActiveSection, useTheme } from '../../hooks/environment'
import { BrandIcon } from '../ui/BrandIcons'
import { Dialog } from '../ui/Dialog'

export function Header() {
  const active = useActiveSection()
  const { theme, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40 })

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line/70 bg-page/95 lg:bg-page/85 lg:backdrop-blur-md">
      <m.div aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] h-0.5 origin-left bg-accent" style={{ scaleX: progress }} />
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#home" className="font-serif text-2xl whitespace-nowrap">
          {profile.name}
        </a>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {primaryNav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active === item.id ? 'true' : undefined}
              className="py-2 text-sm font-medium text-muted transition-colors hover:text-ink aria-[current]:text-accent-text"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-icon"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a href="#contact" className="btn btn-primary hidden sm:inline-flex">
            Hire me
          </a>
          <button type="button" className="btn btn-icon lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
        </div>
      </div>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} label="Menu" className="menu">
        <div className="wrap flex min-h-full flex-col pb-8">
          <div className="flex h-16 items-center justify-between">
            <span className="font-serif text-2xl">{profile.name}</span>
            <button type="button" className="btn btn-icon" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>
          <nav aria-label="All sections" className="my-4 grid flex-1 content-center">
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMenuOpen(false)}
                aria-current={active === item.id ? 'true' : undefined}
                className="border-b border-line py-2 font-serif text-[clamp(1.5rem,4.4vh,2rem)] leading-tight aria-[current]:text-accent-text"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="grid grid-cols-2 gap-3">
            <a className="btn btn-primary" href={profile.whatsapp} target="_blank" rel="noopener">
              <BrandIcon name="whatsapp" /> WhatsApp
            </a>
            <a className="btn" href={profile.resume} target="_blank" rel="noopener">
              Resume
            </a>
          </div>
        </div>
      </Dialog>
    </header>
  )
}

/** Every chapter as an atom on a thread, for wide screens. */
export function ChapterRail() {
  const active = useActiveSection()
  return (
    <nav aria-label="Chapters" className="intro-in fixed top-1/2 right-4 z-20 hidden -translate-y-1/2 min-[1400px]:block">
      <ul className="relative grid before:absolute before:inset-y-3 before:right-[11px] before:w-px before:bg-line">
        {[{ id: 'home', label: 'Home' }, ...nav].map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'true' : undefined}
              className="group relative flex h-7 items-center justify-end gap-2 text-xs font-semibold"
            >
              <span className="rounded-full bg-surface px-2 py-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {item.label}
              </span>
              <span className="grid size-6 place-items-center">
                <span className="size-2 rounded-full bg-muted transition-transform group-hover:scale-150 group-aria-[current]:scale-175 group-aria-[current]:bg-accent" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
