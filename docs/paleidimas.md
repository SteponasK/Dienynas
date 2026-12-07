# Paleidimas

## Ko reikia

Tik Docker: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, macOS) arba Docker Engine su Compose (Linux). Node.js ir PostgreSQL diegti nereikia.

## Paleisti

1. Parsisiųsk projektą:

```bash
git clone https://github.com/SteponasK/Dienynas.git
```

2. Projekto aplanke paleisk vieną komandą (vienoda Linux, macOS ir Windows):

```bash
docker compose up --build
```

Ji paleidžia duomenų bazę, el. pašto serverį, Express serverį ir React klientą. Pirmą kartą serveris pats sukuria lenteles ir įrašo testinius duomenis. Kai terminale pasirodo eilutė `Elektroninio dienyno serveris`, sistema paruošta.

Tą patį daro `./start.sh` (Linux, macOS) ir dvigubas paspaudimas ant `start.bat` (Windows).

3. Atidaryk http://localhost:47110.

## Adresai

| Kas | Adresas |
|---|---|
| Sistema (React klientas) | http://localhost:47110 |
| Serverio API (Express) | http://localhost:47111/api |
| El. pašto serveris – gautų laiškų peržiūra (Mailpit) | http://localhost:47112 |
| El. pašto serveris – SMTP | `localhost:47113` |
| Duomenų bazė (PostgreSQL) | `localhost:47114`, bazė `dienynas`, naudotojas `dienynas`, slaptažodis `dienynas` |

Prievadai parinkti iš retai naudojamo intervalo, kad nesikirstų su kitomis programomis. Jei kuris nors vis tiek užimtas, pakeisk kairįjį skaičių atitinkamoje `ports` eilutėje faile `docker-compose.yml` (keičiant kliento prievadą, pakeisk ir `KLIENTO_URL`).

## Testinės paskyros

Visų paskyrų slaptažodis: `demo`.

| El. paštas | Rolė |
|---|---|
| admin@mokykla.lt | Administratorius |
| jonas@mokykla.lt | Mokytojas (7a klasės vadovas; Matematika, Fizika) |
| laura@mokykla.lt | Mokytoja (Lietuvių k., Anglų k., Istorija) |
| ona@mokykla.lt | Mokinė (7a) |
| tomas@mokykla.lt | Mokinys (7a) |
| egle@mokykla.lt | Mokinė (8c) |
| rasa@mokykla.lt | Globėja (Onos mama) |

## Valdymas

Sustabdyti: `Ctrl+C` terminale, tada

```bash
docker compose down
```

Duomenys išlieka. Grąžinti pradinius testinius duomenis (sistema turi būti paleista):

```bash
docker compose exec serveris npm run db:reset
```

Prisijungti prie duomenų bazės:

```bash
docker compose exec db psql -U dienynas
```

Paleisti automatinius testus:

```bash
docker compose exec serveris npm test
```

## Dažnos problemos

- **`docker: command not found`** – Docker neįdiegtas arba nepaleistas Docker Desktop.
- **`port is already allocated`** – prievadas užimtas; žr. skyrių „Adresai“.
- **`no space left on device`** – Docker diske baigėsi vieta; atlaisvink ją komanda `docker image prune -a`.
- **Po kodo pakeitimų nesimato naujos versijos** – paleisk iš naujo su `--build`.

## Kūrimas be Docker (nebūtina)

Jei nori keisti kodą ir matyti pakeitimus iškart, duomenų bazę ir paštą paleisk per Docker, o serverį ir klientą – tiesiogiai (reikia Node.js 22+):

```bash
docker compose up -d db pastas
```

```bash
npm install
```

```bash
npm run dev
```

Adresai lieka tie patys. Nustatymai keičiami aplinkos kintamaisiais `PORT`, `DATABASE_URL`, `SMTP_HOST`, `SMTP_PORT`, `KLIENTO_URL`, `JWT_SECRET` (žr. `server/src/config.js`).
