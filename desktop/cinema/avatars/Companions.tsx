import { useEffect, useMemo, useRef, useState } from 'react'
import type { CueSheet, Cue } from '../../../contracts/types'
import { enabled, audioClips } from './localCast'
import { gapEnd, replyTo, spokenLine } from './context'
import { readClips, speechPose, type Clip } from './speechPose'
import { imported, quietSince } from './subtitles'
import { isAnimal, names, speaker } from './dialogue'
import { isProduce, produce } from '../produce'
import { opening } from '../crew'

type Turn = { audio: HTMLAudioElement; clip: Clip; deadline?: number; after?: number }
function useLocalCompanions(
  sheet: CueSheet | null,
  key: string | null,
  active: boolean,
  glance: () => void,
  readClock: () => number | null,
  driving = false,
  guests?: string[],
) {
  const preview =
    enabled &&
    typeof document !== 'undefined' &&
    document.querySelector('[data-animal-preview]') !== null
  const [actor, pick] = useState(() => {
    if (!enabled) return 'robot'
    try {
      const id = sessionStorage.getItem('asi.actor')
      if (id && (id === 'robot' || isAnimal(id) || isProduce(id))) return id
    } catch {}
    // Somebody chose him as a passenger earlier.
    return [opening.driver, 'tiger', 'dog', 'monkey', 'gorilla'].find(id => !guests?.includes(id))!
  })
  const [frog, show] = useState(preview)
  const [hop, jump] = useState(0)
  const [voice, speak] = useState(false)
  const session = useMemo(() => ({ actor, key, sheet, active, driving }), [actor, key, sheet, active, driving])
  const [optIn, allow] = useState<typeof session | null>(null)
  const localSrt = enabled && voice && sheet?.video_key === key && imported(sheet)
  const afterCaptions = localSrt && optIn === session
  const nextAside = useRef(0)
  const nextGlance = useRef(0)
  const [response, say] = useState<{ session: typeof session; text: string } | null>(null)
  const reply = response?.session === session ? response.text : ''
  useEffect(() => {
    if (!response) return
    const t = setTimeout(() => say(null), 5600)
    return () => clearTimeout(t)
  }, [response])
  const [query, edit] = useState('')
  const [problem, warn] = useState('')
  const [loaded, record] = useState<Record<string, boolean>>({})
  const generation = useRef(0)
  const clips = useRef(new Map<string, Clip>())
  const turn = useRef<Turn | null>(null)
  const expires = useRef(Infinity)
  const playhead = useRef<{ ms: number | null; cue: Cue | null; playing: boolean }>({
    ms: null, cue: null, playing: false,
  })
  const animal = active && !driving ? speaker(actor) : null
  function line(cue: Cue) {
    return animal ? spokenLine(sheet, cue, animal) : cue.text
  }
  const voiceLine=useRef<SpeechSynthesisUtterance|null>(null)
  function stop() {
    if(voiceLine.current){speechSynthesis.cancel();voiceLine.current=null}
    const current = turn.current
    turn.current = null
    if (current) {
      current.audio.onended = current.audio.onerror = null
      current.audio.pause()
    }
  }
  useEffect(() => {
    nextGlance.current = nextAside.current = 0
    allow(null)
    say(null)
    edit('')
    warn('')
    expires.current = Infinity
    playhead.current = { ms: null, cue: null, playing: false }
    const hide = () => {
      if (document.hidden) {
        generation.current++
        stop()
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      generation.current++
      stop()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [session])
  function play(text: string, ms: number | null, deadline?: number, after?: number) {
    stop()
    if (!animal || !voice || document.hidden) return
    if(!__STUDIO__){
      const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
      if(!voice)return warn('An installed English voice is required.')
      if(deadline!=null&&ms!=null&&ms+text.length*72>deadline)return
      const u=new SpeechSynthesisUtterance(text)
      u.voice=voice
      u.pitch={tiger:.88,monkey:1.15,dog:1,gorilla:.72,fox:1.1,produce:1.28}[animal]
      u.volume=.65
      u.onend=u.onerror=()=>{if(voiceLine.current===u)voiceLine.current=null}
      voiceLine.current=u
      speechSynthesis.speak(u)
      return
    }
    const clip = clips.current.get(text)
    if (!clip) {
      if (after != null) return
      warn('No local recording for this line. Captions only.')
      return
    }
    const rate = { monkey: 1.13, gorilla: 0.82, dog: 1.02, tiger: 0.93, fox: 1.06, produce: 1.1 }[animal]
    if (deadline != null && (ms == null || ms + clip.duration / rate > deadline)) return
    warn('')
    const audio = new Audio('data:audio/mpeg;base64,' + clip.data)
    const current = turn.current = { audio, clip, deadline, after }
    audio.preservesPitch = false
    audio.playbackRate = rate
    audio.volume = 0.65
    audio.onended = () => {
      if (turn.current === current) stop()
    }
    const rejected = () => {
      if (turn.current !== current) return
      stop()
      warn('Audio unavailable. Captions only.')
    }
    audio.onerror = rejected
    try { audio.play().catch(rejected) } catch { rejected() }
  }
  function frame(_now: number, ms: number | null, cue: Cue | null, playing: boolean, reduced: boolean) {
    if (!enabled || !animal) return 0
    if (ms == null || !Number.isFinite(ms) || ms < 0) ms = null
    if(!__STUDIO__&&voiceLine.current&&(!playing&&playhead.current.playing))stop()
    const prev = playhead.current
    const seek = ms !== prev.ms && (ms == null || prev.ms == null || ms < prev.ms ||
      ms - prev.ms > 500 || (!playing && !prev.playing))
    playhead.current = { ms, cue, playing }
    if (seek) nextGlance.current = nextAside.current = 0
    if (seek || (ms != null && ms > expires.current)) {
      expires.current = Infinity
      stop()
      if (reply) say(null)
    }
    const pending = turn.current
    if (pending?.deadline != null && (!playing || ms == null || ms >= pending.deadline ||
        (pending.after != null && (!sheet || !afterCaptions || !quietSince(sheet, ms, pending.after))))) stop()
    if (sheet && cue && ms != null && playing && prev.cue !== cue && !seek &&
        ms - cue.at_ms < 400 && (!turn.current || turn.current.deadline != null)) {
      if (!reduced && ms >= nextGlance.current) {
        glance()
        nextGlance.current = ms + 8000
      }
      const end = gapEnd(sheet, cue)
      if (end != null) play(line(cue), ms, end)
      else if (afterCaptions && ms >= nextAside.current && quietSince(sheet, ms, cue.at_ms)) {
        const text = line(cue)
        if (!__STUDIO__ || clips.current.has(text)) {
          nextAside.current = ms + 4500
          play(text, ms, Infinity, cue.at_ms)
        }
      }
    }
    const current = turn.current
    if(!__STUDIO__&&voiceLine.current&&!reduced)return .5+.5*Math.sin(_now*.028)
    if (reduced || !current || current.audio.paused || current.audio.ended) return 0
    return speechPose(current.clip, current.audio.currentTime)
  }
  function ask(text: string) {
    if (!animal || !text.trim()) return
    let ms: number | null = null
    // A user can seek and submit in the same frame. Never answer from a stale poll.
    try {
      if (sheet && sheet.video_key === key) ms = readClock()
    } catch {}
    if (ms == null || !Number.isFinite(ms) || ms < 0) ms = null
    playhead.current.ms = ms
    const result = replyTo(sheet, key, ms, text, animal)
    expires.current = result.expires
    say({ session, text: result.text })
    edit('')
    glance()
    play(result.text, ms)
  }
  const controls = enabled && active && (
    <div className="asi-cast">
      <label>
        Chauffeur{' '}
        <select
          aria-label="Chauffeur"
          data-dismiss
          disabled={driving}
          value={actor}
          onChange={(e) => {
            pick(e.target.value)
            try {
              sessionStorage.setItem('asi.actor', e.target.value)
            } catch {}
            glance()
          }}
        >
          <option value="robot">Robot</option>
          {Object.entries(names).map(([v, n]) => (
            <option key={v} value={v} disabled={guests?.includes(v)}>
              {n}
            </option>
          ))}
          <optgroup label="Fruit & veg">
            {Object.entries(produce).map(([v, n]) => (
              <option key={v} value={v} disabled={guests?.includes(v)}>{n}</option>
            ))}
          </optgroup>
        </select>
      </label>
      <button type="button" aria-pressed={frog} onClick={() => show(!frog)}>
        Tree frog
      </button>
      {frog && (
        <button type="button" data-dismiss onClick={() => jump((n) => n + 1)}>
          Hop
        </button>
      )}
      {animal && (
        <button
          type="button"
          aria-pressed={voice}
          onClick={async () => {
            const token = ++generation.current
            stop()
            if (voice) {
              allow(null)
              speak(false)
              return
            }
            try {
              if(!__STUDIO__){
                const voices=window.speechSynthesis?.getVoices()
                if(!voices?.some(v=>v.localService&&v.lang.startsWith('en')))return warn('No installed English voice available. Try again after voices load.')
                speak(true);warn('');return
              }
              const pack = await readClips(await audioClips())
              if (token !== generation.current) return
              clips.current = pack
              speak(true)
              warn('')
            } catch {
              if (token === generation.current) warn('Voice pack unavailable.')
            }
          }}
        >
          Voice {voice ? 'on' : 'off'}
        </button>
      )}
      {enabled && animal && localSrt && (
        <button type="button" aria-pressed={afterCaptions}
          onClick={() => {
            if (turn.current?.after != null) stop()
            allow(afterCaptions ? null : session)
          }}>
          Speak after captions
        </button>
      )}
      {animal && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            ask(query)
          }}
        >
          <input
            maxLength={200}
            aria-label="Ask your chauffeur"
            placeholder="Ask about the scene…"
            autoComplete="off"
            value={query}
            onChange={(e) => edit(e.target.value)}
          />
          <button type="submit" disabled={!query.trim()}>
            Ask
          </button>
          <button type="button" onClick={() => ask('What happened?')}>
            Recap
          </button>
        </form>
      )}
      {animal && <small>Local dialogue · Last 45 seconds, greetings and jokes</small>}
      {animal && reply && (
        <strong aria-live="polite">
          {animal === 'produce' ? produce[actor] : names[animal]} · {reply}
        </strong>
      )}
      <span aria-live="polite">
        {problem ||
          ((animal && loaded[actor] === false) || (frog && loaded.frog === false)
            ? 'Character unavailable.'
            : (animal && !loaded[actor]) || (frog && !loaded.frog)
              ? 'Preparing character…'
              : '')}
      </span>
    </div>
  )
  return {
    actor,
    loaded,
    ask,
    frog,
    hop,
    controls,
    response: animal && response?.session === session ? response.text : '',
    pending:
      active && ((animal && !loaded[actor]) || (frog && !loaded.frog))
        ? problem ||
          ((animal && loaded[actor] === false) || loaded.frog === false
            ? 'Character unavailable.'
            : 'Preparing character…')
        : '',
    frame,
    line,
    actorReady: (name: string, ok: boolean) => record((old) => ({ ...old, [name]: ok })),
  }
}

export const useCompanions = useLocalCompanions
