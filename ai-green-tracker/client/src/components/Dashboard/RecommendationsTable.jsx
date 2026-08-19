import { Award } from 'lucide-react'

export default function RecommendationsTable({ recommendations }) {
  if (!recommendations || recommendations.length === 0) return null

  return (
    <div className="rec-card">
      <h3 className="rec-title">
        <Award size={18} />
        Top Recommendations
      </h3>
      <div className="rec-table-wrapper">
        <table className="rec-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Region</th>
              <th>Model</th>
              <th>GPU</th>
              <th>Energy</th>
              <th>Carbon</th>
              <th>Cost</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {recommendations.map(rec => (
              <tr key={rec.rank}>
                <td className="rank-cell">
                  <span className={`rank-badge rank-${rec.rank}`}>{rec.rank}</span>
                </td>
                <td>{rec.region}</td>
                <td>{rec.model}</td>
                <td>{rec.gpu}</td>
                <td className="savings-cell">
                  <span className={rec.savings.energy > 0 ? 'positive' : 'negative'}>
                    {rec.savings.energy > 0 ? '-' : '+'}{Math.abs(rec.savings.energy)}%
                  </span>
                </td>
                <td className="savings-cell">
                  <span className={rec.savings.carbon > 0 ? 'positive' : 'negative'}>
                    {rec.savings.carbon > 0 ? '-' : '+'}{Math.abs(rec.savings.carbon)}%
                  </span>
                </td>
                <td className="savings-cell">
                  <span className={rec.savings.cost > 0 ? 'positive' : 'negative'}>
                    {rec.savings.cost > 0 ? '-' : '+'}{Math.abs(rec.savings.cost)}%
                  </span>
                </td>
                <td><strong>{rec.score}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {recommendations[0]?.reasoning && (
        <p className="rec-reasoning">{recommendations[0].reasoning}</p>
      )}

      <style>{`
        .rec-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .rec-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
          color: var(--accent-amber);
        }
        .rec-table-wrapper {
          overflow-x: auto;
        }
        .rec-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .rec-table th {
          text-align: left;
          padding: 10px 12px;
          color: var(--text-muted);
          font-weight: 500;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid var(--border);
        }
        .rec-table td {
          padding: 12px;
          border-bottom: 1px solid var(--border);
          color: var(--text-primary);
        }
        .rec-table tr:last-child td {
          border-bottom: none;
        }
        .rank-badge {
          display: inline-flex;
          width: 24px;
          height: 24px;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          font-weight: 700;
          font-size: 12px;
        }
        .rank-1 { background: #fbbf24; color: #000; }
        .rank-2 { background: #94a3b8; color: #000; }
        .rank-3 { background: #b45309; color: #fff; }
        .savings-cell .positive {
          color: var(--accent-green);
          font-weight: 600;
        }
        .savings-cell .negative {
          color: var(--accent-red);
          font-weight: 600;
        }
        .rec-reasoning {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--border);
          font-size: 12px;
          color: var(--text-muted);
          font-style: italic;
        }
      `}</style>
    </div>
  )
}
