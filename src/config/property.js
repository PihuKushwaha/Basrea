// Single source of truth for property data fields, used by forms, filters and pages.

export const LISTING_FOR = [
  { value: 'rent', label: 'Rent' },
  { value: 'sale', label: 'Sale' },
]

// group: 'residential' | 'plot'
export const PROPERTY_TYPES = [
  { value: '1rk', label: '1 RK', group: 'residential', for: ['rent', 'sale'] },
  { value: 'studio', label: 'Studio Apartment', group: 'residential', for: ['rent', 'sale'] },
  { value: 'flat', label: 'Flat / Apartment', group: 'residential', for: ['rent', 'sale'] },
  { value: 'house', label: 'Independent House', group: 'residential', for: ['rent', 'sale'] },
  { value: 'villa', label: 'Villa', group: 'residential', for: ['rent', 'sale'] },
  { value: 'builder_floor', label: 'Builder Floor', group: 'residential', for: ['sale', 'rent'] },
  { value: 'room', label: 'Furnished Room', group: 'residential', for: ['rent'] },
  { value: 'plot_residential', label: 'Residential Plot', group: 'plot', for: ['sale'] },
  { value: 'plot_commercial', label: 'Commercial Plot', group: 'plot', for: ['sale'] },
  { value: 'plot_township', label: 'Township Plot', group: 'plot', for: ['sale'] },
]

export const typeLabel = (v) => PROPERTY_TYPES.find((t) => t.value === v)?.label ?? v
export const typeGroup = (v) => PROPERTY_TYPES.find((t) => t.value === v)?.group ?? 'residential'
export const isPlot = (v) => typeGroup(v) === 'plot'
// 1RK / studio / room have no BHK count
export const hasBhk = (v) => ['flat', 'house', 'villa', 'builder_floor'].includes(v)

export const BHK_OPTIONS = [1, 2, 3, 4] // 4 means 4+

export const DIRECTIONS = [
  'North', 'South', 'East', 'West', 'North-East', 'North-West', 'South-East', 'South-West',
]

export const FURNISHING = [
  { value: 'furnished', label: 'Furnished' },
  { value: 'semi', label: 'Semi-furnished' },
  { value: 'unfurnished', label: 'Unfurnished' },
]

export const AVAILABILITY = [
  { value: 'available', label: 'Available' },
  { value: 'rented', label: 'Rented' },
  { value: 'sold', label: 'Sold' },
]

export const POSSESSION = [
  { value: 'ready', label: 'Ready to move' },
  { value: 'under_construction', label: 'Under construction' },
]

export const SALE_TYPE = [
  { value: 'resale', label: 'Resale' },
  { value: 'new', label: 'New property' },
]

export const SOURCE_TYPES = [
  { value: 'owner', label: 'Owner listed' },
  { value: 'dealer', label: 'Dealer listed' },
  { value: 'builder', label: 'Builder listed' },
]

// Amenities inside the unit vs building / society (shown separately on the page)
export const UNIT_AMENITIES = [
  'Balcony', 'Modular kitchen', 'AC', 'Geyser', 'Wardrobes', 'RO water', 'Intercom', 'Gas pipeline',
]
export const SOCIETY_AMENITIES = [
  'Lift', 'Parking', 'Security', 'CCTV', 'Power backup', '24x7 water', 'Garden', 'Gym',
  'Clubhouse', 'Play area', 'Fire safety',
]

export const PARKING = [
  { value: 'none', label: 'No parking' },
  { value: 'bike', label: 'Two-wheeler' },
  { value: 'car', label: 'Car' },
  { value: 'both', label: 'Car + two-wheeler' },
]

export const PROJECT_STATUS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'new_launch', label: 'New launch' },
  { value: 'under_construction', label: 'Under construction' },
  { value: 'ready', label: 'Ready to move' },
]
export const projectStatusLabel = (v) => PROJECT_STATUS.find((s) => s.value === v)?.label ?? v

export const LISTING_STATUS = {
  pending: { label: 'Pending review', cls: 'bg-gold-400/25 text-ink' },
  approved: { label: 'Live', cls: 'bg-forest-100 text-forest-900' },
  rejected: { label: 'Rejected', cls: 'bg-clay-500/15 text-clay-500' },
  archived: { label: 'Archived', cls: 'bg-sand-200 text-ink/60' },
}

export const labelOf = (list, v) => list.find((x) => x.value === v)?.label ?? v ?? '—'

// Indian price formatting: ₹45 L, ₹1.2 Cr, ₹18,000
export function formatPrice(n) {
  if (n == null || n === '' || isNaN(n)) return '—'
  n = Number(n)
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} L`
  return `₹${n.toLocaleString('en-IN')}`
}

export function bhkText(p) {
  if (isPlot(p.propertyType)) return typeLabel(p.propertyType)
  if (hasBhk(p.propertyType) && p.bedrooms) {
    return `${p.bedrooms}${p.bedrooms >= 4 ? '+' : ''} BHK ${typeLabel(p.propertyType)}`
  }
  return typeLabel(p.propertyType)
}

export function mainPrice(p) {
  return p.listingFor === 'rent' ? p.rent : p.price
}

// Empty property template used by the owner form
export const EMPTY_PROPERTY = {
  listingFor: 'rent',
  propertyType: 'flat',
  title: '',
  description: '',
  city: 'Indore',
  locality: '',
  address: '',
  mapQuery: '',
  price: '',
  rent: '',
  deposit: '',
  maintenance: '',
  negotiable: false,
  otherCharges: '',
  carpetArea: '',
  builtUpArea: '',
  superBuiltUpArea: '',
  plotArea: '',
  plotLength: '',
  plotWidth: '',
  roadWidth: '',
  isCorner: false,
  facing: '',
  bedrooms: 2,
  bathrooms: 1,
  balconies: 0,
  kitchen: 'Regular kitchen',
  furnishing: 'unfurnished',
  floor: '',
  totalFloors: '',
  parking: 'none',
  ageYears: '',
  possession: 'ready',
  saleType: 'resale',
  availability: 'available',
  unitAmenities: [],
  societyAmenities: [],
  photos: [],
  floorPlanUrl: '',
  brochureUrl: '',
  allowMaskedCall: false,
}
