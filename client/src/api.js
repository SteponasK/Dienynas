import { useEffect, useState } from 'react'

// Kreipiniai į serverio valdiklius. Klaidos pranešimą grąžina serveris ({ klaida }).
export async function api(metodas, url, duomenys) {
  const r = await fetch(`/api${url}`, {
    method: metodas,
    headers: duomenys ? { 'Content-Type': 'application/json' } : undefined,
    body: duomenys ? JSON.stringify(duomenys) : undefined,
    credentials: 'same-origin',
  })
  const atsakymas = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(atsakymas.klaida || 'Serveris nepasiekiamas')
  return atsakymas
}

// Lango duomenų užkrovimas: { d, klaida, perkrauti }. url gali būti null (nieko nekrauti).
export function useDuomenys(url) {
  const [busena, setBusena] = useState({ d: null, klaida: null })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!url) return
    let gyvas = true
    api('GET', url)
      .then((d) => gyvas && setBusena({ d, klaida: null }))
      .catch((e) => gyvas && setBusena({ d: null, klaida: e.message }))
    return () => {
      gyvas = false
    }
  }, [url, n])
  return { ...busena, perkrauti: () => setN((x) => x + 1) }
}
