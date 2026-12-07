import { api } from '../../../api.js'
import { Form } from '../../../ui.jsx'

// «boundary» Naujo slaptažodžio forma (PA „Keisti slaptažodį paštu“: naujo slaptažodžio pateikimas).
// Atidaroma iš el. laiške gautos nuorodos; param – nuorodos žetonas.
export default function NaujoSlaptazodzioForma({ go, notify, param, user }) {
  const atgal = () => go(user ? 'pagrindinis' : 'prisijungimas')
  return (
    <Form
      narrow
      fields={[
        { name: 'naujas', label: 'Naujas slaptažodis', type: 'password', wide: true, placeholder: 'Bent 4 simboliai' },
        { name: 'pakartoti', label: 'Pakartokite slaptažodį', type: 'password', wide: true },
      ]}
      submitLabel="Pakeisti slaptažodį"
      submitIcon="lock"
      onSubmit={async (v) => {
        notify((await api('POST', '/slaptazodis/naujas', { ...v, zetonas: param })).pranesimas)
        atgal()
      }}
      onCancel={atgal}
    />
  )
}
