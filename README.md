# Elektroninis dienynas

Mokyklos elektroninio dienyno informacinė sistema (KTU P170B114 „Informacinių sistemų pagrindai“). Realizuota PERN technologijomis: PostgreSQL, Express, React, Node.js.

## Paleidimas

Reikia tik [Docker](https://www.docker.com/products/docker-desktop/). Projekto aplanke (Linux, macOS ar Windows):

```bash
docker compose up --build
```

Tada atidaryk http://localhost:47110. Testinių paskyrų slaptažodis – `demo` (pvz. `admin@mokykla.lt`, `jonas@mokykla.lt`, `ona@mokykla.lt`).

| Kas | Adresas |
|---|---|
| Sistema | http://localhost:47110 |
| Serverio API | http://localhost:47111/api |
| El. pašto serveris (laiškų peržiūra) | http://localhost:47112 |
| El. pašto serveris (SMTP) | `localhost:47113` |
| PostgreSQL | `localhost:47114` |

## Dokumentacija

- [Paleidimas](docs/paleidimas.md) – diegimas, adresai, testinės paskyros, valdymo komandos, dažnos problemos.
- [Sudėtingesnių funkcijų realizacija](docs/funkcijos.md) – architektūra ir kaip veikia prisijungimas, el. paštas, pažymio limitas, tvarkaraščio generavimas, plagiato tikrinimas ir kt.
- [Scenarijai su ekrano nuotraukomis](docs/scenarijai.md) – kiekvienos rolės panaudojimo atvejai žingsnis po žingsnio; tinka ir kaip testavimo gidas.

## Struktūra

| Aplankas | Turinys |
|---|---|
| `client/` | React klientas: langai ir formos pagal posistemes (`src/posistemes/<posistemė>/langai/`) |
| `server/src/posistemes/` | Express valdikliai pagal posistemes |
| `server/src/modeliai/` | Modeliai ir išvardijimai |
| `server/sql/schema.sql` | Duomenų bazės schema |
| `server/test/` | Automatiniai testai |
| `docs/` | Dokumentacija |
