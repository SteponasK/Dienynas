import { api, useDuomenys } from '../../../api.js'
import { Busena, DeleteBtn, EditBtn, Grade, Person, Subject, Table, Toolbar, fmtAvg, fmtDate, subjectTone } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Pažymių langas (PA „Peržiūrėti pažymius“, „Trinti pažymį“; vidurkius apskaičiuoja Pažymių valdiklis)
export default function PazymiuLangas({ go, confirm, notify, user }) {
  const { d, klaida, perkrauti } = useDuomenys('/pazymiai')
  if (!d) return <Busena klaida={klaida} />
  const mokytojas = user.tipas === 'Mokytojas'
  const savi = user.tipas === 'Mokinys'

  const trinti = (id) =>
    confirm('Ar tikrai norite ištrinti šį pažymį?', async () => {
      notify((await api('DELETE', `/pazymiai/${id}`)).pranesimas)
      perkrauti()
    })

  return (
    <>
      {mokytojas && (
        <Toolbar>
          <button className="primary" onClick={() => go('pazymiuForma')}><Icon name="plus" size={16} />Įrašyti pažymį</button>
        </Toolbar>
      )}
      <div className="split">
        <Table
          title={savi ? 'Mano pažymiai' : mokytojas ? 'Mano įrašyti pažymiai' : 'Pažymiai'}
          count={d.pazymiai.length}
          head={['Mokinys', 'Dalykas', 'Pažymys', 'Data', 'Tipas']}
          rows={d.pazymiai.map((g) => ({
            id: g.id,
            cells: [<Person user={{ id: g.mokinysId, vardas: g.mokinioVardas, pavarde: g.mokinioPavarde }} />, <Subject name={g.dalykas} />, <Grade value={g.pazymys} />, fmtDate(g.data), g.tipas || <span className="muted">—</span>],
          }))}
          actions={
            mokytojas
              ? (r) => (
                  <>
                    <EditBtn onClick={() => go('pazymiuForma', r.id)} />
                    <DeleteBtn onClick={() => trinti(r.id)} />
                  </>
                )
              : null
          }
        />
        <div className="card averages">
          <div className="card-head"><h3>Vidurkiai</h3></div>
          {d.vidurkiai.length === 0 && <p className="muted pad">Pažymių dar nėra</p>}
          <ul>
            {d.vidurkiai.map((v) => (
              <li key={`${v.mokinysId}|${v.dalykas}`}>
                <div className="avg-row">
                  <span>
                    <strong>{v.dalykas}</strong>
                    {!savi && <small>{v.mokinys}</small>}
                  </span>
                  <span className="avg-value">{fmtAvg(v.vidurkis)}</span>
                </div>
                <div className="bar"><i className={`tone-${subjectTone(v.dalykas)}`} style={{ width: `${v.vidurkis * 10}%` }} /></div>
                <small className="muted">{v.kiekis} pažym.</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
