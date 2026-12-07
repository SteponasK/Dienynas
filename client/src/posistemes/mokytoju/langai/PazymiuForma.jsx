import { api, useDuomenys } from '../../../api.js'
import { Busena, Form, today } from '../../../ui.jsx'

// «boundary» Pažymių forma (PA „Kurti pažymį“, „Redaguoti pažymį“)
export default function PazymiuForma({ go, notify, param, konst }) {
  const forma = useDuomenys('/pazymiu-forma')
  const esamas = useDuomenys(param ? `/pazymiai/${param}` : null)
  if (!forma.d || (param && !esamas.d)) return <Busena klaida={forma.klaida || esamas.klaida} go={go} back="pazymiai" />
  const p = esamas.d?.pazymys
  return (
    <Form
      fields={[
        { name: 'mokinysId', label: 'Mokinys', type: 'select', options: forma.d.mokiniai.map((m) => [String(m.id), `${m.vardas} ${m.pavarde} (${m.klase})`]) },
        { name: 'dalykas', label: 'Dalykas', type: 'select', options: forma.d.dalykai },
        { name: 'pazymys', label: 'Pažymys', type: 'select', options: ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1'] },
        { name: 'data', label: 'Data', type: 'date' },
        { name: 'tipas', label: 'Pažymio tipas', type: 'select', options: konst.pazymioTipai, optional: true },
      ]}
      initial={p ? { ...p, mokinysId: String(p.mokinysId), pazymys: String(p.pazymys) } : { data: today() }}
      onSubmit={async (v) => {
        const r = p ? await api('PUT', `/pazymiai/${p.id}`, v) : await api('POST', '/pazymiai', v)
        notify(r.pranesimas)
        go('pazymiai')
      }}
      onCancel={() => go('pazymiai')}
    />
  )
}
