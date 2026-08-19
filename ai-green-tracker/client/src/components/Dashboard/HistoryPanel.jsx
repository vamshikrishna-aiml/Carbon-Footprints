import { History, Trash2 } from 'lucide-react'
import { clearHistory as clearHistoryApi } from '../../services/api.js'

export default function HistoryPanel({ history, onRefresh }) {
  if (history.length === 0) return null

  const handleClear = async () => {
    if (window.confirm('Clear all history?')) {
      await clearHistoryApi()
      onRefresh()
    }
  }

  return (
    <div className="history-card">
      <div className="history-header">
        <h3 className="history-title">
          <History size={18} />
          Estimation History
        </h3>
        <button className="clear-btn" onClick={handleClear}>
          <Trash2 size={14} /> Clear
        </button>
      </div>
      <div className="history-list">
        {history.slice(0, 10).map(item => (
          <div key={item.id} className="history-item">
            <div className="history-meta">
              <span className="history-date">
                {new Date(item.created_at).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </span>
              <span className="history-config">
                {item.inputs.model} / {item.inputs.gpu} / {item.inputs.region}
              </span>
            </div>
            <div className="history-metrics">
              <span className="metric energy">{item.results.energyKwh} kWh</span>
              <span className="metric carbon">{item.results.carbonKg} kg CO2</span>
              <span className="metric cost">${item.results.costUsd}</span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .history-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .history-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .history-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .clear-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text-muted);
          font-size: 12px;
          transition: all 0.2s;
        }
        .clear-btn:hover {
          border-color: var(--accent-red);
          color: var(--accent-red);
        }
        .history-list {
          max-height: 300px;
          overflow-y: auto;
        }
        .history-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
        }
        .history-item:last-child {
          border-bottom: none;
        }
        .history-date {
          font-size: 12px;
          color: var(--text-muted);
          display: block;
        }
        .history-config {
          font-size: 13px;
          color: var(--text-primary);
          font-weight: 500;
        }
        .history-metrics {
          display: flex;
          gap: 12px;
        }
        .metric {
          font-size: 12px;
          padding: 3px 8px;
          border-radius: 4px;
          font-weight: 500;
        }
        .metric.energy { color: var(--accent-amber); background: rgba(245, 158, 11, 0.1); }
        .metric.carbon { color: var(--accent-green); background: rgba(34, 197, 94, 0.1); }
        .metric.cost { color: var(--accent-blue); background: rgba(59, 130, 246, 0.1); }
      `}</style>
    </div>
  )
}
