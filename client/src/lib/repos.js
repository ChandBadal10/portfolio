import { useEffect, useMemo, useState } from 'react'
import snapshot from '../data/repos.json'
import { get } from './api'

const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Kathmandu' })
export const when = (iso) => month.format(new Date(iso))
export const title = (name) => name.replace(/[-_]+/g, ' ')
export const size = (bytes) => `${Math.max(1, Math.round(bytes / 1000))} KB`

// Notebooks are left out because their saved output is counted as code.
const visible = (repos) =>
  repos
    .filter((r) => r.bytes > 1000 && r.language !== 'Jupyter Notebook')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

/** Public repos, oldest first. The bundled list shows at once and the live one replaces it. */
export function useRepos() {
  const [all, setAll] = useState(snapshot)
  useEffect(() => {
    get('/repos').then((live) => live.length && setAll(live)).catch(() => {})
  }, [])
  return useMemo(() => visible(all), [all])
}
