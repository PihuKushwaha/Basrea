import { useEffect } from 'react'
import { X, Home, Building2, LandPlot, BadgeCheck } from 'lucide-react'
import { isPlot } from '../config/property'

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink/50">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-forest-200 border-t-forest-700" />{label}
    </div>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="card px-6 py-14 text-center">
      <p className="font-display text-xl text-forest-900">{title}</p>
      {children && <div className="mt-2 text-sm text-ink/60">{children}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-md'}`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold text-forest-900">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 hover:bg-sand-100"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function VerifiedBadge({ small }) {
  return (
    <span className={`chip bg-forest-100 text-forest-900 ${small ? '!px-2 !py-0.5 !text-[11px]' : ''}`} title="Basic checks completed by our team — see 'What Verified means'">
      <BadgeCheck size={small ? 12 : 14} /> Verified
    </span>
  )
}

// Shows the first photo, or a tasteful placeholder by property type.
export function PropertyImage({ photo, type, project, className = '' }) {
  if (photo) return <img src={photo} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />
  const Icon = project ? Building2 : isPlot(type) ? LandPlot : Home
  return (
    <div className={`flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#d6eae3,#a9d2c4_45%,#2f7a66)] ${className}`}>
      <Icon className="h-12 w-12 text-white/80" strokeWidth={1.3} />
    </div>
  )
}

export function Field({ label, children, hint, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/50">{hint}</span>}
    </label>
  )
}

// Toggle chips for multi-select
export function ChipSelect({ options, value, onChange, single }) {
  const toggle = (v) => {
    if (single) return onChange(value === v ? '' : v)
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  }
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const v = typeof o === 'object' ? o.value : o
        const l = typeof o === 'object' ? o.label : o
        const on = single ? value === v : value.includes(v)
        return (
          <button type="button" key={v} onClick={() => toggle(v)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${on ? 'border-forest-900 bg-forest-900 text-white' : 'border-sand-200 bg-white text-ink/70 hover:border-forest-200'}`}>
            {l}
          </button>
        )
      })}
    </div>
  )
}

export function Alert({ kind = 'info', children }) {
  const cls = {
    info: 'bg-forest-50 border-forest-100 text-forest-900',
    warn: 'bg-gold-400/15 border-gold-400/40 text-ink',
    error: 'bg-clay-500/10 border-clay-500/30 text-clay-500',
  }[kind]
  return <div className={`rounded-xl border px-4 py-3 text-sm ${cls}`}>{children}</div>
}
