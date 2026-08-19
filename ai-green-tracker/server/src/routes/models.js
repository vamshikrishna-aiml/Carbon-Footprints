import { Router } from 'express'
import { getAvailableModels } from '../services/estimationEngine.js'

const router = Router()

router.get('/', (req, res) => {
  res.json(getAvailableModels())
})

export default router
