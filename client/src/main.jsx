import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { theme } from './content'

// Each theme is its own bundle, so visitors only download the one they see.
const themes = new Map([
  ['stack', () => import('./themes/stack')],
  ['desk', () => import('./themes/desk')],
  ['studio', () => import('./themes/studio')],
  ['sky', () => import('./themes/sky')],
])

// Add ?theme=stack, ?theme=desk, ?theme=studio or ?theme=sky to the address to preview another one.
const asked = new URLSearchParams(location.search).get('theme')
const load = themes.get(asked) ?? themes.get(theme)

const root = document.getElementById('root')
const plain = root.innerHTML

load().then(({ default: App }) => {
  // React leaves an empty page behind when it fails, so put the plain version back.
  const onUncaughtError = (err) => {
    console.error(err)
    setTimeout(() => (root.innerHTML = plain))
  }
  createRoot(root, { onUncaughtError }).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
