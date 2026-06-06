import { useState } from 'react'
import './SearchForm.css'

const PRESET_ROLES = [
  { id: 'hr', label: 'HR', value: 'HR' },
  { id: 'ta', label: 'Talent Acquisition', value: 'Talent Acquisition' },
  { id: 'pm', label: 'Project Manager', value: 'Project Manager' },
  { id: 'recruiter', label: 'Recruiter', value: 'Recruiter' },
  { id: 'hiring', label: 'Hiring Manager', value: 'Hiring Manager' },
]

export default function SearchForm({ onSearch, isLoading }) {
  const [company, setCompany] = useState('')
  const [selectedRoles, setSelectedRoles] = useState(['HR', 'Talent Acquisition', 'Project Manager'])
  const [maxResults, setMaxResults] = useState(50)
  const [customRole, setCustomRole] = useState('')

  const toggleRole = (value) => {
    setSelectedRoles(prev =>
      prev.includes(value) ? prev.filter(r => r !== value) : [...prev, value]
    )
  }

  const addCustomRole = () => {
    const trimmed = customRole.trim()
    if (trimmed && !selectedRoles.includes(trimmed)) {
      setSelectedRoles(prev => [...prev, trimmed])
      setCustomRole('')
    }
  }

  const removeRole = (value) => {
    setSelectedRoles(prev => prev.filter(r => r !== value))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!company.trim() || selectedRoles.length === 0 || isLoading) return
    onSearch(company.trim(), selectedRoles, maxResults)
  }

  const isValid = company.trim() && selectedRoles.length > 0

  return (
    <form className="search-form fade-in" onSubmit={handleSubmit} id="search-form">
      {/* Company Input */}
      <div className="form-group">
        <label className="form-label" htmlFor="company-input">
          <span className="label-icon">🏢</span>
          Company Name
        </label>
        <div className="input-wrapper">
          <input
            id="company-input"
            type="text"
            className="form-input"
            placeholder="e.g. Google, Microsoft, Infosys..."
            value={company}
            onChange={e => setCompany(e.target.value)}
            disabled={isLoading}
            autoComplete="off"
          />
          <span className="input-hint">Enter the exact company name as on LinkedIn</span>
        </div>
      </div>

      {/* Role Selection */}
      <div className="form-group">
        <label className="form-label">
          <span className="label-icon">🎯</span>
          Target Roles
          <span className="form-badge">{selectedRoles.length} selected</span>
        </label>

        <div className="role-chips">
          {PRESET_ROLES.map(role => (
            <button
              key={role.id}
              type="button"
              id={`role-${role.id}`}
              className={`role-chip ${selectedRoles.includes(role.value) ? 'active' : ''}`}
              onClick={() => toggleRole(role.value)}
              disabled={isLoading}
            >
              {selectedRoles.includes(role.value) && <span className="chip-check">✓</span>}
              {role.label}
            </button>
          ))}
        </div>

        {/* Custom roles added */}
        {selectedRoles.filter(r => !PRESET_ROLES.map(p => p.value).includes(r)).length > 0 && (
          <div className="custom-roles-list">
            {selectedRoles
              .filter(r => !PRESET_ROLES.map(p => p.value).includes(r))
              .map(r => (
                <span key={r} className="custom-role-tag">
                  {r}
                  <button type="button" onClick={() => removeRole(r)} className="remove-tag">×</button>
                </span>
              ))}
          </div>
        )}

        {/* Add custom role */}
        <div className="custom-role-input">
          <input
            type="text"
            className="form-input form-input--sm"
            placeholder="Add custom role..."
            value={customRole}
            onChange={e => setCustomRole(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomRole())}
            disabled={isLoading}
            id="custom-role-input"
          />
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={addCustomRole}
            disabled={!customRole.trim() || isLoading}
            id="add-custom-role-btn"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Max Results */}
      <div className="form-group form-group--row">
        <label className="form-label" htmlFor="max-results-input">
          <span className="label-icon">📊</span>
          Max Results
        </label>
        <div className="slider-wrapper">
          <input
            id="max-results-input"
            type="range"
            className="form-slider"
            min="10"
            max="100"
            step="10"
            value={maxResults}
            onChange={e => setMaxResults(Number(e.target.value))}
            disabled={isLoading}
          />
          <span className="slider-value">{maxResults}</span>
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        id="search-submit-btn"
        className={`btn btn--primary btn--lg ${isLoading ? 'btn--loading' : ''}`}
        disabled={!isValid || isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Scraping LinkedIn...
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            Search LinkedIn Contacts
          </>
        )}
      </button>
    </form>
  )
}
