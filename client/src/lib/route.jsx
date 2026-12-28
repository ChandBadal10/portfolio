import { useSyncExternalStore } from 'react'
import { jumpTo, scrollTo } from './motion'

const listeners = new Set()
const tell = () => listeners.forEach((fn) => fn())
const path = () => location.pathname.replace(/\/+$/, '') || '/'

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const usePath = () => useSyncExternalStore(subscribe, path)

history.scrollRestoration = 'manual'
addEventListener('popstate', tell)

/** Where the page should start: a #target, the spot you left with the back button, or the top. */
export function place() {
  const known = location.hash && document.getElementById(location.hash.slice(1))
  jumpTo(history.state?.y ?? (known ? location.hash : 0))
}

// A theme can cover the page while it changes. It is given the change and must call it.
let cover = (change) => change()
export const setCover = (fn) => (cover = fn ?? ((change) => change()))

export function go(to) {
  const [page, hash] = to.split('#')
  if (page === path()) {
    if (hash) history.replaceState(history.state, '', `${page}${location.search}#${hash}`)
    return scrollTo(hash ? `#${hash}` : 0)
  }
  cover(() => {
    history.replaceState({ y: scrollY }, '')
    history.pushState(null, '', `${page}${location.search}${hash ? `#${hash}` : ''}`)
    tell()
  })
}

export function Link({ to, children, ...props }) {
  const [page, hash] = to.split('#')
  const here = usePath() === page && !hash
  return (
    <a
      href={`${page}${location.search}${hash ? `#${hash}` : ''}`}
      aria-current={here ? 'page' : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
        e.preventDefault()
        go(to)
      }}
      {...props}
    >
      {children}
    </a>
  )
}
