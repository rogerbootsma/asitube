export function FlowSwitch({enabled, toggle, playback = false}: {
  enabled: boolean
  toggle: () => void
  playback?: boolean
}) {
  const name = playback ? 'Side Flow' : 'Video Flow'
  return (
    <button type="button" className={playback ? 'modeKey flowSwitch' : 'seaFocus flowSwitch'}
      aria-label={name} aria-pressed={enabled} onClick={toggle}
      title={playback
        ? enabled ? 'Show cards only when paused' : 'Show cards during playback too'
        : enabled ? 'Disable Video Flow' : 'Enable Video Flow'}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <rect x="5.5" y="6" width="13" height="12" rx="2" />
        <path d="M2 8v8M22 8v8" />
      </svg>
      {name}
      {!playback && <span aria-hidden="true">{enabled ? 'On' : 'Off'}</span>}
    </button>
  )
}
