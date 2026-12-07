import express from 'express'
import cookieParser from 'cookie-parser'
import marsrutai from './marsrutai.js'
import { Klaida } from './pagalba.js'

export const app = express()
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use('/api', marsrutai)

// Klaidos naudotojui grąžinamos kaip { klaida }, kad langas galėtų parodyti klaidos pranešimą.
app.use((err, req, res, next) => {
  if (err instanceof Klaida) return res.status(err.statusas).json({ klaida: err.message })
  console.error(err)
  res.status(500).json({ klaida: 'Serverio klaida' })
})
