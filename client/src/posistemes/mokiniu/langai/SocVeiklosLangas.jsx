import { api, useDuomenys } from '../../../api.js'
import { Badge, Busena, DeleteBtn, EditBtn, Person, Table, Toolbar, fmtDate } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Soc. veiklos langas (PA „Peržiūrėti soc. veiklas“, „Trinti soc. veiklą“)
export default function SocVeiklosLangas({ go, confirm, notify, user, konst }) {
  const { d, klaida, perkrauti } = useDuomenys('/soc-veiklos')
  if (!d) return <Busena klaida={klaida} />
  const mokinys = user.tipas === 'Mokinys'
  const mokytojas = user.tipas === 'Mokytojas'
  const patvirtinta = d.veiklos.filter((s) => s.statusas === 'Patvirtinta').reduce((a, s) => a + s.valandos, 0)
  const laukia = d.veiklos.filter((s) => s.statusas === 'Laukia patvirtinimo').length

  const trinti = (id) =>
    confirm('Ar tikrai norite ištrinti šią soc. veiklą?', async () => {
      notify((await api('DELETE', `/soc-veiklos/${id}`)).pranesimas)
      perkrauti()
    })

  return (
    <>
      <Toolbar>
        {mokinys && <button className="primary" onClick={() => go('socVeiklosForma')}><Icon name="plus" size={16} />Nauja soc. veikla</button>}
      </Toolbar>
      {mokinys ? (
        <div className="card progress-card">
          <div>
            <span className="muted">Patvirtinta valandų</span>
            <strong className="big">{patvirtinta} <small>/ {konst.socNorma} val.</small></strong>
          </div>
          <div className="bar large"><i className="tone-rose" style={{ width: `${Math.min(100, (patvirtinta / konst.socNorma) * 100)}%` }} /></div>
          <span className="muted small">{laukia} veikl. laukia mokytojo patvirtinimo</span>
        </div>
      ) : mokytojas && laukia > 0 ? (
        <div className="alert info"><Icon name="info" size={18} /><span>{laukia} soc. veikl. laukia jūsų patvirtinimo</span></div>
      ) : null}
      <Table
        title="Socialinės veiklos"
        count={d.veiklos.length}
        head={['Mokinys', 'Veikla', 'Data', 'Valandos', 'Būsena']}
        rows={d.veiklos.map((s) => ({
          id: s.id,
          cells: [<Person user={{ id: s.mokinysId, vardas: s.mokinioVardas, pavarde: s.mokinioPavarde }} sub={`${s.klase} klasė`} />, <strong>{s.pavadinimas}</strong>, fmtDate(s.data), `${s.valandos} val.`, <Badge>{s.statusas}</Badge>],
        }))}
        actions={
          mokinys
            ? (r) => (
                <>
                  <EditBtn onClick={() => go('socVeiklosForma', r.id)} />
                  <DeleteBtn onClick={() => trinti(r.id)} />
                </>
              )
            : mokytojas
              ? (r) => <button onClick={() => go('socVeiklosForma', r.id)}><Icon name="eye" size={15} />Peržiūrėti / tvirtinti</button>
              : null
        }
      />
    </>
  )
}
