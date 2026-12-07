import { useState } from 'react'
import { api } from '../../../api.js'
import { Form } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» Slaptažodžio keitimo forma (PA „Keisti slaptažodį paštu“: el. pašto pateikimas)
export default function SlaptazodzioKeitimoForma({ go, user }) {
  const [issiustaKam, setIssiustaKam] = useState(null)
  const atgal = () => go(user ? 'pagrindinis' : 'prisijungimas')
  if (issiustaKam) {
    return (
      <div className="card form narrow center">
        <div className="success-icon"><Icon name="mail" size={26} /></div>
        <h2>Patikrinkite el. paštą</h2>
        <p>Slaptažodžio keitimo forma išsiųsta adresu <strong>{issiustaKam}</strong>.</p>
        <p className="muted small">Atidarykite laiške esančią nuorodą ir įveskite naują slaptažodį. Nuoroda galioja 30 min.</p>
        <div className="form-actions center">
          <button className="ghost" onClick={atgal}>Grįžti</button>
        </div>
      </div>
    )
  }
  return (
    <Form
      narrow
      fields={[{ name: 'email', label: 'El. paštas', type: 'email', wide: true }]}
      initial={{ email: user?.email }}
      submitLabel="Siųsti nuorodą"
      submitIcon="send"
      onSubmit={async (v) => setIssiustaKam((await api('POST', '/slaptazodis/nuoroda', v)).email)}
      onCancel={atgal}
    />
  )
}
