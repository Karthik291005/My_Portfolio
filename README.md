# Banda Karthik, portfolio

An interactive 3D portfolio built around the cubic ZrO₂ crystal from my IIT Guwahati internship. The same 22 atoms rearrange themselves for every section of the page.

React, TypeScript, Vite, Tailwind CSS, Three.js with React Three Fiber, and Motion.

## Run it

```
npm install
npm run dev        # development server
npm run build      # type-check, build and pre-render into dist/
npm run preview    # serve the production build
```

Needs a current Node.js release (built and tested with Node 24).

## Change the content

All text lives in `src/content/`. No component needs editing.

| File | Holds |
|---|---|
| `profile.ts` | Introduction, about text, headline facts, contact links, resume link |
| `projects.ts` | Projects, tools, links, images |
| `journey.ts` | Education, experience, certifications, achievements, leadership, services |
| `skills.ts` | Skill groups, and which skill sits on which atom |

Project images go in `public/projects/` as `name-640.webp` and `name-1200.webp` (16:10).

## How the 3D works

| File | Job |
|---|---|
| `src/lattice/geometry.ts` | Crystal sites, bonds, and the hop counts behind the pulse |
| `src/lattice/formations.ts` | The arrangement and caption for each section |
| `src/three/layout.ts` | Reads the scroll position and decides where the atoms go |
| `src/three/Lattice.tsx` | Moves atoms, bonds, camera and labels each frame |
| `src/three/materials.ts` | Shaders and theme colours |
| `src/three/intro.ts` | Timing of the opening sequence: flight, bonds, camera, hand-over to the page |
| `src/components/stage/intro.ts` | When the intro plays, and every way to skip it |
| `src/components/stage/Stage.tsx` | Drag, momentum, pinch, tap and atom-pulling gestures |

The 3D code loads after the text. Without WebGL 2, with data saver on, or if the scene fails, visitors get a static crystal and the complete page. Reduced-motion settings turn off the intro and ambient movement.

## Deploy to GitHub Pages

1. Push this folder's contents to the `main` branch of `My_Portfolio`.
2. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push.

For a root domain (Vercel, Netlify, custom domain), set the environment variable `BASE_PATH=/` and update the canonical and `og:` addresses in `index.html`.
