import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ShieldCheck, ListChecks, PhoneOff, BadgeCheck, ArrowRight, Building2, Home as HomeIcon, LandPlot, BedSingle, Castle, Sofa } from 'lucide-react'
import { SITE, LOCALITIES } from '../config/site'
import { listApprovedProperties, listApprovedProjects } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { PropertyCard, ProjectCard } from '../components/Cards'
import { Spinner } from '../components/ui'

const TABS = [
  { key: 'rent', label: 'Rent' },
  { key: 'sale', label: 'Buy' },
  { key: 'plots', label: 'Plots' },
  { key: 'projects', label: 'New Projects' },
]

const CATEGORIES = [
  { label: '1 RK', icon: BedSingle, to: '/search?listingFor=rent&types=1rk' },
  { label: 'Studio', icon: Sofa, to: '/search?listingFor=rent&types=studio' },
  { label: '1 BHK', icon: HomeIcon, to: '/search?listingFor=rent&bhk=1' },
  { label: '2 BHK', icon: HomeIcon, to: '/search?listingFor=rent&bhk=2' },
  { label: '3 BHK', icon: HomeIcon, to: '/search?listingFor=rent&bhk=3' },
  { label: '4 BHK+', icon: HomeIcon, to: '/search?listingFor=rent&bhk=4' },
  { label: 'Villas', icon: Castle, to: '/search?listingFor=sale&types=villa' },
  { label: 'Plots', icon: LandPlot, to: '/search?listingFor=sale&types=plot_residential,plot_commercial,plot_township' },
  { label: 'Projects', icon: Building2, to: '/projects' },
]

function HeroSearch() {
  const [tab, setTab] = useState('rent')
  const [locality, setLocality] = useState('')
  const [q, setQ] = useState('')
  const nav = useNavigate()

  const go = (e) => {
    e.preventDefault()
    if (tab === 'projects') return nav(`/projects${locality ? `?locality=${encodeURIComponent(locality)}` : ''}`)
    const p = new URLSearchParams()
    p.set('listingFor', tab === 'rent' ? 'rent' : 'sale')
    if (tab === 'plots') p.set('types', 'plot_residential,plot_commercial,plot_township')
    if (locality) p.set('locality', locality)
    if (q) p.set('q', q)
    nav(`/search?${p}`)
  }

  return (
    <form onSubmit={go} className="rounded-2xl bg-white p-2 shadow-2xl shadow-forest-900/20">
      <div className="flex gap-1 overflow-x-auto p-1">
        {TABS.map((t) => (
          <button type="button" key={t.key} onClick={() => setTab(t.key)}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition ${tab === t.key ? 'bg-forest-900 text-white' : 'text-ink/60 hover:bg-sand-100'}`}>{t.label}</button>
        ))}
      </div>
      <div className="flex flex-col gap-2 p-1 sm:flex-row">
        <select className="input sm:w-56" value={locality} onChange={(e) => setLocality(e.target.value)}>
          <option value="">All localities</option>
          {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
        </select>
        <input className="input flex-1" placeholder={tab === 'projects' ? 'Project or developer name' : 'Search e.g. "near C21 Mall", "corner plot"'} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary px-6"><Search size={16} />Search</button>
      </div>
    </form>
  )
}

export default function Home() {
  const props = useAsync(listApprovedProperties)
  const projects = useAsync(listApprovedProjects)
  const all = props.data || []
  const featured = [...all].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6)
  const counts = { rent: all.filter((p) => p.listingFor === 'rent').length, sale: all.filter((p) => p.listingFor === 'sale').length }

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-forest-900">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-forest-500/40 blur-3xl" />
        <div className="container-x relative py-16 sm:py-24">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-gold-400">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" /> Now live in {SITE.launchArea}, {SITE.city}
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] text-white sm:text-6xl">
            Find a home with <em className="text-gold-400">every detail</em> upfront.
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/70 sm:text-lg">
            Rentals, flats, plots and new projects — with clear carpet area, deposit and amenities, admin-reviewed listings and private calling.
          </p>
          <div className="mt-8 max-w-4xl"><HeroSearch /></div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
            <span><b className="text-white">{counts.rent}</b> homes for rent</span>
            <span><b className="text-white">{counts.sale}</b> properties for sale</span>
            <span><b className="text-white">{projects.data?.length ?? 0}</b> new projects</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x -mt-px py-12">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {CATEGORIES.map(({ label, icon: Icon, to }) => (
            <Link key={label} to={to} className="card flex flex-col items-center gap-2 px-2 py-4 text-center transition hover:border-forest-200 hover:bg-forest-50">
              <Icon size={22} className="text-forest-700" strokeWidth={1.6} />
              <span className="text-xs font-bold">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x py-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-forest-500">Latest listings</p>
            <h2 className="mt-1 text-3xl font-semibold text-forest-900 sm:text-4xl">Fresh in {SITE.launchArea} & nearby</h2>
          </div>
          <Link to="/search?listingFor=rent" className="hidden items-center gap-1 text-sm font-bold text-forest-700 hover:underline sm:flex">View all <ArrowRight size={16} /></Link>
        </div>
        {props.loading ? <Spinner /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <PropertyCard key={p.id} p={p} />)}
          </div>
        )}
      </section>

      {/* TRUST */}
      <section className="container-x py-16">
        <div className="grid gap-8 rounded-3xl bg-sand-100 p-8 sm:p-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-forest-500">Why {SITE.name}</p>
            <h2 className="mt-2 text-3xl font-semibold text-forest-900">Affordable. Detailed. Trustworthy.</h2>
            <p className="mt-3 text-sm text-ink/60">No more ten calls just to learn the deposit or the real carpet area.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              { icon: ListChecks, t: 'Complete details', d: 'Carpet, built-up and super built-up area shown separately. Deposit, maintenance and charges disclosed.' },
              { icon: ShieldCheck, t: 'Admin-reviewed listings', d: 'Every listing is checked by our team before it goes live. No duplicate or fake posts.' },
              { icon: PhoneOff, t: 'Private calling', d: 'Talk to owners through a masked number. Nobody’s personal number is shown on the site.' },
              { icon: BadgeCheck, t: 'Honest “Verified” badge', d: 'Shown only when our checks are actually done — and we explain exactly what was checked.' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-forest-700"><Icon size={20} /></div>
                <div><p className="font-bold">{t}</p><p className="mt-1 text-sm text-ink/60">{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      {projects.data?.length > 0 && (
        <section className="container-x py-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-forest-500">New projects</p>
              <h2 className="mt-1 text-3xl font-semibold text-forest-900 sm:text-4xl">Upcoming & under construction</h2>
            </div>
            <Link to="/projects" className="hidden items-center gap-1 text-sm font-bold text-forest-700 hover:underline sm:flex">All projects <ArrowRight size={16} /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.data.slice(0, 3).map((p) => <ProjectCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      {/* OWNER CTA + SERVICES */}
      <section className="container-x grid gap-5 py-16 lg:grid-cols-2">
        <div className="rounded-3xl bg-forest-900 p-8 text-white sm:p-10">
          <h3 className="text-3xl font-semibold">Own a property? List it free.</h3>
          <p className="mt-3 max-w-md text-white/70">Add details and photos in a few minutes. Our team reviews it and makes it live. Choose private calling so your number stays hidden.</p>
          <Link to="/post-property" className="btn-gold mt-6">List your property <ArrowRight size={16} /></Link>
        </div>
        <div className="rounded-3xl border border-sand-200 bg-white p-8 sm:p-10">
          <h3 className="text-3xl font-semibold text-forest-900">Rental management, handled.</h3>
          <p className="mt-3 max-w-md text-ink/60">Tenant search, shortlisting, visits, verification and agreement coordination, rent reminders and monthly reports — for owners in {SITE.launchArea}.</p>
          <Link to="/services" className="btn-primary mt-6">See packages <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  )
}
