import { waitUntil } from '@vercel/functions'
// The list bundled with the client saves about 30 requests on the very first sync.
import bundled from '../../client/src/data/repos.json' with { type: 'json' }
import { connected } from './db.js'
import { Cache } from './models.js'

const DAY = 24 * 60 * 60 * 1000
const RETRY = 15 * 60 * 1000
const KEY = 'repos'

let running = null
let lastFailure = 0
let memory = null // stands in for the saved list when there is no database

async function github(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  const res = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${path}`)
  return res.json()
}

// Code size needs one request per repo, so only repos pushed to since the last
// sync are asked about. That keeps a refresh well inside GitHub's free limit.
async function sync(previous) {
  const user = process.env.GITHUB_USERNAME || 'ChandBadal10'
  const known = new Map(previous.map((r) => [r.name, r]))
  const list = await github(`/users/${encodeURIComponent(user)}/repos?per_page=100&sort=created&direction=asc`)

  const repos = await Promise.all(
    list
      .filter((r) => !r.fork)
      .map(async (r) => {
        const old = known.get(r.name)
        let bytes = old?.bytes ?? 0
        if (old?.pushedAt !== r.pushed_at) {
          const languages = await github(`/repos/${r.full_name}/languages`)
          bytes = Object.values(languages).reduce((sum, n) => sum + n, 0)
        }
        return {
          name: r.name,
          description: r.description,
          language: r.language,
          url: r.html_url,
          createdAt: r.created_at,
          pushedAt: r.pushed_at,
          bytes,
        }
      }),
  )
  memory = { value: repos, updatedAt: new Date() }
  if (connected()) await Cache.findByIdAndUpdate(KEY, { value: repos }, { upsert: true })
  return repos
}

function refresh(previous) {
  running ??= sync(previous)
    .catch((err) => {
      lastFailure = Date.now()
      throw err
    })
    .finally(() => {
      running = null
    })
  return running
}

/** Returns the saved list straight away and refreshes it in the background once a day. */
export async function getRepos() {
  const saved = connected() ? await Cache.findById(KEY).lean() : memory
  const mayRetry = Date.now() - lastFailure > RETRY

  if (!saved) {
    if (!mayRetry) throw new Error('GitHub is unavailable right now')
    return refresh(bundled)
  }
  if (mayRetry && Date.now() - saved.updatedAt.getTime() > DAY) {
    waitUntil(refresh(saved.value).catch((err) => console.warn('GitHub refresh failed:', err.message)))
  }
  return saved.value
}
