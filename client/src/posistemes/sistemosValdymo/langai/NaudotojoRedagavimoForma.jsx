import { api, useDuomenys } from '../../../api.js'
import { Busena, Form } from '../../../ui.jsx'
import { naudotojoLaukai } from './NaudotojoRegistravimoForma.jsx'

// «boundary» Naudotojo redagavimo forma (PA „Redaguoti naudotoją“)
export default function NaudotojoRedagavimoForma({ go, notify, param, konst }) {
  const { d, klaida } = useDuomenys(`/naudotojai/${param}`)
  if (!d) return <Busena klaida={klaida} go={go} back="naudotojai" />
  const u = d.naudotojas
  const laukai = u.tipas === 'Mokinys' ? [...naudotojoLaukai, { name: 'klase', label: 'Klasė', type: 'select', options: konst.klases }] : naudotojoLaukai
  return (
    <Form
      fields={laukai}
      initial={u}
      onSubmit={async (v) => {
        notify((await api('PUT', `/naudotojai/${u.id}`, v)).pranesimas)
        go('naudotojai')
      }}
      onCancel={() => go('naudotojai')}
    />
  )
}
