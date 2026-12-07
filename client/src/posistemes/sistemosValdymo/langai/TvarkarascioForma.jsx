import { api } from '../../../api.js'
import { Form } from '../../../ui.jsx'

// «boundary» Tvarkaraščio forma (PA „Generuoti tvarkaraštį“): norimos pamokos ir jų kiekiai per savaitę
export default function TvarkarascioForma({ go, notify, konst }) {
  return (
    <Form
      fields={[
        { name: 'klase', label: 'Klasė', type: 'select', options: konst.klases, wide: true },
        ...konst.dalykai.map((d) => ({ name: `kiekis:${d}`, label: `${d} – pamokų per savaitę`, type: 'number', optional: true, placeholder: '0' })),
      ]}
      submitLabel="Generuoti"
      submitIcon="sparkles"
      onSubmit={async (v) => {
        const kiekiai = Object.fromEntries(konst.dalykai.map((d) => [d, v[`kiekis:${d}`]]))
        notify((await api('POST', '/tvarkarastis/generuoti', { klase: v.klase, kiekiai })).pranesimas)
        go('tvarkarastis')
      }}
      onCancel={() => go('tvarkarastis')}
    />
  )
}
