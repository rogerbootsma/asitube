import { useEffect, useMemo, useState } from 'react'
import './materials.css'
import type { Upholstery } from './upholstery'

declare const __UPHOLSTERY_VERSION__: string
const storage = 'asi:cadillac-appearance'
type Materials = typeof import('./upholstery')
export const interiorColors = {
  Oxblood: 0x80162b,
  Cognac: 0xad592e,
  Ivory: 0xedd3a9,
  Petrol: 0x10716e,
  Midnight: 0x202c49,
  Orchid: 0x752791,
}

export type CabinAppearance = {
  materials: Materials
  selection: Upholstery
  fail: (id: string) => void
}

let pending: Promise<Materials> | undefined
let retry = 0
function loadMaterials() {
  const url = '/cadillac-upholstery.js?v=' + __UPHOLSTERY_VERSION__ + (retry ? '&retry=' + retry : '')
  return pending ??= import(url).catch((error) => {
    pending = undefined
    retry++
    throw error
  })
}

export function useCadillacAppearance(cadillac: boolean, available: boolean, interior: number, setInterior: (value: number) => void) {
  const [saved, choose] = useState(() => {
    const code = typeof location !== 'undefined' && location.pathname === '/cadillac/'
      ? new URLSearchParams(location.search).get('interior') ?? ''
      : ''
    const original = { id: '', shade: '', code }
    try {
      const saved = JSON.parse(localStorage.getItem(storage) ?? '{}')
      return {
        id: typeof saved?.id === 'string' ? saved.id : '',
        shade: typeof saved?.shade === 'string' ? saved.shade : '',
        code,
      }
    } catch { return original }
  })
  const [opened, open] = useState(false)
  const [materials, setMaterials] = useState<Materials>()
  const [error, setError] = useState(false)
  const [failed, fail] = useState('')
  const [group, filter] = useState('')
  const [attempt, setAttempt] = useState(0)
  const linked = useMemo(() => saved.code && materials?.numberedChoice(saved.code), [materials, saved.code])
  const choice = { id: linked ? linked.id : saved.id, shade: linked ? linked.shade : saved.shade }
  const selection = useMemo(() => materials?.selectUpholstery(choice.id, choice.shade), [materials, choice.id, choice.shade])
  const number = materials?.numberedStyles.find(item => item.id === selection?.id)?.number
  const active = available && materials && selection && failed !== selection.id
    ? { materials, selection, fail }
    : undefined
  useEffect(() => {
    if (materials || !cadillac || (!opened && !saved.id && !saved.code)) return
    let active = true
    setError(false)
    loadMaterials().then(value => { if (active) setMaterials(value) }, () => { if (active) setError(true) })
    return () => { active = false }
  }, [cadillac, materials, opened, saved.id, saved.code, attempt])
  function set(next: typeof choice) {
    // A linked preview lasts until the viewer makes a choice of their own.
    if (saved.code) {
      const url = new URL(location.href)
      url.searchParams.delete('interior')
      history.replaceState(history.state, '', url)
    }
    choose({ ...next, code: '' })
    try { localStorage.setItem(storage, JSON.stringify(next)) } catch { /* Storage is optional. */ }
  }
  function chooseMaterial(id: string) {
    const selected = materials?.selectUpholstery(id, '')
    fail('')
    set({ ...choice, id: selected?.id ?? '', shade: selected?.shade ?? '' })
  }
  const chooseShade = (shade: string) => set({ ...choice, shade })
  const tryMaterials = () => setAttempt(n => n + 1)
  const shades = Object.keys(selection?.look.shades ?? {})
  const code = materials && number ? materials.shadeNumber(number, Math.max(0, shades.indexOf(selection?.shade ?? ''))) : '00'
  function swatch(tag: string, label: string, pressed: boolean, apply: () => void) {
    const i = materials!.samples.indexOf(tag)
    return <button key={tag} type="button" aria-pressed={pressed} onClick={apply}>
      <i aria-hidden="true" style={{
        backgroundImage: "url('/cabin-samples.webp?v=c09ac2ad3bd1891a')",
        backgroundPosition: (i%10)*100/9+'% '+Math.floor(i/10)*100/9+'%',
      }}/>
      <span>{tag} {label}</span>
    </button>
  }
  const menu = <details className="cabinMaterials" onToggle={e => open(e.currentTarget.open)}>
    <summary>Cabin materials
      <span>{code} {selection?.look.name ?? 'Original'}{selection?.shade && ' · '+selection.shade}</span>
    </summary>
    {opened && (materials ? <>
      {(!available || failed) && <small role="status">{failed
        ? 'Material unavailable. Showing the original cabin.'
        : 'Custom materials appear when the 3D Cadillac is ready.'}</small>}
      {shades.length > 0 && number && <div className="fabricGrid" role="group" aria-label="Material colors">
        {shades.map((shade,i) => swatch(materials.shadeNumber(number,i),shade,selection?.shade===shade,()=>chooseShade(shade)))}
      </div>}
      {(!selection || selection.look.tint) && <div className="fabricGrid stock" role="group" aria-label="Interior colors">
        {Object.entries(interiorColors).map(([label, color]) => (
          <button type="button" key={label} aria-pressed={interior===color} onClick={()=>setInterior(color)}>
            <i aria-hidden="true" style={{backgroundColor:'#'+color.toString(16).padStart(6,'0')}}/>{label}
          </button>
        ))}
      </div>}
      <label>Material group
        <select value={group} onChange={e => filter(e.target.value)}>
          <option value="">All materials</option>
          {Object.entries(materials.categories).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <div className="fabricGrid fabricList" role="group" aria-label="Cabin material">
        {swatch('00','Original',!selection,()=>chooseMaterial(''))}
        {materials.numberedStyles.filter(entry=>!group || entry.style.category===group).map(({number,id,style})=>
          swatch(number,style.name,id===selection?.id,()=>chooseMaterial(id)))}
      </div>
      <small>Studio samples. Your cabin lighting and interior color can change the finish.</small>
    </> : error ? <button type="button" onClick={tryMaterials}>Retry loading materials</button>
      : <small role="status">Loading materials…</small>)}
  </details>
  return {active, menu}
}
