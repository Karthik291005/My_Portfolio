import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource-variable/plus-jakarta-sans/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// The production page ships pre-rendered; the dev server starts empty.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
