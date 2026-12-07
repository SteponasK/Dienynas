# Scenarijai su ekrano nuotraukomis

Kiekvienos rolės panaudojimo atvejai žingsnis po žingsnio. Tinka ir kaip testavimo gidas: prie kiekvieno žingsnio nurodyta, ką sistema turi parodyti.

Prieš pradedant: paleisk sistemą ([paleidimas.md](paleidimas.md)) ir atidaryk du langus – sistemą http://localhost:47110 ir el. pašto serverį http://localhost:47112. Visų testinių paskyrų slaptažodis – `demo`. Pradinius duomenis grąžina `docker compose exec serveris npm run db:reset`.

Turinys: [Prisijungimas](#1-prisijungimas) · [Mokytojas](#2-mokytojas) · [Mokinys](#3-mokinys) · [Globėjas](#4-globėjas) · [Administratorius](#5-administratorius) · [Slaptažodžio keitimas paštu](#6-slaptažodžio-keitimas-paštu)

## 1. Prisijungimas

**PA „Prisijungti“.** Prisijungimo lange įvedamas el. paštas ir slaptažodis. Apačioje yra greito prisijungimo mygtukai kiekvienai rolei.

![Prisijungimo langas](img/01-prisijungimo-langas.png)

Įvedus neteisingą slaptažodį, sistema grąžina klaidos pranešimą ir lieka Prisijungimo lange.

![Neteisingi prisijungimo duomenys](img/02-prisijungimo-klaida.png)

## 2. Mokytojas

Paskyra: `jonas@mokykla.lt` (7a klasės vadovas, dėsto matematiką ir fiziką).

Prisijungus atidaromas Pagrindinis langas su mokytojo suvestine ir sistemos dalimis.

![Pagrindinis langas – mokytojas](img/03-pagrindinis-mokytojas.png)

### Pažymiai

**PA „Peržiūrėti pažymius“.** Pažymių lange mokytojas mato savo įrašytus pažymius ir sistemos apskaičiuotus vidurkius.

![Pažymių langas](img/04-pazymiu-langas.png)

**PA „Kurti pažymį“.** „Įrašyti pažymį“ atidaro Pažymių formą. Pateikus neužpildytą formą, sistema grąžina klaidos pranešimą.

![Tuščia pažymių forma](img/05-pazymiu-forma-tuscia.png)

Pasirinkus mokinį, dalyką ir pažymį, pažymys išsaugomas, o mokiniui ir jo globėjams išsiunčiamas laiškas (matomas el. pašto serveryje).

![Pažymys išsaugotas](img/06-pazymys-issaugotas.png)

Bandant tam pačiam mokiniui tą pačią savaitę įrašyti antrą to paties dalyko pažymį, sistema jo neišsaugo.

![Viršytas pažymio limitas per savaitę](img/07-pazymio-limitas.png)

**PA „Trinti pažymį“.** „Šalinti“ atidaro Patvirtinimo langą. „Taip, ištrinti“ pažymį ištrina iš duomenų bazės, „Ne, palikti“ – palieka. Toks pats Patvirtinimo langas naudojamas visuose trynimo PA.

![Patvirtinimo langas](img/08-patvirtinimo-langas.png)

**PA „Redaguoti pažymį“.** „Redaguoti“ atidaro tą pačią formą su esamais duomenimis; galioja tos pačios patikros.

### Socialinė veikla

**PA „Patvirtinti soc. veiklą“.** Soc. veiklos lange klasės vadovas mato savo mokinių veiklas.

![Soc. veiklos langas – mokytojas](img/09-soc-veikla-mokytojas.png)

„Peržiūrėti / tvirtinti“ atidaro individualią veiklą su mygtukais „Patvirtinti“ ir „Atmesti“.

![Soc. veiklos tvirtinimas](img/10-soc-veiklos-tvirtinimas.png)

Paspaudus „Patvirtinti“, statusas pasikeičia į „Patvirtinta“, o valandos įskaičiuojamos mokiniui.

![Soc. veikla patvirtinta](img/11-soc-veikla-patvirtinta.png)

### Namų darbai

**PA „Peržiūrėti / kurti / redaguoti / trinti namų darbus“.** Namų darbų lange rodomos mokytojo užduotys su terminais. „Nauji namų darbai“ atidaro formą; tuščia forma arba dalykas, kurio mokytojas tai klasei nedėsto, grąžina klaidos pranešimą.

![Namų darbų langas](img/12-namu-darbu-langas.png)

**PA „Namų darbų plagiato tikrinimas“.** Redagavimo formoje „Įkelti darbus“ prisega mokinių darbus (.txt failus). „Tikrinti plagiatą“ perduoda juos plagiato tikrinimo sistemai, kuri grąžina kiekvienos darbų poros sutapimą procentais.

![Plagiato tikrinimas](img/13-plagiato-tikrinimas.png)

### Tvarkaraštis ir žinutės

**PA „Peržiūrėti tvarkaraštį“.** Ryškiai pažymėtos paties mokytojo vedamos pamokos.

![Tvarkaraščio langas – mokytojas](img/14-tvarkarastis-mokytojas.png)

**PA „Siųsti žinutes“.** El. paštas → „Naujas laiškas“. Jei gavėjo su tokiu el. paštu sistemoje nėra, grąžinamas klaidos pranešimas.

![Adresatas neegzistuoja](img/15-adresatas-neegzistuoja.png)

**PA „Peržiūrėti paštą“ / „Peržiūrėti žinutes“.** Nurodžius esamą gavėją, žinutė išsaugoma, perduodama el. pašto serveriui ir atsiranda kortelėje „Išsiųsti“.

![El. pašto langas](img/16-el-pasto-langas.png)

## 3. Mokinys

Paskyra: `ona@mokykla.lt` (7a klasė). Mokinys mato tik savo duomenis.

![Pagrindinis langas – mokinys](img/17-pagrindinis-mokinys.png)

**PA „Peržiūrėti soc. veiklas“.** Rodomos mokinio veiklos ir patvirtintų valandų suma iš privalomų 10.

![Soc. veiklos langas – mokinys](img/18-soc-veikla-mokinys.png)

**PA „Kurti soc. veiklą“.** „Nauja soc. veikla“ atidaro formą. Įvedus 0 valandų, sistema grąžina klaidos pranešimą.

![Soc. veiklos formos klaida](img/19-soc-veiklos-forma-klaida.png)

Teisingai užpildyta veikla išsaugoma su statusu „Laukia patvirtinimo“ ir priskiriama klasės vadovui.

![Soc. veikla sukurta](img/20-soc-veikla-sukurta.png)

**PA „Redaguoti soc. veiklą“ / „Trinti soc. veiklą“.** „Redaguoti“ atidaro formą (pakeista veikla vėl laukia patvirtinimo), „Šalinti“ – Patvirtinimo langą.

**PA „Peržiūrėti pažymius“.** Mokinio pažymiai ir kiekvieno dalyko vidurkis.

![Pažymių langas – mokinys](img/21-pazymiai-mokinys.png)

**PA „Peržiūrėti namų darbus“.** Mokinio klasei užduoti namų darbai ir kiek dienų liko iki termino.

![Namų darbų langas – mokinys](img/22-namu-darbai-mokinys.png)

## 4. Globėjas

Paskyra: `rasa@mokykla.lt` (Onos mama). Globėjas mato savo vaikų pažymius, soc. veiklas, namų darbus ir tvarkaraštį, bet nieko nekeičia. Laiškus apie naujus pažymius ir priminimus jis gauna el. paštu.

![Pagrindinis langas – globėjas](img/23-pagrindinis-globejas.png)

## 5. Administratorius

Paskyra: `admin@mokykla.lt`.

Pagrindiniame lange papildomai yra skyrius „Pranešimai el. paštu“: **PA „Pranešti apie pažymius“** ir **PA „Soc. veiklos priminimų siuntimas“** paleidžiami mygtukais (jie vykdomi ir automatiškai pagal grafiką). Išsiųsti laiškai matomi el. pašto serveryje.

![Pagrindinis langas – administratorius](img/24-pagrindinis-administratorius.png)

### Naudotojai

Naudotojų lange rodomi visi naudotojai, juos galima filtruoti pagal tipą.

![Naudotojų langas](img/25-naudotoju-langas.png)

**PA „Registruoti naudotoją“.** „Registruoti naudotoją“ atidaro formą. Mokiniui privaloma klasė, globėjui galima priskirti vaiką. Jau naudojamas el. paštas ar slapyvardis grąžina klaidos pranešimą.

![Naudotojo registravimo forma](img/26-naudotojo-registravimo-forma.png)

Naudotojas įrašomas į duomenų bazę, o laikinas slaptažodis išsiunčiamas jam el. paštu.

![Naudotojas užregistruotas](img/27-naudotojas-uzregistruotas.png)

**PA „Redaguoti naudotoją“ / „Trinti naudotoją“.** „Redaguoti“ atidaro formą su esamais duomenimis. „Šalinti“ atidaro Patvirtinimo langą; savęs ištrinti negalima, o mokytojo, kuris turi pamokų ar klasę, ištrinti neleidžiama (klaidos pranešimas).

### Tvarkaraštis ir pamokos

**PA „Peržiūrėti tvarkaraštį“.** Administratorius gali peržiūrėti visų klasių tvarkaraščius. Paspaudus pamoką, atidaroma Pamokos forma.

![Tvarkaraščio langas – administratorius](img/28-tvarkarastis-administratorius.png)

**PA „Generuoti tvarkaraštį“.** „Generuoti tvarkaraštį“ atidaro formą. Pateikus tuščią formą, grąžinamas klaidos pranešimas.

![Tuščia generavimo forma](img/29-generavimo-forma-tuscia.png)

Nurodoma klasė ir kiekvieno dalyko pamokų skaičius per savaitę.

![Generavimo forma](img/30-generavimo-forma.png)

Sistema sudaro tvarkaraštį: dienoje ne daugiau kaip 7 pamokos, tas pats dalykas per dieną kartojasi ne daugiau kaip vieną kartą, o mokytojas tuo pačiu metu neveda pamokų dviem klasėms (todėl 5a pamokos prasideda vėliau – pirmomis pamokomis mokytojai užimti 7a ir 8c klasėse).

![Sugeneruotas tvarkaraštis](img/31-tvarkarastis-sugeneruotas.png)

**PA „Kurti pamoką“ / „Redaguoti pamoką“ / „Trinti pamoką“.** „Nauja pamoka“ arba paspausta pamoka atidaro Pamokos formą. Jei klasė arba mokytojas tuo laiku jau užimti, sistema grąžina klaidos pranešimą. „Šalinti pamoką“ atidaro Patvirtinimo langą.

![Pamokos forma – laikas užimtas](img/32-pamokos-forma-uzimta.png)

## 6. Slaptažodžio keitimas paštu

**PA „Keisti slaptažodį paštu“.** Prieinama visiems: Prisijungimo lange „Pamiršau slaptažodį“ arba Pagrindiniame lange „Keisti slaptažodį“.

Jei naudotojo su nurodytu el. paštu nėra, sistema iškart grąžina klaidos pranešimą.

![Naudotojas neegzistuoja](img/33-slaptazodis-nera-naudotojo.png)

Jei naudotojas egzistuoja, el. pašto serveriui išsiunčiamas laiškas su slaptažodžio keitimo nuoroda.

![Nuoroda išsiųsta](img/34-slaptazodzio-nuoroda-issiusta.png)

Laiškas matomas el. pašto serveryje (http://localhost:47112). Nuoroda galioja 30 minučių.

![Laiškas el. pašto serveryje](img/35-laiskas-pasto-serveryje.png)

Atidarius nuorodą, pateikiama Naujo slaptažodžio forma. Per trumpas slaptažodis arba nesutampantys laukai grąžina klaidos pranešimą.

![Naujo slaptažodžio forma](img/36-naujo-slaptazodzio-forma.png)

Pateikus formą, naujas slaptažodis išsaugomas ir parodomas sėkmės pranešimas.

![Slaptažodis pakeistas](img/37-slaptazodis-pakeistas.png)

## El. pašto serveris

Visi sistemos išsiųsti laiškai (pranešimai apie pažymius, žinutės, laikini slaptažodžiai, priminimai) matomi el. pašto serverio sąsajoje.

![El. pašto serverio gauti laiškai](img/38-pasto-serverio-laiskai.png)
