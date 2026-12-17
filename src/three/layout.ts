import { formations, ORBIT_RADIUS, type Formation, type FormationName } from '../lattice/formations'

export const FOV = 35
export const CAMERA_Z = 14
/** World units visible from top to bottom of the viewport at z = 0. */
export const VIEW_HEIGHT = 2 * Math.tan((FOV * Math.PI) / 360) * CAMERA_Z

export interface Placement {
  /** Centre in viewport pixels. */
  x: number
  y: number
  /** Pixels per scene unit of the formation. */
  scale: number
  alpha: number
  /** Whether the atoms carry their skill labels here. */
  labelled: boolean
}

interface Chapter {
  name: FormationName
  section: HTMLElement
  stage: HTMLElement | null
}

let chapters: Chapter[] = []

function findChapters() {
  chapters = [...document.querySelectorAll<HTMLElement>('section[data-chapter]')].map((section) => ({
    name: section.dataset.chapter as FormationName,
    section,
    stage: section.querySelector<HTMLElement>('[data-stage]'),
  }))
}

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function place(chapter: Chapter, vw: number, vh: number): Placement {
  const box = chapter.stage?.getBoundingClientRect()
  if (!box || box.width === 0) {
    // No stage on this screen size: the atoms drift quietly behind the text.
    return { x: vw / 2, y: vh * 0.5, scale: Math.min(vw, vh) * 0.44, alpha: 0.11, labelled: false }
  }
  const labelled = chapter.stage!.dataset.labels !== undefined
  const half = Math.min(box.width, box.height) / 2
  const scale = chapter.name === 'orbit' ? Math.min(box.width * 0.42, 290) / ORBIT_RADIUS : (half * 0.9) / 1.12
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, scale, alpha: 1, labelled }
}

export interface Scroll {
  from: Formation
  to: Formation
  fromName: FormationName
  toName: FormationName
  /** 0 to 1 while the next section rises through the viewport. */
  t: number
  a: Placement
  b: Placement
}

/** Reads the page once per frame and says which two formations are in play. */
export function readScroll(vw: number, vh: number): Scroll | null {
  if (!chapters.length || chapters.some((c) => !c.section.isConnected || (c.stage && !c.stage.isConnected))) findChapters()
  if (!chapters.length) return null
  let current = 0
  let t = 0
  for (let k = 1; k < chapters.length; k++) {
    const w = 1 - smooth(0.3, 0.92, chapters[k].section.getBoundingClientRect().top / vh)
    if (w >= 1) current = k
    else {
      t = w
      break
    }
  }
  const from = chapters[current]
  const to = chapters[Math.min(current + 1, chapters.length - 1)]
  return {
    from: formations[from.name],
    to: formations[to.name],
    fromName: from.name,
    toName: to.name,
    t,
    a: place(from, vw, vh),
    b: place(to, vw, vh),
  }
}
