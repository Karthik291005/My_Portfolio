// Writes the rendered page into dist/index.html, so content is readable
// before (and without) JavaScript and visible to search engines.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { render } = await import(pathToFileURL(resolve('.ssr/entry-server.js')).href)
const file = resolve('dist/index.html')
const template = await readFile(file, 'utf8')
if (!template.includes('<!--app-->')) throw new Error('index.html is missing the <!--app--> marker')
await writeFile(file, template.replace('<!--app-->', () => render()))
await rm(resolve('.ssr'), { recursive: true, force: true })
console.log('Pre-rendered dist/index.html')
