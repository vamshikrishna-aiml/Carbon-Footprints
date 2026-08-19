import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import { initDatabase } from './db/database.js'
import estimateRoutes from './routes/estimate.js'
import historyRoutes from './routes/history.js'
import carbonIntensityRoutes from './routes/carbonIntensity.js'
import modelsRoutes from './routes/models.js'
import gpusRoutes from './routes/gpus.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(helmet())
app.use(cors())
app.use(morgan('dev'))
app.use(express.json())

initDatabase()

app.use('/api/estimate', estimateRoutes)
app.use('/api/history', historyRoutes)
app.use('/api/carbon-intensity', carbonIntensityRoutes)
app.use('/api/models', modelsRoutes)
app.use('/api/gpus', gpusRoutes)

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
