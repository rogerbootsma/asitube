import { isProduce } from './produce'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CueSheet } from '../../contracts/types'
import { YouTubeComment, type DrawerState } from './YouTubeComment'
import { localTrack } from './avatars/subtitles'

type Recognition = {
  processLocally: boolean
  lang: string
  start(): void
  abort(): void
  onresult: (event: { results: { transcript: string }[][] }) => void
  onerror: () => void
  onend: () => void
}
type BrowserSpeech = { new(): Recognition }
const paths = {
  talk: 'M20 11a8 8 0 0 1-8 8H5l1-3a8 8 0 1 1 14-5ZM8 11h.1m3.9 0h.1m3.9 0h.1',
  mic: 'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4',
  comment: 'M7 17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-6 4Z M7 8h10M7 12h6',
  close: 'M6 6l12 12M6 18 18 6',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function WatchBar({ animal, film, title, signoffVenue, compact, ask, close, hasTrack, setTrack }: {
  compact: boolean
  signoffVenue?: string
  title?: string
  animal: string | null
  film: string
  ask: (text: string) => void
  close?: () => void
  hasTrack: boolean
  setTrack: (sheet: CueSheet | null) => void
}) {
  const [open, expand] = useState(false)
  const [question, edit] = useState('')
  const [note, notify] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const mic = useRef<Recognition | null>(null)
  const [listening, listen] = useState(false)
  const revision = useRef(0)
  const name = animal && (isProduce(animal) ? 'driver' : animal[0].toUpperCase() + animal.slice(1))
  const [drawer, setDrawer] = useState<DrawerState>('closed')
  const commenting = drawer === 'open'
  const commentButton = useRef<HTMLButtonElement>(null)
  const youtube = /^yt:[a-zA-Z0-9_-]{11}$/.test(film)
  // WatchBar is keyed by film. Only undo an automatic dismissal, never a manual one.
  useLayoutEffect(() => {
    setDrawer(previous => previous === 'closed' ? previous : compact ? 'stowed' : 'open')
  }, [compact])
  function closeComment() {
    setDrawer('closed')
    commentButton.current?.focus({ preventScroll: true })
  }
  function stop() {
    const r = mic.current
    mic.current = null
    r?.abort()
    listen(false)
  }
  useEffect(() => {
    const hide = () => { if (document.hidden) stop() }
    const outside = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) {
        stop()
        notify('')
        expand(false)
      }
    }
    document.addEventListener('visibilitychange', hide)
    document.addEventListener('pointerdown', outside)
    return () => {
      revision.current++
      document.removeEventListener('visibilitychange', hide)
      document.removeEventListener('pointerdown', outside)
      stop()
    }
  }, [])
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }) }, [open])
  function collapse() {
    setDrawer('closed')
    stop()
    notify('')
    expand(false)
  }
  function send(text: string) {
    if (!text.trim()) return
    collapse()
    ask(text)
    edit('')
  }
  function dictate() {
    setDrawer('closed')
    if (mic.current) return stop()
    expand(true)
    notify('')
    const api = window as Window & { SpeechRecognition?: BrowserSpeech; webkitSpeechRecognition?: BrowserSpeech }
    const Speech = api.SpeechRecognition ?? api.webkitSpeechRecognition
    const unavailable = () => {
      stop()
      notify('Local dictation unavailable. Type a question instead.')
    }
    if (!Speech) return unavailable()
    try {
      const r = new Speech()
      // Do not fall back to a hosted speech service.
      if (!('processLocally' in r)) return unavailable()
      r.processLocally = true
      r.lang = 'en-US'
      mic.current = r
      r.onresult = e => {
        if (mic.current === r) edit(e.results[0][0].transcript.slice(0,200))
      }
      r.onerror = () => { if (mic.current === r) unavailable() }
      r.onend = () => {
        if (mic.current === r) { mic.current = null; listen(false) }
      }
      listen(true)
      r.start()
    } catch { unavailable() }
  }
  async function load(srt: File) {
    const request = ++revision.current
    if (srt.size > 2_000_000) return notify('Choose an SRT file under 2 MB.')
    try {
      const text = await srt.text()
      if (request !== revision.current) return
      setTrack(localTrack(text, film, true).sheet)
      collapse()
    } catch { notify('Check the subtitle file and its timestamps.') }
  }
  return (
    <div className="watchBar" ref={bar} onKeyDown={e => {
      if (e.key !== 'Escape') return
      if (commenting) { e.stopPropagation(); closeComment() }
      else collapse()
    }}>
      {animal && <>
        <button type="button" aria-expanded={open} onClick={() => { collapse(); expand(!open) }}>
          <Icon name="talk" />Ask {name}
        </button>
        <button type="button" aria-pressed={listening} aria-label="Dictate a question"
          title="Dictate on this device" onClick={dictate}><Icon name="mic" /></button>
      </>}
      {youtube && <button ref={commentButton} type="button" className="commentTrigger" aria-expanded={commenting}
        title={commenting ? 'Close comments' : 'Open comments'} aria-label="Comments"
        onClick={() => { collapse(); if (!commenting) setDrawer('open') }}>
        <Icon name="comment" /><span>Comments</span>
      </button>}
      <YouTubeComment key={film} film={film} title={title} venue={signoffVenue}
        drawer={drawer} close={closeComment} />
      {close && <button type="button" aria-label="Dismiss reaction bar" title="Hide until restored in Driver"
        onClick={close}><Icon name="close" /></button>}
      {open && animal && (
        <form onSubmit={e => { e.preventDefault(); send(question) }}>
          <div>
            <input ref={input} value={question} maxLength={200} aria-label={'Question for ' + name}
              placeholder={listening ? 'Listening…' : 'Ask a question…'}
              autoComplete="off" onChange={e => edit(e.target.value)} />
            <button type="submit" disabled={!question.trim()}>Ask</button>
          </div>
          <div>
            <button type="button" onClick={() => send('Tell me a joke')}>Joke</button>
            {hasTrack && <button type="button" onClick={() => send('What happened?')}>Recap</button>}
            <input ref={file} type="file" hidden accept=".srt" aria-label="Authorized subtitles"
              onChange={e => { const srt = e.target.files?.[0]; if (srt) void load(srt); e.target.value = '' }} />
            <button type="button" title="Use authorized subtitles for this film on this device"
              onClick={() => hasTrack ? setTrack(null) : file.current?.click()}>
              {hasTrack ? 'Remove SRT' : 'Add SRT'}
            </button>
          </div>
          <small role="status">{note || (hasTrack ? 'Reactions follow the loaded subtitles.' : 'Add authorized subtitles for timed reactions.')}</small>
        </form>
      )}
    </div>
  )
}
