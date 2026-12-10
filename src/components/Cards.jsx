import { Link } from 'react-router-dom'
import { MapPin, BedDouble, Bath, Ruler, Compass, Star, CalendarClock } from 'lucide-react'
import { PropertyImage, VerifiedBadge } from './ui'
import { bhkText, formatPrice, isPlot, labelOf, SOURCE_TYPES, FURNISHING, projectStatusLabel } from '../config/property'

export function PropertyCard({ p }) {
  const plot = isPlot(p.propertyType)
  const area = plot ? p.plotArea : p.carpetArea || p.builtUpArea || p.superBuiltUpArea
  const areaLabel = plot ? 'plot' : p.carpetArea ? 'carpet' : p.builtUpArea ? 'built-up' : 'super'
  return (
    <Link to={`/property/${p.id}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-forest-900/5">
      <div className="relative aspect-[4/3] overflow-hidden">
        <PropertyImage photo={p.photos?.[0]?.url} type={p.propertyType} className="transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="chip bg-white/95 text-ink">{p.listingFor === 'rent' ? 'For Rent' : 'For Sale'}</span>
          {p.featured && <span className="chip bg-gold-400 text-ink"><Star size={12} fill="currentColor" />Featured</span>}
        </div>
        {p.sample && <span className="absolute bottom-3 right-3 chip bg-ink/70 text-white">Sample</span>}
      </div>
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display text-2xl font-semibold text-forest-900">
            {formatPrice(p.listingFor === 'rent' ? p.rent : p.price)}
            {p.listingFor === 'rent' && <span className="font-sans text-sm font-medium text-ink/50">/month</span>}
          </p>
          {p.verified && <VerifiedBadge small />}
        </div>
        <p className="mt-1 text-sm font-bold text-ink">{bhkText(p)}</p>
        <p className="mt-0.5 line-clamp-1 text-sm text-ink/60">{p.title}</p>
        <p className="mt-2 flex items-center gap-1 text-xs text-ink/60"><MapPin size={13} />{p.locality}, {p.city}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-sand-100 pt-3 text-xs font-medium text-ink/70">
          {area && <span className="flex items-center gap-1"><Ruler size={13} />{area} sq.ft. {areaLabel}</span>}
          {plot ? (
            <>
              {p.plotLength && <span>{p.plotLength}×{p.plotWidth} ft</span>}
              {p.facing && <span className="flex items-center gap-1"><Compass size={13} />{p.facing}</span>}
              {p.isCorner && <span>Corner</span>}
            </>
          ) : (
            <>
              {p.bathrooms ? <span className="flex items-center gap-1"><Bath size={13} />{p.bathrooms} bath</span> : null}
              {p.furnishing && <span className="flex items-center gap-1"><BedDouble size={13} />{labelOf(FURNISHING, p.furnishing)}</span>}
            </>
          )}
        </div>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-ink/40">{labelOf(SOURCE_TYPES, p.sourceType)}</p>
      </div>
    </Link>
  )
}

export function ProjectCard({ p }) {
  return (
    <Link to={`/projects/${p.id}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-forest-900/5">
      <div className="relative aspect-[16/10] overflow-hidden">
        <PropertyImage photo={p.photos?.[0]?.url} project className="transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 chip bg-white/95 text-ink">{projectStatusLabel(p.constructionStatus)}</span>
        {p.sample && <span className="absolute bottom-3 right-3 chip bg-ink/70 text-white">Sample</span>}
      </div>
      <div className="p-4">
        <p className="font-display text-xl font-semibold text-forest-900">{p.name}</p>
        <p className="text-sm text-ink/60">by {p.developer}</p>
        <p className="mt-2 flex items-center gap-1 text-xs text-ink/60"><MapPin size={13} />{p.locality}, Indore</p>
        <div className="mt-3 flex items-center justify-between border-t border-sand-100 pt-3 text-sm">
          <span><span className="text-ink/50">From </span><b>{formatPrice(p.startingPrice)}</b></span>
          <span className="text-xs font-semibold text-ink/70">{p.configurations?.map((c) => (c === 'plots' ? 'Plots' : `${c} BHK`)).join(' · ')}</span>
        </div>
        {p.possessionDate && <p className="mt-2 flex items-center gap-1 text-xs text-ink/50"><CalendarClock size={13} />Possession {p.possessionDate} (developer-provided)</p>}
      </div>
    </Link>
  )
}
