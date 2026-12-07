# Sudėtingesnių funkcijų realizacija

Kaip paleisti sistemą: [paleidimas.md](paleidimas.md). Kaip funkcijos atrodo naršyklėje: [scenarijai.md](scenarijai.md).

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
| Išorinis aktorius „El. pašto serveris“ | `server/src/pastoServeris.js` |
| Išorinis aktorius „Plagiato tikrinimo sistema“ | `server/src/plagiatoSistema.js` |

Užklausos kelias: langas → `client/src/api.js` → `server/src/marsrutai.js` → valdiklis → modelis → PostgreSQL.

## Funkcijos

**Formų patikra.** Kaip sekų diagramose, formą tikrina sistema, ne langas. Langas išsiunčia formą valdikliui, valdiklis ją patikrina (`tikrintiForma` faile `server/src/pagalba.js` ir kiekvieno valdiklio taisyklės) ir grąžina pranešimą arba klaidos pranešimą, kurį langas parodo.

**Prisijungimas ir rolės.** Slaptažodžiai saugomi tik bcrypt maišos pavidalu. Prisijungus serveris išduoda pasirašytą žetoną (JWT) `httpOnly` slapuke, galiojantį 12 val. Naudotojo tipas atskirai nesaugomas: jis nustatomas pagal tai, kurioje rolės lentelėje (`Administratorius`, `Mokytojas`, `Mokinys`, `Globėjas`) yra naudotojo `id`. Teises tikrina serveris kiekvienam maršrutui (`tik('Mokytojas')` faile `marsrutai.js`), todėl apeiti jų per naršyklę negalima. Mokinys mato tik savo, globėjas – tik savo vaikų duomenis.

**El. pašto serveris (išorinis aktorius).** Sistema laiškų pati nepristato, o perduoda juos el. pašto serveriui SMTP protokolu (`nodemailer`, failas `pastoServeris.js`). Lokaliai šį aktorių atitinka Mailpit: jis priima laiškus ir parodo juos adresu http://localhost:47112. Pakeitus `SMTP_HOST` ir `SMTP_PORT`, tas pats kodas siųstų per tikrą pašto serverį.

**Slaptažodžio keitimas paštu.** Pateikus el. paštą, valdiklis patikrina, ar toks naudotojas yra, ir išsiunčia laišką su nuoroda. Nuorodoje yra 30 min. galiojantis pasirašytas žetonas, todėl atskiros lentelės jam nereikia. Atidarius nuorodą, pateikiamas naujas slaptažodis; serveris patikrina žetoną ir išsaugo naują maišą.

**Pažymio limitas per savaitę.** Įrašant pažymį, `PazymiuValdiklis` patikrina, ar mokytojas šį dalyką tai klasei dėsto, ir užklausa `Pazymys.yraTaSavaite` (lygina `date_trunc('week', …)`) tikrina, ar mokinys tą savaitę jau turi šio dalyko pažymį. Jei turi, grąžinamas klaidos pranešimas. Išsaugojus pažymį, laiškas išsiunčiamas mokiniui ir jo globėjams.

**Vidurkių skaičiavimas.** Vidurkius kiekvienam mokiniui ir dalykui apskaičiuoja `PazymiuValdiklis.perziureti`; Pažymių langas juos tik parodo.

**Tvarkaraštis duomenų bazėje.** `Pamoka` yra dalykas, kurį mokytojas dėsto klasei. `PamokosSesija` yra savaitės tvarkaraščio langelis: savaitės dieną nusako stulpelis `data`, laiką – `pradžia`. Pažymiai, lankomumas ir namų darbai susieti su sesija. Trinant ar pergeneruojant sesijas, jie perkeliami į kitą tos pačios pamokos sesiją, kad nedingtų (`PamokosSesija.trinti`).

**Tvarkaraščio generavimas.** Funkcija `sudarytiTvarkarasti` (faile `PamokosValdiklis.js`) eina per darbo dienas ir pamokų laikus. Dienoje įrašoma ne daugiau kaip 7 pamokos, tas pats dalykas per dieną kartojasi ne daugiau kaip vieną kartą, o jei dalyko mokytojas tuo laiku veda pamoką kitai klasei, parenkamas kitas dalykas. Pamokos tolygiai paskirstomos per savaitę. Viskas vykdoma vienoje transakcijoje: jei kas nors nepavyksta, senas tvarkaraštis lieka nepakeistas.

**Soc. veiklos tvirtinimas.** Mokinio sukurta veikla gauna statusą „Laukia patvirtinimo“ ir priskiriama jo klasės vadovui. Tik šis mokytojas gali ją patvirtinti arba atmesti. Pakeista veikla vėl laukia patvirtinimo.

**Automatiniai pranešimai.** `server/src/uzduotys.js` pagal grafiką (`node-cron`) penktadieniais siunčia savaitės pažymių suvestines, o gegužę ir birželį – priminimus mokiniams, nesurinkusiems 10 socialinės veiklos valandų. Administratorius abu siuntimus gali paleisti ir rankiniu būdu Pagrindiniame lange.

**Plagiato tikrinimas (išorinis aktorius).** Mokytojas prie namų darbų įkelia mokinių darbus (.txt), jie saugomi kaip priedai (`Priedas`). Paspaudus „Tikrinti plagiatą“, tekstai perduodami moduliui `plagiatoSistema.js`, kuris kiekvieną darbų porą palygina pagal trijų žodžių sekas (Jaccard panašumas) ir grąžina sutapimą procentais.

**Naudotojo trynimas.** Mokinys ištrinamas kartu su savo pažymiais ir soc. veiklomis. Mokytojo, kuris turi pamokų ar klasę, ištrinti neleidžia išoriniai raktai – grąžinamas klaidos pranešimas.
