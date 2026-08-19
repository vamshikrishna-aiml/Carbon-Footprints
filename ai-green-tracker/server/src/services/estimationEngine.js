import { createRequire } from 'module'
const require = createRequire(import.meta.url)

const gpuSpecs = require('../data/gpuSpecs.json')
const modelProfiles = require('../data/modelProfiles.json')
const regionData = require('../data/regionData.json')
const cloudPricing = require('../data/cloudPricing.json')

export function calculateEstimate(inputs, carbonIntensityOverride = null) {
  const { model, gpu, region, queriesPerDay, hoursPerDay, batchSize = 32 } = inputs

  const gpuSpec = gpuSpecs[gpu]
  const modelProfile = modelProfiles[model]
  const regionInfo = regionData[region]
  const hourlyRate = cloudPricing[gpu]?.[region] || 3.0

  if (!gpuSpec || !modelProfile || !regionInfo) {
    throw new Error(`Invalid configuration: model=${model}, gpu=${gpu}, region=${region}`)
  }

  const utilization = modelProfile.utilization[gpu] || 0.7
  const pue = regionInfo.pue || 1.2
  const carbonIntensity = carbonIntensityOverride || regionInfo.fallbackCarbonIntensity
  const electricityRate = regionInfo.electricityRate

  // Energy (kWh) = GPU_TDP * utilization * hours * PUE / 1000
  const computeEnergyKwh = (gpuSpec.tdpWatts * utilization * hoursPerDay) / 1000
  const totalEnergyKwh = computeEnergyKwh * pue
  const coolingEnergyKwh = totalEnergyKwh - computeEnergyKwh

  // Carbon (kg CO2) = Energy * carbon_intensity(gCO2/kWh) / 1000
  const carbonKg = (totalEnergyKwh * carbonIntensity) / 1000

  // Cost ($) = GPU hourly rate * hours + energy * electricity rate
  const computeCost = hourlyRate * hoursPerDay
  const energyCost = totalEnergyKwh * electricityRate
  const totalCostUsd = computeCost + energyCost

  // Throughput estimation
  const tokensPerSec = modelProfile.tokensPerSecond[gpu] || 30
  const avgTokensPerQuery = 500
  const maxQueriesPerHour = (tokensPerSec * 3600) / avgTokensPerQuery
  const maxQueriesPerDay = maxQueriesPerHour * hoursPerDay

  return {
    energyKwh: round(totalEnergyKwh),
    carbonKg: round(carbonKg),
    costUsd: round(totalCostUsd),
    breakdown: {
      computeEnergy: round(computeEnergyKwh),
      coolingEnergy: round(coolingEnergyKwh),
      gpuUtilization: round(utilization * 100),
      effectiveTDP: round(gpuSpec.tdpWatts * utilization),
      pue,
      carbonIntensity,
      hourlyRate,
      electricityRate,
      tokensPerSecond: tokensPerSec,
      maxQueriesPerDay: Math.round(maxQueriesPerDay),
      capacityUsage: round((queriesPerDay / maxQueriesPerDay) * 100)
    }
  }
}

export function getAvailableModels() {
  return Object.entries(modelProfiles).map(([key, profile]) => ({
    id: key,
    name: key.replace(/-/g, ' '),
    parameters: profile.parametersBillion,
    category: profile.category
  }))
}

export function getAvailableGpus() {
  return Object.entries(gpuSpecs).map(([key, spec]) => ({
    id: key,
    name: spec.name,
    tdpWatts: spec.tdpWatts,
    memoryGB: spec.memoryGB,
    architecture: spec.architecture
  }))
}

export function getAvailableRegions() {
  return Object.entries(regionData).map(([key, info]) => ({
    id: key,
    name: key,
    country: info.country,
    carbonIntensity: info.fallbackCarbonIntensity
  }))
}

function round(value) {
  return Math.round(value * 100) / 100
}
