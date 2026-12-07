import { useState } from 'react'
import { api, useDuomenys } from '../../../api.js'
import { Badge, Busena, DeleteBtn, EditBtn, Person, Table, Toolbar } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Naudotojų langas (PA „Trinti naudotoją“ ir perėjimai į registravimo / redagavimo formas)
export default function NaudotojuLangas({ go, confirm, notify, user, konst }) {
  const { d, klaida, perkrauti } = useDuomenys('/naudotojai')
  const [filtras, setFiltras] = useState('')
  if (!d) return <Busena klaida={klaida} />
  const sarasas = d.naudotojai.filter((u) => !filtras || u.tipas === filtras)

  const trinti = (u) =>
    confirm(`Ar tikrai norite ištrinti naudotoją „${u.vardas} ${u.pavarde}“?`, async () => {
      notify((await api('DELETE', `/naudotojai/${u.id}`)).pranesimas)
      perkrauti()
    })

  return (
    <>
      <Toolbar>
        <button className="primary" onClick={() => go('naudotojoRegistravimas')}><Icon name="plus" size={16} />Registruoti naudotoją</button>
        <div className="segmented">
          {[['', 'Visi'], ...konst.tipai.map((t) => [t, t])].map(([v, l]) => (
            <button key={l} className={filtras === v ? 'active' : ''} onClick={() => setFiltras(v)}>{l}</button>
          ))}
        </div>
      </Toolbar>
      <Table
        title="Naudotojai"
        count={sarasas.length}
        head={['Naudotojas', 'Slapyvardis', 'Tipas', 'Klasė']}
        rows={sarasas.map((u) => ({ id: u.id, cells: [<Person user={u} sub={u.email} />, u.slapyvardis, <Badge>{u.tipas}</Badge>, u.klase || '—'] }))}
        actions={(r) => (
          <>
            <EditBtn onClick={() => go('naudotojoRedagavimas', r.id)} />
            <DeleteBtn disabled={r.id === user.id} title={r.id === user.id ? 'Negalima ištrinti savęs' : undefined} onClick={() => trinti(d.naudotojai.find((u) => u.id === r.id))} />
          </>
        )}
      />
    </>
  )
}
