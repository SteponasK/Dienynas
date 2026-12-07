import { uzklausa, viena, siandien } from '../db.js'

const SELECT = `
  SELECT pz."id", pz."reikšmė" AS "pazymys", pz."sukūrimoData" AS "data", pz."tipas", pz."fk_Mokinysid" AS "mokinysId",
         pz."fk_Mokytojasid" AS "mokytojasId", p."dalykas", p."id" AS "pamokaId",
         n."vardas" AS "mokinioVardas", n."pavardė" AS "mokinioPavarde"
  FROM "Pažymys" pz
  JOIN "PamokosSesija" s ON s."id" = pz."fk_PamokosSesijaid"
  JOIN "Pamoka" p ON p."id" = s."fk_Pamokaid"
  JOIN "Naudotojas" n ON n."id" = pz."fk_Mokinysid"`

export const Pazymys = {
  visi: () => uzklausa(`${SELECT} ORDER BY pz."sukūrimoData" DESC, pz."id" DESC`),
  mokiniu: (ids) => uzklausa(`${SELECT} WHERE pz."fk_Mokinysid" = ANY($1::int[]) ORDER BY pz."sukūrimoData" DESC, pz."id" DESC`, [ids]),
  mokytojo: (id) => uzklausa(`${SELECT} WHERE p."fk_Mokytojasid" = $1 ORDER BY pz."sukūrimoData" DESC, pz."id" DESC`, [id]),
  rastiPagalId: (id) => viena(`${SELECT} WHERE pz."id" = $1`, [id]),
  // Ar mokinys tą savaitę jau turi šios pamokos (dalyko) pažymį.
  yraTaSavaite: (mokinysId, pamokaId, data, isskyrusId) =>
    viena(
      `SELECT 1 FROM "Pažymys" pz JOIN "PamokosSesija" s ON s."id" = pz."fk_PamokosSesijaid"
       WHERE pz."fk_Mokinysid" = $1 AND s."fk_Pamokaid" = $2 AND date_trunc('week', pz."sukūrimoData") = date_trunc('week', $3::date)
         AND pz."id" <> coalesce($4, 0)`,
      [mokinysId, pamokaId, data, isskyrusId ?? null],
    ).then(Boolean),
  sukurti: (d) =>
    viena(
      `INSERT INTO "Pažymys" ("reikšmė", "sukūrimoData", "tipas", "fk_Mokinysid", "fk_PamokosSesijaid", "fk_Mokytojasid")
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING "id"`,
      [d.pazymys, d.data, d.tipas || null, d.mokinysId, d.sesijaId, d.mokytojasId],
    ),
  atnaujinti: (id, d) =>
    uzklausa(
      `UPDATE "Pažymys" SET "reikšmė" = $2, "sukūrimoData" = $3, "tipas" = $4, "fk_Mokinysid" = $5, "fk_PamokosSesijaid" = $6, "naujinimoData" = $7 WHERE "id" = $1`,
      [id, d.pazymys, d.data, d.tipas || null, d.mokinysId, d.sesijaId, siandien()],
    ),
  trinti: (id) => uzklausa(`DELETE FROM "Pažymys" WHERE "id" = $1`, [id]),
  kiekis: () => viena(`SELECT count(*)::int AS "n" FROM "Pažymys"`).then((r) => r.n),
  savaitesPazymiai: () =>
    uzklausa(`${SELECT} WHERE date_trunc('week', pz."sukūrimoData") = date_trunc('week', current_date) ORDER BY pz."fk_Mokinysid", pz."sukūrimoData"`),
}
