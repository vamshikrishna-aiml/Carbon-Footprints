import { Zap, Cloud, DollarSign, TrendingDown } from 'lucide-react'

export default function SummaryCards({ current, best }) {
  const cards = [
    {
      label: 'Energy',
      value: current.energyKwh,
      unit: 'kWh/day',
      bestValue: best?.energyKwh,
      savings: best?.savings?.energy,
      icon: Zap,
      color: 'var(--accent-amber)'
    },
    {
      label: 'Carbon',
      value: current.carbonKg,
      unit: 'kg CO2/day',
      bestValue: best?.carbonKg,
      savings: best?.savings?.carbon,
      icon: Cloud,
      color: 'var(--accent-green)'
    },
    {
      label: 'Cost',
      value: current.costUsd,
      unit: '$/day',
      bestValue: best?.costUsd,
      savings: best?.savings?.cost,
      icon: DollarSign,
      color: 'var(--accent-blue)'
    }
  ]

  return (
    <div className="summary-cards">
      {cards.map(card => {
        const Icon = card.icon
        return (
          <div key={card.label} className="summary-card">
            <div className="card-header">
              <Icon size={20} style={{ color: card.color }} />
              <span className="card-label">{card.label}</span>
            </div>
            <div className="card-value">
              {card.label === 'Cost' ? '$' : ''}{card.value.toFixed(2)}
              <span className="card-unit">{card.label === 'Cost' ? '/day' : ` ${card.unit}`}</span>
            </div>
            {card.savings != null && card.savings > 0 && (
              <div className="card-savings">
                <TrendingDown size={14} />
                <span>{card.savings}% savings possible</span>
                <span className="card-best">Best: {card.label === 'Cost' ? '$' : ''}{card.bestValue?.toFixed(2)}</span>
              </div>
            )}
          </div>
        )
      })}

      <style>{`
        .summary-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .summary-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .card-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }
        .card-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .card-value {
          font-size: 28px;
          font-weight: 700;
          color: var(--text-primary);
        }
        .card-unit {
          font-size: 14px;
          font-weight: 400;
          color: var(--text-muted);
        }
        .card-savings {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 10px;
          font-size: 12px;
          color: var(--accent-green);
          background: rgba(34, 197, 94, 0.1);
          padding: 6px 10px;
          border-radius: 6px;
        }
        .card-best {
          margin-left: auto;
          color: var(--text-muted);
        }
        @media (max-width: 768px) {
          .summary-cards {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
