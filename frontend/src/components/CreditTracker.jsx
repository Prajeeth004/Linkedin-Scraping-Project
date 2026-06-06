import { useEffect, useState } from 'react'
import { api } from '../api/client'
import './CreditTracker.css'

export default function CreditTracker() {
  const [credits, setCredits] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [apiReady, setApiReady] = useState(false)

  const fetchCredits = async () => {
    try {
      setLoading(true)
      setError(null)
      const health = await api.health()
      setApiReady(health.api_key_configured)
      if (health.api_key_configured) {
        const data = await api.credits()
        setCredits(data)
      }
    } catch {
      setError('Backend offline')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCredits()
    const interval = setInterval(fetchCredits, 60000) // refresh every 60s
    return () => clearInterval(interval)
  }, [])

  const remaining = credits?.credits_remaining ?? null
  const used = credits?.credits_used ?? null
  const total = remaining != null && used != null ? remaining + used : null
  const pct = total ? Math.round((remaining / total) * 100) : null

  const statusColor = pct == null ? 'neutral'
    : pct > 50 ? 'good'
    : pct > 20 ? 'warn'
    : 'danger'

  return (
    <div className="credit-tracker" id="credit-tracker">
      <div className="ct-header">
        <span className="ct-title">
          <span className="ct-dot" data-status={loading ? 'neutral' : error ? 'danger' : apiReady ? 'good' : 'warn'} />
          API Status
        </span>
        <button
          className="ct-refresh"
          onClick={fetchCredits}
          disabled={loading}
          title="Refresh"
          id="refresh-credits-btn"
        >
          <svg className={loading ? 'spinning' : ''} width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
          </svg>
        </button>
      </div>

      {loading && (
        <div className="ct-loading">
          <div className="ct-skeleton" />
          <div className="ct-skeleton ct-skeleton--sm" />
        </div>
      )}

      {!loading && error && (
        <div className="ct-error">
          <span>⚠ {error}</span>
          <span className="ct-sub">Start the backend server</span>
        </div>
      )}

      {!loading && !error && !apiReady && (
        <div className="ct-warning">
          <span>🔑 API Key Missing</span>
          <span className="ct-sub">Add key to backend/.env</span>
        </div>
      )}

      {!loading && !error && apiReady && (
        <div className="ct-body">
          {remaining != null ? (
            <>
              <div className="ct-stat">
                <span className="ct-stat-value" data-color={statusColor}>{remaining.toLocaleString()}</span>
                <span className="ct-stat-label">Credits Left</span>
              </div>
              {used != null && (
                <div className="ct-stat">
                  <span className="ct-stat-value">{used.toLocaleString()}</span>
                  <span className="ct-stat-label">Used</span>
                </div>
              )}
              {pct != null && (
                <div className="ct-bar-wrap">
                  <div className="ct-bar-track">
                    <div className="ct-bar-fill" style={{ width: `${pct}%` }} data-color={statusColor} />
                  </div>
                  <span className="ct-pct">{pct}% remaining</span>
                </div>
              )}
            </>
          ) : (
            <div className="ct-connected">
              <span className="ct-check">✓</span>
              <span>Connected to Scrapingdog</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
