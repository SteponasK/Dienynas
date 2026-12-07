import cron from 'node-cron'
import { siustiSavaitesPazymius, siustiSocVeiklosPriminimus } from './pranesimai.js'

// Automatinės foninės užduotys.
export function paleistiUzduotis() {
  // Penktadieniais 16:00 – savaitės pažymių suvestinė.
  cron.schedule('0 16 * * 5', () => siustiSavaitesPazymius().catch(console.error))
  // Gegužę ir birželį kiekvieną pirmadienį 8:00 – priminimai apie trūkstamas socialinės veiklos valandas.
  cron.schedule('0 8 * 5,6 1', () => siustiSocVeiklosPriminimus().catch(console.error))
}
