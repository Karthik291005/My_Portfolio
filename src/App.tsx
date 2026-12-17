import { LazyMotion, MotionConfig } from 'motion/react'
import { ChapterRail, Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { ProjectDialog } from './components/projects/ProjectDialog'
import { Contact } from './components/sections/Contact'
import { Hero } from './components/sections/Hero'
import { Projects } from './components/sections/Projects'
import { Skills } from './components/sections/Skills'
import { About, Achievements, Certifications, Education, Experience, Leadership, Services } from './components/sections/Story'
import { SceneHost } from './components/stage/SceneHost'

const loadMotion = () => import('./motion-features').then((module) => module.default)

export function App() {
  return (
    <LazyMotion features={loadMotion} strict>
      <MotionConfig reducedMotion="user">
        <a href="#about" className="btn btn-primary fixed top-3 left-3 z-50 -translate-y-20 focus:translate-y-0">
          Skip to content
        </a>
        <SceneHost />
        <Header />
        <ChapterRail />
        <main className="relative z-10">
          <Hero />
          <About />
          <Education />
          <Experience />
          <Projects />
          <Skills />
          <Certifications />
          <Achievements />
          <Leadership />
          <Services />
          <Contact />
        </main>
        <Footer />
        <ProjectDialog />
      </MotionConfig>
    </LazyMotion>
  )
}
