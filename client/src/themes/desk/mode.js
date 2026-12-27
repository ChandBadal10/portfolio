import { useState } from 'react'
import { flushSync } from 'react-dom'
import { calm } from '../../lib/motion'

const KEY = 'mode'
const saved = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const root = document.documentElement
root.dataset.mode = saved() ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

/** Light or dark. The new colours spread out from the button where the browser can do that. */
export function useMode() {
  const [mode, setMode] = useState(root.dataset.mode)
  const toggle = (e) => {
    const next = mode === 'dark' ? 'light' : 'dark'
    const box = e.currentTarget.getBoundingClientRect()
    const change = () => {
      root.dataset.mode = next
      flushSync(() => setMode(next))
    }
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Private windows may refuse. The choice then lasts until the page closes.
    }
    if (calm() || !document.startViewTransition) return change()
    root.style.setProperty('--from', `${box.left + box.width / 2}px ${box.top + box.height / 2}px`)
    document.startViewTransition(change)
  }
  return [mode, toggle]
}
