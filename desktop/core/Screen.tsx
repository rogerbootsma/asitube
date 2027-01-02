'use client'
import { asset } from './assets'
import { useEffect, useImperativeHandle, type Ref, useRef, useState, type ReactNode } from 'react'
import Cinema from '../cinema/Cinema'
import type { CueSheet, Film, Featured } from '@contracts'
import type { Venue } from './venue'
import { watch, source } from './links'
import { ScreenCorner } from './ScreenCorner'
import { playbackMenus } from '../../src/playbackMenus'
import { Art } from './Art'
type Player = {
  getPlayerState(): number
  getCurrentTime(): number
  loadVideoById?(id: string): void
  pause(): void
  destroy(): void
}
export type Playback = { play: (key:string) => void; switchFilm: (key:string) => void }
export function Screen({
  playback,
  film,
  initialVenue,
  onVenue,
  cues,
  previewArt,
  roomMode,
  screenPalette,
  roomNavigation,
  playNext,
  onCloseScreen,
  onPauseChange,
  onPlayingChange,
  onCompactChange,
  renderControls,
}: {
  playback?: Ref<Playback>
  film: Film
  initialVenue: Venue
  onVenue: (venue: Venue) => void
  cues: boolean
  previewArt?: number
  /** A persistent host can keep the room mounted before a film is selected. */
  roomMode?: 'browse' | 'drive-in' | '2d'
  screenPalette?: Float32Array
  roomNavigation?: (key: string) => void
  playNext?: string
  onCloseScreen?: () => void
  onPauseChange: (paused: boolean) => void
  onPlayingChange?: (playing: boolean) => void
  onCompactChange: (compact: boolean) => void
  renderControls?: (state: {
    open: boolean
    consent: boolean
    failed: boolean
    switchFilm: (key: string) => void
    unload: () => void
  }) => ReactNode
}) {
  const key = film.video_key,
    [provider, id] = key.split(':'),
    yt = provider === 'yt'
  const [mode, enter] = useState<'lobby' | '2d' | 'drive-in'>('lobby'),
    [permission, setPermission] = useState<{ session: string; initialId: string; play?: boolean } | null>(null),
    [failed, fail] = useState(false)
  const browsing = roomMode === 'browse'
  const open = browsing || (roomMode ?? mode) === 'drive-in'
  const session = key + '/' + (roomMode ?? mode)
  const consent = !browsing && permission?.session === session
  const initialId = permission?.initialId ?? ''
  const allow = (value: boolean) => setPermission(value ? { session, initialId: id } : null)
  const [filmState, setFilmState] = useState(-1)
  useEffect(() => onPlayingChange?.(consent && !failed && filmState === 1), [consent, failed, filmState, onPlayingChange])
  // Hold the group together during a pause, seek or buffering event.
  const [gathered, gather] = useState(false)
  const [playStart, setPlayStart] = useState(0)
  const [poster, showPoster] = useState(false)
  useEffect(() => {
    const follow = (event?: HashChangeEvent) => {
      setPermission((p) => !event && p?.session === session ? p : null)
      fail(false)
      showPoster(location.hash === '#2d' && previewArt !== undefined)
      enter(location.hash === '#drive-in' ? 'drive-in' : location.hash === '#2d' ? '2d' : 'lobby')
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [key, previewArt, roomMode, session])
  const [featured, set] = useState<Featured>({ schema_version: '1.0.0', films: [film] })
  const [sheet, update] = useState<CueSheet | null>(null)
  const target = useRef<HTMLDivElement>(null),
    clock = useRef<Player | null>(null)
  const ended = useRef<(() => void) | null>(null)
  const started = useRef(false)
  useEffect(() => {
    ended.current = playNext && consent && roomMode === 'drive-in'
      ? () => switchFilm(playNext) : null
    return () => { ended.current = null }
  })
  useImperativeHandle(playback, () => ({
    switchFilm,
    play(next) {
      // Only the explicit thumbnail button grants permission, never a URL or history entry.
      if (!roomNavigation || !browsing || !/^yt:[\w-]{11}$/.test(next)) return
      setPermission({session: next + '/drive-in', initialId: next.slice(3), play: true})
      roomNavigation(next)
    },
  }))
  function switchFilm(next: string) {
    if (!roomNavigation || next === key) return
    const player = clock.current
    // Clicks and explicitly queued films reuse this player. Ordinary
    // navigation, history and 2D still unload it.
    if (roomMode === 'drive-in' && consent && permission && yt &&
        /^yt:[\w-]{11}$/.test(next) && player?.loadVideoById) {
      try {
        started.current = false
        player.loadVideoById(next.slice(3))
        setPermission({ ...permission, session: next + '/drive-in' })
      } catch {
        allow(false)
      }
    }
    roomNavigation(next)
  }
  useEffect(() => {
    if (!open) return
    const stop = new AbortController()
    fetch(asset('/featured.json'), { signal: stop.signal })
      .then((r) => r.json())
      .then((data: Featured) => {
        if (data.schema_version === '1.0.0' && Array.isArray(data.films))
          set(
            data.films.some((f) => f.video_key === key)
              ? data
              : { ...data, films: [film, ...data.films.slice(0, 499)] },
          )
      })
      .catch(() => {})
    if (cues && yt)
      fetch(asset('/cues/yt/' + id + '.json'), { signal: stop.signal })
        .then((r) => r.json())
        .then((data: CueSheet) => {
          if (
            data.schema_version === '1.0.0' &&
            data.video_key === key &&
            Array.isArray(data.cues) &&
            data.cues.every(
              (c, i, a) =>
                Number.isInteger(c.at_ms) &&
                c.at_ms >= 0 &&
                (!i || a[i - 1].at_ms < c.at_ms) &&
                Number.isInteger(c.duration_ms) &&
                c.duration_ms > 0 &&
                typeof c.text === 'string',
            )
          )
            update(data)
        })
        .catch(() => {})
    return () => stop.abort()
  }, [open, key, cues, film, id, yt])
  useEffect(() => {
    if (!consent || !initialId || !target.current) return
    const host = target.current
    const room = host.closest<HTMLElement>('.watch[data-room="drive-in"]')
    const menus = room && playbackMenus(room, onPauseChange)
    const frame=document.createElement('iframe')
    frame.title='YouTube cinema'
    frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media'
    frame.src='/player.html'
    let id=initialId, ms=0, state=-1
    // The host sends a sample every 100 ms. Only a new film or a real pause
    // arms the next Play. Buffering alone must never expand a compact film.
    let awaitingPlay=true
    const send=()=>frame.contentWindow?.postMessage({film:id,play:permission?.play===true},location.origin)
    const timeout=setTimeout(()=>fail(true),18000)
    const player:Player={
      getCurrentTime:()=>ms/1000,
      getPlayerState:()=>state,
      loadVideoById(next){id=next;ms=0;state=-1;setFilmState(-1);awaitingPlay=true;gather(false);menus?.(state);send()},
      pause:()=>frame.contentWindow?.postMessage({film:id,pause:true}, location.origin),
      destroy:()=>frame.remove()
    }
    function listen(e:MessageEvent){
      if(e.origin!==location.origin||e.source!==frame.contentWindow)return
      const data=e.data
      if(data?.init)return send()
      if(data?.id!==id)return
      if(data.ready){clearTimeout(timeout);clock.current=player;fail(false)}
      if(data.error){clearTimeout(timeout);state=-1;setFilmState(-1);menus?.(state);gather(false);fail(true);return}
      if(Number.isFinite(data.ms)){
        ms=data.ms
        state=data.state ?? (data.playing ? 1 : 2)
        // Buffering keeps the last lamp state.
        if(state===0 || state===1 || state===2) setFilmState(state)
        if(state===2)awaitingPlay=true
        if(state===1){
          if(awaitingPlay)setPlayStart(n=>n+1)
          awaitingPlay=false
          gather(true)
        }
        if(state===0)gather(false)
        menus?.(state)
      }
      if(data.ended){setFilmState(0);gather(false);menus?.(0);ended.current?.()}
    }
    window.addEventListener('message',listen)
    host.append(frame)
    return ()=>{
      clearTimeout(timeout)
      window.removeEventListener('message',listen)
      menus?.(-1)
      clock.current=null
      setFilmState(-1)
      gather(false)
      player.destroy()
    }
  }, [consent, initialId, yt, onPauseChange])
  if (!roomMode && mode === 'lobby')
    return (
      <section className="lobby">
        <Art />
        <button
          className="cta"
          onClick={() => {
            location.hash = 'drive-in'
          }}
        >
          ▶　Open screening room
        </button>
        <a className="flatChoice" href="#2d">
          {previewArt === undefined ? 'Watch in 2D · Free' : 'Preview in 2D'}
        </a>
        <noscript>
          {previewArt === undefined
            ? 'Use the original source link below for playback without JavaScript.'
            : 'Enable JavaScript for the fictional preview.'}
        </noscript>
      </section>
    )
  const name = yt ? 'YouTube' : 'X'
  const playerView = browsing ? null : (
    <div className="player">
      {previewArt !== undefined ? (
        poster ? (
          <div className="embed previewPrint">
            <Art variant={previewArt} />
            <button onClick={() => showPoster(false)}>Close artwork ×</button>
          </div>
        ) : (
          <div>
            <p>
              {open
                ? 'Venue preview · Choose a genre to steer.'
                : 'Fictional film · Artwork preview'}
            </p>
            <button className="cta" onClick={() => showPoster(true)}>
              View artwork
            </button>
          </div>
        )
      ) : !consent ? (
        <div>
          <p>Allow YouTube playback for this session, including queued films? Google receives device and viewing data and may use cookies. Return home to disconnect. <a href="/privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">Terms</a></p>
          <button className="cta" onClick={() => allow(true)}>
            Load {name}
          </button>
        </div>
      ) : (
        <div key="provider" className={yt ? 'embed' : 'embed post'} ref={target} />
      )}
      {/* Both masked layers travel with the projected screen. Keep the provider node stable. */}
      {open && (initialVenue === 'classic' || initialVenue === 'station' || initialVenue === 'house') && yt && consent && gathered && !failed && <>
        <div className="filmHalo" data-picture="" aria-hidden="true" />
        <div className="filmSpill" aria-hidden="true" />
      </>}
    </div>
  )
  return (
    <>
      {open ? (
        <Cinema
          onReturnToFlow={onCloseScreen}
          gathered={consent && !failed && gathered}
          playStart={playStart}
          screenPalette={screenPalette}
          featured={featured}
          initialVenue={initialVenue}
          onVenue={onVenue}
          filmState={consent && !failed ? filmState : -1}
          playbackFailed={consent && failed}
          consent={consent && !failed}
          pauseFilm={() => clock.current?.pause()}
          onCompactChange={onCompactChange}
          initialVideoKey={key}
          onSelect={(k) => {
            if (k !== key && featured.films.some((f) => f.video_key === k)) {
              if (roomNavigation) roomNavigation(k)
              else location.assign(watch(k) + '#drive-in')
            }
          }}
          currentTimeMs={() => {
            const player = clock.current
            if (!player || ![1, 2, 3].includes(player.getPlayerState())) return null
            const ms = player.getCurrentTime() * 1000
            return Number.isFinite(ms) && ms >= 0 ? Math.round(ms) : null
          }}
          playing={() => clock.current?.getPlayerState() === 1}
          cueSheet={sheet}
        >
          {playerView && onCloseScreen ? (
            <>
              {playerView}
              <ScreenCorner label="Close video and return to stream" onClose={onCloseScreen} />
            </>
          ) : playerView}
        </Cinema>
      ) : (
        <div className="plainScreen">{playerView}</div>
      )}
      {renderControls ? (
        renderControls({
          open,
          consent,
          failed,
          switchFilm,
          unload: () => {
            allow(false)
            fail(false)
          },
        })
      ) : (
        <>
          <div className="viewMode">
            <a className="line" href={open ? '#2d' : '#drive-in'}>
              {open
                ? previewArt === undefined
                  ? 'Watch in 2D · Free'
                  : 'Preview in 2D'
                : 'Enter 3D cinema'}
            </a>
            {consent && <small>Changing view unloads the player.</small>}
            {yt && previewArt === undefined && (
              <small>
                <a href="https://www.youtube.com/t/terms" rel="noreferrer">
                  YouTube terms
                </a>{' '}
                ·{' '}
                <a href="https://policies.google.com/privacy" rel="noreferrer">
                  Google privacy
                </a>
              </small>
            )}
          </div>
          {failed && (
            <p role="alert">
              Embed unavailable.{' '}
              <a className="line" href={source(key)}>
                Open on {name} ↗
              </a>
            </p>
          )}
          {consent && (
            <button className="disconnect" onClick={() => location.reload()}>
              Unload player
            </button>
          )}
        </>
      )}
    </>
  )
}
