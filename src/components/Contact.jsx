import { useState } from 'react'
import { Phone, MessageSquare, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { createEnquiry, createCallRequest } from '../lib/api'
import { Modal, Alert, Field } from './ui'
import { Link } from 'react-router-dom'

// Simple per-browser rate limit to reduce spam (server-side limits should be added with Cloud Functions).
function rateLimited(key, max = 5) {
  const k = `rl_${key}_${new Date().toDateString()}`
  const n = Number(localStorage.getItem(k) || 0)
  if (n >= max) return true
  localStorage.setItem(k, n + 1)
  return false
}

export function EnquiryForm({ targetType, targetId, targetTitle, compact }) {
  const [f, setF] = useState({ name: '', phone: '', message: '', consent: false, website: '' })
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (f.website) return // honeypot (bots fill hidden fields)
    if (!f.consent) return setErr('Please agree to be contacted about this property.')
    if (rateLimited('enq')) return setErr('Too many enquiries today. Please try again tomorrow.')
    setBusy(true)
    try { await createEnquiry({ targetType, targetId, targetTitle, ...f }); setDone(true) }
    catch (e2) { setErr(e2.message) }
    finally { setBusy(false) }
  }

  if (done) return (
    <div className="flex items-start gap-3 rounded-xl bg-forest-50 p-4 text-sm text-forest-900">
      <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
      <div><b>Enquiry sent.</b> Our team will contact you shortly with details.</div>
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-3">
      <input className="input" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} />
      <input className="input" placeholder="10-digit mobile number" inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required />
      {!compact && <textarea className="input min-h-20" placeholder="Message (optional) — e.g. preferred visit time" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={1000} />}
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} aria-hidden />
      <label className="flex items-start gap-2 text-xs text-ink/60">
        <input type="checkbox" className="mt-0.5" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />
        <span>I agree to be contacted about this listing. See <Link to="/policies#privacy" className="underline">privacy</Link>.</span>
      </label>
      {err && <Alert kind="error">{err}</Alert>}
      <button className="btn-primary w-full" disabled={busy}><MessageSquare size={16} />{busy ? 'Sending…' : 'Send enquiry'}</button>
    </form>
  )
}

export function CallOwnerButton({ property }) {
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')

  if (!property.allowMaskedCall) return null

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (!consent) return setErr('Please accept to continue.')
    if (rateLimited('call', 3)) return setErr('Call limit reached for today. Please send an enquiry instead.')
    setBusy(true)
    try { await createCallRequest({ propertyId: property.id, propertyTitle: property.title, customerPhone: phone }); setDone(true) }
    catch (e2) { setErr(e2.message) }
    finally { setBusy(false) }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-gold w-full"><Phone size={16} />Call Owner (private number)</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Call the owner privately">
        {done ? (
          <div className="flex items-start gap-3 rounded-xl bg-forest-50 p-4 text-sm text-forest-900">
            <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
            <div><b>Call requested.</b> You'll receive a call from our connecting number and be joined with the owner. Neither side sees the other's personal number.</div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="flex gap-3 rounded-xl bg-sand-100 p-3 text-xs text-ink/70">
              <ShieldCheck className="shrink-0 text-forest-700" size={18} />
              <p>We connect you through a masked number. Your number is not shown to the owner, and theirs is not shown to you. Calls are <b>not recorded</b>. We only keep the property, time and call status for support.</p>
            </div>
            <Field label="Your mobile number">
              <input className="input" inputMode="numeric" placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} required />
            </Field>
            <label className="flex items-start gap-2 text-xs text-ink/60">
              <input type="checkbox" className="mt-0.5" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I agree to receive a connecting call for this property.</span>
            </label>
            {err && <Alert kind="error">{err}</Alert>}
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Requesting…' : 'Request call'}</button>
          </form>
        )}
      </Modal>
    </>
  )
}
