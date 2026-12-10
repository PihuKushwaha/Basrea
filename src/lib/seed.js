// Sample data used ONLY in demo mode (no Firebase keys). Not real listings.
const day = 86400000
const now = Date.now()

const base = {
  city: 'Indore', status: 'approved', availability: 'available', negotiable: false,
  unitAmenities: [], societyAmenities: [], photos: [], floorPlanUrl: '', brochureUrl: '',
  ownerId: 'demo-owner', sourceType: 'owner', verified: false, featured: false,
  allowMaskedCall: true, sample: true, otherCharges: '',
}

export const SEED_PROPERTIES = [
  { ...base, id: 's1', listingFor: 'rent', propertyType: 'flat', title: '2 BHK near C21 Mall with lift & parking', locality: 'Vijay Nagar', address: 'Scheme No. 54, PU4', mapQuery: 'Vijay Nagar, Indore',
    rent: 16000, deposit: 32000, maintenance: 1200, carpetArea: 820, builtUpArea: 950, superBuiltUpArea: 1100,
    bedrooms: 2, bathrooms: 2, balconies: 1, kitchen: 'Modular kitchen', furnishing: 'semi', floor: 3, totalFloors: 6, parking: 'car', ageYears: 5, facing: 'East',
    unitAmenities: ['Balcony', 'Modular kitchen', 'Wardrobes', 'Geyser'], societyAmenities: ['Lift', 'Parking', 'Security', 'CCTV', 'Power backup'],
    description: 'Well-ventilated east-facing 2 BHK, 5 minutes from C21 Mall. Family preferred.', verified: true, featured: true, createdAt: now - 1 * day },
  { ...base, id: 's2', listingFor: 'rent', propertyType: '1rk', title: 'Compact 1 RK for working professional', locality: 'Scheme No. 54', address: 'Near Bombay Hospital', mapQuery: 'Scheme No. 54, Indore',
    rent: 6500, deposit: 13000, maintenance: 0, carpetArea: 260, bedrooms: 1, bathrooms: 1, balconies: 0, kitchen: 'Kitchenette', furnishing: 'furnished', floor: 2, totalFloors: 3, parking: 'bike', ageYears: 8,
    unitAmenities: ['Geyser', 'RO water'], societyAmenities: ['24x7 water'], description: 'Fully furnished 1 RK with bed, wardrobe and kitchenette.', createdAt: now - 2 * day },
  { ...base, id: 's3', listingFor: 'rent', propertyType: 'studio', title: 'Modern studio apartment, fully furnished', locality: 'Vijay Nagar', address: 'Near Satya Sai Square', mapQuery: 'Satya Sai Square, Indore',
    rent: 11000, deposit: 22000, maintenance: 800, carpetArea: 420, builtUpArea: 480, bedrooms: 1, bathrooms: 1, balconies: 1, kitchen: 'Modular kitchen', furnishing: 'furnished', floor: 5, totalFloors: 8, parking: 'bike', ageYears: 2,
    unitAmenities: ['AC', 'Balcony', 'Modular kitchen', 'Wardrobes'], societyAmenities: ['Lift', 'Security', 'CCTV', 'Power backup', 'Gym'],
    description: 'Ideal for students and young professionals.', sourceType: 'dealer', verified: true, createdAt: now - 3 * day },
  { ...base, id: 's4', listingFor: 'rent', propertyType: 'house', title: '3 BHK independent house with terrace', locality: 'Mangalya Nagar', address: 'Mangalya Nagar main road', mapQuery: 'Mangalya Nagar, Indore',
    rent: 28000, deposit: 60000, maintenance: 0, carpetArea: 1500, builtUpArea: 1750, bedrooms: 3, bathrooms: 3, balconies: 2, kitchen: 'Regular kitchen', furnishing: 'unfurnished', floor: 0, totalFloors: 2, parking: 'both', ageYears: 10, facing: 'North',
    unitAmenities: ['Balcony', 'Geyser'], societyAmenities: ['Parking', 'Garden'], description: 'Ground + first floor, private terrace and car parking.', negotiable: true, createdAt: now - 5 * day },
  { ...base, id: 's5', listingFor: 'rent', propertyType: 'room', title: 'Furnished room for single occupant', locality: 'Sukhliya', address: 'Near Sukhliya Square', mapQuery: 'Sukhliya, Indore',
    rent: 4500, deposit: 4500, carpetArea: 150, bedrooms: 1, bathrooms: 1, balconies: 0, kitchen: 'Shared', furnishing: 'furnished', floor: 1, totalFloors: 2, parking: 'bike', ageYears: 12,
    unitAmenities: ['Wardrobes'], description: 'Attached bathroom, shared kitchen.', createdAt: now - 6 * day },
  { ...base, id: 's6', listingFor: 'rent', propertyType: 'flat', title: '1 BHK flat, ready for families', locality: 'Nipania', address: 'Nipania, near Bombay Hospital', mapQuery: 'Nipania, Indore',
    rent: 9500, deposit: 19000, maintenance: 700, carpetArea: 520, builtUpArea: 600, bedrooms: 1, bathrooms: 1, balconies: 1, kitchen: 'Regular kitchen', furnishing: 'unfurnished', floor: 1, totalFloors: 4, parking: 'bike', ageYears: 4,
    societyAmenities: ['Lift', 'Security', '24x7 water'], description: '', createdAt: now - 8 * day },

  { ...base, id: 's7', listingFor: 'sale', propertyType: 'flat', title: '3 BHK ready-to-move apartment', locality: 'Vijay Nagar', address: 'Scheme No. 74C', mapQuery: 'Scheme No. 74, Indore',
    price: 7800000, maintenance: 2500, carpetArea: 1250, builtUpArea: 1450, superBuiltUpArea: 1700, bedrooms: 3, bathrooms: 3, balconies: 2, kitchen: 'Modular kitchen', furnishing: 'semi', floor: 7, totalFloors: 12, parking: 'car', ageYears: 3, facing: 'North-East',
    possession: 'ready', saleType: 'resale', negotiable: true,
    unitAmenities: ['Balcony', 'Modular kitchen', 'Wardrobes', 'Gas pipeline'], societyAmenities: ['Lift', 'Parking', 'Security', 'CCTV', 'Power backup', 'Gym', 'Clubhouse', 'Play area', 'Fire safety'],
    description: 'Corner unit on 7th floor with open view.', verified: true, featured: true, createdAt: now - 1 * day },
  { ...base, id: 's8', listingFor: 'sale', propertyType: 'villa', title: '4 BHK duplex villa in gated township', locality: 'Ring Road', address: 'Ring Road, near Bicholi', mapQuery: 'Bicholi Mardana, Indore',
    price: 21500000, carpetArea: 2600, builtUpArea: 3000, plotArea: 2400, bedrooms: 4, bathrooms: 5, balconies: 3, kitchen: 'Modular kitchen', furnishing: 'unfurnished', floor: 0, totalFloors: 2, parking: 'both', ageYears: 0, facing: 'East',
    possession: 'under_construction', saleType: 'new', sourceType: 'builder',
    societyAmenities: ['Security', 'CCTV', 'Garden', 'Clubhouse', 'Play area', 'Power backup'], description: 'Possession date as per developer.', createdAt: now - 4 * day },
  { ...base, id: 's9', listingFor: 'sale', propertyType: 'builder_floor', title: '2 BHK builder floor, new construction', locality: 'Mahalaxmi Nagar', address: 'Mahalaxmi Nagar', mapQuery: 'Mahalaxmi Nagar, Indore',
    price: 3900000, carpetArea: 900, builtUpArea: 1050, bedrooms: 2, bathrooms: 2, balconies: 1, kitchen: 'Regular kitchen', furnishing: 'unfurnished', floor: 1, totalFloors: 3, parking: 'car', ageYears: 0,
    possession: 'ready', saleType: 'new', sourceType: 'dealer', description: '', createdAt: now - 7 * day },

  { ...base, id: 's10', listingFor: 'sale', propertyType: 'plot_residential', title: '1500 sq.ft. residential plot, 30 ft road', locality: 'Lasudia Mori', address: 'Lasudia Mori', mapQuery: 'Lasudia Mori, Indore',
    price: 4500000, plotArea: 1500, plotLength: 50, plotWidth: 30, roadWidth: 30, isCorner: false, facing: 'East', description: 'Clear title as per owner. Documents to be verified by buyer.', createdAt: now - 2 * day },
  { ...base, id: 's11', listingFor: 'sale', propertyType: 'plot_residential', title: 'Corner plot in developed colony', locality: 'Scheme No. 114', address: 'Scheme No. 114 Part 1', mapQuery: 'Scheme No. 114, Indore',
    price: 6600000, plotArea: 1800, plotLength: 60, plotWidth: 30, roadWidth: 40, isCorner: true, facing: 'North-East', verified: true, createdAt: now - 3 * day },
  { ...base, id: 's12', listingFor: 'sale', propertyType: 'plot_commercial', title: 'Commercial plot on main road', locality: 'AB Road', address: 'AB Road', mapQuery: 'AB Road, Indore',
    price: 15000000, plotArea: 2400, plotLength: 60, plotWidth: 40, roadWidth: 60, isCorner: false, facing: 'West', sourceType: 'dealer', createdAt: now - 9 * day },
]

export const SEED_PROJECTS = [
  { id: 'p1', name: 'Sample Greens Residency', developer: 'Sample Developers', locality: 'Nipania', mapQuery: 'Nipania, Indore', startingPrice: 4200000,
    configurations: ['2', '3'], projectArea: '3.5 acres', towers: 4, floors: 14, units: 320, constructionStatus: 'under_construction', possessionDate: '2028-06',
    amenities: ['Lift', 'Parking', 'Security', 'Clubhouse', 'Gym', 'Play area', 'Garden', 'Power backup'], reraNumber: 'SAMPLE-RERA-001', reraVerified: false,
    description: 'Sample project shown in demo mode.', photos: [], brochureUrl: '', status: 'approved', builderId: 'demo-builder', featured: true, sample: true, createdAt: now - 2 * day },
  { id: 'p2', name: 'Sample Skyline Towers', developer: 'Sample Infra', locality: 'Vijay Nagar', mapQuery: 'Vijay Nagar, Indore', startingPrice: 6500000,
    configurations: ['2', '3', '4'], projectArea: '2 acres', towers: 2, floors: 18, units: 210, constructionStatus: 'new_launch', possessionDate: '2029-03',
    amenities: ['Lift', 'Parking', 'Security', 'CCTV', 'Gym', 'Clubhouse', 'Fire safety'], reraNumber: '', reraVerified: false,
    description: 'Sample project shown in demo mode.', photos: [], brochureUrl: '', status: 'approved', builderId: 'demo-builder', sample: true, createdAt: now - 5 * day },
  { id: 'p3', name: 'Sample Township Plots', developer: 'Sample Estates', locality: 'Ring Road', mapQuery: 'Ring Road, Indore', startingPrice: 2400000,
    configurations: ['plots'], projectArea: '25 acres', towers: 0, floors: 0, units: 400, constructionStatus: 'ready', possessionDate: '',
    amenities: ['Security', 'Garden', 'Play area', '24x7 water'], reraNumber: '', reraVerified: false,
    description: 'Sample township with residential plots.', photos: [], brochureUrl: '', status: 'approved', builderId: 'demo-builder', sample: true, createdAt: now - 10 * day },
]

export const SEED_USERS = [
  { uid: 'demo-admin', email: 'admin@demo.com', password: 'admin123', name: 'Admin', phone: '9000000001', role: 'admin' },
  { uid: 'demo-owner', email: 'owner@demo.com', password: 'owner123', name: 'Demo Owner', phone: '9000000002', role: 'owner' },
  { uid: 'demo-builder', email: 'builder@demo.com', password: 'builder123', name: 'Demo Builder', phone: '9000000003', role: 'builder' },
]
