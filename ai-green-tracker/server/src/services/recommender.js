import { createRequire } from 'module'
import { calculateEstimate } from './estimationEngine.js'

const require = createRequire(import.meta.url)
const gpuSpecs = require('../data/gpuSpecs.json')
const modelProfiles = require('../data/modelProfiles.json')
const regionData = require('../data/regionData.json')

export function getRecommendations(currentEstimate, userInputs) {
  const alternatives = []
  const models = Object.keys(modelProfiles)
  const gpus = Object.keys(gpuSpecs)
  const regions = Object.keys(regionData)

  for (const region of regions) {
    for (const model of models) {
      for (const gpu of gpus) {
        if (model === userInputs.model && gpu === userInputs.gpu && region === userInputs.region) {
          continue
        }

        // Skip if model can't handle the workload (too small for large-model tasks)
        const currentCategory = modelProfiles[userInputs.model].category
        const altCategory = modelProfiles[model].category
        if (currentCategory === 'large' && altCategory === 'small') continue

        try {
          const altEstimate = calculateEstimate({
            ...userInputs,
            model,
            gpu,
            region
          })

          const carbonSavings = ((currentEstimate.carbonKg - altEstimate.carbonKg) / currentEstimate.carbonKg) * 100
          const costSavings = ((currentEstimate.costUsd - altEstimate.costUsd) / currentEstimate.costUsd) * 100
          const energySavings = ((currentEstimate.energyKwh - altEstimate.energyKwh) / currentEstimate.energyKwh) * 100

          // Weighted score: 40% carbon, 35% cost, 25% energy
          const score = (carbonSavings * 0.4) + (costSavings * 0.35) + (energySavings * 0.25)

          if (score > 5) {
            alternatives.push({
              region,
              model,
              gpu,
              energyKwh: altEstimate.energyKwh,
              carbonKg: altEstimate.carbonKg,
              costUsd: altEstimate.costUsd,
              savings: {
                energy: Math.round(energySavings),
                carbon: Math.round(carbonSavings),
                cost: Math.round(costSavings)
              },
              score: Math.round(score),
              reasoning: generateReasoning(userInputs, { region, model, gpu }, carbonSavings, costSavings, energySavings)
            })
          }
        } catch (e) {
          // Skip invalid combinations
        }
      }
    }
  }

  alternatives.sort((a, b) => b.score - a.score)

  return alternatives.slice(0, 3).map((alt, index) => ({
    rank: index + 1,
    ...alt
  }))
}

function generateReasoning(current, alt, carbonSavings, costSavings, energySavings) {
  const reasons = []

  if (alt.region !== current.region && carbonSavings > 20) {
    const currentIntensity = regionData[current.region].fallbackCarbonIntensity
    const altIntensity = regionData[alt.region].fallbackCarbonIntensity
    reasons.push(`${alt.region} grid is ${Math.round((1 - altIntensity / currentIntensity) * 100)}% cleaner`)
  }

  if (alt.gpu !== current.gpu && energySavings > 10) {
    reasons.push(`${alt.gpu} is more energy-efficient for this workload`)
  }

  if (alt.model !== current.model) {
    reasons.push(`${alt.model} requires less compute for similar capability`)
  }

  if (costSavings > 15) {
    reasons.push(`${Math.round(costSavings)}% cost reduction`)
  }

  return reasons.join('; ') || 'Better overall efficiency'
}
