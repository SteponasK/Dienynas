import { api, useDuomenys } from '../../../api.js'
import { Badge, Busena, Form, Person, today } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Soc. veiklos forma
// Mokinys: PA „Kurti soc. veiklą“ ir „Redaguoti soc. veiklą“. Mokytojas: PA „Patvirtinti soc. veiklą“.
export default function SocVeiklosForma({ go, notify, user, param }) {
  const { d, klaida } = useDuomenys(param ? `/soc-veiklos/${param}` : null)
  if (param && !d) return <Busena klaida={klaida} go={go} back="socVeikla" />
  const veikla = d?.veikla

  if (user.tipas === 'Mokytojas') {
    const keistiStatusa = async (statusas) => {
      try {
        notify((await api('POST', `/soc-veiklos/${veikla.id}/statusas`, { statusas })).pranesimas)
        go('socVeikla')
      } catch (e) {
        notify(e.message)
      }
    }
    return (
      <div className="card form narrow">
        <div className="review-head">
          <Person user={{ id: veikla.mokinysId, vardas: veikla.mokinioVardas, pavarde: veikla.mokinioPavarde }} sub={`${veikla.klase} klasė`} />
          <Badge>{veikla.statusas}</Badge>
        </div>
        <h2 className="review-title">{veikla.pavadinimas}</h2>
        <dl className="details">
          <dt><Icon name="calendar" size={15} />Data</dt><dd>{veikla.data}</dd>
          <dt><Icon name="clock" size={15} />Valandos</dt><dd>{veikla.valandos} val.</dd>
        </dl>
        <div className="form-actions">
          <button className="success" onClick={() => keistiStatusa('Patvirtinta')}><Icon name="check" size={16} />Patvirtinti</button>
          <button className="danger" onClick={() => keistiStatusa('Atmesta')}><Icon name="x" size={16} />Atmesti</button>
          <button className="ghost" onClick={() => go('socVeikla')}>Atšaukti</button>
        </div>
      </div>
    )
  }

  return (
    <Form
      fields={[
        { name: 'pavadinimas', label: 'Veiklos pavadinimas', wide: true, placeholder: 'pvz. Savanorystė gyvūnų prieglaudoje' },
        { name: 'data', label: 'Data', type: 'date' },
        { name: 'valandos', label: 'Valandų skaičius', type: 'number' },
      ]}
      initial={veikla || { data: today() }}
      onSubmit={async (v) => {
        const r = veikla ? await api('PUT', `/soc-veiklos/${veikla.id}`, v) : await api('POST', '/soc-veiklos', v)
        notify(r.pranesimas)
        go('socVeikla')
      }}
      onCancel={() => go('socVeikla')}
    />
  )
}
