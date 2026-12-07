import { uzklausa } from '../db.js'

// Lankomumo įrašai schemoje numatyti, bet atskiro panaudojimo atvejo jiems nėra.
export const Lankomumas = {
  sesijos: (sesijaId) =>
    uzklausa(`SELECT "id", "būsena" AS "busena", "fk_Mokinysid" AS "mokinysId" FROM "Lankomumas" WHERE "fk_PamokosSesijaid" = $1`, [sesijaId]),
}
