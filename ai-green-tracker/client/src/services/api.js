import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})

export async function createEstimate(data) {
  const res = await api.post('/estimate', data)
  return res.data
}

export async function getHistory(limit = 20) {
  const res = await api.get(`/history?limit=${limit}`)
  return res.data
}

export async function clearHistory() {
  const res = await api.delete('/history')
  return res.data
}

export async function getModels() {
  const res = await api.get('/models')
  return res.data
}

export async function getGpusAndRegions() {
  const res = await api.get('/gpus')
  return res.data
}
