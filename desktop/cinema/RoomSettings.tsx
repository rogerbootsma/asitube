import { useState } from 'react'
import type { Venue } from '../../contracts/types'

// Index 0 preserves each original shader. Twilight has its own roadside scene.
export const moods = {
  desert: ['Space', 'Milky Way', 'Meteor Shower', 'Twilight'],
  yacht: ['Calm Sunset', 'Night Storm Waves & Rain'],
}
const policies = {
  Locked: 'No guest entry.',
  'Invite Only': 'Only invited guests could join.',
  'Friends Open': 'Mutual friends could join.',
}

export function RoomSettings({
  venue,
  unavailable,
  mood,
  change,
}: {
  venue: Venue
  unavailable: boolean
  mood: string
  change: (value: string) => void
}) {
  const [capacity, resize] = useState(4)
  const [policy, setPolicy] = useState<keyof typeof policies>('Invite Only')
  const [open, toggle] = useState(false)
  return (
    <div className="asi-settings">
      {venue !== 'cosmos' && (
        <label>
          Mood
          <select
            aria-label="Mood · Atmosphere"
            disabled={unavailable}
            value={mood}
            onChange={(e) => change(e.target.value)}
          >
            {moods[venue].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      )}
      <button type="button" aria-expanded={open} onClick={() => toggle(!open)}>
        Seat preview <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="asi-layout">
          <strong>Local preview only</strong>
          <div className="asi-seatmap" aria-hidden="true">
            {Array.from({ length: capacity }, (_, k) => (
              <i key={k} />
            ))}
          </div>
          <label>
            Capacity{' '}
            <select value={capacity} onChange={(e) => resize(Number(e.target.value))}>
              {[2, 4, 8, 16].map((n) => (
                <option key={n} value={n}>
                  {n} seats
                </option>
              ))}
            </select>
          </label>
          <label>
            Privacy{' '}
            <select value={policy} onChange={(e) => setPolicy(e.target.value as keyof typeof policies)}>
              {Object.keys(policies).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <span aria-live="polite">{policies[policy]} No live seats or invites.</span>
        </div>
      )}
    </div>
  )
}
