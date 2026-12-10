import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { listApprovedProperties } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { applyFilters, filtersFromParams, filtersToParams, DEFAULT_FILTERS } from '../lib/filters'
import { PROPERTY_TYPES, DIRECTIONS, FURNISHING, SOURCE_TYPES, POSSESSION, SALE_TYPE, UNIT_AMENITIES, SOCIETY_AMENITIES, isPlot } from '../config/property'
import { LOCALITIES } from '../config/site'
import { PropertyCard } from '../components/Cards'
import { ChipSelect, Spinner, Empty } from '../components/ui'

function Section({ title, children }) {
  return (
    <div className="border-b border-sand-200 py-4 last:border-0">
      <p className="label">{title}</p>
      {children}
    </div>
  )
}

function Filters({ f, set }) {
  const types = PROPERTY_TYPES.filter((t) => t.for.includes(f.listingFor))
  // Show only the filters that make sense for the chosen property types
  const chosen = f.types.length ? f.types : types.map((t) => t.value)
  const showResidential = chosen.some((t) => !isPlot(t))
  const showPlot = chosen.some((t) => isPlot(t))
  const rent = f.listingFor === 'rent'

  return (
    <div>
      <Section title="Looking to">
        <ChipSelect single options={[{ value: 'rent', label: 'Rent' }, { value: 'sale', label: 'Buy' }]} value={f.listingFor}
          onChange={(v) => v && set({ ...DEFAULT_FILTERS, listingFor: v, locality: f.locality })} />
      </Section>
      <Section title="Locality">
        <select className="input" value={f.locality} onChange={(e) => set({ ...f, locality: e.target.value })}>
          <option value="">All localities</option>
          {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
        </select>
      </Section>
      <Section title="Property type">
        <ChipSelect options={types} value={f.types} onChange={(v) => set({ ...f, types: v })} />
      </Section>
      <Section title={rent ? 'Monthly rent (₹)' : 'Budget (₹)'}>
        <div className="flex gap-2">
          <input className="input" inputMode="numeric" placeholder="Min" value={f.minPrice} onChange={(e) => set({ ...f, minPrice: e.target.value.replace(/\D/g, '') })} />
          <input className="input" inputMode="numeric" placeholder="Max" value={f.maxPrice} onChange={(e) => set({ ...f, maxPrice: e.target.value.replace(/\D/g, '') })} />
        </div>
      </Section>
      {showResidential && (
        <>
          <Section title="BHK">
            <ChipSelect options={[{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4+' }]} value={f.bhk} onChange={(v) => set({ ...f, bhk: v })} />
          </Section>
          <Section title="Furnishing">
            <ChipSelect options={FURNISHING} value={f.furnishing} onChange={(v) => set({ ...f, furnishing: v })} />
          </Section>
        </>
      )}
      <Section title={showPlot && !showResidential ? 'Plot area (sq.ft.)' : 'Area (sq.ft.)'}>
        <div className="flex gap-2">
          <input className="input" inputMode="numeric" placeholder="Min" value={f.minArea} onChange={(e) => set({ ...f, minArea: e.target.value.replace(/\D/g, '') })} />
          <input className="input" inputMode="numeric" placeholder="Max" value={f.maxArea} onChange={(e) => set({ ...f, maxArea: e.target.value.replace(/\D/g, '') })} />
        </div>
      </Section>
      {showPlot && (
        <Section title="Plot details">
          <label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.cornerOnly} onChange={(e) => set({ ...f, cornerOnly: e.target.checked })} /> Corner plots only</label>
          <input className="input" inputMode="numeric" placeholder="Min road width (ft)" value={f.minRoadWidth} onChange={(e) => set({ ...f, minRoadWidth: e.target.value.replace(/\D/g, '') })} />
        </Section>
      )}
      <Section title="Facing direction">
        <ChipSelect options={DIRECTIONS} value={f.facing} onChange={(v) => set({ ...f, facing: v })} />
      </Section>
      {!rent && (
        <>
          <Section title="Possession">
            <ChipSelect single options={POSSESSION} value={f.possession} onChange={(v) => set({ ...f, possession: v })} />
          </Section>
          <Section title="New / resale">
            <ChipSelect single options={SALE_TYPE} value={f.saleType} onChange={(v) => set({ ...f, saleType: v })} />
          </Section>
        </>
      )}
      {showResidential && (
        <Section title="Amenities">
          <ChipSelect options={[...SOCIETY_AMENITIES, ...UNIT_AMENITIES.filter((a) => a !== 'Intercom')]} value={f.amenities} onChange={(v) => set({ ...f, amenities: v })} />
        </Section>
      )}
      <Section title="Listed by">
        <ChipSelect options={SOURCE_TYPES} value={f.source} onChange={(v) => set({ ...f, source: v })} />
        <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.verifiedOnly} onChange={(e) => set({ ...f, verifiedOnly: e.target.checked })} /> Verified listings only</label>
      </Section>
    </div>
  )
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => filtersFromParams(params), [params])
  const set = (nf) => setParams(filtersToParams(nf), { replace: true })
  const { data, loading } = useAsync(listApprovedProperties)
  const results = useMemo(() => applyFilters(data || [], f), [data, f])
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeCount = Object.entries(f).filter(([k, v]) => !['listingFor', 'sort'].includes(k) && (Array.isArray(v) ? v.length : v)).length

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">
            {f.listingFor === 'rent' ? 'Homes for rent' : f.types.length && f.types.every(isPlot) ? 'Plots for sale' : 'Properties for sale'}
            {f.locality && <span className="text-ink/40"> in {f.locality}</span>}
          </h1>
          <p className="mt-1 text-sm text-ink/60">{loading ? 'Loading…' : `${results.length} result${results.length === 1 ? '' : 's'}`}</p>
        </div>
        <div className="flex gap-2">
          <input className="input w-48 sm:w-64" placeholder="Keyword…" value={f.q} onChange={(e) => set({ ...f, q: e.target.value })} />
          <select className="input w-auto" value={f.sort} onChange={(e) => set({ ...f, sort: e.target.value })}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          <button className="btn-ghost lg:hidden" onClick={() => setMobileOpen(true)}><SlidersHorizontal size={16} />{activeCount || ''}</button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto px-5 py-2">
            <div className="flex items-center justify-between pt-3">
              <p className="font-bold">Filters</p>
              {activeCount > 0 && <button className="text-xs font-bold text-forest-700 hover:underline" onClick={() => set({ ...DEFAULT_FILTERS, listingFor: f.listingFor })}>Clear all</button>}
            </div>
            <Filters f={f} set={set} />
          </div>
        </aside>

        <section>
          {loading ? <Spinner /> : results.length === 0 ? (
            <Empty title="No matching properties yet">Try removing a filter, or check back soon — new listings are added every week.</Empty>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => <PropertyCard key={p.id} p={p} />)}
            </div>
          )}
        </section>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden">
          <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
            <p className="font-bold">Filters</p>
            <button onClick={() => setMobileOpen(false)}><X /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-5"><Filters f={f} set={set} /></div>
          <div className="flex gap-2 border-t border-sand-200 p-4">
            <button className="btn-ghost flex-1" onClick={() => set({ ...DEFAULT_FILTERS, listingFor: f.listingFor })}>Clear</button>
            <button className="btn-primary flex-1" onClick={() => setMobileOpen(false)}>Show {results.length} results</button>
          </div>
        </div>
      )}
    </div>
  )
}
