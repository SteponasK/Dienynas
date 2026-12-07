import { api } from '../../../api.js'
import { Form } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

const DEMO = [
  ['admin@mokykla.lt', 'Administratorius'],
  ['jonas@mokykla.lt', 'Mokytojas'],
  ['ona@mokykla.lt', 'Mokinys'],
  ['rasa@mokykla.lt', 'Globėjas'],
]

// «boundary» Prisijungimo langas (PA „Prisijungti“)
export default function PrisijungimoLangas({ login, go }) {
  const prisijungti = async (v) => login((await api('POST', '/prisijungimas', v)).naudotojas)
  return (
    <div className="login-page">
      <aside className="login-hero">
        <div className="brand hero-brand">
          <span className="brand-logo"><Icon name="school" size={22} /></span>
          <span className="brand-text"><strong>Elektroninis dienynas</strong><small>Mokyklos informacinė sistema</small></span>
        </div>
        <div className="hero-copy">
          <h2>Visa mokyklos informacija vienoje vietoje</h2>
          <p>Pažymiai, tvarkaraštis, namų darbai, socialinė veikla ir žinutės – mokytojams, mokiniams, tėvams ir administracijai.</p>
          <ul className="hero-features">
            <li><Icon name="award" size={18} /> Pažymiai ir automatiniai vidurkiai</li>
            <li><Icon name="calendar" size={18} /> Savaitės tvarkaraštis</li>
            <li><Icon name="book" size={18} /> Namų darbai su terminais</li>
            <li><Icon name="heart" size={18} /> Socialinės veiklos valandos</li>
          </ul>
        </div>
        <div className="hero-blob a" />
        <div className="hero-blob b" />
      </aside>

      <main className="login-main">
        <div className="login-card">
          <div className="page-title compact">
            <div>
              <h1>Prisijungimo langas</h1>
              <p>Prisijunkite prie savo paskyros</p>
            </div>
          </div>
          <Form
            fields={[
              { name: 'email', label: 'El. paštas', type: 'email', placeholder: 'vardas@mokykla.lt', wide: true },
              { name: 'slaptazodis', label: 'Slaptažodis', type: 'password', placeholder: '••••••••', wide: true },
            ]}
            submitLabel="Prisijungti"
            submitIcon="chevron"
            onSubmit={prisijungti}
            extraActions={<button type="button" className="link" onClick={() => go('slaptazodis')}>Pamiršau slaptažodį</button>}
          />
          <div className="demo-box">
            <div className="demo-head">
              <Icon name="info" size={16} />
              <span>Testinės paskyros · slaptažodis <code>demo</code></span>
            </div>
            <div className="demo-list">
              {DEMO.map(([email, role]) => (
                <button key={email} type="button" className="demo-user" onClick={() => prisijungti({ email, slaptazodis: 'demo' })}>
                  <span><strong>{role}</strong><small>{email}</small></span>
                  <Icon name="chevron" size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
