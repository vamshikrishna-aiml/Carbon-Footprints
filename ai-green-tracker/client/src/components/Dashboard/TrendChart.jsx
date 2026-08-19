import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function TrendChart({ history }) {
  if (history.length < 2) {
    return (
      <div className="chart-card">
        <h3 className="chart-title">Trend Over Time</h3>
        <p className="chart-empty">Run at least 2 estimates to see trends.</p>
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
          .chart-empty {
            color: var(--text-muted);
            font-size: 13px;
            text-align: center;
            padding: 40px;
          }
        `}</style>
      </div>
    )
  }

  const data = history.slice().reverse().map((item) => ({
    date: new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    energy: item.results.energyKwh,
    carbon: item.results.carbonKg,
    cost: item.results.costUsd
  }))

  return (
    <div className="chart-card">
      <h3 className="chart-title">Trend Over Time</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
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
          <Line type="monotone" dataKey="energy" stroke="#f59e0b" name="Energy (kWh)" strokeWidth={2} dot={{ r: 4 }} />
          <Line type="monotone" dataKey="carbon" stroke="#22c55e" name="Carbon (kg)" strokeWidth={2} dot={{ r: 4 }} />
          <Line type="monotone" dataKey="cost" stroke="#3b82f6" name="Cost ($)" strokeWidth={2} dot={{ r: 4 }} />
        </LineChart>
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
