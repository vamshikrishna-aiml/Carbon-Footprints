import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

export default function EnergyBreakdown({ breakdown }) {
  const data = [
    { name: 'GPU Compute', value: breakdown.computeEnergy },
    { name: 'Cooling (PUE)', value: breakdown.coolingEnergy },
    { name: 'Network/Other', value: Math.max(0.01, breakdown.computeEnergy * 0.05) }
  ]

  const COLORS = ['#3b82f6', '#f59e0b', '#a855f7']

  return (
    <div className="chart-card">
      <h3 className="chart-title">Energy Breakdown</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => `${value.toFixed(3)} kWh`}
            contentStyle={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="breakdown-stats">
        <div className="stat">
          <span>GPU Utilization</span>
          <strong>{breakdown.gpuUtilization}%</strong>
        </div>
        <div className="stat">
          <span>Effective TDP</span>
          <strong>{breakdown.effectiveTDP}W</strong>
        </div>
        <div className="stat">
          <span>PUE</span>
          <strong>{breakdown.pue}x</strong>
        </div>
      </div>

      <style>{`
        .breakdown-stats {
          display: flex;
          justify-content: space-around;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--border);
        }
        .stat {
          text-align: center;
        }
        .stat span {
          display: block;
          font-size: 11px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }
        .stat strong {
          font-size: 14px;
          color: var(--text-primary);
        }
      `}</style>
    </div>
  )
}
