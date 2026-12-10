import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { MapPin, Check, FileText, Info, BadgeCheck } from 'lucide-react'
import { listApprovedProjects, getProject } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { useAuth } from '../lib/auth'
import { PROJECT_STATUS, formatPrice, projectStatusLabel } from '../config/property'
import { LOCALITIES } from '../config/site'
import { ProjectCard } from '../components/Cards'
import { ChipSelect, Spinner, Empty, PropertyImage, Alert } from '../components/ui'
import { EnquiryForm } from '../components/Contact'

export function ProjectsList() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const locality = params.get('locality') || ''
  const { data, loading } = useAsync(listApprovedProjects)
  const list = useMemo(() => (data || [])
    .filter((p) => (!status || p.constructionStatus === status) && (!locality || p.locality === locality))
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.createdAt - a.createdAt), [data, status, locality])
  const upd = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }) }

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">New projects in Indore</h1>
      <p className="mt-1 text-sm text-ink/60">Upcoming, newly launched, under-construction and ready projects from builders & developers.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <ChipSelect single options={PROJECT_STATUS} value={status} onChange={(v) => upd('status', v)} />
        <select className="input sm:ml-auto sm:w-56" value={locality} onChange={(e) => upd('locality', e.target.value)}>
          <option value="">All localities</option>
          {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="mt-6">
        {loading ? <Spinner /> : list.length === 0 ? <Empty title="No projects found">Builders can <Link className="underline" to="/signup?role=builder">create an account</Link> to submit projects.</Empty> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
        )}
      </div>
    </div>
  )
}

export function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: p, loading } = useAsync(() => getProject(id), [id])
  if (loading) return <Spinner />
  const canSee = p && (p.status === 'approved' || user?.role === 'admin' || user?.uid === p.builderId)
  if (!canSee) return <div className="container-x py-16"><Empty title="Project not found" /></div>

  const rows = [
    ['Starting price', formatPrice(p.startingPrice)],
    ['Configurations', p.configurations?.map((c) => (c === 'plots' ? 'Plots' : `${c} BHK`)).join(', ')],
    ['Status', projectStatusLabel(p.constructionStatus)],
    ['Expected possession', p.possessionDate ? `${p.possessionDate} (developer-provided)` : ''],
    ['Project area', p.projectArea],
    ['Towers', p.towers || ''],
    ['Floors', p.floors || ''],
    ['Units', p.units || ''],
  ].filter(([, v]) => v)

  return (
    <div className="container-x py-8">
      {p.status !== 'approved' && <div className="mb-4"><Alert kind="warn">Preview only — this project is <b>{p.status}</b>.</Alert></div>}
      <p className="chip mb-2 bg-forest-900 text-white">{projectStatusLabel(p.constructionStatus)}</p>
      {p.sample && <span className="chip mb-2 ml-2 bg-ink/80 text-white">Sample project</span>}
      <h1 className="text-3xl font-semibold text-forest-900 sm:text-5xl">{p.name}</h1>
      <p className="mt-1 text-ink/70">by <b>{p.developer}</b></p>
      <p className="mt-2 flex items-center gap-1 text-sm text-ink/60"><MapPin size={15} />{p.locality}, Indore</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl"><PropertyImage photo={p.photos?.[0]?.url} project /></div>
          {p.photos?.length > 1 && <div className="grid grid-cols-3 gap-3">{p.photos.slice(1, 7).map((ph, i) => <img key={i} src={ph.url} alt={ph.label || ''} className="aspect-[4/3] w-full rounded-xl object-cover" />)}</div>}
          {p.description && <div className="card p-6"><h3 className="mb-2 text-xl font-semibold text-forest-900">Overview</h3><p className="whitespace-pre-line text-ink/75">{p.description}</p></div>}
          <div className="card p-6">
            <h3 className="mb-4 text-xl font-semibold text-forest-900">Project details</h3>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {rows.map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>)}
            </dl>
          </div>
          <div className="card p-6">
            <h3 className="mb-3 text-xl font-semibold text-forest-900">RERA</h3>
            {p.reraNumber ? (
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold">{p.reraNumber}</span>
                {p.reraVerified
                  ? <span className="chip bg-forest-100 text-forest-900"><BadgeCheck size={14} />Checked by our team</span>
                  : <span className="chip bg-gold-400/25 text-ink">As provided by developer — not yet checked</span>}
              </p>
            ) : <p className="text-sm text-ink/60">RERA registration details not provided.</p>}
            <p className="mt-2 flex items-start gap-1.5 text-xs text-ink/50"><Info size={13} className="mt-0.5 shrink-0" />Buyers should confirm registration on the official MP RERA website before booking.</p>
          </div>
          {p.amenities?.length > 0 && (
            <div className="card p-6">
              <h3 className="mb-3 text-xl font-semibold text-forest-900">Amenities</h3>
              <div className="flex flex-wrap gap-2">{p.amenities.map((a) => <span key={a} className="chip bg-forest-50 text-forest-900"><Check size={12} />{a}</span>)}</div>
            </div>
          )}
          {p.brochureUrl && <a href={p.brochureUrl} target="_blank" rel="noreferrer" className="btn-ghost"><FileText size={16} />Download brochure</a>}
          <div className="card overflow-hidden">
            <iframe title="map" className="h-72 w-full" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(p.mapQuery || `${p.locality}, Indore`)}&z=14&output=embed`} />
          </div>
        </div>
        <aside>
          <div className="card sticky top-20 space-y-4 p-6">
            <h3 className="text-xl font-semibold text-forest-900">Get project details</h3>
            <p className="text-sm text-ink/60">Price sheet, floor plans and site visit — our team will call you.</p>
            <EnquiryForm targetType="project" targetId={p.id} targetTitle={p.name} />
          </div>
        </aside>
      </div>
    </div>
  )
}
