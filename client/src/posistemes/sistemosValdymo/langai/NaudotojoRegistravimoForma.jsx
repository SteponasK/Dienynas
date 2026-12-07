import { api, useDuomenys } from '../../../api.js'
import { Busena, Form } from '../../../ui.jsx'

export const naudotojoLaukai = [
  { name: 'vardas', label: 'Vardas' },
  { name: 'pavarde', label: 'Pavardė' },
  { name: 'email', label: 'El. paštas', type: 'email', placeholder: 'vardas@mokykla.lt' },
  { name: 'telefonas', label: 'Telefono numeris', placeholder: '+370…' },
  { name: 'gimimoData', label: 'Gimimo data', type: 'date' },
]

// «boundary» Naudotojo registravimo forma (PA „Registruoti naudotoją“)
export default function NaudotojoRegistravimoForma({ go, notify, konst }) {
  const { d, klaida } = useDuomenys('/mokiniai')
  if (!d) return <Busena klaida={klaida} go={go} back="naudotojai" />
  return (
    <Form
      fields={[
        ...naudotojoLaukai,
        { name: 'slapyvardis', label: 'Slapyvardis' },
        { name: 'tipas', label: 'Naudotojo tipas', type: 'select', options: konst.tipai },
        { name: 'klase', label: 'Klasė (mokiniui)', type: 'select', options: konst.klases, optional: true },
        { name: 'vaikasId', label: 'Vaikas (globėjui)', type: 'select', options: d.mokiniai.map((m) => [String(m.id), `${m.vardas} ${m.pavarde} (${m.klase})`]), optional: true },
      ]}
      submitLabel="Registruoti"
      submitIcon="plus"
      onSubmit={async (v) => {
        notify((await api('POST', '/naudotojai', v)).pranesimas)
        go('naudotojai')
      }}
      onCancel={() => go('naudotojai')}
    />
  )
}
