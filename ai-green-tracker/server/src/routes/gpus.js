import { Router } from 'express'
import { getAvailableGpus, getAvailableRegions } from '../services/estimationEngine.js'

const router = Router()

router.get('/', (req, res) => {
  res.json({
    gpus: getAvailableGpus(),
    regions: getAvailableRegions()
  })
})

export default router
