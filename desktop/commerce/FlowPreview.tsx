'use client'

import { useEffect, useRef, useState } from 'react'
import type { FlowPreviewProps } from '../../contracts/flow'
import css from './flowPreview.module.css'

function YouTubeSlot({id}:{id:string}){
  const [active,enable]=useState(false)
  const frame=useRef<HTMLIFrameElement>(null)
  useEffect(()=>{
    function listen(e:MessageEvent){
      if(!frame.current||e.origin!==location.origin||e.source!==frame.current.contentWindow)return
      if(e.data?.init)frame.current.contentWindow?.postMessage({film:id,preview:true},location.origin)
      if(e.data?.error)enable(false)
    }
    window.addEventListener('message',listen)
    return ()=>window.removeEventListener('message',listen)
  },[id])
  return active?<div className={css.player}><iframe ref={frame} title="YouTube preview" src="/player.html" allow="autoplay; fullscreen; encrypted-media"/></div>:
    <div className={css.notice}><span>Allow YouTube to receive viewing and device data and use cookies? The preview starts muted. Close to disconnect.</span>
    <button type="button" onClick={()=>enable(true)}>Load YouTube preview</button>
    <small><a href="/privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="https://www.youtube.com/t/terms" rel="noreferrer" target="_blank">YouTube terms</a></small></div>
}

export default function FlowPreview({
  film,
  fixture = true,
  onClose,
  onSelect,
  onCinema,
}: FlowPreviewProps) {
  const close = useRef<HTMLButtonElement>(null)
  const key = film.video_key
  const sample = /^yt:DEMO\d{7}$/.test(key)
  const live = fixture === false && !sample && /^yt:[\w-]{11}$/.test(key)
  const local = false
  useEffect(() => {
    close.current?.focus({ preventScroll: true })
  }, [key])
  return (
    <div
      className={css.shell}
      role="region"
      aria-label={'Preview of ' + film.title}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onClose()
        }
      }}
    >
      <div className={css.heading}>
        <span title={film.title}>
          {live ? (
            <a
              href={'https://www.youtube.com/watch?v=' + key.slice(3)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={'Watch ' + film.title + ' on YouTube (new tab)'}
            >
              YouTube ↗
            </a>
          ) : local ? (
            'Fictional teaser'
          ) : (
            'Film'
          )}{' '}
          · {film.title}
        </span>
        <button ref={close} type="button" aria-label="Close preview" onClick={onClose}>
          Close ×
        </button>
      </div>
      <div className={css.frame}>
        {live ? (
          <YouTubeSlot key={key} id={key.slice(3)} />

        ) : (
          <div className={css.notice}>
            No inline preview for this film. Choose a viewing mode below.
          </div>
        )}
      </div>
      <div className={css.actions}>
        <button type="button" onClick={() => onSelect(key)}>
          Free 2D
        </button>
        {onCinema && (
          <button className={css.enter} type="button" onClick={() => onCinema(key)}>
            Enter cinema
          </button>
        )}
      </div>
    </div>
  )
}
