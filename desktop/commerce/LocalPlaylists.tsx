'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Film } from '../../contracts/types'
import { type List, initial, tidy, validName, validKey, loadPlaylists, observePlaylists } from '../../src/playlists'
import css from './localPlaylists.module.css'

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
const countLabel = (n: number) => (n === 1 ? '1 film' : n + ' films')

export function usePlaylists() {
  const [lists, setLists] = useState<List[]>(initial)
  const [panel, setPanel] = useState<{ key: string | null } | null>(null)
  const [warning, warn] = useState('')
  const [message, announce] = useState('')
  const store = useRef<ReturnType<typeof loadPlaylists> | null>(null)
  useEffect(() => {
    function reload() {
      store.current = loadPlaylists()
      setLists(store.current.lists)
      warn(store.current.warning)
      announce('')
    }
    reload()
    return observePlaylists(reload)
  }, [])
  const update = useCallback((next: List[]) => {
    setLists(next)
    if (store.current) warn(store.current.save(next))
  }, [])
  const keys = useMemo(() => new Set(lists.flatMap((l) => l.keys)), [lists])
  const saved = useCallback((key: string) => keys.has(key), [keys])
  const manage = useCallback((key: string) => {
    if (validKey(key)) setPanel({ key })
  }, [])
  const browse = useCallback(() => setPanel({ key: null }), [])
  const dismiss = useCallback(() => {
    setPanel(null)
    announce('')
  }, [])
  return {
    saved,
    manage,
    browse,
    count: keys.size,
    isOpen: !!panel,
    lists,
    panel,
    warning,
    message,
    announce,
    update,
    dismiss,
  }
}

const icons = {
  close: 'M6 6l12 12M6 18 18 6',
  back: 'M20 12H4m7-7-7 7 7 7',
  saved: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  list: 'M3 5h17M3 10h11M3 15h8M16 14l5 3-5 3Z',
  later: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  next: 'm9 6 6 6-6 6',
  add: 'M12 5v14M5 12h14',
  check: 'm5 12 4 4L19 6',
  play: 'm7 4 12 8-12 8Z',
  minus: 'M5 12h14',
}
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}
type Props = {
  library: ReturnType<typeof usePlaylists>
  films: readonly Film[]
  onWatch: (key: string) => void
}
export function PlaylistDialog(props: Props) {
  const { panel } = props.library
  if (!panel) return null
  // Keep the host card's clipping and button styles out of the modal.
  return createPortal(
    <Panel {...props} key={panel.key ?? 'browse'} target={panel.key} />,
    document.body,
  )
}

function Panel({ library, films, onWatch, target }: Props & { target: string | null }) {
  const { lists, warning, update, dismiss, message, announce } = library
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const title = useId(),
    hint = useId(),
    problem = useId()
  const [selected, select] = useState<string | null>(null)
  const [name, edit] = useState('')
  const [error, setError] = useState('')
  const lookup = useMemo(() => new Map(films.map((f) => [f.video_key, f])), [films])
  const current = selected === null ? undefined : lists.find((l) => l.name === selected)
  const film = target === null ? undefined : lookup.get(target)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>('h2')?.focus()
  }, [selected])
  function close() {
    dialog.current?.close()
    dismiss()
  }
  function changeList(list: List, key: string) {
    const removing = list.keys.includes(key)
    const keys = removing ? list.keys.filter((k) => k !== key) : [key, ...list.keys]
    update(lists.map((l) => (l === list ? { ...l, keys } : l)))
    announce((removing ? 'Removed from ' : 'Added to ') + list.name)
  }
  function create() {
    const value = tidy(name)
    if (!validName(value) || lists.some((l) => sameName(l.name, value))) {
      setError(!validName(value) ? 'Enter a playlist name.' : 'This playlist already exists.')
      field.current?.focus()
      return
    }
    update([...lists, { name: value, keys: film ? [film.video_key] : [] }])
    announce(film ? 'Created ' + value + ' and added the film.' : 'Created ' + value + '.')
    edit('')
    setError('')
  }
  function openList(name: string | null) {
    select(name)
    setError('')
    announce('')
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      aria-describedby={hint}
      className={css.modal}
      onClose={(e) => {
        if (!e.currentTarget.open) dismiss()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className={css.panel}>
        <header className={css.heading}>
          {current ? (
            <button
              type="button"
              className={css.icon}
              onClick={() => openList(null)}
              aria-label="All playlists"
            >
              <Icon name="back" />
            </button>
          ) : (
            <span className={css.mark}>
              <Icon name="saved" />
            </span>
          )}
          <div>
            <h2 id={title} tabIndex={-1} dir="auto">
              {current?.name ?? (target ? 'Save to playlist' : 'Playlists')}
            </h2>
            <p id={hint} dir="auto">
              {target
                ? (film?.title ?? 'Film unavailable')
                : current
                  ? countLabel(current.keys.length)
                  : countLabel(library.count) +
                    (warning ? ' in playlists' : ' saved in this browser')}
            </p>
          </div>
          <button className={css.icon} type="button" onClick={close} aria-label="Close playlists">
            <Icon name="close" />
          </button>
        </header>
        {warning && (
          <p role="alert" className={css.warning}>
            {warning}
          </p>
        )}
        <div className={css.body}>
          {current ? (
            <>
              {!current.keys.length && (
                <p className={css.empty}>No films yet. Save a film from its card to add it here.</p>
              )}
              {current.keys.map((key) => {
                const item = lookup.get(key)
                return (
                  <div key={key} className={css.row}>
                    {item ? (
                      <button
                        type="button"
                        className={css.play}
                        aria-label={'Watch ' + item.title}
                        onClick={() => {
                          close()
                          onWatch(item.video_key)
                        }}
                      >
                        <span className={css.tile}>
                          <Icon name="play" />
                        </span>
                        <span className={css.details}>
                          <b dir="auto">{item.title}</b>
                          <small dir="auto">{item.genre}</small>
                        </span>
                      </button>
                    ) : (
                      <span className={css.missing}>Film unavailable in this collection</span>
                    )}
                    <button
                      className={css.icon}
                      type="button"
                      aria-label={
                        'Remove ' + (item?.title ?? 'unavailable film') + ' from ' + current.name
                      }
                      title="Remove from playlist"
                      onClick={() => changeList(current, key)}
                    >
                      <Icon name="minus" />
                    </button>
                  </div>
                )
              })}
              {current !== lists[0] && !current.keys.length && (
                <button
                  type="button"
                  className={css.remove}
                  onClick={() => {
                    update(lists.filter((l) => l !== current))
                    openList(null)
                    announce('Deleted ' + current.name)
                  }}
                >
                  Delete empty playlist
                </button>
              )}
            </>
          ) : (
            lists.map((list, i) => {
              const active = !!target && list.keys.includes(target)
              const unavailable = !!target && !film && !active
              return (
                <button
                  type="button"
                  key={list.name}
                  className={css.choice}
                  disabled={unavailable}
                  aria-label={list.name}
                  aria-pressed={target ? active : undefined}
                  title={
                    target ? (active ? 'Remove from ' : 'Add to ') + list.name : 'Open ' + list.name
                  }
                  onClick={() => (target ? changeList(list, target) : openList(list.name))}
                >
                  <span className={css.tile}>
                    <Icon name={i === 0 ? 'later' : 'list'} />
                  </span>
                  <span className={css.details}>
                    <b dir="auto">{list.name}</b>
                    <small>{countLabel(list.keys.length)}</small>
                  </span>
                  <span className={css.toggle}>
                    {target && <span>{active ? 'Remove' : 'Add'}</span>}
                    <Icon name={!target ? 'next' : active ? 'check' : 'add'} />
                  </span>
                </button>
              )
            })
          )}
        </div>
        {!current && (!target || film) && (
          <form
            className={css.form}
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              create()
            }}
          >
            <label htmlFor={title + '-new'}>New playlist</label>
            <div>
              <input
                id={title + '-new'}
                ref={field}
                autoComplete="off"
                dir="auto"
                placeholder="Playlist name"
                maxLength={64}
                value={name}
                onChange={(e) => {
                  edit(e.target.value)
                  setError('')
                }}
                aria-invalid={!!error}
                aria-describedby={error ? problem : undefined}
              />
              <button type="submit">{film ? 'Create & add' : 'Create'}</button>
            </div>
            {error && (
              <p id={problem} role="alert" className={css.problem}>
                {error}
              </p>
            )}
          </form>
        )}
        <span role="status" className={css.sr}>
          {message}
        </span>
      </div>
    </dialog>
  )
}
