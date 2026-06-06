import axios from 'axios'

const BASE = '/api'

const client = axios.create({
  baseURL: BASE,
  timeout: 120000, // 2 min — scraping can take time
  headers: { 'Content-Type': 'application/json' },
})

export const api = {
  /** Check backend health */
  health: () => client.get('/health').then(r => r.data),

  /** Get API credit status */
  credits: () => client.get('/credits').then(r => r.data),

  /** Search profiles — returns JSON */
  search: (company, roles, maxResults = 50) =>
    client.post('/search', { company, roles, max_results: maxResults }).then(r => r.data),

  /** Export results that were already fetched (avoids re-calling API) */
  exportResults: async (company, roles, profiles) => {
    const response = await client.post(
      '/export-results',
      { company, roles, profiles },
      { responseType: 'blob' }
    )
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    const safeCompany = company.replace(/[^\w\-]/g, '_')
    link.setAttribute('download', `linkedin_contacts_${safeCompany}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  },
}

export default client
