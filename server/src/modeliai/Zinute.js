import { uzklausa, viena, siandien } from '../db.js'

// fk_Naudotojasid – siuntėjas, fk_Naudotojasid1 – gavėjas.
const SELECT = `
  SELECT z."id", z."tema", z."turinys" AS "tekstas", z."sukūrimoData" AS "data",
         s."id" AS "nuoId", s."vardas" AS "nuoVardas", s."pavardė" AS "nuoPavarde", s."elektroninisPaštas" AS "nuo",
         g."id" AS "kamId", g."vardas" AS "kamVardas", g."pavardė" AS "kamPavarde", g."elektroninisPaštas" AS "kam"
  FROM "Žinutė" z JOIN "Naudotojas" s ON s."id" = z."fk_Naudotojasid" JOIN "Naudotojas" g ON g."id" = z."fk_Naudotojasid1"`

export const Zinute = {
  gautos: (id) => uzklausa(`${SELECT} WHERE z."fk_Naudotojasid1" = $1 ORDER BY z."sukūrimoData" DESC, z."id" DESC`, [id]),
  issiustos: (id) => uzklausa(`${SELECT} WHERE z."fk_Naudotojasid" = $1 ORDER BY z."sukūrimoData" DESC, z."id" DESC`, [id]),
  rastiPagalId: (id) => viena(`${SELECT} WHERE z."id" = $1`, [id]),
  gautuKiekis: (id) => viena(`SELECT count(*)::int AS "n" FROM "Žinutė" WHERE "fk_Naudotojasid1" = $1`, [id]).then((r) => r.n),
  sukurti: (d) =>
    viena(
      `INSERT INTO "Žinutė" ("tema", "turinys", "sukūrimoData", "fk_Naudotojasid", "fk_Naudotojasid1") VALUES ($1, $2, $3, $4, $5) RETURNING "id"`,
      [d.tema, d.tekstas, siandien(), d.nuoId, d.kamId],
    ),
  trintiNaudotojo: (id, k) => uzklausa(`DELETE FROM "Žinutė" WHERE "fk_Naudotojasid" = $1 OR "fk_Naudotojasid1" = $1`, [id], k),
}
