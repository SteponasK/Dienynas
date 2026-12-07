import { useState } from 'react'
import { useDuomenys } from '../../../api.js'
import { Avatar, Busena, Toolbar, fmtDate } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

// «boundary» El. pašto langas (PA „Peržiūrėti paštą“, „Peržiūrėti žinutes“)
export default function ElPastoLangas({ go }) {
  const { d, klaida } = useDuomenys('/zinutes')
  const [kortele, setKortele] = useState('gauti')
  const [atidaryta, setAtidaryta] = useState(null)
  if (!d) return <Busena klaida={klaida} />

  const sarasas = d[kortele]
  const zinute = sarasas.find((z) => z.id === atidaryta)
  const kitas = (z) => (kortele === 'gauti' ? { id: z.nuoId, vardas: z.nuoVardas, pavarde: z.nuoPavarde } : { id: z.kamId, vardas: z.kamVardas, pavarde: z.kamPavarde })
  const perjungti = (k) => {
    setKortele(k)
    setAtidaryta(null)
  }

  return (
    <>
      <Toolbar>
        <button className="primary" onClick={() => go('pastoForma')}><Icon name="plus" size={16} />Naujas laiškas</button>
        <div className="segmented">
          <button className={kortele === 'gauti' ? 'active' : ''} onClick={() => perjungti('gauti')}><Icon name="inbox" size={15} />Gauti</button>
          <button className={kortele === 'issiusti' ? 'active' : ''} onClick={() => perjungti('issiusti')}><Icon name="send" size={15} />Išsiųsti</button>
        </div>
      </Toolbar>
      <div className="mail">
        <div className="card mail-list">
          {sarasas.length === 0 && <div className="empty-state small"><Icon name="inbox" size={26} /><p>Laiškų nėra</p></div>}
          {sarasas.map((z) => (
            <button key={z.id} className={`mail-item ${atidaryta === z.id ? 'active' : ''}`} onClick={() => setAtidaryta(z.id)}>
              <Avatar user={kitas(z)} size={36} />
              <span className="mail-item-body">
                <span className="mail-item-top"><strong>{kitas(z).vardas} {kitas(z).pavarde}</strong><small>{fmtDate(z.data)}</small></span>
                <span className="mail-subject">{z.tema}</span>
                <span className="mail-preview">{z.tekstas}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="card mail-view">
          {zinute ? (
            <>
              <h3>{zinute.tema}</h3>
              <div className="mail-meta">
                <Avatar user={{ id: zinute.nuoId, vardas: zinute.nuoVardas, pavarde: zinute.nuoPavarde }} size={36} />
                <span>
                  <strong>{zinute.nuoVardas} {zinute.nuoPavarde}</strong>
                  <small>Kam: {zinute.kamVardas} {zinute.kamPavarde} · {zinute.data}</small>
                </span>
              </div>
              <p className="mail-text">{zinute.tekstas}</p>
              {kortele === 'gauti' && <button onClick={() => go('pastoForma', zinute.id)}><Icon name="reply" size={16} />Atsakyti</button>}
            </>
          ) : (
            <div className="empty-state"><Icon name="mail" size={30} /><p>Pasirinkite laišką, kad jį perskaitytumėte</p></div>
          )}
        </div>
      </div>
    </>
  )
}
