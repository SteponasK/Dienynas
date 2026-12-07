import { app } from './app.js'
import { config } from './config.js'
import { paleistiUzduotis } from './uzduotys.js'
import { arTuscia, atstatyti } from '../sql/atstatyti.js'

// Pirmą kartą paleidus su tuščia duomenų baze, sukuriamos lentelės ir testiniai duomenys.
if (await arTuscia()) {
  await atstatyti()
  console.log('Duomenų bazė paruošta su testiniais duomenimis')
}
paleistiUzduotis()
app.listen(config.port, () => console.log(`Elektroninio dienyno serveris: http://localhost:${config.port}`))
