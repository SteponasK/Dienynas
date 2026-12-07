# Elektroninis dienynas

Mokyklos elektroninio dienyno informacinė sistema (KTU P170B114 „Informacinių sistemų pagrindai“). Realizuota PERN technologijomis: PostgreSQL, Express, React, Node.js.

## Paleidimas

Reikia [Node.js 20+](https://nodejs.org) ir [Docker](https://www.docker.com/products/docker-desktop/).

```bash
docker compose up -d
```

```bash
npm install
```

```bash
npm run dev
```

- Sistema: http://localhost:5173
- El. pašto serveris (gauti laiškai): http://localhost:8026

Arba vienu veiksmu: `./start.sh` (Linux, macOS) arba `start.bat` (Windows).

Pirmą kartą paleidus, serveris pats sukuria lenteles ir įrašo testinius duomenis. Atstatyti testinius duomenis: `npm run db:reset`.

Be Docker galima naudoti savo PostgreSQL ir SMTP serverį – adresai nurodomi aplinkos kintamaisiais `DATABASE_URL`, `SMTP_HOST`, `SMTP_PORT` (žr. `server/src/config.js`).

## Testinės paskyros

Visų paskyrų slaptažodis: `demo`.

| El. paštas | Rolė |
|---|---|
| admin@mokykla.lt | Administratorius |
| jonas@mokykla.lt | Mokytojas (7a klasės vadovas; Matematika, Fizika) |
| laura@mokykla.lt | Mokytoja (Lietuvių k., Anglų k., Istorija) |
| ona@mokykla.lt | Mokinė (7a) |
| rasa@mokykla.lt | Globėja (Onos mama) |

## Architektūra

Kodas suskirstytas taip pat, kaip ataskaitos sistemos architektūros diagramoje (MVC): keturios posistemės su valdikliais ir langais bei atskiras modelių paketas.

| Diagramoje | Kode |
|---|---|
| Naudotojų posistemė: Naudotojų, Pašto, Tvarkaraščio valdikliai | `server/src/posistemes/naudotoju/` |
| Mokinių posistemė: Soc. veiklos valdiklis | `server/src/posistemes/mokiniu/` |
| Mokytojų posistemė: Namų darbų, Pažymių valdikliai | `server/src/posistemes/mokytoju/` |
| Sistemos valdymo posistemė: Pamokos valdiklis | `server/src/posistemes/sistemosValdymo/` |
| Posistemių langai ir formos («boundary») | `client/src/posistemes/<posistemė>/langai/` |
| Modeliai («entity») ir išvardijimai | `server/src/modeliai/` |
| Duomenų bazės schema | `server/sql/schema.sql` |
| Išorinis aktorius „El. pašto serveris“ | `server/src/pastoServeris.js` (SMTP) |
| Išorinis aktorius „Plagiato tikrinimo sistema“ | `server/src/plagiatoSistema.js` |

Užklausos kelias: langas → `client/src/api.js` → `server/src/marsrutai.js` → valdiklis → modelis → PostgreSQL. Formų patikrą atlieka valdikliai (kaip sekų diagramose), o langas tik parodo sistemos grąžintą pranešimą arba klaidos pranešimą.

## Panaudojimo atvejai

| PA | Rolė | Kaip parodyti |
|---|---|---|
| Prisijungti | visi | Prisijungimo langas; blogi duomenys → klaidos pranešimas |
| Peržiūrėti paštą / žinutes, siųsti žinutes | visi | El. paštas → „Naujas laiškas“; neegzistuojantis adresatas → klaida; laiškas matomas ir el. pašto serveryje |
| Keisti slaptažodį paštu | visi | Keisti slaptažodį → Siųsti nuorodą → nuoroda iš laiško (http://localhost:8026) → naujas slaptažodis |
| Peržiūrėti tvarkaraštį / pažymius / soc. veiklas / namų darbus | visi | Pagrindinio lango plytelės; mokinys ir globėjas mato tik savo duomenis |
| Kurti / redaguoti / trinti pažymį | mokytojas | Pažymiai → „Įrašyti pažymį“ / Redaguoti / Šalinti; antras to paties dalyko pažymys per savaitę → klaida |
| Patvirtinti soc. veiklą | mokytojas (klasės vadovas) | Soc. veikla → Peržiūrėti / tvirtinti → Patvirtinti arba Atmesti |
| Kurti / redaguoti / trinti namų darbus | mokytojas | Namų darbai → „Nauji namų darbai“ / Redaguoti / Šalinti |
| Namų darbų plagiato tikrinimas | mokytojas | Namų darbai → Redaguoti → Įkelti darbus (.txt) → Tikrinti plagiatą |
| Kurti / redaguoti / trinti soc. veiklą | mokinys | Soc. veikla → „Nauja soc. veikla“ / Redaguoti / Šalinti |
| Registruoti / redaguoti / trinti naudotoją | administratorius | Naudotojai; laikinas slaptažodis išsiunčiamas el. paštu |
| Kurti / redaguoti / trinti pamoką | administratorius | Tvarkaraštis → „Nauja pamoka“ arba paspausti pamoką |
| Generuoti tvarkaraštį | administratorius | Tvarkaraštis → Generuoti tvarkaraštį |
| Pranešti apie pažymius, soc. veiklos priminimų siuntimas | administratorius, automatiškai | Pagrindinis langas → „Pranešimai el. paštu“; taip pat vykdoma pagal grafiką (`server/src/uzduotys.js`) |

## Testai

```bash
npm test
```
