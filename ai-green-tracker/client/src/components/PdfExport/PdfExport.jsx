import { useState } from 'react'
import { FileDown, Loader2 } from 'lucide-react'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export default function PdfExport({ result }) {
  const [exporting, setExporting] = useState(false)

  const generatePdf = async () => {
    setExporting(true)
    try {
      const doc = new jsPDF()
      const { inputs, current, recommendations } = result

      // Title
      doc.setFontSize(20)
      doc.setTextColor(34, 197, 94)
      doc.text('AI Green Tracker Report', 14, 20)

      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28)

      // Configuration section
      doc.setFontSize(14)
      doc.setTextColor(30)
      doc.text('Workload Configuration', 14, 42)

      doc.autoTable({
        startY: 46,
        head: [['Parameter', 'Value']],
        body: [
          ['AI Model', inputs.model],
          ['GPU', inputs.gpu],
          ['Region', inputs.region],
          ['Queries/Day', inputs.queriesPerDay.toLocaleString()],
          ['Hours/Day', inputs.hoursPerDay.toString()],
          ['Batch Size', inputs.batchSize.toString()]
        ],
        theme: 'striped',
        headStyles: { fillColor: [34, 197, 94] }
      })

      // Results section
      const resultsY = doc.lastAutoTable.finalY + 15
      doc.setFontSize(14)
      doc.text('Estimation Results', 14, resultsY)

      doc.autoTable({
        startY: resultsY + 4,
        head: [['Metric', 'Value', 'Unit']],
        body: [
          ['Energy Consumption', current.energyKwh.toFixed(2), 'kWh/day'],
          ['Carbon Emissions', current.carbonKg.toFixed(2), 'kg CO2/day'],
          ['Operating Cost', `$${current.costUsd.toFixed(2)}`, '/day'],
          ['GPU Utilization', `${current.breakdown.gpuUtilization}`, '%'],
          ['Effective TDP', current.breakdown.effectiveTDP.toString(), 'W'],
          ['PUE', current.breakdown.pue.toString(), 'x']
        ],
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] }
      })

      // Recommendations section
      if (recommendations.length > 0) {
        const recY = doc.lastAutoTable.finalY + 15
        doc.setFontSize(14)
        doc.text('Recommendations', 14, recY)

        doc.autoTable({
          startY: recY + 4,
          head: [['#', 'Region', 'Model', 'GPU', 'Energy Savings', 'Carbon Savings', 'Cost Savings']],
          body: recommendations.map(r => [
            r.rank,
            r.region,
            r.model,
            r.gpu,
            `${r.savings.energy}%`,
            `${r.savings.carbon}%`,
            `${r.savings.cost}%`
          ]),
          theme: 'striped',
          headStyles: { fillColor: [245, 158, 11] }
        })

        const noteY = doc.lastAutoTable.finalY + 10
        doc.setFontSize(9)
        doc.setTextColor(100)
        doc.text(`Top recommendation: ${recommendations[0].reasoning}`, 14, noteY)
      }

      // Buy vs Cloud section
      if (result.buyVsCloud) {
        doc.addPage()
        doc.setFontSize(14)
        doc.setTextColor(30)
        doc.text('Buy GPU vs. Cloud Analysis', 14, 20)

        doc.setFontSize(11)
        doc.setTextColor(60)
        const recText = result.buyVsCloud.recommendation === 'BUY'
          ? 'Recommendation: Buy Your Own GPU'
          : result.buyVsCloud.recommendation === 'CLOUD_ON_DEMAND'
          ? 'Recommendation: Use Cloud (On-Demand)'
          : 'Recommendation: Use Cloud (Reserved Instances)'
        doc.text(recText, 14, 30)

        doc.setFontSize(9)
        doc.setTextColor(100)
        const reasonLines = doc.splitTextToSize(result.buyVsCloud.reasoning, 180)
        doc.text(reasonLines, 14, 38)

        const cloudRows = result.buyVsCloud.cloud.map(c => [
          c.provider,
          c.instanceType,
          `$${c.pricing.onDemand.hourly}/hr`,
          `$${c.pricing.reserved1yr.daily}/day`,
          `$${c.pricing.reserved3yr.daily}/day`,
          c.breakEvenMonths ? `${c.breakEvenMonths} mo` : 'N/A'
        ])

        doc.autoTable({
          startY: 38 + reasonLines.length * 5 + 10,
          head: [['Provider', 'Instance', 'On-Demand', 'Reserved 1yr', 'Reserved 3yr', 'Break-Even']],
          body: cloudRows,
          theme: 'striped',
          headStyles: { fillColor: [168, 85, 247] }
        })

        const ownY = doc.lastAutoTable.finalY + 10
        doc.autoTable({
          startY: ownY,
          head: [['Own GPU Metric', 'Value']],
          body: [
            ['Upfront Cost', `$${result.buyVsCloud.ownership.upfrontCost.toLocaleString()}`],
            ['Annual Cost', `$${result.buyVsCloud.ownership.annualCost.toLocaleString()}`],
            ['Daily Cost', `$${result.buyVsCloud.ownership.dailyCost}`],
            ['Lifespan', `${result.buyVsCloud.ownership.lifespanYears} years`]
          ],
          theme: 'striped',
          headStyles: { fillColor: [107, 33, 168] }
        })
      }

      // Footer
      const pageHeight = doc.internal.pageSize.height
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text('AI Green Tracker - Helping companies use AI sustainably', 14, pageHeight - 10)

      doc.save(`ai-green-report-${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (e) {
      console.error('PDF export failed:', e)
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <button className="pdf-btn" onClick={generatePdf} disabled={exporting}>
        {exporting ? <Loader2 size={16} className="spin" /> : <FileDown size={16} />}
        {exporting ? 'Exporting...' : 'Export PDF'}
      </button>

      <style>{`
        .pdf-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s;
        }
        .pdf-btn:hover:not(:disabled) {
          background: var(--accent-blue);
          color: white;
          border-color: var(--accent-blue);
        }
        .pdf-btn:disabled {
          opacity: 0.6;
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}
