const BASE = 'https://memrag-api.onrender.com'

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

export const api = {
  index:    (text, source)              => post('/index', { text, source }),
  ask:      (question, userId)          => post('/ask', { question, userId }),
  feedback: (chunkIds, helpful, q, a, sources) =>
    post('/feedback', { chunkIds, helpful, question: q, answer: a, sources }),
  stats:    () => fetch(`${BASE}/stats`).then(r => r.json()),
  ping:     () => fetch(`${BASE}/stats`).then(r => r.ok).catch(() => false),
}
