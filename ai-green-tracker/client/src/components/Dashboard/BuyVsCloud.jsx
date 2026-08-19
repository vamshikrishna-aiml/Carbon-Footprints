import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Server, Cloud, ShieldCheck } from 'lucide-react'

export default function BuyVsCloud({ buyVsCloud }) {
  if (!buyVsCloud) return null

  const { recommendation, reasoning, ownership, cloud, comparison } = buyVsCloud

  const chartData = [
    {
      name: 'Own GPU',
      'Annual Cost': ownership.annualCost
    },
    ...cloud.map(c => ({
      name: `${c.providerId} On-Demand`,
      'Annual Cost': c.pricing.onDemand.annual
    })),
    ...cloud.map(c => ({
      name: `${c.providerId} Reserved`,
      'Annual Cost': c.pricing.reserved1yr.annual
    }))
  ].sort((a, b) => a['Annual Cost'] - b['Annual Cost'])

  const recColors = {
    BUY: { bg: 'rgba(168, 85, 247, 0.1)', border: 'var(--accent-purple)', icon: Server },
    CLOUD_ON_DEMAND: { bg: 'rgba(59, 130, 246, 0.1)', border: 'var(--accent-blue)', icon: Cloud },
    CLOUD_RESERVED: { bg: 'rgba(34, 197, 94, 0.1)', border: 'var(--accent-green)', icon: ShieldCheck }
  }

  const recStyle = recColors[recommendation] || recColors.CLOUD_RESERVED
  const RecIcon = recStyle.icon

  return (
    <div className="buyvscloud-card">
      <h3 className="bvc-title">
        <Server size={18} />
        Buy GPU vs. Cloud — TCO Analysis
      </h3>

      <div className="bvc-recommendation" style={{ background: recStyle.bg, borderColor: recStyle.border }}>
        <RecIcon size={20} style={{ color: recStyle.border }} />
        <div>
          <strong>{recommendation === 'BUY' ? 'Buy Your Own GPU' : recommendation === 'CLOUD_ON_DEMAND' ? 'Use Cloud (On-Demand)' : 'Use Cloud (Reserved Instances)'}</strong>
          <p>{reasoning}</p>
        </div>
      </div>

      <div className="bvc-grid">
        <div className="bvc-section">
          <h4><Server size={14} /> Own GPU (On-Premise)</h4>
          <div className="bvc-stats">
            <div className="bvc-stat">
              <span>Upfront Cost</span>
              <strong>${ownership.upfrontCost.toLocaleString()}</strong>
            </div>
            <div className="bvc-stat">
              <span>Annual Cost</span>
              <strong>${ownership.annualCost.toLocaleString()}/yr</strong>
            </div>
            <div className="bvc-stat">
              <span>Daily Cost</span>
              <strong>${ownership.dailyCost}/day</strong>
            </div>
            <div className="bvc-stat">
              <span>Lifespan</span>
              <strong>{ownership.lifespanYears} years</strong>
            </div>
          </div>
          <div className="bvc-breakdown">
            <div className="bvc-breakdown-item">
              <span>Depreciation</span><span>${ownership.breakdown.depreciation.toLocaleString()}/yr</span>
            </div>
            <div className="bvc-breakdown-item">
              <span>Electricity</span><span>${ownership.breakdown.electricity.toLocaleString()}/yr</span>
            </div>
            <div className="bvc-breakdown-item">
              <span>Maintenance</span><span>${ownership.breakdown.maintenance.toLocaleString()}/yr</span>
            </div>
            <div className="bvc-breakdown-item">
              <span>Staff (prorated)</span><span>${ownership.breakdown.staffing.toLocaleString()}/yr</span>
            </div>
            <div className="bvc-breakdown-item">
              <span>Datacenter space</span><span>${ownership.breakdown.space.toLocaleString()}/yr</span>
            </div>
          </div>
        </div>

        <div className="bvc-section">
          <h4><Cloud size={14} /> Cloud Providers</h4>
          <div className="bvc-providers">
            {cloud.map(c => (
              <div key={c.providerId} className="bvc-provider">
                <div className="provider-header">
                  <strong>{c.provider}</strong>
                  <span className="instance-type">{c.instanceType}</span>
                </div>
                <div className="provider-prices">
                  <div className="price-row">
                    <span>On-Demand</span>
                    <span>${c.pricing.onDemand.hourly}/hr <span className="dim">(${c.pricing.onDemand.daily}/day)</span></span>
                  </div>
                  <div className="price-row best">
                    <span>Reserved 1yr <span className="savings-tag">-{c.pricing.reserved1yr.savings}%</span></span>
                    <span>${c.pricing.reserved1yr.daily}/day</span>
                  </div>
                  <div className="price-row">
                    <span>Reserved 3yr <span className="savings-tag">-{c.pricing.reserved3yr.savings}%</span></span>
                    <span>${c.pricing.reserved3yr.daily}/day</span>
                  </div>
                  <div className="price-row">
                    <span>Spot <span className="savings-tag">-{c.pricing.spot.savings}%</span></span>
                    <span>${c.pricing.spot.daily}/day <span className="dim">(interruptible)</span></span>
                  </div>
                </div>
                {c.breakEvenMonths && (
                  <div className="break-even">
                    Break-even vs. buying: ~{c.breakEvenMonths} months
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bvc-chart">
        <h4>Annual Cost Comparison</h4>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} angle={-15} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(value) => `$${value.toLocaleString()}`}
              contentStyle={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text-primary)'
              }}
            />
            <Bar dataKey="Annual Cost" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <style>{`
        .buyvscloud-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .bvc-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
          color: var(--accent-purple);
        }
        .bvc-recommendation {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          border-radius: var(--radius-sm);
          border: 1px solid;
          margin-bottom: 20px;
        }
        .bvc-recommendation strong {
          display: block;
          font-size: 14px;
          margin-bottom: 4px;
        }
        .bvc-recommendation p {
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.5;
        }
        .bvc-grid {
          display: grid;
          grid-template-columns: 1fr 1.5fr;
          gap: 20px;
          margin-bottom: 20px;
        }
        .bvc-section h4 {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid var(--border);
        }
        .bvc-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 14px;
        }
        .bvc-stat {
          background: var(--bg-tertiary);
          padding: 10px;
          border-radius: 6px;
        }
        .bvc-stat span {
          display: block;
          font-size: 11px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }
        .bvc-stat strong {
          font-size: 14px;
          color: var(--text-primary);
        }
        .bvc-breakdown {
          font-size: 12px;
        }
        .bvc-breakdown-item {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px solid var(--border);
          color: var(--text-secondary);
        }
        .bvc-providers {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .bvc-provider {
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
          padding: 12px;
        }
        .provider-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .provider-header strong {
          font-size: 13px;
        }
        .instance-type {
          font-size: 11px;
          color: var(--text-muted);
          background: var(--bg-secondary);
          padding: 2px 6px;
          border-radius: 4px;
        }
        .provider-prices {
          font-size: 12px;
        }
        .price-row {
          display: flex;
          justify-content: space-between;
          padding: 4px 0;
          color: var(--text-secondary);
        }
        .price-row.best {
          color: var(--accent-green);
          font-weight: 500;
        }
        .savings-tag {
          font-size: 10px;
          background: rgba(34, 197, 94, 0.15);
          color: var(--accent-green);
          padding: 1px 4px;
          border-radius: 3px;
          margin-left: 4px;
        }
        .dim {
          color: var(--text-muted);
          font-size: 11px;
        }
        .break-even {
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid var(--border);
          font-size: 11px;
          color: var(--accent-amber);
        }
        .bvc-chart h4 {
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }
        @media (max-width: 768px) {
          .bvc-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
