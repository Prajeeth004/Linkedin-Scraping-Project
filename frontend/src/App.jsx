import { useState, useCallback } from 'react'
import SearchForm from './components/SearchForm'
import ResultsTable from './components/ResultsTable'
import ProgressBar from './components/ProgressBar'
import CreditTracker from './components/CreditTracker'
import { api } from './api/client'
import './App.css'

export default function App() {
  const [results, setResults] = useState(null)       // SearchResponse
  const [status, setStatus] = useState(null)         // progress step
  const [isLoading, setIsLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState(null)
  const [lastSearch, setLastSearch] = useState(null)

  const handleSearch = useCallback(async (company, roles, maxResults) => {
    setIsLoading(true)
    setError(null)
    setResults(null)
    setLastSearch({ company, roles, maxResults })

    try {
      setStatus('connecting')
      await new Promise(r => setTimeout(r, 400))

      setStatus('searching')
      const data = await api.search(company, roles, maxResults)

      setStatus('processing')
      await new Promise(r => setTimeout(r, 300))

      setStatus('done')
      setResults(data)
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.message || 'Search failed. Is the backend running?'
      setError(msg)
      setStatus(null)
    } finally {
      setIsLoading(false)
      if (!error) setTimeout(() => setStatus(null), 1500)
    }
  }, [error])

  const handleExport = useCallback(async () => {
    if (!results) return
    setExporting(true)
    try {
      await api.exportResults(results.company, results.roles, results.profiles)
    } catch (err) {
      setError('Export failed: ' + (err?.response?.data?.detail || err?.message))
    } finally {
      setExporting(false)
    }
  }, [results])

  const handleReset = () => {
    setResults(null)
    setError(null)
    setStatus(null)
  }

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="brand-logo">
              <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
                <circle cx="4" cy="4" r="2"/>
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-name">LinkedIn Scraper</span>
              <span className="brand-sub">Contact Intelligence Tool</span>
            </div>
          </div>

          <div className="header-right">
            <CreditTracker />
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="app-main">

        {/* Hero Section (only when no results) */}
        {!results && !isLoading && (
          <section className="hero fade-in">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Powered by Scrapingdog API · GDPR Compliant
            </div>
            <h1 className="hero-title">
              Find LinkedIn Contacts<br />
              <span className="hero-gradient">at Any Company</span>
            </h1>
            <p className="hero-desc">
              Search for HR, Talent Acquisition, and Project Manager contacts at any company.
              Export clean, structured data to Excel in one click.
            </p>
            <div className="hero-features">
              {[
                { icon: '⚡', text: 'No LinkedIn account needed' },
                { icon: '🔒', text: 'GDPR & CCPA compliant' },
                { icon: '📊', text: 'Instant Excel export' },
                { icon: '🆓', text: '1,000 free credits to start' },
              ].map(f => (
                <div key={f.text} className="hero-feature">
                  <span className="hero-feature-icon">{f.icon}</span>
                  {f.text}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Back button when viewing results */}
        {results && (
          <button className="back-btn slide-in" onClick={handleReset} id="back-btn">
            ← New Search
          </button>
        )}

        {/* Search Form */}
        {!results && (
          <div className="form-wrapper">
            <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          </div>
        )}

        {/* Progress bar */}
        {isLoading && status && (
          <div className="progress-wrapper">
            <ProgressBar status={status} creditsUsed={0} />
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="error-banner slide-in" role="alert">
            <span className="error-icon">⚠</span>
            <div className="error-content">
              <strong>Something went wrong</strong>
              <span>{error}</span>
            </div>
            <button className="error-dismiss" onClick={() => setError(null)}>×</button>
          </div>
        )}

        {/* Results Table */}
        {results && (
          <div className="results-wrapper fade-in">
            {/* Summary cards */}
            <div className="summary-cards">
              <div className="summary-card">
                <span className="summary-value">{results.total_found}</span>
                <span className="summary-label">Profiles Found</span>
              </div>
              <div className="summary-card">
                <span className="summary-value">{results.roles.length}</span>
                <span className="summary-label">Roles Searched</span>
              </div>
              <div className="summary-card">
                <span className="summary-value">{results.credits_used ?? '—'}</span>
                <span className="summary-label">Credits Used</span>
              </div>
              <div className="summary-card summary-card--company">
                <span className="summary-value summary-value--company">{results.company}</span>
                <span className="summary-label">Company</span>
              </div>
            </div>

            <ResultsTable
              profiles={results.profiles}
              company={results.company}
              roles={results.roles}
              onExport={handleExport}
              exporting={exporting}
            />
          </div>
        )}

        {/* Empty state after search */}
        {!isLoading && results && results.total_found === 0 && (
          <div className="empty-state fade-in">
            <div className="empty-icon">🔍</div>
            <h3>No contacts found</h3>
            <p>Try a different company name or broaden the selected roles.</p>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <p>
          LinkedIn Contact Scraper · Built with React + FastAPI + Scrapingdog ·
          <span className="footer-legal"> Public data only · GDPR compliant</span>
        </p>
      </footer>
    </div>
  )
}
