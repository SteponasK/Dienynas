import { useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import { ConfirmDialog, fullName, Avatar } from './ui.jsx'
import Icon from './icons.jsx'
import PrisijungimoLangas from './posistemes/naudotoju/langai/PrisijungimoLangas.jsx'
import PagrindinisLangas from './posistemes/naudotoju/langai/PagrindinisLangas.jsx'
import ElPastoLangas from './posistemes/naudotoju/langai/ElPastoLangas.jsx'
import ElPastoForma from './posistemes/naudotoju/langai/ElPastoForma.jsx'
import TvarkarascioLangas from './posistemes/naudotoju/langai/TvarkarascioLangas.jsx'
import SlaptazodzioKeitimoForma from './posistemes/naudotoju/langai/SlaptazodzioKeitimoForma.jsx'
import NaujoSlaptazodzioForma from './posistemes/naudotoju/langai/NaujoSlaptazodzioForma.jsx'
import SocVeiklosLangas from './posistemes/mokiniu/langai/SocVeiklosLangas.jsx'
import SocVeiklosForma from './posistemes/mokiniu/langai/SocVeiklosForma.jsx'
import PazymiuLangas from './posistemes/mokytoju/langai/PazymiuLangas.jsx'
import PazymiuForma from './posistemes/mokytoju/langai/PazymiuForma.jsx'
import NamuDarbuLangas from './posistemes/mokytoju/langai/NamuDarbuLangas.jsx'
import NamuDarbuForma from './posistemes/mokytoju/langai/NamuDarbuForma.jsx'
import NaudotojuLangas from './posistemes/sistemosValdymo/langai/NaudotojuLangas.jsx'
import NaudotojoRegistravimoForma from './posistemes/sistemosValdymo/langai/NaudotojoRegistravimoForma.jsx'
import NaudotojoRedagavimoForma from './posistemes/sistemosValdymo/langai/NaudotojoRedagavimoForma.jsx'
import PamokosForma from './posistemes/sistemosValdymo/langai/PamokosForma.jsx'
import TvarkarascioForma from './posistemes/sistemosValdymo/langai/TvarkarascioForma.jsx'

// Navigavimo planas: kiekvienas ekranas = «boundary» klasė.
// parent – langas, į kurį grįžtama; roles – kas gali atidaryti (nenurodyta = visi prisijungę);
// viesas – langas prieinamas ir neprisijungus.
const ADMIN = ['Administratorius']
const SCREENS = {
  prisijungimas: { title: 'Prisijungimo langas', parent: null, view: PrisijungimoLangas, viesas: true, icon: 'lock' },
  pagrindinis: { title: 'Pagrindinis langas', parent: null, view: PagrindinisLangas, icon: 'home', tone: 'indigo' },
  naudotojai: { title: 'Naudotojų langas', sub: 'Sistemos naudotojų valdymas', parent: 'pagrindinis', view: NaudotojuLangas, roles: ADMIN, icon: 'users', tone: 'violet' },
  naudotojoRegistravimas: { title: 'Naudotojo registravimo forma', sub: 'Naujo naudotojo įtraukimas į sistemą', parent: 'naudotojai', view: NaudotojoRegistravimoForma, roles: ADMIN, icon: 'users', tone: 'violet' },
  naudotojoRedagavimas: { title: 'Naudotojo redagavimo forma', sub: 'Naudotojo duomenų keitimas', parent: 'naudotojai', view: NaudotojoRedagavimoForma, roles: ADMIN, icon: 'edit', tone: 'violet' },
  pazymiai: { title: 'Pažymių langas', sub: 'Įvertinimai ir vidurkiai', parent: 'pagrindinis', view: PazymiuLangas, icon: 'award', tone: 'amber' },
  pazymiuForma: { title: 'Pažymių forma', sub: 'Pažymio įrašymas arba redagavimas', parent: 'pazymiai', view: PazymiuForma, roles: ['Mokytojas'], icon: 'award', tone: 'amber' },
  pastas: { title: 'El. pašto langas', sub: 'Žinutės tarp mokyklos bendruomenės narių', parent: 'pagrindinis', view: ElPastoLangas, icon: 'mail', tone: 'sky' },
  pastoForma: { title: 'El. pašto forma', sub: 'Naujos žinutės rašymas', parent: 'pastas', view: ElPastoForma, icon: 'send', tone: 'sky' },
  tvarkarastis: { title: 'Tvarkaraščio langas', sub: 'Savaitės pamokų tvarkaraštis', parent: 'pagrindinis', view: TvarkarascioLangas, icon: 'calendar', tone: 'emerald' },
  tvarkarascioForma: { title: 'Tvarkaraščio forma', sub: 'Automatinis tvarkaraščio generavimas', parent: 'tvarkarastis', view: TvarkarascioForma, roles: ADMIN, icon: 'sparkles', tone: 'emerald' },
  pamokosForma: { title: 'Pamokos forma', sub: 'Pamokos kūrimas, redagavimas ar šalinimas', parent: 'tvarkarastis', view: PamokosForma, roles: ADMIN, icon: 'clock', tone: 'emerald' },
  socVeikla: { title: 'Soc. veiklos langas', sub: 'Socialinės veiklos valandos', parent: 'pagrindinis', view: SocVeiklosLangas, icon: 'heart', tone: 'rose' },
  socVeiklosForma: { title: 'Soc. veiklos forma', sub: 'Socialinės veiklos duomenys', parent: 'socVeikla', view: SocVeiklosForma, roles: ['Mokinys', 'Mokytojas'], icon: 'heart', tone: 'rose' },
  namuDarbai: { title: 'Namų darbų langas', sub: 'Užduotys ir jų terminai', parent: 'pagrindinis', view: NamuDarbuLangas, icon: 'book', tone: 'orange' },
  namuDarbuForma: { title: 'Namų darbų forma', sub: 'Namų darbų užduoties duomenys', parent: 'namuDarbai', view: NamuDarbuForma, roles: ['Mokytojas'], icon: 'book', tone: 'orange' },
  slaptazodis: { title: 'Slaptažodžio keitimo forma', sub: 'Slaptažodžio keitimas el. paštu', parent: 'pagrindinis', view: SlaptazodzioKeitimoForma, viesas: true, icon: 'key', tone: 'slate' },
  naujasSlaptazodis: { title: 'Naujo slaptažodžio forma', sub: 'Naujo slaptažodžio nustatymas', parent: 'slaptazodis', view: NaujoSlaptazodzioForma, viesas: true, icon: 'lock', tone: 'slate' },
}

function parseHash() {
  const [id, ...likutis] = window.location.hash.slice(1).split('/')
  const param = likutis.join('/')
  return { id: SCREENS[id] ? id : 'pagrindinis', param: param ? decodeURIComponent(param) : null }
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [user, setUser] = useState(undefined) // undefined – dar tikrinama sesija, null – neprisijungęs
  const [konst, setKonst] = useState(null)
  const [toast, setToast] = useState(null)
  const [dialog, setDialog] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    api('GET', '/konstantos').then(setKonst).catch(() => setKonst(false))
    api('GET', '/as').then((r) => setUser(r.naudotojas)).catch(() => setUser(null))
  }, [])

  const go = (id, param) => {
    window.location.hash = param != null ? `${id}/${encodeURIComponent(param)}` : id
  }
  const notify = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }
  const confirm = (text, onYes) => setDialog({ text, onYes })
  const login = (u) => {
    setUser(u)
    api('GET', '/konstantos').then(setKonst)
    go('pagrindinis')
  }
  const logout = async () => {
    await api('POST', '/atsijungimas').catch(() => {})
    setUser(null)
    go('prisijungimas')
  }

  const overlays = (
    <>
      {dialog && (
        <ConfirmDialog
          text={dialog.text}
          onYes={async () => {
            setDialog(null)
            try {
              await dialog.onYes()
            } catch (e) {
              notify(e.message)
            }
          }}
          onNo={() => {
            setDialog(null)
            notify('Trynimas atšauktas')
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <span className="toast-icon"><Icon name="check" size={14} /></span>
          {toast}
        </div>
      )}
    </>
  )

  if (konst === false) return <div className="card empty-state"><Icon name="alert" size={28} /><p>Serveris nepasiekiamas. Paleiskite serverį ir perkraukite puslapį.</p></div>
  if (user === undefined || !konst) return null

  const props = { user, go, param: route.param, notify, confirm, konst }

  // Neprisijungus rodomas Prisijungimo langas arba slaptažodžio keitimo formos
  if (!user) {
    const screen = SCREENS[route.id]
    if (!screen.viesas || route.id === 'prisijungimas') {
      return (
        <>
          <PrisijungimoLangas login={login} go={go} />
          {overlays}
        </>
      )
    }
    const View = screen.view
    return (
      <div className="app">
        <main className="content">
          <div className="page-head">
            <button className="back-link" onClick={() => go('prisijungimas')}><Icon name="back" size={16} /> Prisijungimo langas</button>
            <div className="page-title">
              <span className={`page-icon tone-${screen.tone}`}><Icon name={screen.icon} size={24} /></span>
              <div><h1>{screen.title}</h1><p>{screen.sub}</p></div>
            </div>
          </div>
          <View {...props} />
        </main>
        {overlays}
      </div>
    )
  }

  const routeId = route.id === 'prisijungimas' ? 'pagrindinis' : route.id
  const screen = SCREENS[routeId]
  const allowed = !screen.roles || screen.roles.includes(user.tipas)
  const View = screen.view

  const crumbs = []
  for (let cur = routeId; cur; cur = SCREENS[cur].parent) crumbs.unshift(cur)

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => go('pagrindinis')}>
            <span className="brand-logo"><Icon name="school" size={20} /></span>
            <span className="brand-text">
              <strong>Elektroninis dienynas</strong>
              <small>Mokyklos informacinė sistema</small>
            </span>
          </button>
          <div className="user-chip">
            <Avatar user={user} />
            <span className="user-meta">
              <strong>{fullName(user)}</strong>
              <small>{user.tipas}</small>
            </span>
            <button className="icon-btn" onClick={logout} title="Atsijungti" aria-label="Atsijungti">
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </header>

      <nav className="crumbs" aria-label="Kelias">
        <div className="crumbs-inner">
          {crumbs.map((id, i) => (
            <span key={id} className="crumb">
              {i > 0 && <Icon name="chevron" size={14} className="crumb-sep" />}
              {i < crumbs.length - 1 ? <button className="crumb-link" onClick={() => go(id)}>{SCREENS[id].title}</button> : <span className="crumb-current">{SCREENS[id].title}</span>}
            </span>
          ))}
        </div>
      </nav>

      <main className="content" key={routeId + (route.param ?? '')}>
        {routeId !== 'pagrindinis' && (
          <div className="page-head">
            {screen.parent && (
              <button className="back-link" onClick={() => go(screen.parent)}>
                <Icon name="back" size={16} /> {SCREENS[screen.parent].title}
              </button>
            )}
            <div className="page-title">
              <span className={`page-icon tone-${screen.tone}`}><Icon name={screen.icon} size={24} /></span>
              <div>
                <h1>{screen.title}</h1>
                {screen.sub && <p>{screen.sub}</p>}
              </div>
            </div>
          </div>
        )}
        {allowed ? (
          <View {...props} />
        ) : (
          <div className="card empty-state">
            <Icon name="lock" size={28} />
            <p>Neturite teisių šiam langui.</p>
            <button className="btn" onClick={() => go('pagrindinis')}>Į pagrindinį langą</button>
          </div>
        )}
      </main>
      {overlays}
    </div>
  )
}
