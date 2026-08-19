import { Router } from 'express'
import { getHistory, clearHistory } from '../db/database.js'

const router = Router()

router.get('/', (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50)
    const offset = Number(req.query.offset) || 0
    const history = getHistory(limit, offset)
    res.json(history)
  } catch (error) {
    next(error)
  }
})

router.delete('/', (req, res, next) => {
  try {
    clearHistory()
    res.json({ message: 'History cleared' })
  } catch (error) {
    next(error)
  }
})

export default router
