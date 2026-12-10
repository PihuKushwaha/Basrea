import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X, Eye, Pencil, Archive, Star, BadgeCheck, Plus, RotateCcw, Phone, Download } from 'lucide-react'
import {
  listAllProperties, listAllProjects, listEnquiries, listCallRequests, listUsers,
  updateProperty, updateProject, updateEnquiry, updateCallRequest, setUserDisabled,
} from '../../lib/api'
import { useAsync } from '../../lib/useAsync'
import { bhkText, formatPrice, LISTING_STATUS, labelOf, SOURCE_TYPES, AVAILABILITY, projectStatusLabel } from '../../config/property'
import { Spinner, Empty, PropertyImage, Modal } from '../../components/ui'

const TABS = ['Overview', 'Pending', 'Listings', 'Projects', 'Enquiries', 'Calls', 'Users']
const fmtDate = (t) => (t ? new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const Chip = ({ s }) => { const st = LISTING_STATUS[s] || LISTING_STATUS.pending; return <span className={`chip ${st.cls}`}>{st.label}</span> }

function Stat({ label, value, tone }) {
  return (
    <div className={`rounded-2xl p-5 ${tone || 'card'}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-60">{label}</p>
      <p className="mt-1 font-display text-4xl font-semibold">{value}</p>
    </div>
  )
}

function exportCsv(name, rows) {
  if (!rows.length) return
  const keys = Object.keys(rows[0])
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
}

function RejectModal({ target, onClose, onDone }) {
  const [reason, setReason] = useState('')
  if (!target) return null
  return (
    <Modal open onClose={onClose} title="Reject submission">
      <p className="mb-3 text-sm text-ink/60">The lister will see this reason in their dashboard.</p>
      <textarea className="input min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Photos unclear, area details missing, duplicate listing…" />
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn-danger" onClick={async () => { await onDone(reason); onClose() }}>Reject</button>
      </div>
    </Modal>
  )
}

function OwnerLine({ users, id }) {
  const u = users.find((x) => x.uid === id)
  if (!u) return <span className="text-ink/40">Unknown lister</span>
  return <span>{u.name} · <a href={`tel:${u.phone}`} className="font-semibold text-forest-700">{u.phone}</a> · {u.role}</span>
}

function PropertyRow({ p, users, onAction, compact }) {
  return (
    <div className="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
      <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl lg:w-28"><PropertyImage photo={p.photos?.[0]?.url} type={p.propertyType} /></div>
      <div className="min-w-0 flex-1 text-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip s={p.status} />
          <span className="chip bg-sand-100">{p.listingFor === 'rent' ? 'Rent' : 'Sale'}</span>
          <span className="chip bg-sand-100">{labelOf(SOURCE_TYPES, p.sourceType)}</span>
          {p.verified && <span className="chip bg-forest-100 text-forest-900"><BadgeCheck size={12} />Verified</span>}
          {p.featured && <span className="chip bg-gold-400"><Star size={12} />Featured</span>}
          {p.availability !== 'available' && <span className="chip bg-clay-500/15 text-clay-500">{labelOf(AVAILABILITY, p.availability)}</span>}
          {p.ownerRequest === 'remove' && <span className="chip bg-clay-500 text-white">Owner requested removal</span>}
          {p.allowMaskedCall && <span className="chip bg-sand-100"><Phone size={11} />Calls on</span>}
        </div>
        <p className="mt-1 font-bold">{bhkText(p)} · {formatPrice(p.listingFor === 'rent' ? p.rent : p.price)} — {p.locality}</p>
        <p className="truncate text-ink/60">{p.title}</p>
        {!compact && <p className="mt-1 text-xs text-ink/50"><OwnerLine users={users} id={p.ownerId} /> · {fmtDate(p.updatedAt || p.createdAt)} · {p.photos?.length || 0} photos</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Link to={`/property/${p.id}`} target="_blank" className="btn-ghost !px-2.5" title="Preview"><Eye size={15} /></Link>
        <Link to={`/post-property?edit=${p.id}`} className="btn-ghost !px-2.5" title="Edit"><Pencil size={15} /></Link>
        {p.status !== 'approved' && <button className="btn-primary !px-3" onClick={() => onAction(p, { status: 'approved', rejectionReason: '' })}><Check size={15} />Approve</button>}
        {p.status === 'pending' && <button className="btn-ghost !px-3 text-clay-500" onClick={() => onAction(p, 'reject')}><X size={15} />Reject</button>}
        {p.status === 'approved' && (
          <>
            <button className={`btn-ghost !px-2.5 ${p.verified ? '!bg-forest-100' : ''}`} title="Toggle verified (only after checks are done)" onClick={() => onAction(p, { verified: !p.verified })}><BadgeCheck size={15} /></button>
            <button className={`btn-ghost !px-2.5 ${p.featured ? '!bg-gold-400' : ''}`} title="Toggle featured" onClick={() => onAction(p, { featured: !p.featured })}><Star size={15} /></button>
            {p.availability !== 'available' && <button className="btn-ghost !px-2.5" title="Mark available" onClick={() => onAction(p, { availability: 'available' })}><RotateCcw size={15} /></button>}
          </>
        )}
        {p.status !== 'archived' && <button className="btn-ghost !px-2.5" title="Archive (remove from site)" onClick={() => onAction(p, { status: 'archived', ownerRequest: '' }, 'Archive this listing? It will be removed from the website.')}><Archive size={15} /></button>}
      </div>
    </div>
  )
}

function ProjectRow({ p, users, onAction }) {
  return (
    <div className="card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
      <div className="flex-1 text-sm">
        <div className="flex flex-wrap gap-1.5"><Chip s={p.status} /><span className="chip bg-sand-100">{projectStatusLabel(p.constructionStatus)}</span>
          {p.reraNumber && <span className={`chip ${p.reraVerified ? 'bg-forest-100 text-forest-900' : 'bg-gold-400/25'}`}>RERA {p.reraVerified ? 'checked' : 'unchecked'}</span>}
          {p.featured && <span className="chip bg-gold-400"><Star size={12} />Featured</span>}
        </div>
        <p className="mt-1 font-bold">{p.name} <span className="font-normal text-ink/60">by {p.developer}</span></p>
        <p className="text-ink/60">{p.locality} · from {formatPrice(p.startingPrice)} · RERA: {p.reraNumber || '—'}</p>
        <p className="mt-1 text-xs text-ink/50"><OwnerLine users={users} id={p.builderId} /></p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Link to={`/projects/${p.id}`} target="_blank" className="btn-ghost !px-2.5"><Eye size={15} /></Link>
        <Link to={`/post-project?edit=${p.id}`} className="btn-ghost !px-2.5"><Pencil size={15} /></Link>
        {p.status !== 'approved' && <button className="btn-primary !px-3" onClick={() => onAction(p, { status: 'approved', rejectionReason: '' })}><Check size={15} />Approve</button>}
        {p.status === 'pending' && <button className="btn-ghost !px-3 text-clay-500" onClick={() => onAction(p, 'reject')}><X size={15} />Reject</button>}
        {p.status === 'approved' && <>
          {p.reraNumber && <button className={`btn-ghost !px-3 ${p.reraVerified ? '!bg-forest-100' : ''}`} title="Mark RERA checked — only after checking the MP RERA website" onClick={() => onAction(p, { reraVerified: !p.reraVerified })}>RERA ✓</button>}
          <button className={`btn-ghost !px-2.5 ${p.featured ? '!bg-gold-400' : ''}`} onClick={() => onAction(p, { featured: !p.featured })}><Star size={15} /></button>
        </>}
        {p.status !== 'archived' && <button className="btn-ghost !px-2.5" onClick={() => onAction(p, { status: 'archived' }, 'Archive this project?')}><Archive size={15} /></button>}
      </div>
    </div>
  )
}

const LEAD_STATUS = ['new', 'contacted', 'visit scheduled', 'closed', 'spam']

export default function Admin() {
  const [tab, setTab] = useState('Overview')
  const props = useAsync(listAllProperties)
  const projects = useAsync(listAllProjects)
  const enq = useAsync(listEnquiries)
  const calls = useAsync(listCallRequests)
  const users = useAsync(listUsers)
  const [reject, setReject] = useState(null)
  const [lf, setLf] = useState({ status: 'approved', q: '', listingFor: '' })

  const P = props.data || [], J = projects.data || [], E = enq.data || [], C = calls.data || [], U = users.data || []
  const pendingP = P.filter((p) => p.status === 'pending' || p.ownerRequest === 'remove')
  const pendingJ = J.filter((p) => p.status === 'pending')

  const onProp = async (p, patch, confirmMsg) => {
    if (patch === 'reject') return setReject({ kind: 'property', item: p })
    if (confirmMsg && !window.confirm(confirmMsg)) return
    await updateProperty(p.id, patch); props.reload()
  }
  const onProj = async (p, patch, confirmMsg) => {
    if (patch === 'reject') return setReject({ kind: 'project', item: p })
    if (confirmMsg && !window.confirm(confirmMsg)) return
    await updateProject(p.id, patch); projects.reload()
  }

  const listings = useMemo(() => P.filter((p) =>
    (!lf.status || p.status === lf.status) && (!lf.listingFor || p.listingFor === lf.listingFor) &&
    (!lf.q || `${p.title} ${p.locality} ${p.address}`.toLowerCase().includes(lf.q.toLowerCase())),
  ).sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)), [P, lf])

  const loading = props.loading || projects.loading || users.loading

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">Admin panel</h1>
        <div className="flex gap-2">
          <Link to="/post-property" className="btn-gold"><Plus size={16} />Add listing</Link>
          <Link to="/post-project" className="btn-ghost"><Plus size={16} />Add project</Link>
        </div>
      </div>
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-sand-200">
        {TABS.map((t) => {
          const badge = t === 'Pending' ? pendingP.length + pendingJ.length : t === 'Enquiries' ? E.filter((e) => e.status === 'new').length : t === 'Calls' ? C.filter((c) => c.status === 'requested').length : 0
          return (
            <button key={t} onClick={() => setTab(t)} className={`-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-bold ${tab === t ? 'border-forest-900 text-forest-900' : 'border-transparent text-ink/50 hover:text-ink'}`}>
              {t}{badge > 0 && <span className="rounded-full bg-clay-500 px-1.5 text-[11px] text-white">{badge}</span>}
            </button>
          )
        })}
      </div>

      {loading ? <Spinner /> : (
        <>
          {tab === 'Overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat label="Live listings" value={P.filter((p) => p.status === 'approved' && p.availability === 'available').length} tone="bg-forest-900 text-white" />
                <Stat label="Pending review" value={pendingP.length + pendingJ.length} tone="bg-gold-400" />
                <Stat label="Rented / sold" value={P.filter((p) => ['rented', 'sold'].includes(p.availability)).length} />
                <Stat label="New enquiries" value={E.filter((e) => e.status === 'new').length} />
              </div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat label="For rent (live)" value={P.filter((p) => p.status === 'approved' && p.listingFor === 'rent').length} />
                <Stat label="For sale (live)" value={P.filter((p) => p.status === 'approved' && p.listingFor === 'sale' && !p.propertyType.startsWith('plot')).length} />
                <Stat label="Plots (live)" value={P.filter((p) => p.status === 'approved' && p.propertyType.startsWith('plot')).length} />
                <Stat label="Projects (live)" value={J.filter((p) => p.status === 'approved').length} />
              </div>
              <div className="card p-6">
                <p className="font-bold">3-month launch target: 50 listings</p>
                {(() => {
                  const live = P.filter((p) => p.status === 'approved' && !p.sample).length + J.filter((p) => p.status === 'approved' && !p.sample).length
                  return (<>
                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-sand-100"><div className="h-full rounded-full bg-forest-500" style={{ width: `${Math.min(100, (live / 50) * 100)}%` }} /></div>
                    <p className="mt-2 text-sm text-ink/60">{live} / 50 real listings live (25 rent · 15 sale · 5 plots · 5 projects suggested)</p>
                  </>)
                })()}
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="card p-6"><p className="font-bold">Users</p><p className="mt-2 text-sm text-ink/60">{['owner', 'dealer', 'builder', 'admin'].map((r) => `${U.filter((u) => u.role === r).length} ${r}s`).join(' · ')}</p></div>
                <div className="card p-6"><p className="font-bold">Call requests</p><p className="mt-2 text-sm text-ink/60">{C.length} total · {C.filter((c) => c.status === 'requested').length} awaiting connection</p></div>
              </div>
            </div>
          )}

          {tab === 'Pending' && (
            <div className="space-y-8">
              <section>
                <h2 className="mb-3 text-xl font-semibold">Properties ({pendingP.length})</h2>
                {pendingP.length ? <div className="space-y-3">{pendingP.map((p) => <PropertyRow key={p.id} p={p} users={U} onAction={onProp} />)}</div> : <Empty title="All caught up" />}
              </section>
              <section>
                <h2 className="mb-3 text-xl font-semibold">Projects ({pendingJ.length})</h2>
                {pendingJ.length ? <div className="space-y-3">{pendingJ.map((p) => <ProjectRow key={p.id} p={p} users={U} onAction={onProj} />)}</div> : <Empty title="No pending projects" />}
              </section>
            </div>
          )}

          {tab === 'Listings' && (
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <select className="input w-auto" value={lf.status} onChange={(e) => setLf({ ...lf, status: e.target.value })}>
                  <option value="">All statuses</option>{Object.entries(LISTING_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <select className="input w-auto" value={lf.listingFor} onChange={(e) => setLf({ ...lf, listingFor: e.target.value })}>
                  <option value="">Rent + sale</option><option value="rent">Rent</option><option value="sale">Sale</option>
                </select>
                <input className="input w-60" placeholder="Search title / locality" value={lf.q} onChange={(e) => setLf({ ...lf, q: e.target.value })} />
                <button className="btn-ghost ml-auto" onClick={() => exportCsv('listings', listings.map((p) => ({ id: p.id, status: p.status, for: p.listingFor, type: p.propertyType, title: p.title, locality: p.locality, price: p.listingFor === 'rent' ? p.rent : p.price, availability: p.availability, verified: p.verified, created: new Date(p.createdAt).toISOString() })))}><Download size={15} />CSV</button>
              </div>
              <p className="mb-3 text-sm text-ink/50">{listings.length} listings</p>
              <div className="space-y-3">{listings.map((p) => <PropertyRow key={p.id} p={p} users={U} onAction={onProp} />)}</div>
            </div>
          )}

          {tab === 'Projects' && (
            <div className="space-y-3">{[...J].sort((a, b) => b.createdAt - a.createdAt).map((p) => <ProjectRow key={p.id} p={p} users={U} onAction={onProj} />)}</div>
          )}

          {tab === 'Enquiries' && (
            E.length === 0 ? <Empty title="No enquiries yet" /> : (
              <div>
                <div className="mb-3 flex justify-end"><button className="btn-ghost" onClick={() => exportCsv('enquiries', E.map(({ id, ...r }) => ({ id, ...r, createdAt: new Date(r.createdAt).toISOString() })))}><Download size={15} />CSV</button></div>
                <div className="card overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-sand-100 text-xs uppercase tracking-wide text-ink/60"><tr><th className="p-3">When</th><th className="p-3">Name / phone</th><th className="p-3">For</th><th className="p-3">Message</th><th className="p-3">Status</th><th className="p-3">Note</th></tr></thead>
                    <tbody>
                      {[...E].sort((a, b) => b.createdAt - a.createdAt).map((e) => (
                        <tr key={e.id} className="border-t border-sand-100 align-top">
                          <td className="whitespace-nowrap p-3 text-ink/60">{fmtDate(e.createdAt)}</td>
                          <td className="p-3"><b>{e.name}</b><br /><a href={`tel:${e.phone}`} className="text-forest-700">{e.phone}</a></td>
                          <td className="p-3">{e.targetType === 'property' ? <Link className="underline" to={`/property/${e.targetId}`} target="_blank">{e.targetTitle}</Link> : e.targetType === 'project' ? <Link className="underline" to={`/projects/${e.targetId}`} target="_blank">{e.targetTitle}</Link> : e.targetTitle}</td>
                          <td className="max-w-xs p-3 text-ink/70">{e.message || '—'}</td>
                          <td className="p-3"><select className="input !py-1.5 !text-xs" value={e.status} onChange={async (ev) => { await updateEnquiry(e.id, { status: ev.target.value }); enq.reload() }}>{LEAD_STATUS.map((s) => <option key={s}>{s}</option>)}</select></td>
                          <td className="p-3"><input className="input !py-1.5 !text-xs" defaultValue={e.note || ''} placeholder="Follow-up note" onBlur={async (ev) => { if (ev.target.value !== (e.note || '')) { await updateEnquiry(e.id, { note: ev.target.value }); enq.reload() } }} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {tab === 'Calls' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-gold-400/40 bg-gold-400/15 p-4 text-sm">
                <b>Masked calling:</b> until the telephony provider (Exotel / Knowlarity / MyOperator) is connected, call requests appear here and the team connects them manually. After integration, calls connect automatically — see <code>functions/README.md</code>.
              </div>
              {C.length === 0 ? <Empty title="No call requests yet" /> : (
                <div className="card overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-sand-100 text-xs uppercase tracking-wide text-ink/60"><tr><th className="p-3">When</th><th className="p-3">Property</th><th className="p-3">Customer</th><th className="p-3">Owner</th><th className="p-3">Status</th></tr></thead>
                    <tbody>
                      {[...C].sort((a, b) => b.createdAt - a.createdAt).map((c) => {
                        const prop = P.find((p) => p.id === c.propertyId)
                        return (
                          <tr key={c.id} className="border-t border-sand-100">
                            <td className="whitespace-nowrap p-3 text-ink/60">{fmtDate(c.createdAt)}</td>
                            <td className="p-3"><Link to={`/property/${c.propertyId}`} target="_blank" className="underline">{c.propertyTitle}</Link></td>
                            <td className="p-3">{c.customerPhone}</td>
                            <td className="p-3 text-xs">{prop ? <OwnerLine users={U} id={prop.ownerId} /> : '—'}</td>
                            <td className="p-3"><select className="input !py-1.5 !text-xs" value={c.status} onChange={async (ev) => { await updateCallRequest(c.id, { status: ev.target.value }); calls.reload() }}>{['requested', 'connected', 'no answer', 'failed', 'spam'].map((s) => <option key={s}>{s}</option>)}</select></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'Users' && (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-sand-100 text-xs uppercase tracking-wide text-ink/60"><tr><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3">Phone</th><th className="p-3">Email</th><th className="p-3">Listings</th><th className="p-3"></th></tr></thead>
                <tbody>
                  {U.map((u) => (
                    <tr key={u.uid} className={`border-t border-sand-100 ${u.disabled ? 'opacity-50' : ''}`}>
                      <td className="p-3 font-semibold">{u.name}</td>
                      <td className="p-3"><span className="chip bg-sand-100">{u.role}</span></td>
                      <td className="p-3">{u.phone}</td>
                      <td className="p-3">{u.email}</td>
                      <td className="p-3">{P.filter((p) => p.ownerId === u.uid).length + J.filter((p) => p.builderId === u.uid).length}</td>
                      <td className="p-3 text-right">{u.role !== 'admin' && <button className="text-xs font-semibold text-clay-500 hover:underline" onClick={async () => { await setUserDisabled(u.uid, !u.disabled); users.reload() }}>{u.disabled ? 'Enable' : 'Disable'}</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <RejectModal target={reject} onClose={() => setReject(null)} onDone={async (reason) => {
        const fn = reject.kind === 'property' ? updateProperty : updateProject
        await fn(reject.item.id, { status: 'rejected', rejectionReason: reason })
        reject.kind === 'property' ? props.reload() : projects.reload()
      }} />
    </div>
  )
}
