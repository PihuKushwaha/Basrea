import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Menu, X, Plus, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react'
import { SITE } from '../config/site'
import { useAuth } from '../lib/auth'
import { signOut, resetDemo } from '../lib/api'
import { DEMO_MODE } from '../lib/firebase'

const NAV = [
  { to: '/search?listingFor=rent', label: 'Rent' },
  { to: '/search?listingFor=sale', label: 'Buy' },
  { to: '/search?listingFor=sale&types=plot_residential,plot_commercial,plot_township', label: 'Plots' },
  { to: '/projects', label: 'New Projects' },
  { to: '/services', label: 'Rental Management' },
]

export function Logo({ light }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <svg viewBox="0 0 64 64" className="h-8 w-8"><rect width="64" height="64" rx="14" fill={light ? '#F2C46D' : '#123B33'} /><path d="M14 34 32 18l18 16v14a2 2 0 0 1-2 2H38V38H26v12H16a2 2 0 0 1-2-2z" fill={light ? '#123B33' : '#F2C46D'} /></svg>
      <span className={`font-display text-2xl font-semibold ${light ? 'text-white' : 'text-forest-900'}`}>{SITE.name}</span>
    </Link>
  )
}

function Header() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const dash = user?.role === 'admin' ? '/admin' : '/dashboard'

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <NavLink key={n.label} to={n.to} className="rounded-lg px-3 py-2 text-sm font-semibold text-ink/70 hover:bg-forest-50 hover:text-forest-900">{n.label}</NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link to={dash} className="btn-ghost">{user.role === 'admin' ? <ShieldCheck size={16} /> : <LayoutDashboard size={16} />}{user.role === 'admin' ? 'Admin' : 'My Dashboard'}</Link>
              <button onClick={async () => { await signOut(); nav('/') }} className="btn-ghost" title="Sign out"><LogOut size={16} /></button>
            </>
          ) : (
            <Link to="/login" className="btn-ghost">Sign in</Link>
          )}
          <Link to={user?.role === 'builder' ? '/post-project' : '/post-property'} className="btn-gold"><Plus size={16} />{user?.role === 'builder' ? 'Add Project' : 'List Property'}</Link>
        </div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-sand-200 bg-white lg:hidden" onClick={() => setOpen(false)}>
          <div className="container-x flex flex-col gap-1 py-3">
            {NAV.map((n) => <Link key={n.label} to={n.to} className="rounded-lg px-3 py-2.5 font-semibold">{n.label}</Link>)}
            <hr className="my-2 border-sand-200" />
            {user ? (
              <>
                <Link to={dash} className="rounded-lg px-3 py-2.5 font-semibold">{user.role === 'admin' ? 'Admin panel' : 'My dashboard'}</Link>
                <button onClick={async () => { await signOut(); nav('/') }} className="rounded-lg px-3 py-2.5 text-left font-semibold">Sign out</button>
              </>
            ) : <Link to="/login" className="rounded-lg px-3 py-2.5 font-semibold">Sign in</Link>}
            <Link to={user?.role === 'builder' ? '/post-project' : '/post-property'} className="btn-gold mt-2">{user?.role === 'builder' ? 'Add Project' : 'List Property — Free'}</Link>
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-24 bg-forest-900 text-white/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{SITE.tagline}. Owner-direct listings, detailed information and private calling — starting with {SITE.launchArea}, {SITE.city}.</p>
        </div>
        <div>
          <h4 className="mb-3 font-sans text-sm font-bold uppercase tracking-wider text-gold-400">Explore</h4>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => <li key={n.label}><Link to={n.to} className="hover:text-white">{n.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-sans text-sm font-bold uppercase tracking-wider text-gold-400">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/post-property" className="hover:text-white">List your property</Link></li>
            <li><Link to="/policies#verified" className="hover:text-white">What “Verified” means</Link></li>
            <li><Link to="/policies#privacy" className="hover:text-white">Privacy</Link></li>
            <li><Link to="/policies#terms" className="hover:text-white">Terms & listing rules</Link></li>
            <li><a href={`mailto:${SITE.supportEmail}`} className="hover:text-white">{SITE.supportEmail}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
          <span>Information is provided by listers. Please verify documents before any transaction.</span>
        </div>
      </div>
    </footer>
  )
}

function DemoBanner() {
  if (!DEMO_MODE) return null
  return (
    <div className="bg-ink px-4 py-2 text-center text-xs text-white/80">
      <b className="text-gold-400">Demo mode</b> — sample data stored in this browser only. Try <code>admin@demo.com / admin123</code> or <code>owner@demo.com / owner123</code>.
      <button onClick={resetDemo} className="ml-2 underline hover:text-white">Reset demo</button>
    </div>
  )
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
