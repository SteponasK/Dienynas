import { api, useDuomenys } from '../../../api.js'
import { Avatar } from '../../../ui.jsx'
import Icon from '../../../icons.jsx'

function siandienosData() {
  const d = new Date()
  const diena = d.toLocaleDateString('lt-LT', { weekday: 'long' })
  return `${diena.charAt(0).toUpperCase()}${diena.slice(1)}, ${d.toLocaleDateString('lt-LT', { month: 'long', day: 'numeric' })}`
}

// «boundary» Pagrindinis langas
export default function PagrindinisLangas({ go, user, notify }) {
  const { d } = useDuomenys('/pagrindinis')
  const admin = user.tipas === 'Administratorius'
  const mokytojas = user.tipas === 'Mokytojas'
  const mokinys = user.tipas === 'Mokinys'

  const plyteles = [
    ['naudotojai', 'Naudotojai', 'Registruoti, redaguoti ir šalinti naudotojus', 'users', 'violet', admin],
    ['pazymiai', 'Pažymiai', mokytojas ? 'Įrašyti, redaguoti ir šalinti pažymius' : 'Peržiūrėti pažymius ir vidurkius', 'award', 'amber', true],
    ['tvarkarastis', 'Tvarkaraštis', admin ? 'Generuoti tvarkaraštį ir valdyti pamokas' : 'Savaitės pamokų tvarkaraštis', 'calendar', 'emerald', true],
    ['namuDarbai', 'Namų darbai', mokytojas ? 'Užduoti ir valdyti namų darbus' : 'Užduotys ir terminai', 'book', 'orange', true],
    ['socVeikla', 'Soc. veikla', mokinys ? 'Registruoti savo socialines veiklas' : mokytojas ? 'Tvirtinti mokinių socialines veiklas' : 'Peržiūrėti socialines veiklas', 'heart', 'rose', true],
    ['pastas', 'El. paštas', 'Skaityti ir siųsti žinutes', 'mail', 'sky', true],
    ['slaptazodis', 'Keisti slaptažodį', 'Slaptažodžio keitimas el. paštu', 'key', 'slate', true],
  ].filter((t) => t[5])

  const valanda = new Date().getHours()
  const sveikinimas = valanda < 12 ? 'Labas rytas' : valanda < 18 ? 'Laba diena' : 'Labas vakaras'
  const siusti = (url) => api('POST', url).then((r) => notify(r.pranesimas)).catch((e) => notify(e.message))

  return (
    <>
      <section className="welcome">
        <div>
          <h1>{sveikinimas}, {user.vardas}!</h1>
          <p>{siandienosData()} · {user.tipas}{user.klase ? `, ${user.klase} klasė` : ''}</p>
        </div>
        <Avatar user={user} size={64} />
      </section>

      <section className="stats">
        {(d?.rodikliai ?? []).map(([pavadinimas, reiksme, ikona, tonas]) => (
          <div key={pavadinimas} className="card stat">
            <span className={`stat-icon tone-${tonas}`}><Icon name={ikona} size={20} /></span>
            <div>
              <strong>{reiksme}</strong>
              <span>{pavadinimas}</span>
            </div>
          </div>
        ))}
      </section>

      <h2 className="section-title">Sistemos dalys</h2>
      <section className="tiles">
        {plyteles.map(([id, pavadinimas, aprasas, ikona, tonas]) => (
          <button key={id} className={`tile tone-${tonas}`} onClick={() => go(id)}>
            <span className={`tile-icon tone-${tonas}`}><Icon name={ikona} size={22} /></span>
            <strong>{pavadinimas}</strong>
            <span>{aprasas}</span>
            <Icon name="chevron" size={18} className="tile-arrow" />
          </button>
        ))}
      </section>

      {admin && (
        <>
          <h2 className="section-title">Pranešimai el. paštu</h2>
          <div className="toolbar">
            <button onClick={() => siusti('/pranesimai/pazymiai')}><Icon name="send" size={16} />Pranešti apie pažymius</button>
            <button onClick={() => siusti('/pranesimai/soc-veikla')}><Icon name="send" size={16} />Siųsti soc. veiklos priminimus</button>
          </div>
        </>
      )}
    </>
  )
}
