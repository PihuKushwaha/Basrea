import { SITE } from '../config/site'
import { Alert } from '../components/ui'

// NOTE: Draft text. Must be reviewed by a qualified professional before launch.
function S({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-sand-200 py-8 last:border-0">
      <h2 className="mb-3 text-2xl font-semibold text-forest-900">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink/75">{children}</div>
    </section>
  )
}

export default function Policies() {
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="text-4xl font-semibold text-forest-900">Policies</h1>
      <div className="mt-4"><Alert kind="warn">Draft — to be reviewed by a legal professional before public launch.</Alert></div>

      <S id="verified" title="What “Verified” means">
        <p>A <b>Verified</b> badge means our team has completed basic checks for that listing: we spoke with the lister, confirmed they are authorised to list the property, and checked that the listed details and photos match the property.</p>
        <p>It does <b>not</b> mean we have verified legal ownership or title. Phone verification alone does not prove ownership. Buyers and tenants should always check documents independently, and take professional advice for purchases.</p>
        <p>For new projects, RERA numbers are shown as provided by the developer unless clearly marked “Checked by our team”.</p>
      </S>

      <S id="privacy" title="Privacy">
        <p>We collect only what we need: your name and mobile number when you send an enquiry or request a call, and account details if you list a property.</p>
        <p><b>Private calling:</b> calls are connected through a third-party telephony provider using a masked number. Neither party sees the other's personal number on the website. Calls are not recorded. We keep only call metadata (property, time, status) for support.</p>
        <p>Owner phone numbers are never displayed publicly. Enquiries are handled by our team. We do not sell personal information.</p>
        <p>To delete your data or account, email {SITE.supportEmail}.</p>
      </S>

      <S id="terms" title="Terms & listing rules">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Only owners or persons authorised by the owner may list a property, with the owner's consent.</li>
          <li>All listings are reviewed before going live. We may edit, reject or remove any listing.</li>
          <li>Listings must be accurate. Carpet, built-up and super built-up areas must be stated separately and correctly.</li>
          <li>Amenities must be actually available. Duplicate, misleading or fake listings will be removed.</li>
          <li>Mark your listing as rented/sold promptly, or request removal at any time from your dashboard.</li>
          <li>{SITE.name} is a listing platform. Transactions are between the parties. Verify all documents before paying any amount.</li>
          <li>Paid services (rental management, featured listings, builder promotions) are provided only under a written agreement with clear fees.</li>
        </ul>
      </S>
    </div>
  )
}
