import { useTheme } from '../../context/ThemeContext.jsx'
import { Sun, Moon, Leaf } from 'lucide-react'

export default function Header() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-brand">
          <Leaf size={24} className="brand-icon" />
          <h1>AI Green Tracker</h1>
          <span className="header-tagline">Fitness tracker for AI workloads</span>
        </div>
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <style>{`
        .header {
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border);
          padding: 16px 24px;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-content {
          max-width: 1440px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .header-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .brand-icon {
          color: var(--accent-green);
        }
        .header-brand h1 {
          font-size: 20px;
          font-weight: 700;
        }
        .header-tagline {
          color: var(--text-muted);
          font-size: 13px;
          padding-left: 12px;
          border-left: 1px solid var(--border);
        }
        .theme-toggle {
          background: var(--bg-tertiary);
          color: var(--text-primary);
          padding: 8px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          transition: background 0.2s;
        }
        .theme-toggle:hover {
          background: var(--border);
        }
        @media (max-width: 600px) {
          .header-tagline { display: none; }
        }
      `}</style>
    </header>
  )
}
