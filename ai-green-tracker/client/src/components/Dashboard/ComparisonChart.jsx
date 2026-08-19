import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ComparisonChart({ current, recommendations }) {
  const best = recommendations[0]
  if (!best) return null

  const data = [
    {
      name: 'Energy (kWh)',
      Current: current.energyKwh,
      Recommended: best.energyKwh
    },
    {
      name: 'Carbon (kg)',
      Current: current.carbonKg,
      Recommended: best.carbonKg
    },
    {
      name: 'Cost ($)',
      Current: current.costUsd,
      Recommended: best.costUsd
    }
  ]

  return (
    <div className="chart-card">
      <h3 className="chart-title">Current vs. Best Alternative</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
          <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)'
            }}
          />
          <Legend />
          <Bar dataKey="Current" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Recommended" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <style>{`
        .chart-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .chart-title {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}
