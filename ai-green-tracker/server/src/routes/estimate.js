import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import { calculateEstimate } from '../services/estimationEngine.js'
import { getRecommendations } from '../services/recommender.js'
import { getCarbonIntensity } from '../services/electricityMaps.js'
import { analyzeBuyVsCloud } from '../services/buyVsCloud.js'
import { saveEstimate } from '../db/database.js'

const router = Router()

router.post('/', async (req, res, next) => {
  try {
    const { model, gpu, region, queriesPerDay, hoursPerDay, batchSize } = req.body

    if (!model || !gpu || !region || !queriesPerDay || !hoursPerDay) {
      return res.status(400).json({ error: 'Missing required fields: model, gpu, region, queriesPerDay, hoursPerDay' })
    }

    // Try to get live carbon intensity
    let carbonIntensityOverride = null
    try {
      const liveData = await getCarbonIntensity(region)
      if (liveData.source === 'live') {
        carbonIntensityOverride = liveData.carbonIntensity
      }
    } catch (e) {
      // Use fallback
    }

    const inputs = { model, gpu, region, queriesPerDay: Number(queriesPerDay), hoursPerDay: Number(hoursPerDay), batchSize: Number(batchSize) || 32 }
    const current = calculateEstimate(inputs, carbonIntensityOverride)
    const recommendations = getRecommendations(current, inputs)
    const buyVsCloud = analyzeBuyVsCloud(inputs)

    const id = uuidv4()
    const timestamp = new Date().toISOString()

    saveEstimate(id, inputs, current, recommendations)

    res.json({ id, timestamp, inputs, current, recommendations, buyVsCloud })
  } catch (error) {
    next(error)
  }
})

export default router
