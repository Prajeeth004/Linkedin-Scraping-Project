import { useState, useMemo } from 'react'
import './ResultsTable.css'

export default function ResultsTable({ profiles, company, roles, onExport, exporting }) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 15

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return profiles.filter(p =>
      p.name?.toLowerCase().includes(q) ||
      p.role?.toLowerCase().includes(q) ||
      p.location?.toLowerCase().includes(q) ||
      p.company?.toLowerCase().includes(q)
    )
  }, [profiles, search])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = (a[sortKey] || '').toLowerCase()
      const bv = (b[sortKey] || '').toLowerCase()
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE)
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <span className="sort-icon sort-icon--neutral">↕</span>
    return <span className="sort-icon sort-icon--active">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div className="results-section fade-in">
      {/* Results header */}
      <div className="results-header">
        <div className="results-meta">
          <h2 className="results-title">
            <span className="results-count">{profiles.length}</span>
            Contact{profiles.length !== 1 ? 's' : ''} Found
          </h2>
          <p className="results-sub">
            at <strong>{company}</strong> — {roles.join(', ')}
          </p>
        </div>

        <div className="results-actions">
          <div className="search-filter">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="filter-icon">
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <input
              type="text"
              className="filter-input"
              placeholder="Filter results..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              id="filter-input"
            />
          </div>

          <button
            className={`btn btn--success ${exporting ? 'btn--loading' : ''}`}
            onClick={onExport}
            disabled={exporting || profiles.length === 0}
            id="export-btn"
          >
            {exporting ? (
              <><span className="spinner" /> Generating Excel...</>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 9h-4V3H9v6H5l7 7 7-7zm-8 2V5h2v6h1.17L12 13.17 9.83 11H11zm-6 7h14v2H5v-2z"/>
                </svg>
                Export Excel
              </>
            )}
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="stats-bar">
        {['HR', 'Talent Acquisition', 'Project Manager', 'Recruiter'].map(role => {
          const count = profiles.filter(p => p.role?.toLowerCase().includes(role.toLowerCase())).length
          if (!count) return null
          return (
            <div key={role} className="stat-pill">
              <span className="stat-pill-count">{count}</span>
              <span className="stat-pill-label">{role}</span>
            </div>
          )
        })}
        {search && (
          <div className="stat-pill stat-pill--filter">
            <span className="stat-pill-count">{filtered.length}</span>
            <span className="stat-pill-label">matching "{search}"</span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="results-table" id="results-table">
          <thead>
            <tr>
              <th className="th-num">#</th>
              <th className="sortable" onClick={() => handleSort('name')}>
                Name <SortIcon col="name" />
              </th>
              <th className="sortable" onClick={() => handleSort('role')}>
                Role / Title <SortIcon col="role" />
              </th>
              <th className="sortable" onClick={() => handleSort('company')}>
                Company <SortIcon col="company" />
              </th>
              <th className="sortable" onClick={() => handleSort('location')}>
                Location <SortIcon col="location" />
              </th>
              <th>LinkedIn</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-row">
                  No results match your filter.
                </td>
              </tr>
            ) : (
              paginated.map((p, i) => (
                <tr key={p.linkedin_url || i} className="result-row">
                  <td className="td-num">{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td>
                    <div className="profile-name-cell">
                      <div className="profile-avatar">
                        {(p.name?.[0] || '?').toUpperCase()}
                      </div>
                      <div className="profile-name-info">
                        <span className="profile-name">{p.name || '—'}</span>
                        {p.connections && (
                          <span className="profile-connections">🔗 {p.connections}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="role-badge">{p.role || '—'}</span>
                  </td>
                  <td className="td-company">{p.company || '—'}</td>
                  <td className="td-location">
                    {p.location ? <><span className="loc-icon">📍</span> {p.location}</> : '—'}
                  </td>
                  <td>
                    {p.linkedin_url ? (
                      <a
                        href={p.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="linkedin-link"
                        title={p.linkedin_url}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
                          <circle cx="4" cy="4" r="2"/>
                        </svg>
                        View
                      </a>
                    ) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            id="prev-page-btn"
          >← Prev</button>
          <div className="page-numbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...')
                acc.push(p)
                return acc
              }, [])
              .map((p, i) =>
                p === '...'
                  ? <span key={`ellipsis-${i}`} className="page-ellipsis">…</span>
                  : <button
                      key={p}
                      className={`page-num ${page === p ? 'active' : ''}`}
                      onClick={() => setPage(p)}
                    >{p}</button>
              )}
          </div>
          <button
            className="page-btn"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            id="next-page-btn"
          >Next →</button>
          <span className="page-info">{page} / {totalPages} · {sorted.length} total</span>
        </div>
      )}
    </div>
  )
}
