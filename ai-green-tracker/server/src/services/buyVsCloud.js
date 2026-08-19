import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const gpuOwnership = require('../data/gpuOwnership.json')
const cloudProviders = require('../data/cloudProviders.json')
const gpuSpecs = require('../data/gpuSpecs.json')
const regionData = require('../data/regionData.json')

export function analyzeBuyVsCloud(inputs) {
  const { gpu, region, hoursPerDay } = inputs
  const ownership = gpuOwnership[gpu]
  const gpuSpec = gpuSpecs[gpu]
  const regionInfo = regionData[region]

  if (!ownership || !gpuSpec) {
    throw new Error(`No ownership data for GPU: ${gpu}`)
  }

  const daysPerYear = 365
  const hoursPerYear = hoursPerDay * daysPerYear
  const electricityRate = regionInfo?.electricityRate || 0.10

  // --- BUY (On-Premise) Costs ---
  const totalUpfrontCost = ownership.purchasePrice + ownership.serverChassisCost + ownership.networkingCost
  const annualDepreciation = totalUpfrontCost / ownership.lifespanYears
  const annualMaintenance = ownership.maintenanceCostPerYear
  const annualElectricity = (gpuSpec.tdpWatts * ownership.coolingOverhead * hoursPerYear * electricityRate) / 1000
  const annualStaffCost = 2000 // prorated IT staff per GPU
  const annualColocOrSpace = 1500 // datacenter space/rack rental

  const annualOwnCost = annualDepreciation + annualMaintenance + annualElectricity + annualStaffCost + annualColocOrSpace
  const totalOwnCostOverLifespan = annualOwnCost * ownership.lifespanYears
  const dailyOwnCost = annualOwnCost / daysPerYear

  // --- CLOUD Costs (per provider) ---
  const cloudAnalysis = Object.entries(cloudProviders).map(([providerId, provider]) => {
    const instance = provider.instances[gpu]
    if (!instance) return null

    const onDemandDaily = instance.perGpuHourly * hoursPerDay
    const onDemandAnnual = onDemandDaily * daysPerYear

    const reserved1yrDaily = onDemandDaily * (1 - provider.reservedDiscount1yr)
    const reserved1yrAnnual = reserved1yrDaily * daysPerYear

    const reserved3yrDaily = onDemandDaily * (1 - provider.reservedDiscount3yr)
    const reserved3yrAnnual = reserved3yrDaily * daysPerYear

    const spotDaily = onDemandDaily * (1 - provider.spotDiscount)
    const spotAnnual = spotDaily * daysPerYear

    // Break-even: months until buying is cheaper than on-demand cloud
    const monthlyCloudOnDemand = onDemandAnnual / 12
    const monthlyOwnCost = annualOwnCost / 12
    const upfrontRecoveryMonths = totalUpfrontCost / (monthlyCloudOnDemand - monthlyOwnCost + annualDepreciation / 12)
    const breakEvenMonths = Math.max(0, Math.round(totalUpfrontCost / (monthlyCloudOnDemand - (annualMaintenance + annualElectricity + annualStaffCost + annualColocOrSpace) / 12)))

    return {
      provider: provider.name,
      providerId,
      instanceType: instance.instanceType,
      pricing: {
        onDemand: { daily: round(onDemandDaily), annual: round(onDemandAnnual), hourly: round(instance.perGpuHourly) },
        reserved1yr: { daily: round(reserved1yrDaily), annual: round(reserved1yrAnnual), savings: Math.round(provider.reservedDiscount1yr * 100) },
        reserved3yr: { daily: round(reserved3yrDaily), annual: round(reserved3yrAnnual), savings: Math.round(provider.reservedDiscount3yr * 100) },
        spot: { daily: round(spotDaily), annual: round(spotAnnual), savings: Math.round(provider.spotDiscount * 100), note: 'May be interrupted' }
      },
      breakEvenMonths: breakEvenMonths > 0 && breakEvenMonths < 120 ? breakEvenMonths : null
    }
  }).filter(Boolean)

  // --- Recommendation Logic ---
  const cheapestCloud = cloudAnalysis.reduce((best, curr) =>
    curr.pricing.reserved3yr.annual < (best?.pricing.reserved3yr.annual || Infinity) ? curr : best
  , null)

  const utilizationThreshold = hoursPerDay / 24
  let recommendation
  let reasoning

  if (utilizationThreshold >= 0.7 && hoursPerDay >= 16) {
    // High utilization — buying likely cheaper
    const yearlySavings = cheapestCloud.pricing.reserved1yr.annual - annualOwnCost
    if (yearlySavings > 0) {
      recommendation = 'BUY'
      reasoning = `With ${hoursPerDay}h/day usage (${Math.round(utilizationThreshold * 100)}% utilization), owning the GPU saves ~$${round(yearlySavings)}/year vs. cheapest cloud (${cheapestCloud.provider} reserved). Break-even in ~${cheapestCloud.breakEvenMonths || 'N/A'} months.`
    } else {
      recommendation = 'CLOUD_RESERVED'
      reasoning = `Despite high utilization, ${cheapestCloud.provider} 3-year reserved ($${round(cheapestCloud.pricing.reserved3yr.annual)}/yr) is still cheaper than owning ($${round(annualOwnCost)}/yr) due to maintenance and infrastructure costs.`
    }
  } else if (utilizationThreshold <= 0.3 || hoursPerDay <= 6) {
    // Low utilization — cloud is cheaper
    recommendation = 'CLOUD_ON_DEMAND'
    reasoning = `With only ${hoursPerDay}h/day usage, on-demand cloud is most cost-effective. No upfront investment needed. Consider spot instances for ${Math.round((cheapestCloud?.pricing?.spot?.savings || 60))}% additional savings if workload is fault-tolerant.`
  } else {
    // Medium utilization — reserved instances win
    recommendation = 'CLOUD_RESERVED'
    reasoning = `At ${hoursPerDay}h/day, cloud reserved instances offer the best balance. ${cheapestCloud.provider} 1-year reserved saves ${cheapestCloud.pricing.reserved1yr.savings}% vs. on-demand without the risk of hardware ownership.`
  }

  return {
    recommendation,
    reasoning,
    ownership: {
      upfrontCost: round(totalUpfrontCost),
      annualCost: round(annualOwnCost),
      dailyCost: round(dailyOwnCost),
      lifespanYears: ownership.lifespanYears,
      breakdown: {
        depreciation: round(annualDepreciation),
        maintenance: round(annualMaintenance),
        electricity: round(annualElectricity),
        staffing: annualStaffCost,
        space: annualColocOrSpace
      }
    },
    cloud: cloudAnalysis,
    comparison: {
      cheapestCloudProvider: cheapestCloud?.provider,
      cheapestCloudAnnual: cheapestCloud?.pricing.reserved3yr.annual,
      ownAnnual: round(annualOwnCost),
      annualDifference: round((cheapestCloud?.pricing.reserved3yr.annual || 0) - annualOwnCost),
      utilizationPercent: Math.round(utilizationThreshold * 100)
    }
  }
}

function round(value) {
  return Math.round(value * 100) / 100
}
