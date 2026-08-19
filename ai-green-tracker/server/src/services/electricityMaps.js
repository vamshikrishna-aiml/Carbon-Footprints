import axios from 'axios'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const regionData = require('../data/regionData.json')

const cache = new Map()
const CACHE_TTL = 15 * 60 * 1000 // 15 minutes

export async function getCarbonIntensity(region) {
  const regionInfo = regionData[region]
  if (!regionInfo) {
    throw new Error(`Unknown region: ${region}`)
  }

  const apiKey = process.env.ELECTRICITY_MAPS_API_KEY
  if (!apiKey) {
    return {
      carbonIntensity: regionInfo.fallbackCarbonIntensity,
      zone: regionInfo.zone,
      source: 'fallback',
      datetime: new Date().toISOString()
    }
  }

  const cacheKey = regionInfo.zone
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return { ...cached.data, source: 'cache' }
  }

  try {
    const response = await axios.get(
      `https://api.electricitymap.org/v3/carbon-intensity/latest`,
      {
        params: { zone: regionInfo.zone },
        headers: { 'auth-token': apiKey },
        timeout: 5000
      }
    )

    const data = {
      carbonIntensity: response.data.carbonIntensity,
      zone: regionInfo.zone,
      source: 'live',
      datetime: response.data.datetime
    }

    cache.set(cacheKey, { data, timestamp: Date.now() })
    return data
  } catch (error) {
    return {
      carbonIntensity: regionInfo.fallbackCarbonIntensity,
      zone: regionInfo.zone,
      source: 'fallback',
      datetime: new Date().toISOString()
    }
  }
}
