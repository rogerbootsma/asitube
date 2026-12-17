export function ScreenCorner({onClose, label}: {onClose: () => void; label: string}) {
  return (
    <div className="screenCorner">
      <button type="button" className="closeScreen" aria-label={label} title="Return to stream" onClick={onClose}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18"/>
        </svg>
      </button>
    </div>
  )
}
