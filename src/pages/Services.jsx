import { Check, X } from 'lucide-react'
import { SITE } from '../config/site'
import { EnquiryForm } from '../components/Contact'

const FULL = ['Property listing & tenant search', 'Tenant shortlisting', 'Site-visit coordination', 'Tenant verification coordination', 'Rental agreement coordination', 'Tenant communication', 'Rent follow-up & reminders', 'Renewal coordination', 'Monthly owner reports']
const BUDGET = ['Property listing', 'Tenant search & shortlisting', 'Site-visit coordination', 'Verification coordination', 'Agreement coordination']
const EXCLUDED = ['Plumbing & electrical repairs', 'Painting & renovation', 'Appliance servicing', 'Emergency repairs', 'Repair-vendor management']

function Pkg({ name, fee, note, items, highlight }) {
  return (
    <div className={`flex flex-col rounded-3xl p-8 ${highlight ? 'bg-forest-900 text-white' : 'card'}`}>
      <p className={`text-xs font-bold uppercase tracking-widest ${highlight ? 'text-gold-400' : 'text-forest-500'}`}>{name}</p>
      <p className={`mt-3 font-display text-3xl font-semibold ${highlight ? '' : 'text-forest-900'}`}>{fee}</p>
      <p className={`mt-1 text-sm ${highlight ? 'text-white/60' : 'text-ink/60'}`}>{note}</p>
      <ul className="mt-6 space-y-2.5 text-sm">
        {items.map((i) => <li key={i} className="flex gap-2"><Check size={17} className={highlight ? 'text-gold-400' : 'text-forest-500'} />{i}</li>)}
      </ul>
    </div>
  )
}

export default function Services() {
  return (
    <div className="container-x py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-forest-500">For property owners</p>
        <h1 className="mt-2 text-4xl font-semibold text-forest-900 sm:text-5xl">Rental management in {SITE.launchArea}</h1>
        <p className="mt-4 text-ink/70">We find, screen and coordinate tenants for your property, and handle rent follow-ups — so you don't have to. Currently available in {SITE.launchArea} and nearby {SITE.city} localities.</p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <Pkg highlight name="Package 1 · Full rental management" fee="20% + 10%/month"
          note="20% of the first month's rent after successful tenant placement, then 10% of monthly rent for ongoing management." items={FULL} />
        <Pkg name="Package 2 · Tenant placement" fee="7 days' rent"
          note="One-time fee equal to 7 days' rent, charged after successful placement." items={BUDGET} />
      </div>

      <div className="mt-6 rounded-3xl border border-clay-500/30 bg-clay-500/5 p-8">
        <h3 className="text-xl font-semibold text-ink">Not included: maintenance & repairs</h3>
        <p className="mt-1 text-sm text-ink/70">Our service does not include maintenance or repair work. These remain the responsibility of the owner and tenant as per their rental agreement.</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {EXCLUDED.map((e) => <li key={e} className="chip bg-white text-ink/70"><X size={12} className="text-clay-500" />{e}</li>)}
        </ul>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold text-forest-900">How it works</h2>
          <ol className="mt-5 space-y-4">
            {['Share your property details and sign a simple written agreement with clear fees.', 'We list your property and find suitable tenants.', 'We coordinate visits, verification and the rental agreement.', 'For Package 1, we follow up rent every month and send you a report.'].map((s, i) => (
              <li key={i} className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 font-bold">{i + 1}</span><p className="pt-1 text-ink/75">{s}</p></li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-ink/50">All fees and terms are confirmed in a written agreement with the owner before work begins.</p>
        </div>
        <div className="card p-6">
          <h3 className="mb-4 text-xl font-semibold text-forest-900">Request a callback</h3>
          <EnquiryForm targetType="service" targetId="rental-management" targetTitle="Rental management enquiry" />
        </div>
      </div>
    </div>
  )
}
