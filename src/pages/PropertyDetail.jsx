import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Check, FileText, ChevronLeft, ChevronRight, Info, Share2 } from 'lucide-react'
import { getProperty, listApprovedProperties } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { useAuth } from '../lib/auth'
import {
  bhkText, formatPrice, isPlot, labelOf, typeLabel, FURNISHING, PARKING, POSSESSION, SALE_TYPE, SOURCE_TYPES, AVAILABILITY,
} from '../config/property'
import { PropertyImage, Spinner, Empty, VerifiedBadge, Alert } from '../components/ui'
import { EnquiryForm, CallOwnerButton } from '../components/Contact'
import { PropertyCard } from '../components/Cards'

function Gallery({ photos, type }) {
  const [i, setI] = useState(0)
  if (!photos?.length) return <div className="aspect-[16/9] overflow-hidden rounded-2xl"><PropertyImage type={type} /></div>
  const cur = photos[i]
  return (
    <div>
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-sand-100">
        <img src={cur.url} alt={cur.label || ''} className="h-full w-full object-cover" />
        {cur.label && <span className="absolute bottom-3 left-3 chip bg-ink/70 text-white">{cur.label}</span>}
        {photos.length > 1 && (
          <>
            <button onClick={() => setI((i - 1 + photos.length) % photos.length)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2" aria-label="Previous"><ChevronLeft size={18} /></button>
            <button onClick={() => setI((i + 1) % photos.length)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2" aria-label="Next"><ChevronRight size={18} /></button>
            <span className="absolute bottom-3 right-3 chip bg-ink/70 text-white">{i + 1}/{photos.length}</span>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {photos.map((ph, idx) => (
            <button key={idx} onClick={() => setI(idx)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${idx === i ? 'border-forest-700' : 'border-transparent opacity-70'}`}>
              <img src={ph.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Specs({ title, rows }) {
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== '—')
  if (!shown.length) return null
  return (
    <div className="card p-6">
      <h3 className="mb-4 text-xl font-semibold text-forest-900">{title}</h3>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        {shown.map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
        ))}
      </dl>
    </div>
  )
}

function Amenities({ title, items }) {
  if (!items?.length) return null
  return (
    <div>
      <p className="label">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((a) => <span key={a} className="chip bg-forest-50 text-forest-900"><Check size={12} />{a}</span>)}
      </div>
    </div>
  )
}

const sqft = (v) => (v ? `${Number(v).toLocaleString('en-IN')} sq.ft.` : '')

export default function PropertyDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: p, loading } = useAsync(() => getProperty(id), [id])
  const all = useAsync(listApprovedProperties)
  const similar = useMemo(() => (all.data || []).filter((x) => p && x.id !== p.id && x.listingFor === p.listingFor && (x.locality === p.locality || x.propertyType === p.propertyType)).slice(0, 3), [all.data, p])

  if (loading) return <Spinner />
  const canSee = p && (p.status === 'approved' || user?.role === 'admin' || user?.uid === p.ownerId)
  if (!canSee) return <div className="container-x py-16"><Empty title="Listing not found">It may have been removed or is awaiting review. <Link to="/search" className="underline">Browse properties</Link></Empty></div>

  const plot = isPlot(p.propertyType)
  const rent = p.listingFor === 'rent'
  const share = () => navigator.share ? navigator.share({ title: p.title, url: location.href }) : navigator.clipboard.writeText(location.href)

  return (
    <div className="container-x py-8">
      {p.status !== 'approved' && <div className="mb-4"><Alert kind="warn">Preview only — this listing is <b>{p.status}</b> and not visible to the public.</Alert></div>}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <span className="chip bg-forest-900 text-white">{rent ? 'For Rent' : 'For Sale'}</span>
            <span className="chip bg-sand-100 text-ink">{labelOf(SOURCE_TYPES, p.sourceType)}</span>
            {p.verified && <VerifiedBadge />}
            {p.availability !== 'available' && <span className="chip bg-clay-500 text-white">{labelOf(AVAILABILITY, p.availability)}</span>}
            {p.sample && <span className="chip bg-ink/80 text-white">Sample listing</span>}
          </div>
          <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">{bhkText(p)}</h1>
          <p className="mt-1 text-ink/70">{p.title}</p>
          <p className="mt-2 flex items-center gap-1 text-sm text-ink/60"><MapPin size={15} />{[p.address, p.locality, p.city].filter(Boolean).join(', ')}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-4xl font-semibold text-forest-900">{formatPrice(rent ? p.rent : p.price)}{rent && <span className="font-sans text-base font-medium text-ink/50">/month</span>}</p>
          <p className="text-sm text-ink/60">{p.negotiable ? 'Negotiable' : 'Non-negotiable'}</p>
          <button onClick={share} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline"><Share2 size={14} />Share</button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Gallery photos={p.photos} type={p.propertyType} />

          {p.description && <div className="card p-6"><h3 className="mb-2 text-xl font-semibold text-forest-900">About this property</h3><p className="whitespace-pre-line text-ink/75">{p.description}</p></div>}

          <Specs title="Price & charges" rows={rent ? [
            ['Monthly rent', formatPrice(p.rent)],
            ['Security deposit', p.deposit ? formatPrice(p.deposit) : ''],
            ['Maintenance', p.maintenance ? `${formatPrice(p.maintenance)}/month` : 'Included / none'],
            ['Negotiable', p.negotiable ? 'Yes' : 'No'],
            ['Other charges', p.otherCharges],
          ] : [
            ['Expected price', formatPrice(p.price)],
            ['Price per sq.ft.', p.price && (plot ? p.plotArea : p.superBuiltUpArea || p.builtUpArea || p.carpetArea) ? `₹${Math.round(p.price / (plot ? p.plotArea : p.superBuiltUpArea || p.builtUpArea || p.carpetArea)).toLocaleString('en-IN')}` : ''],
            ['Maintenance', p.maintenance ? `${formatPrice(p.maintenance)}/month` : ''],
            ['Negotiable', p.negotiable ? 'Yes' : 'No'],
            ['Other charges', p.otherCharges],
          ]} />

          {plot ? (
            <Specs title="Plot details" rows={[
              ['Plot type', typeLabel(p.propertyType)],
              ['Plot area', sqft(p.plotArea)],
              ['Dimensions', p.plotLength && p.plotWidth ? `${p.plotLength} × ${p.plotWidth} ft` : ''],
              ['Road width', p.roadWidth ? `${p.roadWidth} ft` : ''],
              ['Corner plot', p.isCorner ? 'Yes' : 'No'],
              ['Facing', p.facing],
              ['Availability', labelOf(AVAILABILITY, p.availability)],
            ]} />
          ) : (
            <>
              <Specs title="Area" rows={[
                ['Carpet area', sqft(p.carpetArea)],
                ['Built-up area', sqft(p.builtUpArea)],
                ['Super built-up area', sqft(p.superBuiltUpArea)],
                ['Plot / land area', sqft(p.plotArea)],
              ]} />
              <Specs title="Property details" rows={[
                ['Type', typeLabel(p.propertyType)],
                ['Bedrooms', p.bedrooms],
                ['Bathrooms', p.bathrooms],
                ['Balconies', p.balconies ?? ''],
                ['Kitchen', p.kitchen],
                ['Furnishing', labelOf(FURNISHING, p.furnishing)],
                ['Floor', p.floor !== '' && p.floor != null ? `${p.floor === 0 || p.floor === '0' ? 'Ground' : p.floor} of ${p.totalFloors || '—'}` : ''],
                ['Parking', labelOf(PARKING, p.parking)],
                ['Facing', p.facing],
                ['Property age', p.ageYears !== '' && p.ageYears != null ? (Number(p.ageYears) === 0 ? 'New' : `${p.ageYears} years`) : ''],
                ...(!rent ? [['Possession', labelOf(POSSESSION, p.possession)], ['Sale type', labelOf(SALE_TYPE, p.saleType)]] : []),
                ['Availability', labelOf(AVAILABILITY, p.availability)],
              ]} />
            </>
          )}

          {(p.unitAmenities?.length > 0 || p.societyAmenities?.length > 0) && (
            <div className="card space-y-5 p-6">
              <h3 className="text-xl font-semibold text-forest-900">Amenities</h3>
              <Amenities title="Inside the unit" items={p.unitAmenities} />
              <Amenities title="Building / society" items={p.societyAmenities} />
              <p className="flex items-start gap-1.5 text-xs text-ink/50"><Info size={13} className="mt-0.5 shrink-0" />Amenities as confirmed by the lister. Please check during your visit.</p>
            </div>
          )}

          {(p.floorPlanUrl || p.brochureUrl) && (
            <div className="card flex flex-wrap gap-3 p-6">
              {p.floorPlanUrl && <a href={p.floorPlanUrl} target="_blank" rel="noreferrer" className="btn-ghost"><FileText size={16} />Floor plan</a>}
              {p.brochureUrl && <a href={p.brochureUrl} target="_blank" rel="noreferrer" className="btn-ghost"><FileText size={16} />Brochure</a>}
            </div>
          )}

          <div className="card overflow-hidden">
            <iframe title="map" className="h-72 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(p.mapQuery || `${p.locality}, ${p.city}`)}&z=15&output=embed`} />
            <p className="px-4 py-3 text-xs text-ink/50">Approximate location. Exact address is shared after enquiry.</p>
          </div>
        </div>

        <aside>
          <div className="card sticky top-20 space-y-4 p-6">
            <h3 className="text-xl font-semibold text-forest-900">Interested?</h3>
            {p.availability === 'available' ? (
              <>
                <CallOwnerButton property={p} />
                {p.allowMaskedCall && <div className="flex items-center gap-3 text-xs text-ink/40"><hr className="flex-1 border-sand-200" />or send an enquiry<hr className="flex-1 border-sand-200" /></div>}
                <EnquiryForm targetType="property" targetId={p.id} targetTitle={`${bhkText(p)} — ${p.locality}`} />
              </>
            ) : <Alert kind="warn">This property is no longer available.</Alert>}
            <p className="text-xs text-ink/50">Never pay any token amount before visiting the property and checking documents.</p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 text-2xl font-semibold text-forest-900">Similar properties</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((x) => <PropertyCard key={x.id} p={x} />)}</div>
        </section>
      )}
    </div>
  )
}
