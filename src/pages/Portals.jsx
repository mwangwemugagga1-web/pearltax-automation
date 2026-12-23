import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, Disclaimer, SectionTitle } from '../components/ui.jsx'
import { PORTAL_LINKS } from '../data/portals.js'
import { EXPERT } from '../data/contact.js'

export default function Portals() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Portal directory"
        title="URA, NSSF, ASYCUDA World & Bank of Uganda · one tab"
        sub="Every official portal a Ugandan business files through, in one place. Each link opens the regulator's own website in a new tab."
      />

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {PORTAL_LINKS.map((p) => (
          <Card key={p.href} className="flex flex-col p-6 transition hover:shadow-md">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <Icon name={p.icon} className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                    {p.label}
                  </p>
                  <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                </div>
              </div>
              <Badge tone="slate">
                <Icon name="external" className="h-3 w-3" />
                Official site
              </Badge>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">{p.blurb}</p>

            {p.actions && (
              <ul className="mt-4 space-y-1.5">
                {p.actions.map((a) => (
                  <li key={a} className="flex items-start gap-2 text-sm text-slate-600">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    {a}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="text-xs font-medium text-slate-400">
                {p.href.replace('https://', '')}
              </span>
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
              >
                Open {p.label}
                <Icon name="external" className="h-3.5 w-3.5" />
              </a>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {/* How the automation uses these portals */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Icon name="sparkles" className="h-4 w-4 text-emerald-600" />
            How the automation uses these portals
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              [
                'URA',
                'The compliance calendar schedules PAYE, VAT, WHT and CIT returns; completing a payroll cycle auto-evidences PAYE & NSSF filings. File and pay through URA e-Tax.',
              ],
              [
                'NSSF',
                'The payroll cycle computes 5% employee + 10% employer contributions per employee; submit the monthly schedule through the NSSF employer portal.',
              ],
              [
                'ASYCUDA World',
                'For importers and exporters: declarations, tariff classification, valuation and excise are lodged in ASYCUDA World (URA Customs).',
              ],
              [
                'Bank of Uganda',
                'Check official exchange rates and payment-system notices before converting or settling foreign-currency taxes.',
              ],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{k}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/payroll"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Icon name="users" className="h-3.5 w-3.5" />
              Run a payroll cycle
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/compliance"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Icon name="calendar" className="h-3.5 w-3.5" />
              Compliance calendar
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/calculators"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Icon name="calculator" className="h-3.5 w-3.5" />
              Tax calculators
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>

        {/* Book an expert */}
        <Card className="flex flex-col p-6">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Icon name="phone" className="h-4 w-4 text-emerald-600" />
            Book an expert
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Stuck on a portal filing? Call or WhatsApp the PearlTax team and speak directly to a
            Uganda tax expert.
          </p>
          <div className="mt-4 space-y-2">
            <a
              href={EXPERT.phoneHref}
              className="flex items-center gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 ring-1 ring-inset ring-amber-600/25 transition hover:bg-amber-100"
            >
              <Icon name="phone" className="h-4 w-4" />
              {EXPERT.phoneDisplay}
            </a>
            {EXPERT.whatsapp.map((w) => (
              <a
                key={w.href}
                href={w.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20 transition hover:bg-emerald-100"
              >
                <Icon name="whatsapp" className="h-4 w-4" />
                WhatsApp {w.display}
                <Icon name="external" className="ml-auto h-3.5 w-3.5 text-emerald-600" />
              </a>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            The PearlTax Assistant (bottom-right of every page) can also point you to the right
            portal instantly.
          </p>
        </Card>
      </div>

      <div className="mx-auto mt-8 max-w-3xl">
        <Disclaimer>
          Portal links open the official external websites of the Uganda Revenue Authority, NSSF
          Uganda, URA Customs (ASYCUDA World) and the Bank of Uganda. PearlTax is a demonstration
          product and is not affiliated with, endorsed by, or connected to any of these
          institutions. Always confirm you are on the official domain before entering credentials.
        </Disclaimer>
      </div>
    </div>
  )
}
