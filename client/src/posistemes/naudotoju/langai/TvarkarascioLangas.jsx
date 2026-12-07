import { useState } from 'react'
import { useDuomenys } from '../../../api.js'
import { Busena, Toolbar, subjectTone } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Tvarkaraščio langas (PA „Peržiūrėti tvarkaraštį“)
export default function TvarkarascioLangas({ go, user, konst }) {
  const [pasirinkta, setPasirinkta] = useState('')
  const { d, klaida } = useDuomenys(`/tvarkarastis?klase=${encodeURIComponent(pasirinkta)}`)
  if (!d) return <Busena klaida={klaida} />
  const admin = user.tipas === 'Administratorius'
  const mokytojas = user.tipas === 'Mokytojas'
  const langelis = (diena, laikas) => d.pamokos.find((p) => p.diena === diena && p.laikas === laikas)

  return (
    <>
      <Toolbar>
        {admin && (
          <>
            <button className="primary" onClick={() => go('tvarkarascioForma')}><Icon name="sparkles" size={16} />Generuoti tvarkaraštį</button>
            <button onClick={() => go('pamokosForma')}><Icon name="plus" size={16} />Nauja pamoka</button>
          </>
        )}
        <div className="segmented push-right">
          {d.klases.map((k) => (
            <button key={k} className={d.klase === k ? 'active' : ''} onClick={() => setPasirinkta(k)}>{k}</button>
          ))}
        </div>
      </Toolbar>
      <div className="card table-card">
        <div className="card-head">
          <h3>{d.klase ? `${d.klase} klasės tvarkaraštis` : 'Tvarkaraštis'}</h3>
          <span className="count">{d.pamokos.length} pamokos</span>
        </div>
        <div className="table-wrap">
          <table className="schedule">
            <thead>
              <tr><th className="time-col">Laikas</th>{konst.dienos.map((x) => <th key={x}>{x}</th>)}</tr>
            </thead>
            <tbody>
              {konst.laikai.map((laikas, i) => (
                <tr key={laikas}>
                  <td className="time-col"><strong>{i + 1}.</strong> {laikas}</td>
                  {konst.dienos.map((diena) => {
                    const p = langelis(diena, laikas)
                    if (!p) return <td key={diena}><div className="lesson empty" /></td>
                    const vidus = (
                      <>
                        <strong>{p.dalykas}</strong>
                        <small>{p.mokytojas}</small>
                        <small className="room">kab. {p.kabinetas}</small>
                      </>
                    )
                    return (
                      <td key={diena}>
                        {admin ? (
                          <button className={`lesson tone-${subjectTone(p.dalykas)}`} onClick={() => go('pamokosForma', p.id)} title="Redaguoti pamoką">{vidus}</button>
                        ) : (
                          <div className={`lesson tone-${subjectTone(p.dalykas)} ${mokytojas && p.mokytojasId !== user.id ? 'dim' : ''}`}>{vidus}</div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {admin && <p className="hint"><Icon name="info" size={14} />Paspauskite pamoką, kad ją redaguotumėte ar pašalintumėte.</p>}
      {mokytojas && <p className="hint"><Icon name="info" size={14} />Ryškiai pažymėtos jūsų vedamos pamokos.</p>}
    </>
  )
}
