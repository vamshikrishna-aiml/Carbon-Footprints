import { Router } from 'express'
import { getCarbonIntensity } from '../services/electricityMaps.js'

const router = Router()

router.get('/:region', async (req, res, next) => {
  try {
    const data = await getCarbonIntensity(req.params.region)
    res.json(data)
  } catch (error) {
    next(error)
  }
})

export default router
