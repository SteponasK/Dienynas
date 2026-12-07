import { api, useDuomenys } from '../../../api.js'
import { Busena, Form } from '../../../ui.jsx'

// «boundary» El. pašto forma (PA „Peržiūrėti paštą“ – naujas laiškas, PA „Siųsti žinutes“)
export default function ElPastoForma({ go, notify, param }) {
  const { d, klaida } = useDuomenys(param ? '/zinutes' : null)
  if (param && !d) return <Busena klaida={klaida} go={go} back="pastas" />
  const atsakoma = param ? d.gauti.find((z) => z.id === Number(param)) : null
  return (
    <Form
      fields={[
        { name: 'kam', label: 'Gavėjo el. paštas', type: 'email', placeholder: 'vardas@mokykla.lt', wide: true },
        { name: 'tema', label: 'Tema', wide: true },
        { name: 'tekstas', label: 'Žinutė', type: 'textarea', placeholder: 'Jūsų žinutė…' },
      ]}
      initial={atsakoma ? { kam: atsakoma.nuo, tema: atsakoma.tema.startsWith('Re:') ? atsakoma.tema : `Re: ${atsakoma.tema}` } : {}}
      submitLabel="Siųsti"
      submitIcon="send"
      onSubmit={async (v) => {
        notify((await api('POST', '/zinutes', v)).pranesimas)
        go('pastas')
      }}
      onCancel={() => go('pastas')}
    />
  )
}
