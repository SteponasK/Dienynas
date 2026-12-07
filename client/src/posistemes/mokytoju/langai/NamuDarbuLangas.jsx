import { api, useDuomenys } from '../../../api.js'
import { Busena, DeleteBtn, EditBtn, Subject, Toolbar, subjectTone, today } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

const likoDienu = (d) => Math.ceil((new Date(d + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 86400000)

// «boundary» Namų darbų langas (PA „Peržiūrėti namų darbus“, „Trinti namų darbus“)
export default function NamuDarbuLangas({ go, confirm, notify, user }) {
  const { d, klaida, perkrauti } = useDuomenys('/namu-darbai')
  if (!d) return <Busena klaida={klaida} />
  const mokytojas = user.tipas === 'Mokytojas'

  const trinti = (id) =>
    confirm('Ar tikrai norite ištrinti šiuos namų darbus?', async () => {
      notify((await api('DELETE', `/namu-darbai/${id}`)).pranesimas)
      perkrauti()
    })

  return (
    <>
      {mokytojas && (
        <Toolbar>
          <button className="primary" onClick={() => go('namuDarbuForma')}><Icon name="plus" size={16} />Nauji namų darbai</button>
        </Toolbar>
      )}
      {d.namuDarbai.length === 0 ? (
        <div className="card empty-state"><Icon name="book" size={30} /><p>Namų darbų nėra</p></div>
      ) : (
        <div className="hw-grid">
          {d.namuDarbai.map((h) => {
            const liko = likoDienu(h.terminas)
            const terminas = liko < 0 ? ['Terminas praėjo', 'bad'] : liko === 0 ? ['Šiandien', 'bad'] : [`Liko ${liko} d.`, liko <= 3 ? 'wait' : 'ok']
            return (
              <article key={h.id} className={`card hw tone-${subjectTone(h.dalykas)}`}>
                <div className="hw-top">
                  <Subject name={h.dalykas} />
                  <span className="chip">{h.klase}</span>
                </div>
                <p className="hw-task">{h.uzduotis}</p>
                <div className="hw-bottom">
                  <span className="muted small"><Icon name="calendar" size={14} />{h.terminas}</span>
                  <span className={`badge ${terminas[1]}`}>{terminas[0]}</span>
                </div>
                {mokytojas && (
                  <div className="row-actions hw-actions">
                    <EditBtn onClick={() => go('namuDarbuForma', h.id)} label={h.priedu ? `Redaguoti (${h.priedu} pried.)` : 'Redaguoti'} />
                    <DeleteBtn onClick={() => trinti(h.id)} />
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
