// Writes the rendered page into dist/index.html, so content is readable
// before (and without) JavaScript and visible to search engines.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render } = await import(pathToFileURL(resolve('.ssr/entry-server.js')).href)
const file = resolve('dist/index.html')
const template = await readFile(file, 'utf8')
if (!template.includes('<!--app-->')) throw new Error('index.html is missing the <!--app--> marker')
// Visitors who get the intro start fetching the 3D code straight away.
const scene = (await readdir('dist/assets')).find((name) => /^Universe-.*\.js$/.test(name))
const base = template.match(/src="([^"]*)assets\/index-/)?.[1]
if (!scene || base === undefined || !template.includes('/* preload-scene */')) throw new Error('Cannot add the scene preload')
const preload = `var l = document.createElement('link'); l.rel = 'modulepreload'; l.href = '${base}assets/${scene}'; document.head.append(l)`
await writeFile(file, template.replace('<!--app-->', () => render()).replace('/* preload-scene */', () => preload))
await rm(resolve('.ssr'), { recursive: true, force: true })
console.log('Pre-rendered dist/index.html')
