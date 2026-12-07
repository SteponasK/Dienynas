import nodemailer from 'nodemailer'
import { config } from './config.js'

// Išorinis aktorius „El. pašto serveris“: laiškai jam perduodami SMTP protokolu.
const transportas = nodemailer.createTransport({ host: config.smtp.host, port: config.smtp.port, secure: false, ignoreTLS: true })

export async function siustiLaiska({ kam, tema, tekstas, nuo = config.sistemosPastas }) {
  try {
    await transportas.sendMail({ from: nuo, to: kam, subject: tema, text: tekstas })
    return true
  } catch (e) {
    console.error(`Nepavyko išsiųsti laiško (${kam}): ${e.message}`)
    return false
  }
}
