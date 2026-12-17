import { useEffect, useMemo, useRef, useState } from 'react'
import type { Film } from '../../contracts/types'

// Critically damped spring, exact solution for a constant goal within one frame.
export function advance(s: { angle: number; speed: number }, goal: number, ms: number, still: boolean) {
  if (still) {
    s.angle = goal
    s.speed = 0
    return
  }
  const dt = Math.min(0.1, ms / 1000),
    w = 7,
    decay = Math.exp(-w * dt)
  const offset = s.angle - goal,
    step = (s.speed + w * offset) * dt
  s.angle = goal + (offset + step) * decay
  s.speed = (s.speed - w * step) * decay
}

type Props = {
  greet?: () => void
  films: readonly Film[]
  aim: (direction: number) => void
  genre: string
  select: (g: string) => void
  twilight: boolean
  switchSky: () => void
  onSelect: (key: string) => void
}
export function Targets({ greet, films, aim, genre, select, twilight, switchSky, onSelect }: Props) {
  const genres = useMemo(() => [...new Set(films.map((f) => f.genre))], [films])
  const [start, move] = useState(0)
  const visible = genres.slice(start, start + 3)
  const timer = useRef<number | undefined>(undefined)
  function steer(value: number) {
    clearTimeout(timer.current)
    aim(value)
  }
  useEffect(
    () => () => {
      clearTimeout(timer.current)
    },
    [],
  )
  const options = films.filter((f) => f.genre === genre)
  return (
    <>
      {!!visible.length && (
        <div className="asi-signs" aria-label="Drive toward a genre" role="navigation">
          {visible.map((name, i) => {
            const direction = ((i - (visible.length - 1) / 2) * 3) / visible.length
            return (
              <button
                type="button"
                aria-pressed={genre === name}
                key={name}
                title={name}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse')
                    timer.current = window.setTimeout(() => aim(direction), 140)
                }}
                onPointerLeave={() => clearTimeout(timer.current)}
                onFocus={() => steer(direction)}
                onClick={() => {
                  steer(direction)
                  select(name)
                  greet?.()
                  if (twilight) switchSky()
                }}
              >
                <span>{name}</span>
              </button>
            )
          })}
        </div>
      )}
      <div className="asi-cabin-controls">
        {genres.length > 3 && (
          <button
            type="button"
            onClick={() => {
              move(start + 3 >= genres.length ? 0 : start + 3)
              steer(0)
              select('')
            }}
          >
            More genres
          </button>
        )}
        {!!options.length && (
          <span className="asi-route">
            <select
              aria-label={'Films in ' + genre}
              value=""
              onChange={(e) => onSelect(e.target.value)}
            >
              <option value="" disabled>
                {genre} · {options.length} {options.length === 1 ? 'film' : 'films'}
              </option>
              {options.map((f) => (
                <option key={f.video_key} value={f.video_key}>
                  {f.title}
                </option>
              ))}
            </select>
          </span>
        )}
      </div>
    </>
  )
}
