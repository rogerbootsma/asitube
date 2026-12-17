import { useEffect, useRef, useState } from 'react'
import type { CueSheet } from '../../contracts/types'
import { source } from '../core/links'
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
  comment: 'M13 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7m-12 5 1-4L19 2l3 3-10 10Z',
  close: 'M6 6l12 12M6 18 18 6',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function WatchBar({ animal, film, ask, close, hasTrack, setTrack }: {
  animal: string | null
  film: string
  ask: (text: string) => void
  close: () => void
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
  const name = animal && animal[0].toUpperCase() + animal.slice(1)
  const signature = '— Watched in 3D on ASITube'
  function stop() {
    const r = mic.current
    mic.current = null
    r?.abort()
    listen(false)
  }
  useEffect(() => {
    const hide = () => { if (document.hidden) stop() }
    const outside = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) collapse()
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
    <div className="watchBar" ref={bar} onKeyDown={e => { if (e.key === 'Escape') collapse() }}>
      {animal && <>
        <button type="button" aria-expanded={open} onClick={() => open ? collapse() : expand(true)}>
          <Icon name="talk" />Ask {name}
        </button>
        <button type="button" aria-pressed={listening} aria-label="Dictate a question"
          title="Dictate on this device" onClick={dictate}><Icon name="mic" /></button>
      </>}
      <a href={source(film) + '#comments'} target="_blank" rel="noopener noreferrer"
        title="Comment on YouTube" aria-label="Comment on YouTube" onClick={collapse}>
        <Icon name="comment" /><span>Comment on YouTube</span>
      </a>
      <button type="button" aria-label="Dismiss reaction bar" title="Hide until restored in Driver"
        onClick={close}><Icon name="close" /></button>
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
            <button type="button" title={signature} onClick={async () => {
              try { await navigator.clipboard.writeText(signature); notify('Copied ' + signature) }
              catch { notify(signature) }
            }}>Copy sign-off</button>
          </div>
          <small role="status">{note || (hasTrack ? 'Reactions follow the loaded subtitles.' : 'Add authorized subtitles for timed reactions.')}</small>
        </form>
      )}
    </div>
  )
}
