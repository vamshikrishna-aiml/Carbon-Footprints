import { useState } from 'react'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Header from './components/Layout/Header.jsx'
import EstimateForm from './components/EstimateForm/EstimateForm.jsx'
import Dashboard from './components/Dashboard/Dashboard.jsx'
import './App.css'

function App() {
  const [estimateResult, setEstimateResult] = useState(null)
  const [historyRefresh, setHistoryRefresh] = useState(0)

  const handleEstimateComplete = (result) => {
    setEstimateResult(result)
    setHistoryRefresh(prev => prev + 1)
  }

  return (
    <ThemeProvider>
      <div className="app">
        <Header />
        <main className="main-content">
          <div className="content-grid">
            <aside className="form-panel">
              <EstimateForm onEstimateComplete={handleEstimateComplete} />
            </aside>
            <section className="dashboard-panel">
              {estimateResult ? (
                <Dashboard result={estimateResult} historyRefresh={historyRefresh} />
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🌱</div>
                  <h2>AI Green Tracker</h2>
                  <p>Enter your AI workload details to estimate energy consumption, carbon emissions, and cost.</p>
                  <p className="empty-hint">Get recommendations for greener, cheaper alternatives.</p>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </ThemeProvider>
  )
}

export default App
