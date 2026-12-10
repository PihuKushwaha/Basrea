import { Link } from 'react-router-dom'
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { listMyProperties, listMyProjects, updateProperty } from '../../lib/api'
import { useAsync } from '../../lib/useAsync'
import { bhkText, formatPrice, LISTING_STATUS, projectStatusLabel } from '../../config/property'
import { PropertyImage, Spinner, Empty } from '../../components/ui'

function StatusChip({ s }) {
  const st = LISTING_STATUS[s] || LISTING_STATUS.pending
  return <span className={`chip ${st.cls}`}>{st.label}</span>
}

function MyProperties({ user }) {
  const { data, loading, reload } = useAsync(() => listMyProperties(user.uid), [user.uid])
  const act = async (id, patch, confirmMsg) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return
    await updateProperty(id, patch); reload()
  }
  if (loading) return <Spinner />
  const list = (data || []).sort((a, b) => b.createdAt - a.createdAt)
  if (!list.length) return <Empty title="No listings yet"><Link to="/post-property" className="btn-gold mt-4">List your first property</Link></Empty>

  return (
    <div className="space-y-3">
      {list.map((p) => (
        <div key={p.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl sm:w-36"><PropertyImage photo={p.photos?.[0]?.url} type={p.propertyType} /></div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip s={p.status} />
              {p.status === 'approved' && <span className="chip bg-sand-100 text-ink/70">{p.availability === 'available' ? 'Available' : p.availability === 'rented' ? 'Rented' : 'Sold'}</span>}
              {p.ownerRequest === 'remove' && <span className="chip bg-clay-500/15 text-clay-500">Removal requested</span>}
            </div>
            <p className="mt-1 font-bold">{bhkText(p)} · {formatPrice(p.listingFor === 'rent' ? p.rent : p.price)}{p.listingFor === 'rent' ? '/mo' : ''}</p>
            <p className="truncate text-sm text-ink/60">{p.title} — {p.locality}</p>
            {p.status === 'rejected' && p.rejectionReason && <p className="mt-1 text-sm text-clay-500">Reason: {p.rejectionReason}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/property/${p.id}`} className="btn-ghost !px-3" title="View"><Eye size={16} /></Link>
            <Link to={`/post-property?edit=${p.id}`} className="btn-ghost !px-3" title="Edit"><Pencil size={16} /></Link>
            {p.status === 'approved' && (
              p.availability === 'available'
                ? <button className="btn-ghost" onClick={() => act(p.id, { availability: p.listingFor === 'rent' ? 'rented' : 'sold' }, `Mark as ${p.listingFor === 'rent' ? 'rented' : 'sold'}? It will be hidden from search.`)}>Mark {p.listingFor === 'rent' ? 'rented' : 'sold'}</button>
                : <button className="btn-ghost" onClick={() => act(p.id, { availability: 'available' })}>Mark available</button>
            )}
            {p.ownerRequest !== 'remove' && p.status !== 'archived' && (
              <button className="btn-ghost !px-3 text-clay-500" title="Request removal" onClick={() => act(p.id, { ownerRequest: 'remove' }, 'Request removal of this listing? Our team will take it down.')}><Trash2 size={16} /></button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function MyProjects({ user }) {
  const { data, loading } = useAsync(() => listMyProjects(user.uid), [user.uid])
  if (loading) return <Spinner />
  if (!data?.length) return <Empty title="No projects yet"><Link to="/post-project" className="btn-gold mt-4">Submit a project</Link></Empty>
  return (
    <div className="space-y-3">
      {data.map((p) => (
        <div key={p.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <StatusChip s={p.status} />
            <p className="mt-1 font-bold">{p.name}</p>
            <p className="text-sm text-ink/60">{p.locality} · {projectStatusLabel(p.constructionStatus)} · from {formatPrice(p.startingPrice)}</p>
            {p.status === 'rejected' && p.rejectionReason && <p className="mt-1 text-sm text-clay-500">Reason: {p.rejectionReason}</p>}
          </div>
          <div className="flex gap-2">
            <Link to={`/projects/${p.id}`} className="btn-ghost !px-3"><Eye size={16} /></Link>
            <Link to={`/post-project?edit=${p.id}`} className="btn-ghost !px-3"><Pencil size={16} /></Link>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const builder = user.role === 'builder'
  return (
    <div className="container-x max-w-5xl py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink/60">Namaste, {user.name}</p>
          <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">{builder ? 'My projects' : 'My listings'}</h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink/40">{user.role} account</p>
        </div>
        <div className="flex gap-2">
          {builder && <Link to="/post-property" className="btn-ghost"><Plus size={16} />Property</Link>}
          <Link to={builder ? '/post-project' : '/post-property'} className="btn-gold"><Plus size={16} />{builder ? 'New project' : 'New listing'}</Link>
        </div>
      </div>
      {builder ? (
        <>
          <MyProjects user={user} />
          <h2 className="mb-3 mt-10 text-2xl font-semibold text-forest-900">Individual property listings</h2>
          <MyProperties user={user} />
        </>
      ) : <MyProperties user={user} />}
    </div>
  )
}
