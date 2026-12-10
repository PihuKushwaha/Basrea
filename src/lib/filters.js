import { isPlot, mainPrice } from '../config/property'

// Filters are applied in the browser. For a local marketplace (hundreds of listings)
// this is fast and avoids complex Firestore composite indexes.
export const DEFAULT_FILTERS = {
  listingFor: 'rent',
  q: '',
  locality: '',
  types: [],
  bhk: [],
  minPrice: '',
  maxPrice: '',
  furnishing: [],
  minArea: '',
  maxArea: '',
  facing: [],
  cornerOnly: false,
  minRoadWidth: '',
  possession: '',
  saleType: '',
  source: [],
  amenities: [],
  verifiedOnly: false,
  sort: 'newest',
}

export function filtersFromParams(params) {
  const f = { ...DEFAULT_FILTERS }
  for (const [k, v] of params.entries()) {
    if (!(k in f)) continue
    if (Array.isArray(f[k])) f[k] = v ? v.split(',') : []
    else if (typeof f[k] === 'boolean') f[k] = v === '1'
    else f[k] = v
  }
  return f
}

export function filtersToParams(f) {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(f)) {
    const d = DEFAULT_FILTERS[k]
    if (Array.isArray(v)) { if (v.length) p.set(k, v.join(',')) }
    else if (typeof v === 'boolean') { if (v) p.set(k, '1') }
    else if (v !== '' && v !== d) p.set(k, v)
    else if (k === 'listingFor') p.set(k, v)
  }
  return p
}

const num = (v) => (v === '' || v == null ? null : Number(v))

export function applyFilters(list, f) {
  const q = f.q.trim().toLowerCase()
  const minP = num(f.minPrice), maxP = num(f.maxPrice)
  const minA = num(f.minArea), maxA = num(f.maxArea)
  const minRoad = num(f.minRoadWidth)

  let out = list.filter((p) => {
    if (p.listingFor !== f.listingFor) return false
    if (p.availability && p.availability !== 'available') return false
    if (f.locality && p.locality !== f.locality) return false
    if (q && ![p.title, p.locality, p.address, p.description].join(' ').toLowerCase().includes(q)) return false
    if (f.types.length && !f.types.includes(p.propertyType)) return false

    const plot = isPlot(p.propertyType)
    if (f.bhk.length && !plot) {
      const b = Math.min(Number(p.bedrooms) || 0, 4)
      if (!f.bhk.includes(String(b))) return false
    }
    const price = Number(mainPrice(p))
    if (minP != null && price < minP) return false
    if (maxP != null && price > maxP) return false

    if (f.furnishing.length && !plot && !f.furnishing.includes(p.furnishing)) return false

    const area = Number(plot ? p.plotArea : (p.carpetArea || p.builtUpArea || p.superBuiltUpArea))
    if (minA != null && !(area >= minA)) return false
    if (maxA != null && !(area <= maxA)) return false

    if (f.facing.length && !f.facing.includes(p.facing)) return false
    if (f.cornerOnly && !p.isCorner) return false
    if (minRoad != null && !(Number(p.roadWidth) >= minRoad)) return false
    if (f.possession && p.possession !== f.possession) return false
    if (f.saleType && p.saleType !== f.saleType) return false
    if (f.source.length && !f.source.includes(p.sourceType)) return false
    if (f.verifiedOnly && !p.verified) return false
    if (f.amenities.length) {
      const all = [...(p.unitAmenities || []), ...(p.societyAmenities || [])]
      if (!f.amenities.every((a) => all.includes(a))) return false
    }
    return true
  })

  const ts = (p) => p.createdAt || 0
  if (f.sort === 'price_asc') out.sort((a, b) => mainPrice(a) - mainPrice(b))
  else if (f.sort === 'price_desc') out.sort((a, b) => mainPrice(b) - mainPrice(a))
  else out.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || ts(b) - ts(a))
  return out
}
