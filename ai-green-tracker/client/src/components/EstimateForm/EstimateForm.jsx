import { useState, useEffect } from 'react'
import { createEstimate, getModels, getGpusAndRegions } from '../../services/api.js'
import { Zap, Loader2 } from 'lucide-react'

export default function EstimateForm({ onEstimateComplete }) {
  const [models, setModels] = useState([])
  const [gpus, setGpus] = useState([])
  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [form, setForm] = useState({
    model: '',
    gpu: '',
    region: '',
    queriesPerDay: 10000,
    hoursPerDay: 8,
    batchSize: 32
  })

  useEffect(() => {
    async function loadOptions() {
      try {
        const [modelData, gpuData] = await Promise.all([getModels(), getGpusAndRegions()])
        setModels(modelData)
        setGpus(gpuData.gpus)
        setRegions(gpuData.regions)
        setForm(f => ({
          ...f,
          model: modelData[0]?.id || '',
          gpu: gpuData.gpus[0]?.id || '',
          region: gpuData.regions[0]?.id || ''
        }))
      } catch (e) {
        setError('Failed to load options')
      }
    }
    loadOptions()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const result = await createEstimate({
        ...form,
        queriesPerDay: Number(form.queriesPerDay),
        hoursPerDay: Number(form.hoursPerDay),
        batchSize: Number(form.batchSize)
      })
      onEstimateComplete(result)
    } catch (err) {
      setError(err.response?.data?.error || 'Estimation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="estimate-form" onSubmit={handleSubmit}>
      <h2 className="form-title">
        <Zap size={18} />
        Workload Configuration
      </h2>

      <div className="form-group">
        <label>AI Model</label>
        <select name="model" value={form.model} onChange={handleChange}>
          {models.map(m => (
            <option key={m.id} value={m.id}>{m.name} ({m.parameters}B params)</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>GPU Type</label>
        <select name="gpu" value={form.gpu} onChange={handleChange}>
          {gpus.map(g => (
            <option key={g.id} value={g.id}>{g.name} - {g.tdpWatts}W, {g.memoryGB}GB</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Server Region</label>
        <select name="region" value={form.region} onChange={handleChange}>
          {regions.map(r => (
            <option key={r.id} value={r.id}>{r.name} ({r.carbonIntensity} gCO2/kWh)</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Queries / Day</label>
          <input type="number" name="queriesPerDay" value={form.queriesPerDay} onChange={handleChange} min="1" />
        </div>
        <div className="form-group">
          <label>Hours / Day</label>
          <input type="number" name="hoursPerDay" value={form.hoursPerDay} onChange={handleChange} min="1" max="24" />
        </div>
      </div>

      <div className="form-group">
        <label>Batch Size</label>
        <input type="number" name="batchSize" value={form.batchSize} onChange={handleChange} min="1" />
      </div>

      {error && <div className="form-error">{error}</div>}

      <button type="submit" className="submit-btn" disabled={loading}>
        {loading ? <><Loader2 size={18} className="spin" /> Calculating...</> : 'Estimate Impact'}
      </button>

      <style>{`
        .estimate-form {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 24px;
        }
        .form-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          margin-bottom: 20px;
          color: var(--accent-amber);
        }
        .form-group {
          margin-bottom: 16px;
        }
        .form-group label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: 6px;
        }
        .form-group select,
        .form-group input {
          width: 100%;
          padding: 10px 12px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-size: 14px;
          transition: border-color 0.2s;
        }
        .form-group select:focus,
        .form-group input:focus {
          outline: none;
          border-color: var(--accent-blue);
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .form-error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid var(--accent-red);
          color: var(--accent-red);
          padding: 10px;
          border-radius: var(--radius-sm);
          font-size: 13px;
          margin-bottom: 16px;
        }
        .submit-btn {
          width: 100%;
          padding: 12px;
          background: var(--accent-green);
          color: white;
          font-size: 15px;
          font-weight: 600;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: opacity 0.2s;
        }
        .submit-btn:hover:not(:disabled) {
          opacity: 0.9;
        }
        .submit-btn:disabled {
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
    </form>
  )
}
