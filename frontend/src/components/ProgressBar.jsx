import './ProgressBar.css'

export default function ProgressBar({ status, creditsUsed }) {
  const steps = [
    { label: 'Connecting', icon: '🔌' },
    { label: 'Searching',  icon: '🔍' },
    { label: 'Fetching',   icon: '📥' },
    { label: 'Processing', icon: '⚙️'  },
    { label: 'Ready',      icon: '✅' },
  ]

  const stepIndex = (() => {
    if (!status) return -1
    if (status === 'connecting') return 0
    if (status === 'searching')  return 1
    if (status === 'fetching')   return 2
    if (status === 'processing') return 3
    if (status === 'done')       return 4
    return 1
  })()

  const percent = stepIndex < 0 ? 0 : Math.round(((stepIndex + 1) / steps.length) * 100)

  return (
    <div className="progress-container fade-in" role="status" aria-live="polite">
      <div className="progress-header">
        <span className="progress-label">
          {steps[stepIndex]?.icon} {steps[stepIndex]?.label ?? 'Working'}...
        </span>
        {creditsUsed > 0 && (
          <span className="credits-pill">
            🪙 {creditsUsed} credit{creditsUsed !== 1 ? 's' : ''} used
          </span>
        )}
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${percent}%` }}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <div className="progress-steps">
        {steps.map((step, i) => (
          <div
            key={step.label}
            className={`step ${i < stepIndex ? 'done' : ''} ${i === stepIndex ? 'active' : ''}`}
          >
            <div className="step-dot">
              {i < stepIndex ? '✓' : i === stepIndex ? <span className="step-spinner" /> : ''}
            </div>
            <span className="step-label">{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
