import { uzklausa, viena, siandien } from '../db.js'

const SELECT = `
  SELECT nd."id", nd."aprašymas" AS "uzduotis", nd."atlikimoTerminas" AS "terminas", nd."fk_Mokytojasid" AS "mokytojasId",
         p."dalykas", ag."kodas" AS "klase", ag."id" AS "grupeId",
         (SELECT count(*)::int FROM "Priedas" pr WHERE pr."fk_NamųDarbaiid" = nd."id") AS "priedu"
  FROM "NamųDarbai" nd
  JOIN "PamokosSesija" s ON s."id" = nd."fk_PamokosSesijaid"
  JOIN "Pamoka" p ON p."id" = s."fk_Pamokaid"
  JOIN "AkademinėGrupė" ag ON ag."id" = p."fk_AkademinėGrupėid"`

export const NamuDarbai = {
  visi: () => uzklausa(`${SELECT} ORDER BY nd."atlikimoTerminas"`),
  klasiu: (kodai) => uzklausa(`${SELECT} WHERE ag."kodas" = ANY($1::text[]) ORDER BY nd."atlikimoTerminas"`, [kodai]),
  mokytojo: (id) => uzklausa(`${SELECT} WHERE nd."fk_Mokytojasid" = $1 ORDER BY nd."atlikimoTerminas"`, [id]),
  rastiPagalId: (id) => viena(`${SELECT} WHERE nd."id" = $1`, [id]),
  sukurti: (d) =>
    viena(
      `INSERT INTO "NamųDarbai" ("aprašymas", "atlikimoTerminas", "sukūrimoData", "fk_PamokosSesijaid", "fk_Mokytojasid") VALUES ($1, $2, $3, $4, $5) RETURNING "id"`,
      [d.uzduotis, d.terminas, siandien(), d.sesijaId, d.mokytojasId],
    ),
  atnaujinti: (id, d) =>
    uzklausa(`UPDATE "NamųDarbai" SET "aprašymas" = $2, "atlikimoTerminas" = $3, "fk_PamokosSesijaid" = $4 WHERE "id" = $1`, [id, d.uzduotis, d.terminas, d.sesijaId]),
  trinti: (id, k) => uzklausa(`DELETE FROM "NamųDarbai" WHERE "id" = $1`, [id], k),
}
