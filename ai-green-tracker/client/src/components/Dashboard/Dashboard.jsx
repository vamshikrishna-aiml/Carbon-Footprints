import { useState, useEffect } from 'react'
import { getHistory } from '../../services/api.js'
import SummaryCards from './SummaryCards.jsx'
import ComparisonChart from './ComparisonChart.jsx'
import EnergyBreakdown from './EnergyBreakdown.jsx'
import TrendChart from './TrendChart.jsx'
import RecommendationsTable from './RecommendationsTable.jsx'
import HistoryPanel from './HistoryPanel.jsx'
import BuyVsCloud from './BuyVsCloud.jsx'
import PdfExport from '../PdfExport/PdfExport.jsx'

export default function Dashboard({ result, historyRefresh }) {
  const [history, setHistory] = useState([])

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getHistory(20)
        setHistory(data)
      } catch (e) {
        // Use empty history on error
      }
    }
    loadHistory()
  }, [historyRefresh])

  const bestRec = result.recommendations[0]

  return (
    <div className="dashboard" id="dashboard-content">
      <div className="dashboard-header">
        <h2>Estimation Results</h2>
        <PdfExport result={result} />
      </div>

      <SummaryCards current={result.current} best={bestRec} />

      <div className="charts-grid">
        <ComparisonChart current={result.current} recommendations={result.recommendations} />
        <EnergyBreakdown breakdown={result.current.breakdown} />
      </div>

      <BuyVsCloud buyVsCloud={result.buyVsCloud} />
      <TrendChart history={history} />
      <RecommendationsTable recommendations={result.recommendations} />
      <HistoryPanel history={history} onRefresh={() => {}} />

      <style>{`
        .dashboard {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .dashboard-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .dashboard-header h2 {
          font-size: 20px;
        }
        .charts-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 20px;
        }
        @media (max-width: 768px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
