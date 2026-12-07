import { api, useDuomenys } from '../../../api.js'
import { Busena, Form } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Pamokos forma (PA „Kurti pamoką“, „Redaguoti pamoką“, „Trinti pamoką“)
export default function PamokosForma({ go, notify, confirm, param, konst }) {
  const mokytojai = useDuomenys('/mokytojai')
  const esama = useDuomenys(param ? `/pamokos/${param}` : null)
  if (!mokytojai.d || (param && !esama.d)) return <Busena klaida={mokytojai.klaida || esama.klaida} go={go} back="tvarkarastis" />
  const p = esama.d?.pamoka

  const trinti = () =>
    confirm(`Ar tikrai norite ištrinti pamoką „${p.dalykas}“ (${p.klase}, ${p.diena} ${p.laikas})?`, async () => {
      notify((await api('DELETE', `/pamokos/${p.id}`)).pranesimas)
      go('tvarkarastis')
    })

  return (
    <Form
      fields={[
        { name: 'dalykas', label: 'Dalykas', type: 'select', options: konst.dalykai },
        { name: 'klase', label: 'Klasė', type: 'select', options: konst.klases },
        { name: 'mokytojasId', label: 'Mokytojas', type: 'select', options: mokytojai.d.mokytojai.map((m) => [String(m.id), `${m.vardas} ${m.pavarde}`]) },
        { name: 'kabinetas', label: 'Kabinetas', placeholder: 'pvz. 204' },
        { name: 'diena', label: 'Savaitės diena', type: 'select', options: konst.dienos },
        { name: 'laikas', label: 'Laikas', type: 'select', options: konst.laikai },
      ]}
      initial={p ? { ...p, mokytojasId: String(p.mokytojasId) } : {}}
      onSubmit={async (v) => {
        const r = p ? await api('PUT', `/pamokos/${p.id}`, v) : await api('POST', '/pamokos', v)
        notify(r.pranesimas)
        go('tvarkarastis')
      }}
      onCancel={() => go('tvarkarastis')}
      extraActions={p && <button type="button" className="danger push-right" onClick={trinti}><Icon name="trash" size={16} />Šalinti pamoką</button>}
    />
  )
}
