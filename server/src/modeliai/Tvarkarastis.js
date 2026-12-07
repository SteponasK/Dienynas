import { viena } from '../db.js'

export const Tvarkarastis = {
  // Kiekviena klasė turi vieną galiojantį tvarkaraštį; jei jo dar nėra, jis sukuriamas.
  grupes: async (grupe, k) =>
    (await viena(`SELECT "id", "galiojaNuo" FROM "Tvarkaraštis" WHERE "fk_AkademinėGrupėid" = $1 ORDER BY "id" LIMIT 1`, [grupe.id], k)) ??
    (await viena(
      `INSERT INTO "Tvarkaraštis" ("pavadinimas", "galiojaNuo", "galiojaIki", "fk_AkademinėGrupėid")
       VALUES ($1, '2026-09-01', '2027-06-20', $2) RETURNING "id", "galiojaNuo"`,
      [`${grupe.kodas} klasės tvarkaraštis`, grupe.id],
      k,
    )),
}
