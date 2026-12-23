import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { Logo } from './Navbar.jsx'
import { SERVICES } from '../data/services.js'
import { PORTAL_LINKS } from '../data/portals.js'
import { EXPERT, DEVELOPER } from '../data/contact.js'
import { APK } from '../data/downloads.js'
import ShareWhatsApp from './ShareWhatsApp.jsx'

const PLATFORM_LINKS = [
  ['/', 'Home'],
  ['/services', 'Service catalogue'],
  ['/training', 'Training sessions'],
  ['/tax-guide', 'Tax law guide'],
  ['/tax-laws', 'Law library'],
  ['/news', 'Big Four tax news'],
  ['/calculators', 'Tax calculators'],
  ['/compliance', 'Compliance calendar'],
  ['/portals', 'Portals directory'],
  ['/filings', 'Filing desk'],
  ['/portal', 'Client portal'],
  ['/admin', 'Admin backend'],
  ['/dashboard', 'Staff dashboard'],
  ['/payroll', 'Payroll cycle'],
  ['/onboard', 'Client onboarding'],
  ['/guide', 'App guide'],
  ['/download', 'Android app (APK)'],
  ['/login', 'Sign in / Create account'],
]

const FEATURED = [
  'company-registration',
  'business-name-registration',
  'efris-setup',
  'customs-clearing',
  'training',
]

export default function Footer() {
  const featured = FEATURED.map((id) => SERVICES.find((s) => s.id === id)).filter(Boolean)
  return (
    <footer className="bg-pine-950 text-pine-100">
      <div className="kente-bar h-1 w-full" aria-hidden="true" />
      <div className="wrap py-12 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr_1fr_1.1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo />
              <span className="leading-tight">
                <span className="block text-[16px] font-extrabold tracking-tight text-white">PearlTax</span>
                <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-gold-300">
                  Automated Tax Agency
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-pine-100/70">
              Big-firm tax expertise on autopilot: registration, EFRIS setup, customs clearing,
              compliance, advisory and training for Ugandan businesses, NGOs and multinationals.
            </p>
            <div className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-300">
                Android app
              </p>
              <p className="mt-1 text-sm font-bold text-white">PearlTax on your phone</p>
              <p className="mt-1 text-xs text-pine-100/70">
                Version {APK.version} · {APK.sizeLabel} · {APK.minAndroid}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href={APK.href}
                  download={APK.fileName}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-pine-950 transition hover:bg-gold-300"
                >
                  <Icon name="download" className="h-3.5 w-3.5" />
                  Download APK
                </a>
                <ShareWhatsApp
                  label="Share on WhatsApp"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-300 transition hover:text-gold-200"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-300">
              Featured services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {featured.map((s) => (
                <li key={s.id}>
                  <Link
                    to={`/services#svc-${s.id}`}
                    className="text-pine-100/75 transition hover:text-gold-300"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="font-semibold text-gold-300 transition hover:text-gold-200">
                  All {SERVICES.length} services
                </Link>
              </li>
            </ul>
            <h3 className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-gold-300">
              Regulatory portals
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PORTAL_LINKS.map((p) => (
                <a
                  key={p.href}
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-pine-50 ring-1 ring-inset ring-white/10 transition hover:bg-gold-400 hover:text-pine-950"
                >
                  {p.label}
                  <Icon name="external" className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-300">Platform</h3>
            <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 text-sm min-[420px]:grid-cols-2">
              {PLATFORM_LINKS.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-pine-100/75 transition hover:text-gold-300">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-300">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-pine-100/75">
              <li className="flex items-start gap-2.5">
                <Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                Plot 22, Kampala Road, Kampala, Uganda
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>
                  <a href={EXPERT.phoneHref} className="font-semibold text-white transition hover:text-gold-300">
                    {EXPERT.phoneDisplay}
                  </a>
                  <span className="block text-xs text-pine-100/60">Mon to Sat, 8:00 AM to 6:00 PM EAT</span>
                </span>
              </li>
              {EXPERT.whatsapp.map((w) => (
                <li key={w.href} className="flex items-start gap-2.5">
                  <Icon name="whatsapp" className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  <a
                    href={w.href}
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-gold-300"
                  >
                    WhatsApp {w.display}
                  </a>
                </li>
              ))}
              <li className="flex items-start gap-2.5">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                hello@pearltax.ug
              </li>
              <li className="rounded-2xl bg-white/5 p-3.5 ring-1 ring-inset ring-white/10">
                <a
                  href={DEVELOPER.phoneHref}
                  className="group flex items-center gap-3"
                  aria-label={`Call ${DEVELOPER.label} ${DEVELOPER.name} on ${DEVELOPER.phoneDisplay}`}
                >
                  <span className="rounded-xl bg-gold-400/15 p-2.5 text-gold-300">
                    <Icon name="phone" className="h-4 w-4" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-gold-300">
                      {DEVELOPER.label} {DEVELOPER.name}
                    </span>
                    <span className="block text-sm font-bold tabular-nums text-white transition group-hover:text-gold-300">
                      {DEVELOPER.phoneDisplay}
                    </span>
                    <span className="block text-[11px] text-pine-100/60">Tap to call</span>
                  </span>
                </a>
              </li>
            </ul>
            <div className="mt-6 rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
              <p className="text-sm font-bold text-white">New here?</p>
              <p className="mt-1 text-xs leading-relaxed text-pine-100/70">
                The app guide walks you through every page, booking and filing in numbered steps.
              </p>
              <Link
                to="/guide"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-gold-300 transition hover:text-gold-200"
              >
                <Icon name="compass" className="h-3.5 w-3.5" />
                Open the app guide
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6">
          <p className="text-xs leading-relaxed text-pine-100/55">
            PearlTax Automation is a demonstration product. Tax rates, deadlines, fees and news items
            shown are indicative and must be verified against current Ugandan tax legislation and URA
            practice before acting. Nothing here constitutes tax advice. PearlTax is not affiliated
            with, endorsed by, or connected to the Uganda Revenue Authority, NSSF, URSB, URA Customs
            or the Bank of Uganda, and Big Four commentary on this site is illustrative, not a
            statement by those firms.
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-pine-100/50">
            <span>© {new Date().getFullYear()} PearlTax Automation Ltd · Kampala, Uganda · Built for the Ugandan business community.</span>
            <a
              href={DEVELOPER.phoneHref}
              className="font-semibold text-pine-100/75 transition hover:text-gold-300"
            >
              {DEVELOPER.label} {DEVELOPER.name} · {DEVELOPER.phoneDisplay}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
