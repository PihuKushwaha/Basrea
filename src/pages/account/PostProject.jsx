import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Upload, Trash2, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { createProject, getProject, updateProject, uploadFile } from '../../lib/api'
import { PROJECT_STATUS, SOCIETY_AMENITIES, formatPrice } from '../../config/property'
import { LOCALITIES } from '../../config/site'
import { Field, ChipSelect, Alert, Spinner } from '../../components/ui'

const EMPTY = {
  name: '', developer: '', locality: '', mapQuery: '', startingPrice: '', configurations: [], projectArea: '',
  towers: '', floors: '', units: '', constructionStatus: 'under_construction', possessionDate: '', amenities: [],
  reraNumber: '', description: '', photos: [], brochureUrl: '',
}
const CONFIGS = [{ value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4 BHK+' }, { value: 'plots', label: 'Plots' }]

export default function PostProject() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const [p, setP] = useState({ ...EMPTY, developer: user.role === 'builder' ? user.name : '' })
  const [loaded, setLoaded] = useState(!editId)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState(false)
  const [consent, setConsent] = useState(!!editId)

  useEffect(() => {
    if (!editId) return
    getProject(editId).then((x) => { if (x && (x.builderId === user.uid || user.role === 'admin')) setP({ ...EMPTY, ...x }); setLoaded(true) })
  }, [editId, user])

  const set = (k) => (e) => setP((s) => ({ ...s, [k]: e?.target ? e.target.value : e }))
  const num = (k) => (e) => setP((s) => ({ ...s, [k]: e.target.value.replace(/\D/g, '') }))

  const onFiles = async (files) => {
    setUploading(true); setErr('')
    try {
      const add = []
      for (const f of [...files].slice(0, 12 - p.photos.length)) add.push({ url: await uploadFile(f, 'projects', user), label: '' })
      setP((s) => ({ ...s, photos: [...s.photos, ...add] }))
    } catch (e) { setErr(e.message) } finally { setUploading(false) }
  }
  const onBrochure = async (e) => {
    const f = e.target.files?.[0]; if (!f) return
    setUploading(true)
    try { const url = await uploadFile(f, 'projects', user); setP((s) => ({ ...s, brochureUrl: url })) } catch (e2) { setErr(e2.message) } finally { setUploading(false) }
  }

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (!p.name || !p.developer || !p.locality) return setErr('Project name, developer and locality are required')
    if (!p.configurations.length) return setErr('Select at least one configuration')
    if (!consent) return setErr('Please confirm the information is accurate')
    setBusy(true)
    try {
      const data = { ...p, startingPrice: Number(p.startingPrice) || '', towers: Number(p.towers) || '', floors: Number(p.floors) || '', units: Number(p.units) || '' }
      if (!data.mapQuery) data.mapQuery = `${data.locality}, Indore`
      if (editId) {
        const { status, builderId, createdAt, reraVerified, featured, ...rest } = data // eslint-disable-line no-unused-vars
        await updateProject(editId, user.role === 'admin' ? rest : { ...rest, status: 'pending', reraVerified: false })
      } else await createProject(data, user)
      setDone(true); window.scrollTo(0, 0)
    } catch (e2) { setErr(e2.message) } finally { setBusy(false) }
  }

  if (!loaded) return <Spinner />
  if (done) return (
    <div className="container-x max-w-xl py-20 text-center">
      <CheckCircle2 size={56} className="mx-auto text-forest-500" />
      <h1 className="mt-4 text-3xl font-semibold text-forest-900">Project submitted</h1>
      <p className="mt-2 text-ink/70">Our team will review the project details and RERA information before publishing.</p>
      <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn-primary mt-6">Go to dashboard</Link>
    </div>
  )

  return (
    <form onSubmit={submit} className="container-x max-w-3xl py-8">
      <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">{editId ? 'Edit project' : 'Submit a new project'}</h1>
      <p className="mt-1 text-sm text-ink/60">All projects are reviewed before going live.</p>
      <div className="card mt-6 space-y-5 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project name"><input className="input" value={p.name} onChange={set('name')} maxLength={80} /></Field>
          <Field label="Developer name"><input className="input" value={p.developer} onChange={set('developer')} maxLength={80} /></Field>
          <Field label="Locality"><select className="input" value={p.locality} onChange={set('locality')}><option value="">Select…</option>{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select></Field>
          <Field label="Map location (optional)"><input className="input" value={p.mapQuery} onChange={set('mapQuery')} /></Field>
          <Field label="Starting price (₹)" hint={p.startingPrice ? formatPrice(p.startingPrice) : ''}><input className="input" inputMode="numeric" value={p.startingPrice} onChange={num('startingPrice')} /></Field>
          <Field label="Project area" hint="e.g. 3.5 acres"><input className="input" value={p.projectArea} onChange={set('projectArea')} /></Field>
        </div>
        <Field label="Configurations available"><ChipSelect options={CONFIGS} value={p.configurations} onChange={set('configurations')} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Towers"><input className="input" inputMode="numeric" value={p.towers} onChange={num('towers')} /></Field>
          <Field label="Floors"><input className="input" inputMode="numeric" value={p.floors} onChange={num('floors')} /></Field>
          <Field label="Total units"><input className="input" inputMode="numeric" value={p.units} onChange={num('units')} /></Field>
        </div>
        <Field label="Construction status"><ChipSelect single options={PROJECT_STATUS} value={p.constructionStatus} onChange={(v) => v && setP((s) => ({ ...s, constructionStatus: v }))} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Expected possession" hint="Shown as developer-provided"><input type="month" className="input" value={p.possessionDate} onChange={set('possessionDate')} /></Field>
          <Field label="RERA registration number" hint="Will be checked by our team before showing as checked"><input className="input" value={p.reraNumber} onChange={set('reraNumber')} maxLength={60} /></Field>
        </div>
        <Field label="Amenities"><ChipSelect options={SOCIETY_AMENITIES} value={p.amenities} onChange={set('amenities')} /></Field>
        <Field label="Description"><textarea className="input min-h-28" value={p.description} onChange={set('description')} maxLength={3000} /></Field>

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand-200 p-6 hover:bg-forest-50">
          <Upload size={18} className="text-forest-700" /><span className="font-semibold">{uploading ? 'Uploading…' : 'Add project photos / floor plans'}</span>
          <input type="file" multiple accept="image/*" className="hidden" disabled={uploading} onChange={(e) => { onFiles(e.target.files); e.target.value = '' }} />
        </label>
        {p.photos.length > 0 && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {p.photos.map((ph, i) => (
              <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-xl">
                <img src={ph.url} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => setP((s) => ({ ...s, photos: s.photos.filter((_, j) => j !== i) }))} className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-clay-500"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}
        <Field label="Brochure (PDF, optional)">
          <input type="file" accept="application/pdf,image/*" className="input" onChange={onBrochure} disabled={uploading} />
          {p.brochureUrl && <span className="mt-1 block text-xs text-forest-700">✓ Uploaded</span>}
        </Field>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>I confirm I represent this developer and the information (including RERA details) is accurate.</span>
        </label>
        {err && <Alert kind="error">{err}</Alert>}
        <button className="btn-gold w-full" disabled={busy || uploading}>{busy ? 'Submitting…' : editId ? 'Save changes' : 'Submit project for review'}</button>
      </div>
    </form>
  )
}
