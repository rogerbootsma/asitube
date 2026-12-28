import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

const icons = {
  Venue: 'M3 5h18v12H3z M8 21h8 M12 17v4 M7 12l3-3 3 3 2-2 2 2',
  Driver: 'M6 13V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v7 M6 13h12 M6 13v-2a2 2 0 0 0-4 0v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2 M6 18v3 M18 18v3',
  View: 'M2 12Q12-3 22 12 12 27 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  Films: 'M3 4h18v16H3z M7 4v16 M17 4v16 M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10',
  Settings:
    'M3 6h4m4 0h10 M3 12h11m4 0h3 M3 18h4m4 0h10 M11 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M11 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
}
type Menu = keyof typeof icons
export function Dock({
  children,
  sections,
  extra,
  center,
  driverLabel = 'Driver',
  onVenueOpen,
}: {
  children: ReactNode
  sections: Record<Menu, ReactNode>
  extra: ReactNode
  center?: { label: string; run: () => void }
  driverLabel?: string
  onVenueOpen?: () => void
}) {
  const label = (name: Menu) => name === 'Driver' ? driverLabel : name
  const [active, open] = useState<Menu | null>(null)
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    if (!active) return
    const outside = (e: PointerEvent | FocusEvent) => {
      if (!ref.current?.contains(e.target as Node)) open(null)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [active])
  function close() {
    open(null)
    last.current?.focus({ preventScroll: true })
  }
  return (
    <div
      className="asi-dock"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && active) {
          e.preventDefault()
          close()
        }
      }}
    >
      <div className="asi-screen" onPointerDown={() => open(null)}>
        {children}
      </div>
      {extra}
      <div
        ref={ref}
        role="group"
        aria-label="Cinema menus"
        className="asi-tools"
        onClick={(e) => {
          if ((e.target as Element).closest('button[data-dismiss]')) close()
        }}
        onChange={(e) => {
          if ((e.target as Element).matches('[data-dismiss]')) close()
        }}
      >
        {center && (
          <button type="button" className="asi-launch asi-center" aria-label={center.label}
            title={center.label} onClick={() => { open(null); center.run() }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="7.5" />
              <path d="M12 2v5m0 10v5M2 12h5m10 0h5" />
              <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
            </svg>
            <span>{center.label}</span>
          </button>
        )}
        {(Object.keys(icons) as Menu[]).map(
          (name) =>
            sections[name] && (
              <div className="asi-tool" key={name}>
                <button
                  type="button"
                  className="asi-launch"
                  aria-label={label(name)}
                  title={label(name)}
                  aria-expanded={active === name}
                  aria-controls={id + name}
                  onClick={(e) => {
                    if (name === 'Venue' && active !== name) onVenueOpen?.()
                    last.current = e.currentTarget
                    open(active === name ? null : name)
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={icons[name]} />
                  </svg>
                  <span>{label(name)}</span>
                </button>
                <div
                  role="region"
                  aria-label={label(name)}
                  id={id + name}
                  hidden={active !== name}
                  className="asi-panel"
                >
                  <div className="asi-heading">
                    <b>{label(name)}</b>
                    <button type="button" aria-label="Close menu" onClick={close}>
                      ×
                    </button>
                  </div>
                  {sections[name]}
                </div>
              </div>
            ),
        )}
      </div>
    </div>
  )
}
