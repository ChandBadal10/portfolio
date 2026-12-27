const BASE = import.meta.env.VITE_API_URL ?? ''

async function request(path, options) {
  let res
  try {
    res = await fetch(`${BASE}/api${path}`, options)
  } catch {
    throw Object.assign(new Error('The server did not answer.'), { fields: {} })
  }
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) {
    throw Object.assign(new Error(body?.error ?? 'The server did not answer.'), { fields: body?.fields ?? {} })
  }
  return body
}

export const get = (path) => request(path)
export const post = (path, data) =>
  request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
