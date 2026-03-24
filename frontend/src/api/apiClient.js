import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.detail || err.message || 'Unknown error'
    return Promise.reject(new Error(msg))
  }
)

export const fetchProviders = () => api.get('/providers/')

export const fetchKPIs = (providers) => {
  const params = providers?.length ? { providers: providers.join(',') } : {}
  return api.get('/kpis/', { params })
}

export const fetchProgression = (providers) => {
  const params = providers?.length ? { providers: providers.join(',') } : {}
  return api.get('/milestones/progression', { params })
}

export const fetchCashFlow = (providers) => {
  const params = providers?.length ? { providers: providers.join(',') } : {}
  return api.get('/milestones/cashflow', { params })
}

export const fetchAlerts = () => api.get('/claims/alerts')

export const fetchDenialReasons = (providers) => {
  const params = providers?.length ? { providers: providers.join(',') } : {}
  return api.get('/claims/denial-reasons', { params })
}

export const fetchPayerRates = (providers) => {
  const params = providers?.length ? { providers: providers.join(',') } : {}
  return api.get('/kpis/payer-rates', { params })
}

export const fetchClaimsByStatus = (providers, status) => {
  const params = {}
  if (providers?.length) params.providers = providers.join(',')
  if (status) params.status = status
  return api.get('/claims/by-status', { params })
}

export const uploadClaims = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload/claims', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const uploadMilestones = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload/milestones', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export default api
