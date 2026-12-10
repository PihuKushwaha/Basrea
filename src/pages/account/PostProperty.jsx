import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Upload, Trash2, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { createProperty, getProperty, updateProperty, uploadFile } from '../../lib/api'
import {
  EMPTY_PROPERTY, LISTING_FOR, PROPERTY_TYPES, isPlot, hasBhk, DIRECTIONS, FURNISHING, PARKING, POSSESSION, SALE_TYPE,
  UNIT_AMENITIES, SOCIETY_AMENITIES, bhkText, formatPrice,
} from '../../config/property'
import { LOCALITIES } from '../../config/site'
import { Field, ChipSelect, Alert, Spinner } from '../../components/ui'

const STEPS = ['Basics', 'Details', 'Price', 'Amenities', 'Photos', 'Review']
const PHOTO_LABELS = ['Exterior', 'Building', 'Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Balcony', 'View', 'Plot', 'Other']
const digits = (v) => v.replace(/[^\d.]/g, '')

export default function PostProperty() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const [p, setP] = useState(EMPTY_PROPERTY)
  const [step, setStep] = useState(0)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loaded, setLoaded] = useState(!editId)
  const [done, setDone] = useState(false)
  const [consent, setConsent] = useState(!!editId)

  useEffect(() => {
    if (!editId) return
    getProperty(editId).then((x) => {
      if (x && (x.ownerId === user.uid || user.role === 'admin')) setP({ ...EMPTY_PROPERTY, ...x })
      else setErr('Listing not found')
      setLoaded(true)
    })
  }, [editId, user])

  const set = (k) => (e) => {
    const v = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e
    setP((s) => ({ ...s, [k]: v }))
  }
  const num = (k) => (e) => setP((s) => ({ ...s, [k]: digits(e.target.value) }))

  const plot = isPlot(p.propertyType)
  const types = PROPERTY_TYPES.filter((t) => t.for.includes(p.listingFor))

  const validate = (s) => {
    if (s === 0) {
      if (!p.title.trim() || p.title.length < 10) return 'Add a clear title (at least 10 characters)'
      if (!p.locality) return 'Choose the locality'
    }
    if (s === 1) {
      if (plot && !p.plotArea) return 'Enter the plot area'
      if (!plot && !p.carpetArea && !p.builtUpArea && !p.superBuiltUpArea) return 'Enter at least one area (carpet area is preferred)'
    }
    if (s === 2) {
      if (p.listingFor === 'rent' && !p.rent) return 'Enter the monthly rent'
      if (p.listingFor === 'sale' && !p.price) return 'Enter the expected price'
    }
    if (s === 4 && !p.photos.length) return 'Please add at least one photo'
    return ''
  }

  const next = () => { const e = validate(step); setErr(e); if (!e) { setStep(step + 1); window.scrollTo(0, 0) } }

  const onFiles = async (files) => {
    setErr(''); setUploading(true)
    try {
      const add = []
      for (const f of [...files].slice(0, 15 - p.photos.length)) add.push({ url: await uploadFile(f, 'photos', user), label: plot ? 'Plot' : 'Other' })
      setP((s) => ({ ...s, photos: [...s.photos, ...add] }))
    } catch (e) { setErr(e.message) }
    finally { setUploading(false) }
  }
  const onDoc = (key) => async (e) => {
    const f = e.target.files?.[0]; if (!f) return
    setErr(''); setUploading(true)
    try { const url = await uploadFile(f, 'docs', user); setP((s) => ({ ...s, [key]: url })) }
    catch (e2) { setErr(e2.message) } finally { setUploading(false) }
  }

  const submit = async () => {
    setErr('')
    if (!consent) return setErr('Please confirm you are authorised to list this property')
    setBusy(true)
    try {
      // Keep only fields relevant to the property type
      const data = { ...p }
      if (plot) ['bedrooms', 'bathrooms', 'balconies', 'kitchen', 'furnishing', 'floor', 'totalFloors', 'carpetArea', 'builtUpArea', 'superBuiltUpArea', 'unitAmenities'].forEach((k) => delete data[k])
      else ['plotLength', 'plotWidth', 'roadWidth', 'isCorner'].forEach((k) => delete data[k])
      if (!hasBhk(p.propertyType) && !plot) data.bedrooms = 1
      if (p.listingFor === 'rent') { delete data.price; delete data.possession; delete data.saleType } else { delete data.rent; delete data.deposit }
      for (const k of ['price', 'rent', 'deposit', 'maintenance', 'carpetArea', 'builtUpArea', 'superBuiltUpArea', 'plotArea', 'plotLength', 'plotWidth', 'roadWidth', 'bedrooms', 'bathrooms', 'balconies', 'floor', 'totalFloors', 'ageYears']) {
        if (k in data) data[k] = data[k] === '' || data[k] == null ? '' : Number(data[k])
      }
      if (!data.mapQuery) data.mapQuery = `${data.address ? data.address + ', ' : ''}${data.locality}, Indore`

      if (editId) {
        // Owner edits go back for review; admin edits stay as they are.
        const { status, ownerId, ownerName, createdAt, verified, featured, sourceType, ...rest } = data // eslint-disable-line no-unused-vars
        await updateProperty(editId, user.role === 'admin' ? rest : { ...rest, status: 'pending', verified: false })
      } else {
        await createProperty(data, user)
      }
      setDone(true); window.scrollTo(0, 0)
    } catch (e) { setErr(e.message) }
    finally { setBusy(false) }
  }

  if (!loaded) return <Spinner />
  if (done) return (
    <div className="container-x max-w-xl py-20 text-center">
      <CheckCircle2 size={56} className="mx-auto text-forest-500" />
      <h1 className="mt-4 text-3xl font-semibold text-forest-900">{editId && user.role === 'admin' ? 'Changes saved' : 'Submitted for review'}</h1>
      <p className="mt-2 text-ink/70">{editId && user.role === 'admin' ? 'The listing has been updated.' : 'Our team will review your listing, usually within 24 hours. It will go live once approved.'}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn-primary">Go to dashboard</Link>
        {!editId && <button onClick={() => { setP(EMPTY_PROPERTY); setStep(0); setDone(false); setConsent(false) }} className="btn-ghost">Add another</button>}
      </div>
    </div>
  )

  return (
    <div className="container-x max-w-3xl py-8">
      <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">{editId ? 'Edit listing' : 'List your property'}</h1>
      {editId && user.role !== 'admin' && <p className="mt-1 text-sm text-ink/60">Edited listings are reviewed again before the changes go live.</p>}

      <ol className="mt-6 flex gap-1">
        {STEPS.map((s, i) => (
          <li key={s} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-forest-700' : 'bg-sand-200'}`} />
            <p className={`mt-1.5 hidden text-xs font-semibold sm:block ${i === step ? 'text-forest-900' : 'text-ink/40'}`}>{s}</p>
          </li>
        ))}
      </ol>

      <div className="card mt-6 space-y-5 p-6 sm:p-8">
        {step === 0 && (
          <>
            <Field label="I want to">
              <ChipSelect single options={LISTING_FOR} value={p.listingFor} onChange={(v) => v && setP((s) => ({ ...s, listingFor: v, propertyType: PROPERTY_TYPES.find((t) => t.for.includes(v)).value }))} />
            </Field>
            <Field label="Property type">
              <ChipSelect single options={types} value={p.propertyType} onChange={(v) => v && setP((s) => ({ ...s, propertyType: v }))} />
            </Field>
            <Field label="Listing title" hint='e.g. "Spacious 2 BHK near C21 Mall with car parking"'>
              <input className="input" value={p.title} onChange={set('title')} maxLength={90} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Locality">
                <select className="input" value={p.locality} onChange={set('locality')}>
                  <option value="">Select…</option>
                  {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
                </select>
              </Field>
              <Field label="City"><input className="input" value="Indore" disabled /></Field>
            </div>
            <Field label="Address / landmark" hint="Shown on the listing. Avoid flat number if you prefer privacy.">
              <input className="input" value={p.address} onChange={set('address')} maxLength={150} />
            </Field>
            <Field label="Map location (optional)" hint="Paste a landmark or Google Maps place name. Leave blank to use the locality.">
              <input className="input" value={p.mapQuery} onChange={set('mapQuery')} maxLength={200} />
            </Field>
            <Field label="Description (optional)">
              <textarea className="input min-h-28" value={p.description} onChange={set('description')} maxLength={2000} placeholder="Nearby schools, markets, preferred tenants, anything important…" />
            </Field>
          </>
        )}

        {step === 1 && (plot ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Plot area (sq.ft.)"><input className="input" inputMode="numeric" value={p.plotArea} onChange={num('plotArea')} /></Field>
              <Field label="Length (ft)"><input className="input" inputMode="numeric" value={p.plotLength} onChange={(e) => { const L = digits(e.target.value); setP((s) => ({ ...s, plotLength: L, plotArea: L && s.plotWidth ? String(L * s.plotWidth) : s.plotArea })) }} /></Field>
              <Field label="Width (ft)"><input className="input" inputMode="numeric" value={p.plotWidth} onChange={(e) => { const W = digits(e.target.value); setP((s) => ({ ...s, plotWidth: W, plotArea: W && s.plotLength ? String(W * s.plotLength) : s.plotArea })) }} /></Field>
              <Field label="Road width (ft)"><input className="input" inputMode="numeric" value={p.roadWidth} onChange={num('roadWidth')} /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={p.isCorner} onChange={set('isCorner')} /> Corner plot</label>
            <Field label="Facing"><ChipSelect single options={DIRECTIONS} value={p.facing} onChange={set('facing')} /></Field>
          </>
        ) : (
          <>
            <Alert>Enter areas <b>separately</b>. Carpet area = usable floor area inside walls. Built-up = carpet + walls + balcony. Super built-up = built-up + share of common areas.</Alert>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Carpet area (sq.ft.)"><input className="input" inputMode="numeric" value={p.carpetArea} onChange={num('carpetArea')} /></Field>
              <Field label="Built-up area"><input className="input" inputMode="numeric" value={p.builtUpArea} onChange={num('builtUpArea')} /></Field>
              <Field label="Super built-up area"><input className="input" inputMode="numeric" value={p.superBuiltUpArea} onChange={num('superBuiltUpArea')} /></Field>
            </div>
            {hasBhk(p.propertyType) && (
              <Field label="Bedrooms (BHK)"><ChipSelect single options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: n === 5 ? '5+' : String(n) }))} value={Number(p.bedrooms)} onChange={(v) => v && setP((s) => ({ ...s, bedrooms: v }))} /></Field>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Bathrooms"><input className="input" inputMode="numeric" value={p.bathrooms} onChange={num('bathrooms')} /></Field>
              <Field label="Balconies"><input className="input" inputMode="numeric" value={p.balconies} onChange={num('balconies')} /></Field>
              <Field label="Kitchen"><select className="input" value={p.kitchen} onChange={set('kitchen')}>{['Regular kitchen', 'Modular kitchen', 'Kitchenette', 'Shared', 'No kitchen'].map((k) => <option key={k}>{k}</option>)}</select></Field>
              <Field label="Floor (0 = ground)"><input className="input" inputMode="numeric" value={p.floor} onChange={num('floor')} /></Field>
              <Field label="Total floors"><input className="input" inputMode="numeric" value={p.totalFloors} onChange={num('totalFloors')} /></Field>
              <Field label="Property age (years)"><input className="input" inputMode="numeric" value={p.ageYears} onChange={num('ageYears')} /></Field>
            </div>
            <Field label="Furnishing"><ChipSelect single options={FURNISHING} value={p.furnishing} onChange={(v) => v && setP((s) => ({ ...s, furnishing: v }))} /></Field>
            <Field label="Parking"><ChipSelect single options={PARKING} value={p.parking} onChange={(v) => v && setP((s) => ({ ...s, parking: v }))} /></Field>
            <Field label="Facing"><ChipSelect single options={DIRECTIONS} value={p.facing} onChange={set('facing')} /></Field>
            {p.listingFor === 'sale' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Possession"><ChipSelect single options={POSSESSION} value={p.possession} onChange={(v) => v && setP((s) => ({ ...s, possession: v }))} /></Field>
                <Field label="Sale type"><ChipSelect single options={SALE_TYPE} value={p.saleType} onChange={(v) => v && setP((s) => ({ ...s, saleType: v }))} /></Field>
              </div>
            )}
          </>
        ))}

        {step === 2 && (
          <>
            {p.listingFor === 'rent' ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Monthly rent (₹)"><input className="input" inputMode="numeric" value={p.rent} onChange={num('rent')} /></Field>
                <Field label="Security deposit (₹)"><input className="input" inputMode="numeric" value={p.deposit} onChange={num('deposit')} /></Field>
                <Field label="Maintenance (₹/month)"><input className="input" inputMode="numeric" value={p.maintenance} onChange={num('maintenance')} /></Field>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Expected price (₹)" hint={p.price ? formatPrice(p.price) : ''}><input className="input" inputMode="numeric" value={p.price} onChange={num('price')} /></Field>
                {!plot && <Field label="Maintenance (₹/month)"><input className="input" inputMode="numeric" value={p.maintenance} onChange={num('maintenance')} /></Field>}
              </div>
            )}
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={p.negotiable} onChange={set('negotiable')} /> Price is negotiable</label>
            <Field label="Other charges (if any)" hint="e.g. electricity extra, one-time society transfer fee, brokerage">
              <input className="input" value={p.otherCharges} onChange={set('otherCharges')} maxLength={200} />
            </Field>
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-sm text-ink/60">Select only amenities that actually exist.</p>
            {!plot && <Field label="Inside the unit"><ChipSelect options={UNIT_AMENITIES} value={p.unitAmenities} onChange={set('unitAmenities')} /></Field>}
            <Field label={plot ? 'Colony / township amenities' : 'Building / society'}><ChipSelect options={SOCIETY_AMENITIES} value={p.societyAmenities} onChange={set('societyAmenities')} /></Field>
          </>
        )}

        {step === 4 && (
          <>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand-200 p-8 text-center hover:border-forest-200 hover:bg-forest-50">
              <Upload className="text-forest-700" />
              <span className="font-semibold">{uploading ? 'Uploading…' : 'Add photos'}</span>
              <span className="text-xs text-ink/50">JPG/PNG, up to 15 photos. Exterior, rooms, kitchen, bathroom, balcony.</span>
              <input type="file" accept="image/*" multiple className="hidden" disabled={uploading} onChange={(e) => { onFiles(e.target.files); e.target.value = '' }} />
            </label>
            {p.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.photos.map((ph, i) => (
                  <div key={i} className="overflow-hidden rounded-xl border border-sand-200">
                    <div className="relative aspect-[4/3]">
                      <img src={ph.url} alt="" className="h-full w-full object-cover" />
                      {i === 0 && <span className="absolute left-2 top-2 chip bg-gold-400 text-ink">Cover</span>}
                      <button type="button" onClick={() => setP((s) => ({ ...s, photos: s.photos.filter((_, j) => j !== i) }))} className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-clay-500" aria-label="Remove"><Trash2 size={14} /></button>
                    </div>
                    <div className="flex gap-1 p-2">
                      <select className="input !py-1 !text-xs" value={ph.label} onChange={(e) => setP((s) => ({ ...s, photos: s.photos.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) }))}>
                        {PHOTO_LABELS.map((l) => <option key={l}>{l}</option>)}
                      </select>
                      {i > 0 && <button type="button" className="rounded-lg border border-sand-200 px-2 text-xs font-semibold" title="Make cover" onClick={() => setP((s) => { const a = [...s.photos]; const [x] = a.splice(i, 1); return { ...s, photos: [x, ...a] } })}>★</button>}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Floor plan (optional)">
                <input type="file" accept="image/*,application/pdf" className="input" onChange={onDoc('floorPlanUrl')} disabled={uploading} />
                {p.floorPlanUrl && <span className="mt-1 block text-xs text-forest-700">✓ Uploaded <button type="button" className="underline" onClick={() => setP((s) => ({ ...s, floorPlanUrl: '' }))}>remove</button></span>}
              </Field>
              <Field label="Brochure (optional)">
                <input type="file" accept="image/*,application/pdf" className="input" onChange={onDoc('brochureUrl')} disabled={uploading} />
                {p.brochureUrl && <span className="mt-1 block text-xs text-forest-700">✓ Uploaded <button type="button" className="underline" onClick={() => setP((s) => ({ ...s, brochureUrl: '' }))}>remove</button></span>}
              </Field>
            </div>
            <p className="text-xs text-ink/50">Please don't upload ID cards, sale deeds or bank documents here. Our team will ask separately if verification is needed.</p>
          </>
        )}

        {step === 5 && (
          <>
            <div className="rounded-2xl bg-sand-100 p-5">
              <p className="font-display text-2xl font-semibold text-forest-900">{bhkText(p)} · {formatPrice(p.listingFor === 'rent' ? p.rent : p.price)}{p.listingFor === 'rent' ? '/month' : ''}</p>
              <p className="text-sm text-ink/70">{p.title}</p>
              <p className="text-sm text-ink/60">{p.locality}, Indore · {p.photos.length} photo{p.photos.length === 1 ? '' : 's'}</p>
            </div>
            <div className="rounded-2xl border border-sand-200 p-5">
              <p className="flex items-center gap-2 font-bold"><ShieldCheck size={18} className="text-forest-700" />Contact privacy</p>
              <p className="mt-1 text-sm text-ink/60">Your phone number is <b>never shown</b> on the website. Choose how interested people reach you:</p>
              <div className="mt-3 space-y-2">
                <label className="flex items-start gap-2 text-sm"><input type="radio" name="c" className="mt-1" checked={!p.allowMaskedCall} onChange={() => setP((s) => ({ ...s, allowMaskedCall: false }))} /><span><b>Enquiries only</b> — our team receives enquiries and connects serious people with you.</span></label>
                <label className="flex items-start gap-2 text-sm"><input type="radio" name="c" className="mt-1" checked={p.allowMaskedCall} onChange={() => setP((s) => ({ ...s, allowMaskedCall: true }))} /><span><b>Allow private calls</b> — people can call you through a masked number. They won't see your real number. Calls are not recorded.</span></label>
              </div>
            </div>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I confirm I am the owner or am authorised by the owner to list this property, and the details are accurate. I agree to the <Link to="/policies#terms" target="_blank" className="underline">listing rules</Link>.</span>
            </label>
          </>
        )}

        {err && <Alert kind="error">{err}</Alert>}

        <div className="flex justify-between gap-3 border-t border-sand-100 pt-5">
          <button type="button" className="btn-ghost" disabled={step === 0} onClick={() => { setErr(''); setStep(step - 1) }}><ArrowLeft size={16} />Back</button>
          {step < STEPS.length - 1
            ? <button type="button" className="btn-primary" onClick={next} disabled={uploading}>Next<ArrowRight size={16} /></button>
            : <button type="button" className="btn-gold" onClick={submit} disabled={busy}>{busy ? 'Submitting…' : editId ? 'Save changes' : 'Submit for review'}</button>}
        </div>
      </div>
      <button type="button" className="mt-4 text-sm text-ink/50 hover:underline" onClick={() => nav(-1)}>Cancel</button>
    </div>
  )
}
