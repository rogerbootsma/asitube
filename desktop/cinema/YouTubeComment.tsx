import { useCallback, useEffect, useId, useRef, useState } from 'react'

const signature = 'watched on Asitube'
const scope = 'https://www.googleapis.com/auth/youtube.force-ssl'
const api = 'https://youtube.googleapis.com/youtube/v3/'
const permissions = 'https://security.google.com/settings/security/permissions'
const prefix = 'asitube.comment-signoff.v1.'

// Only a channel's UI preference is stored in this tab. The draft and any
// unresolved write stay in page memory across film/seat changes, never storage.
type Draft = { value: string, uncertain?: boolean }
const drafts = new Map<string, Draft>()
function remember(film: string, draft: Draft) {
  drafts.delete(film)
  if (draft.value || draft.uncertain) drafts.set(film, draft)
  if (drafts.size > 12) drafts.delete(drafts.keys().next().value!)
}
function preference(channel: string, value?: boolean) {
  try {
    if (value !== undefined) sessionStorage.setItem(prefix + channel, value ? 'on' : 'off')
    return sessionStorage.getItem(prefix + channel) !== 'off'
  } catch { return true }
}
function forgetPreferences() {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith(prefix)) sessionStorage.removeItem(key)
  } catch { /* Storage may be blocked. */ }
}

type OAuth = {
  initTokenClient(options: {
    client_id: string
    scope: string
    include_granted_scopes: boolean
    callback: (response: { access_token?: string, scope?: string, expires_in?: number, error?: string }) => void
    error_callback: () => void
  }): { requestAccessToken(): void }
  revoke(token: string, done: (reply: { successful: boolean }) => void): void
}
function oauth() {
  return (window as Window & {google?: { accounts?: {oauth2?: OAuth} }}).google?.accounts?.oauth2
}
let loading: Promise<void> | undefined
function loadGoogle() {
  if (oauth()) return Promise.resolve()
  return loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    const timer = window.setTimeout(fail, 15000)
    function fail() {
      clearTimeout(timer)
      script.onerror = script.onload = null
      script.remove()
      reject()
    }
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = () => {
      if (!oauth()) return fail()
      clearTimeout(timer)
      resolve()
    }
    script.onerror = fail
    document.head.appendChild(script)
  }).finally(() => { loading = undefined })
}

type Account = { token: string, name: string, channel: string, expiry: number }
type Entry = { id: string, snippet: { authorDisplayName: string, textDisplay: string } }
type Feed = 'loading' | 'ready' | 'disabled' | 'failed'
function disabled(data: {error?: {errors?: {reason?:string}[]}} | null) {
  return data?.error?.errors?.some(e => e?.reason === 'commentsDisabled') === true
}
function request(path: string, token: string, controller: AbortController, payload?: string) {
  return fetch(api + path, {
    method: payload ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    body: payload, credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer',
    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(payload ? 20000 : 15000)])
  })
}

function Discussion({ account, video, expired, state, report }: {
  account: Account, video: string, expired: () => void, state: Feed, report: (s: Feed) => void
}) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [page, setPage] = useState('')
  const [next, setNext] = useState('')
  const [retry, setRetry] = useState(0)
  const visited = useRef(new Set<string>())
  // The disabled state can also arrive from the write endpoint.
  const stopped = state === 'disabled'
  useEffect(() => {
    if (stopped) return
    const controller = new AbortController()
    const params = new URLSearchParams({ part: 'snippet', videoId: video,
      order: 'time', textFormat: 'plainText', maxResults: '20' })
    if (page) params.set('pageToken', page)
    async function read() {
      try {
        const response = await request('commentThreads?' + params, account.token, controller)
        if (controller.signal.aborted) return
        if (response.status === 401) return expired()
        const data = await response.json()
        if (controller.signal.aborted) return
        if (disabled(data)) return report('disabled')
        if (!response.ok || !Array.isArray(data?.items)) throw Error()
        const comments: Entry[] = data.items.map(
          (thread: { snippet?: { topLevelComment?: Entry } }) => thread?.snippet?.topLevelComment)
        if (!comments.every(item => typeof item?.id === 'string' && item.id &&
          typeof item.snippet?.authorDisplayName === 'string' && typeof item.snippet.textDisplay === 'string')) throw Error()
        setEntries(previous => {
          const unique = new Map(previous.map(c => [c.id, c]))
          for (const entry of comments) unique.set(entry.id, entry)
          return [...unique.values()]
        })
        visited.current.add(page)
        const cursor = data.nextPageToken
        setNext(typeof cursor === 'string' && !visited.current.has(cursor) ? cursor : '')
        report('ready')
      } catch {
        if (!controller.signal.aborted) report('failed')
      }
    }
    void read()
    return () => controller.abort()
  }, [page, account, video, retry, stopped, expired, report])
  if (stopped) return <section className="ytFeed" role="status">Comments are disabled for this video.</section>
  return <section className="ytFeed" aria-label="Newest YouTube comments" tabIndex={0} aria-busy={state === 'loading'}>
    {entries.map(({ id, snippet }) => <article key={id}>
      <strong dir="auto">{snippet.authorDisplayName}</strong>
      <p dir="auto">{snippet.textDisplay}</p>
    </article>)}
    <small role="status">{state === 'loading' ? 'Loading comments…' : state === 'failed'
      ? 'Couldn’t load YouTube comments.' : !entries.length && !next ? 'No public comments yet.' : ''}</small>
    {state === 'failed' && <button type="button" onClick={() => { report('loading'); setRetry(n => n + 1) }}>Retry</button>}
    {state === 'ready' && next && <button type="button" onClick={() => {
      report('loading'); setPage(next); setNext('')
    }}>Older comments</button>}
  </section>
}

type Props = { film: string, title?: string, open: boolean, close: () => void }
export function YouTubeComment({ film, title, open, close }: Props) {
  if (!open || !/^yt:[a-zA-Z0-9_-]{11}$/.test(film)) return null
  return <Composer key={film} film={film} title={title} close={close} />
}

function Composer({ film, title, close }: Omit<Props, 'open'>) {
  const [draft, setDraft] = useState<Draft>(() => drafts.get(film) ?? { value: '' })
  const [signed, sign] = useState(false)
  const [message, notify] = useState('')
  const [busy, setBusy] = useState(false)
  const [account, connect] = useState<Account>()
  const [posted, setPosted] = useState('')
  const [feed, setFeed] = useState<Feed>('loading')
  const field = useRef<HTMLTextAreaElement>(null)
  const active = useRef<AbortController | null>(null)
  const client = typeof document === 'undefined' ? '' :
    document.querySelector<HTMLMetaElement>('meta[name="youtube-client-id"]')?.content.trim()
  const body = draft.value.trim()
  const append = signed && !!body && !body.endsWith(signature)
  const text = append ? draft.value + (draft.value.endsWith('\n') ? '' : '\n') + signature : draft.value
  const valid = !!body && text.length <= 10000
  const primary = append ? 'Post to YouTube with sign-off' : 'Post to YouTube'
  const consent = useId()
  const identity = useId()
  const video = film.slice(3)
  function edit(value: Draft) {
    remember(film, value)
    setDraft(value)
  }
  useEffect(() => { if (!posted) field.current?.focus({ preventScroll: true }) }, [posted])
  useEffect(() => () => { active.current?.abort() }, [])
  const expired = useCallback(() => {
    const pending = active.current
    pending?.abort()
    active.current = null
    connect(undefined)
    setPosted('')
    sign(false)
    setBusy(false)
    notify('Your connection expired. Reconnect to read or post. Your draft is still here.')
  }, [])
  useEffect(() => {
    if (!account) return
    const timer = window.setTimeout(expired, Math.max(0, account.expiry - Date.now()))
    return () => clearTimeout(timer)
  }, [account, expired])

  function finish(task: AbortController, status: string) {
    if (task.signal.aborted || active.current !== task) return
    active.current = null
    task.abort()
    setBusy(false)
    notify(status)
  }

  async function authorize() {
    if (!client || active.current || account) return
    const task = active.current = new AbortController()
    setBusy(true)
    notify('Connecting to Google…')
    const failed = () => finish(task, 'Could not connect a YouTube channel. Try again or copy your comment.')
    try {
      if (!oauth()) await loadGoogle()
      if (task.signal.aborted) return
      const google = oauth()
      if (!google) return failed()
      if (navigator.userActivation && !navigator.userActivation.isActive) {
        return finish(task, 'Google is ready. Click Connect YouTube again to choose a channel.')
      }
      notify('Choose your YouTube account in the Google window.')
      const timer = window.setTimeout(failed, 120000)
      task.signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
      google.initTokenClient({
        client_id: client, scope, include_granted_scopes: false,
        error_callback: failed,
        callback: async response => {
          if (task.signal.aborted) return
          const token = response?.access_token
          const seconds = Number(response?.expires_in ?? 3600)
          if (response?.error || !token || !response.scope?.split(' ').includes(scope) ||
              !Number.isFinite(seconds) || seconds <= 0) return failed()
          const expiry = Date.now() + Math.min(seconds, 3600) * 1000
          try {
            const result = await request('channels?part=snippet&mine=true', token, task)
            if (!result.ok) return failed()
            const { items } = await result.json()
            if (task.signal.aborted) return
            const channel = items?.[0]?.id, name = items?.[0]?.snippet?.title
            if (items?.length !== 1 || typeof channel !== 'string' || !channel ||
                typeof name !== 'string' || !name.trim() || Date.now() >= expiry) return failed()
            sign(preference(channel))
            setFeed('loading')
            connect({ token, name, channel, expiry })
            finish(task, '')
          } catch { failed() }
        }
      }).requestAccessToken()
    } catch { failed() }
  }

  function disconnect() {
    if (!account || active.current) return
    const task = active.current = new AbortController()
    setBusy(true)
    connect(undefined)
    setPosted('')
    sign(false)
    forgetPreferences()
    notify('Revoking ASITube access…')
    const failed = () => finish(task, 'Signed out here. Revoke access in Google permissions to finish.')
    const timer = window.setTimeout(failed, 15000)
    task.signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
    try {
      oauth()!.revoke(account.token, reply => {
        if (reply?.successful) finish(task, 'ASITube access revoked.')
        else failed()
      })
    } catch { failed() }
  }

  async function publish() {
    if (!valid || busy || active.current || !account || posted || draft.uncertain || feed !== 'ready') return
    if (Date.now() >= account.expiry) return expired()
    const task = active.current = new AbortController()
    // A close, timeout or lost response must never silently replay a write.
    edit({ value: draft.value, uncertain: true })
    setBusy(true)
    notify('Posting to YouTube…')
    try {
      const result = await request('commentThreads?part=snippet', account.token, task, JSON.stringify({
        snippet: { videoId: video, topLevelComment: { snippet: { textOriginal: text } } }
      }))
      if (task.signal.aborted) return
      if (result.status === 401) {
        edit({ value: draft.value })
        return expired()
      }
      const data = await result.json()
      if (task.signal.aborted) return
      if (result.ok && typeof data?.id === 'string' && data.id) {
        const id = data.snippet?.topLevelComment?.id
        setPosted(typeof id === 'string' && id ? id : data.id)
        setFeed('loading')
        edit({ value: '' })
        finish(task, 'Submitted to YouTube. The channel may review it before it appears.')
      } else if (result.status >= 400 && result.status < 500 && result.status !== 408) {
        edit({ value: draft.value })
        if (disabled(data)) setFeed('disabled')
        finish(task, 'YouTube declined the comment. Your draft is still here.')
      } else throw Error()
    } catch { finish(task, '') }
  }

  return <form className="ytComment" aria-label="YouTube comment" onSubmit={e => e.preventDefault()}
    onKeyDown={e => { if (e.key !== 'Escape') e.stopPropagation() }}>
    <div><strong>YouTube comments</strong><button type="button" onClick={close}>Close</button></div>
    <small className="ytFilm" title={title || video}>{title || video}</small>
    {account && <Discussion key={posted || 'feed'} account={account} video={video} state={feed}
      report={setFeed} expired={expired} />}
    {posted ? <div>
      <button type="button" onClick={() => { setFeed('loading'); setPosted(''); notify('') }}>New comment</button>
    </div> : <>
      <textarea ref={field} aria-label="Your YouTube comment" rows={3} maxLength={10000}
        placeholder="Write a comment…" value={draft.value} disabled={busy}
        onChange={e => { edit({ ...draft, value: e.target.value }); notify('') }} />
      {(!client || account) && <label id={consent}><input type="checkbox" checked={signed} disabled={busy}
        onChange={e => {
          sign(e.target.checked)
          if (account) preference(account.channel, e.target.checked)
          notify('')
        }} /> Add “{signature}” at the end</label>}
      {body && (account || signed) && <output aria-label="Final comment" aria-live="off" dir="auto">{text}</output>}
      {text.length > 10000 && <small>Shorten the comment or turn off the sign-off.</small>}
      {client && !account && <small>YouTube connection is limited to invited testers. Connect to read comments. Only choosing Post publishes under your channel.
        Google’s permission also allows editing and deleting YouTube content. Connecting won’t post anything.</small>}
      {account && <small id={identity}>Posting publicly as <bdi>{account.name}</bdi>.</small>}
      {!client && <small>Comments are in draft mode. You can copy your text, but posting is unavailable here.</small>}
      <div>
        <button type="button" aria-describedby={append ? consent : undefined} disabled={!valid || busy} onClick={async () => {
          try { await navigator.clipboard.writeText(text); notify('Comment copied.') }
          catch { notify('Clipboard unavailable. Select and copy the text manually.') }
        }}>{append ? 'Copy with sign-off' : 'Copy comment'}</button>
      </div>
      {draft.uncertain && !busy && <>
        <small role="alert">Posting is unconfirmed. Check YouTube for your comment before trying again.</small>
        <button type="button" onClick={() => edit({value: draft.value})}>I checked YouTube</button>
      </>}
      {client && (account
        ? <button className="ytPrimary" type="button" disabled={!valid || busy || !!draft.uncertain || feed !== 'ready'}
            aria-describedby={append ? identity + ' ' + consent : identity} onClick={publish}>{primary}</button>
        : <button className="ytPrimary" type="button" disabled={busy} onClick={authorize}>Connect YouTube</button>)}
    </>}
    {account ? <details>
      <summary>Sign out and permissions</summary>
      <small>Close to sign out here and keep your draft. This tab can remember a sign-off setting for each channel.
        Revoking clears those settings and removes all ASITube permissions for this Google account.</small>
      <button type="button" onClick={disconnect} disabled={busy}>Sign out and revoke access</button>
      <a href={permissions} target="_blank" rel="noopener noreferrer">Google permissions ↗</a>
    </details> : client && <small>
      <a href={permissions} target="_blank" rel="noopener noreferrer">Google permissions ↗</a>
    </small>}
    <small role="status">{message}</small>
  </form>
}
