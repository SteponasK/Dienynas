import { uzklausa, viena } from '../db.js'
import { DIENOS, PAMOKOS_TRUKME } from './isvardijimai.js'

// Sesija yra savaitės tvarkaraščio langelis: savaitės dieną nusako stulpelis "data", laiką – "pradžia".
const SELECT = `
  SELECT s."id", p."id" AS "pamokaId", p."dalykas", ag."kodas" AS "klase", ag."id" AS "grupeId", p."fk_Mokytojasid" AS "mokytojasId",
         n."vardas" || ' ' || n."pavardė" AS "mokytojas", extract(isodow FROM s."data")::int - 1 AS "dienosNr",
         to_char(s."pradžia", 'HH24:MI') AS "laikas", s."kabinetas"
  FROM "PamokosSesija" s
  JOIN "Pamoka" p ON p."id" = s."fk_Pamokaid"
  JOIN "AkademinėGrupė" ag ON ag."id" = p."fk_AkademinėGrupėid"
  JOIN "Naudotojas" n ON n."id" = p."fk_Mokytojasid"`
const suDiena = (r) => r && { ...r, diena: DIENOS[r.dienosNr] }

const plius = (laikas, min) => {
  const [h, m] = laikas.split(':').map(Number)
  const t = h * 60 + m + min
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}
// Tvarkaraščio galiojimo pradžios savaitės diena (0 – pirmadienis) paverčiama konkrečia data.
const DATA = `(date_trunc('week', $1::date)::date + $2::int)`

export const PamokosSesija = {
  visos: (k) => uzklausa(`${SELECT} ORDER BY s."data", s."pradžia"`, [], k).then((r) => r.map(suDiena)),
  grupes: (grupeId) => uzklausa(`${SELECT} WHERE ag."id" = $1 ORDER BY s."data", s."pradžia"`, [grupeId]).then((r) => r.map(suDiena)),
  rastiPagalId: (id, k) => viena(`${SELECT} WHERE s."id" = $1`, [id], k).then(suDiena),
  kiekis: () => viena(`SELECT count(*)::int AS "n" FROM "PamokosSesija"`).then((r) => r.n),
  pamokosSesijos: (pamokaId, k) =>
    uzklausa(`SELECT "id", extract(isodow FROM "data")::int - 1 AS "dienosNr" FROM "PamokosSesija" WHERE "fk_Pamokaid" = $1 ORDER BY "data", "pradžia"`, [pamokaId], k),

  sukurti: (d, k) =>
    viena(
      `INSERT INTO "PamokosSesija" ("data", "pradžia", "pabaiga", "kabinetas", "būsena", "fk_Tvarkaraštisid", "fk_Pamokaid")
       VALUES (${DATA}, $3, $4, $5, 1, $6, $7) RETURNING "id"`,
      [d.galiojaNuo, DIENOS.indexOf(d.diena), d.laikas, plius(d.laikas, PAMOKOS_TRUKME), d.kabinetas, d.tvarkarastisId, d.pamokaId],
      k,
    ),
  atnaujinti: (id, d, k) =>
    uzklausa(
      `UPDATE "PamokosSesija" SET "data" = ${DATA}, "pradžia" = $3, "pabaiga" = $4, "kabinetas" = $5, "fk_Tvarkaraštisid" = $6, "fk_Pamokaid" = $7 WHERE "id" = $8`,
      [d.galiojaNuo, DIENOS.indexOf(d.diena), d.laikas, plius(d.laikas, PAMOKOS_TRUKME), d.kabinetas, d.tvarkarastisId, d.pamokaId, id],
      k,
    ),

  // Prieš trinant sesijas, nuo jų priklausantys pažymiai, lankomumas ir namų darbai perkeliami į kitą tos pačios
  // pamokos sesiją; jei tokios nebėra, ištrinami kartu.
  trinti: async (ids, k) => {
    if (!ids.length) return
    for (const lentele of ['Pažymys', 'Lankomumas', 'NamųDarbai']) {
      await uzklausa(
        `UPDATE "${lentele}" t SET "fk_PamokosSesijaid" = nauja."id"
         FROM "PamokosSesija" sena
         JOIN LATERAL (SELECT "id" FROM "PamokosSesija" x WHERE x."fk_Pamokaid" = sena."fk_Pamokaid" AND x."id" <> ALL($1::int[]) ORDER BY x."id" LIMIT 1) nauja ON true
         WHERE sena."id" = t."fk_PamokosSesijaid" AND sena."id" = ANY($1::int[])`,
        [ids],
        k,
      )
    }
    await uzklausa(`DELETE FROM "Priedas" WHERE "fk_NamųDarbaiid" IN (SELECT "id" FROM "NamųDarbai" WHERE "fk_PamokosSesijaid" = ANY($1::int[]))`, [ids], k)
    for (const lentele of ['Pažymys', 'Lankomumas', 'NamųDarbai']) {
      await uzklausa(`DELETE FROM "${lentele}" WHERE "fk_PamokosSesijaid" = ANY($1::int[])`, [ids], k)
    }
    await uzklausa(`DELETE FROM "PamokosSesija" WHERE "id" = ANY($1::int[])`, [ids], k)
  },
}
