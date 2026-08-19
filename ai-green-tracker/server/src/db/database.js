import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'history.db')

let db

export function initDatabase() {
  db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')

  db.exec(`
    CREATE TABLE IF NOT EXISTS estimates (
      id TEXT PRIMARY KEY,
      created_at TEXT DEFAULT (datetime('now')),
      inputs TEXT NOT NULL,
      results TEXT NOT NULL,
      recommendations TEXT
    )
  `)
}

export function saveEstimate(id, inputs, results, recommendations) {
  const stmt = db.prepare(`
    INSERT INTO estimates (id, inputs, results, recommendations)
    VALUES (?, ?, ?, ?)
  `)
  stmt.run(id, JSON.stringify(inputs), JSON.stringify(results), JSON.stringify(recommendations))
}

export function getHistory(limit = 20, offset = 0) {
  const stmt = db.prepare(`
    SELECT * FROM estimates ORDER BY created_at DESC LIMIT ? OFFSET ?
  `)
  const rows = stmt.all(limit, offset)
  return rows.map(row => ({
    ...row,
    inputs: JSON.parse(row.inputs),
    results: JSON.parse(row.results),
    recommendations: row.recommendations ? JSON.parse(row.recommendations) : []
  }))
}

export function getEstimateById(id) {
  const stmt = db.prepare('SELECT * FROM estimates WHERE id = ?')
  const row = stmt.get(id)
  if (!row) return null
  return {
    ...row,
    inputs: JSON.parse(row.inputs),
    results: JSON.parse(row.results),
    recommendations: row.recommendations ? JSON.parse(row.recommendations) : []
  }
}

export function clearHistory() {
  db.exec('DELETE FROM estimates')
}
