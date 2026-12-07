// Išorinis aktorius „Plagiato tikrinimo sistema“: palygina pateiktus tekstus poromis.
const skiedros = (tekstas) => {
  const zodziai = tekstas.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const s = new Set()
  for (let i = 0; i + 2 < zodziai.length; i++) s.add(zodziai.slice(i, i + 3).join(' '))
  return s
}

// Grąžina kiekvienos porų sutapimą procentais (Jaccard panašumas pagal trijų žodžių sekas).
export function tikrintiPlagiata(dokumentai) {
  const paruosti = dokumentai.map((d) => ({ ...d, s: skiedros(d.tekstas) }))
  const poros = []
  for (let i = 0; i < paruosti.length; i++) {
    for (let j = i + 1; j < paruosti.length; j++) {
      const a = paruosti[i].s
      const b = paruosti[j].s
      const bendri = [...a].filter((x) => b.has(x)).length
      const visi = a.size + b.size - bendri
      poros.push({ pirmas: paruosti[i].pavadinimas, antras: paruosti[j].pavadinimas, sutapimas: visi ? Math.round((bendri / visi) * 100) : 0 })
    }
  }
  return poros.sort((x, y) => y.sutapimas - x.sutapimas)
}
