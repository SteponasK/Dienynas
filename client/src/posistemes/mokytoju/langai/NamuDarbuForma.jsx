import { useRef, useState } from 'react'
import { api, useDuomenys } from '../../../api.js'
import { Busena, Form } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Namų darbų forma (PA „Kurti namų darbus“, „Redaguoti namų darbus“, „Namų darbų plagiato tikrinimas“)
export default function NamuDarbuForma({ go, notify, param, konst }) {
  const forma = useDuomenys('/namu-darbu-forma')
  const esami = useDuomenys(param ? `/namu-darbai/${param}` : null)
  const [plagiatas, setPlagiatas] = useState(null)
  const failai = useRef(null)
  if (!forma.d || (param && !esami.d)) return <Busena klaida={forma.klaida || esami.klaida} go={go} back="namuDarbai" />
  const nd = esami.d?.namuDarbai

  // Mokinių darbai įkeliami kaip tekstiniai failai ir saugomi kaip namų darbų priedai.
  const ikelti = async (e) => {
    try {
      for (const failas of e.target.files) await api('POST', `/namu-darbai/${nd.id}/priedai`, { pavadinimas: failas.name, turinys: await failas.text() })
      notify('Priedai įkelti')
      esami.perkrauti()
    } catch (err) {
      notify(err.message)
    }
    e.target.value = ''
  }
  const tikrinti = () =>
    api('POST', `/namu-darbai/${nd.id}/plagiatas`)
      .then((r) => setPlagiatas(r.rezultatai))
      .catch((err) => notify(err.message))

  return (
    <>
      <Form
        fields={[
          { name: 'dalykas', label: 'Dalykas', type: 'select', options: forma.d.dalykai },
          { name: 'klase', label: 'Klasė', type: 'select', options: konst.klases },
          { name: 'uzduotis', label: 'Užduotis', type: 'textarea', placeholder: 'Užduoties aprašymas…' },
          { name: 'terminas', label: 'Terminas', type: 'date' },
        ]}
        initial={nd || {}}
        onSubmit={async (v) => {
          const r = nd ? await api('PUT', `/namu-darbai/${nd.id}`, v) : await api('POST', '/namu-darbai', v)
          notify(r.pranesimas)
          go('namuDarbai')
        }}
        onCancel={() => go('namuDarbai')}
      />
      {nd && (
        <div className="card form">
          <div className="card-head"><h3>Mokinių darbai (priedai)</h3><span className="count">{esami.d.priedai.length}</span></div>
          {esami.d.priedai.length === 0 && <p className="muted pad">Priedų dar nėra. Įkelkite mokinių darbus (.txt failus).</p>}
          <ul className="pad">
            {esami.d.priedai.map((p) => <li key={p.id}>{p.pavadinimas} <small className="muted">· {p.data}</small></li>)}
          </ul>
          <div className="form-actions">
            <button type="button" onClick={() => failai.current.click()}><Icon name="plus" size={16} />Įkelti darbus</button>
            <input ref={failai} type="file" accept=".txt,text/plain" multiple hidden onChange={ikelti} />
            <button onClick={tikrinti}><Icon name="eye" size={16} />Tikrinti plagiatą</button>
          </div>
          {plagiatas && (
            <table>
              <thead><tr><th>Pirmas darbas</th><th>Antras darbas</th><th>Sutapimas</th></tr></thead>
              <tbody>
                {plagiatas.map((r) => (
                  <tr key={`${r.pirmas}|${r.antras}`}>
                    <td>{r.pirmas}</td><td>{r.antras}</td>
                    <td><span className={`badge ${r.sutapimas >= 50 ? 'bad' : r.sutapimas >= 20 ? 'wait' : 'ok'}`}>{r.sutapimas} %</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  )
}
