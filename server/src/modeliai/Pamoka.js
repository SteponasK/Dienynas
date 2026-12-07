import { uzklausa, viena } from '../db.js'
import { PAMOKOS_TRUKME } from './isvardijimai.js'

export const Pamoka = {
  rasti: (dalykas, grupeId, mokytojasId, k) =>
    viena(`SELECT "id" FROM "Pamoka" WHERE "dalykas" = $1 AND "fk_AkademinėGrupėid" = $2 AND "fk_Mokytojasid" = $3`, [dalykas, grupeId, mokytojasId], k),
  rastiArbaSukurti: async (dalykas, grupeId, mokytojasId, k) =>
    (await Pamoka.rasti(dalykas, grupeId, mokytojasId, k)) ??
    (await viena(
      `INSERT INTO "Pamoka" ("trukmė", "dalykas", "fk_Mokytojasid", "fk_AkademinėGrupėid") VALUES ($1, $2, $3, $4) RETURNING "id"`,
      [PAMOKOS_TRUKME, dalykas, mokytojasId, grupeId],
      k,
    )),
  // Kas dėsto dalyką: pirmiausia ieškoma toje pačioje klasėje, tada kitose.
  dalykoMokytojasId: (dalykas, grupeId, k) =>
    viena(
      `SELECT "fk_Mokytojasid" AS "id" FROM "Pamoka" WHERE "dalykas" = $1 ORDER BY ("fk_AkademinėGrupėid" = $2) DESC, "id" LIMIT 1`,
      [dalykas, grupeId],
      k,
    ).then((r) => r?.id ?? null),
  mokytojoDalykai: (mokytojasId) =>
    uzklausa(`SELECT DISTINCT "dalykas" FROM "Pamoka" WHERE "fk_Mokytojasid" = $1 ORDER BY 1`, [mokytojasId]).then((r) => r.map((x) => x.dalykas)),
  trintiBeSesiju: (k) =>
    uzklausa(`DELETE FROM "Pamoka" p WHERE NOT EXISTS (SELECT 1 FROM "PamokosSesija" s WHERE s."fk_Pamokaid" = p."id")`, [], k),
}
