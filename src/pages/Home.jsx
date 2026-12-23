import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import ActivityArt from '../components/ActivityArt.jsx'
import TaxLawSimplifier from '../components/TaxLawSimplifier.jsx'
import GuideExplorer from '../components/GuideExplorer.jsx'
import BigFourNews from '../components/BigFourNews.jsx'
import PhoneMockup from '../components/PhoneMockup.jsx'
import ShareWhatsApp from '../components/ShareWhatsApp.jsx'
import { Badge, Card, SectionTitle, Disclaimer } from '../components/ui.jsx'
import { SERVICES } from '../data/services.js'
import { PORTAL_LINKS } from '../data/portals.js'
import { EXPERT } from '../data/contact.js'
import { TAX_TYPES } from '../data/taxes.js'
import { TAX_LAWS } from '../data/taxLaws.js'
import { TRAINING_SESSIONS, feeLabel, shortDate, longDate } from '../data/training.js'
import { GUIDE_TOPICS } from '../data/guide.js'
import { APK } from '../data/downloads.js'

// The six headline activities, each with its own picture. The new services
// (company registration, business name, EFRIS, customs clearing, training)
// lead the grid.
const ACTIVITIES = [
  {
    key: 'company',
    art: 'company',
    icon: 'building',
    tag: 'URSB registration',
    meta: '3 to 7 working days',
    title: 'Company Registration',
    blurb:
      'Register a limited company with URSB from start to finish: name search, incorporation, TIN and URA e-services.',
    points: ['Name search and incorporation', 'TIN and URA e-services set up', 'First-year compliance calendar'],
    to: '/services#svc-company-registration',
    cta: 'See what is included',
  },
  {
    key: 'businessName',
    art: 'businessName',
    icon: 'stamp',
    tag: 'Sole traders & partnerships',
    meta: '2 to 5 working days',
    title: 'Business Name Registration',
    blurb:
      'Register your business name with URSB, get a TIN and start invoicing, banking and bidding for work with confidence.',
    points: ['URSB name search and certificate', 'TIN for the proprietor or partners', 'Licence and renewal guidance'],
    to: '/services#svc-business-name-registration',
    cta: 'See what is included',
  },
  {
    key: 'efris',
    art: 'efris',
    icon: 'monitor',
    tag: 'EFRIS & e-invoicing',
    meta: '1 to 2 weeks',
    title: 'EFRIS Planning & Setup',
    blurb:
      'Plan and set up URA’s EFRIS properly: device configuration, product catalogue, stock, invoicing workflow and staff training.',
    points: ['Device or POS setup and testing', 'Product and stock catalogue upload', 'Hands-on team training at go-live'],
    to: '/services#svc-efris-setup',
    cta: 'See what is included',
  },
  {
    key: 'customs',
    art: 'customs',
    icon: 'ship',
    tag: 'Imports & exports',
    meta: 'Per consignment',
    title: 'Customs Clearing & Forwarding',
    blurb:
      'Clear cargo through ASYCUDA World without costly delays: HS classification, duty estimates, declarations and delivery.',
    points: ['HS codes and duty estimate', 'ASYCUDA World declaration filing', 'URA queries and cargo release'],
    to: '/services#svc-customs-clearing',
    cta: 'See what is included',
  },
  {
    key: 'training',
    art: 'training',
    icon: 'graduation',
    tag: 'Open classes',
    meta: `${TRAINING_SESSIONS.length} sessions open`,
    title: 'Tax Training Sessions',
    blurb:
      'Practical short courses for finance teams and business owners, online and in Kampala, each with step-by-step session notes.',
    points: ['PAYE, VAT, EFRIS, customs and more', 'Book a seat online in minutes', 'Workbooks and follow-up support'],
    to: '/training',
    cta: 'View sessions and book',
  },
  {
    key: 'taxlaw',
    art: 'taxlaw',
    icon: 'docCheck',
    tag: 'Every Uganda tax',
    meta: `${TAX_TYPES.length} tax heads`,
    title: 'Tax Filing & Compliance',
    blurb:
      'PAYE, NSSF, VAT, WHT, corporate, rental, turnover, excise, customs, stamp and gaming taxes computed, filed and tracked.',
    points: ['Monthly and annual returns', 'Acknowledgement for every filing', 'Deadlines tracked automatically'],
    to: '/filings',
    cta: 'Open the filing desk',
  },
]

const PLATFORM = [
  {
    to: '/tax-laws',
    icon: 'book',
    title: 'Uganda tax law library',
    body: `${TAX_LAWS.length} Acts and regulations in plain English, with an automatic update feed that keeps versions, revision notes and rates current.`,
    cta: 'Browse the law library',
  },
  {
    to: '/filings',
    icon: 'docCheck',
    title: 'Filing desk for every tax',
    body: `Compute, validate and submit returns for all ${TAX_TYPES.length} major tax heads, with a clear acknowledgement for each one.`,
    cta: 'Open the filing desk',
  },
  {
    to: '/portal',
    icon: 'user',
    title: 'Client portal',
    body: 'Clients upload documents and notes, follow their own deadlines, see every return filed for them and read review notes from their manager.',
    cta: 'Client portal',
  },
  {
    to: '/admin',
    icon: 'server',
    title: 'Admin backend',
    body: 'Staff manage clients, create portal logins, clear the uploads inbox, oversee filings, review training bookings and publish law updates.',
    cta: 'Admin backend',
  },
]

const MORE_SERVICES = [
  ['payroll', 'Payroll & PAYE'],
  ['vat', 'VAT returns'],
  ['wht', 'Withholding tax'],
  ['corporate-tax', 'Corporate tax'],
  ['health', 'Tax health checks'],
  ['tp', 'Transfer pricing'],
  ['dispute', 'URA audit support'],
  ['sectors', 'NGO & sector advisory'],
  ['customs', 'Customs & excise advisory'],
]

function ActivityCard({ a }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/80 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
      <Link to={a.to} className="relative block aspect-[16/10] overflow-hidden">
        <ActivityArt
          kind={a.art}
          rounded={false}
          className="h-full w-full transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-pine-900 shadow-sm backdrop-blur">
          {a.tag}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-pine-950/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {a.meta}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
            <Icon name={a.icon} className="h-5 w-5" />
          </span>
          <h3 className="text-lg font-extrabold leading-snug text-ink">{a.title}</h3>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{a.blurb}</p>
        <ul className="mt-4 space-y-1.5">
          {a.points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-sm text-slate-700">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              {p}
            </li>
          ))}
        </ul>
        <Link
          to={a.to}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-pine-800 transition hover:text-pine-950"
        >
          {a.cta}
          <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}

function TrainingCard({ s }) {
  const d = shortDate(s.dateISO)
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/80 transition hover:shadow-lg">
      <Link to={`/training?session=${s.id}`} className="relative block aspect-[16/9] overflow-hidden">
        <ActivityArt kind={s.art} rounded={false} className="h-full w-full" />
        <div className="absolute left-4 top-4 flex flex-col items-center rounded-2xl bg-white/95 px-3 py-1.5 text-center shadow-sm">
          <span className="text-xl font-extrabold leading-none text-pine-950">{d.day}</span>
          <span className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-gold-700">{d.month}</span>
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-pine-950/85 px-3 py-1 text-[11px] font-semibold text-white">
          {s.mode}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-pine-700">
          {s.category} · {s.level}
        </p>
        <h3 className="mt-1.5 text-base font-extrabold leading-snug text-ink">
          <Link to={`/training?session=${s.id}`} className="hover:text-pine-800">
            {s.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{s.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Icon name="calendar" className="h-3.5 w-3.5 text-pine-600" />
            {longDate(s.dateISO).replace(/^\w+, /, '')}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="clock" className="h-3.5 w-3.5 text-pine-600" />
            {s.time}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-4">
          <span className="text-sm font-extrabold text-pine-900">{feeLabel(s.feeUGX)}</span>
          <div className="flex items-center gap-2">
            <Link
              to={`/training?session=${s.id}&notes=1`}
              className="rounded-full px-3 py-2 text-xs font-bold text-pine-800 transition hover:bg-pine-50"
            >
              Session notes
            </Link>
            <Link
              to={`/training?session=${s.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-900"
            >
              Book a seat
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Home() {
  const upcoming = [...TRAINING_SESSIONS].sort((a, b) => a.dateISO.localeCompare(b.dateISO)).slice(0, 3)
  const journeys = GUIDE_TOPICS.slice(0, 7)

  return (
    <div className="bg-cream">
      {/* ------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-32 right-0 h-[28rem] w-[28rem] rounded-full bg-gold-400/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 h-[26rem] w-[26rem] rounded-full bg-pine-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="wrap relative grid gap-12 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-20 lg:pt-16">
          <div>
            <span className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
              <span className="flex gap-0.5" aria-hidden="true">
                <span className="h-2.5 w-1 rounded-sm bg-[#1b1b1b]" />
                <span className="h-2.5 w-1 rounded-sm bg-gold-400" />
                <span className="h-2.5 w-1 rounded-sm bg-[#c8102e]" />
              </span>
              Automated tax agency · Kampala, Uganda
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl xl:text-[3.55rem]">
              Every Uganda tax, registration and clearance{' '}
              <span className="relative whitespace-nowrap text-gold-300">handled in one place.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-pine-100/85 sm:text-lg">
              From company registration and EFRIS setup to customs clearing, monthly filings and tax
              training, PearlTax Automation pairs qualified Ugandan tax experts with software that
              never misses a deadline.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-pine-950 shadow-lg shadow-gold-400/20 transition hover:bg-gold-300"
              >
                Explore services
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
              <Link
                to="/training"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Icon name="graduation" className="h-4 w-4" />
                Book a training session
              </Link>
              <ShareWhatsApp
                label="Share on WhatsApp"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-pine-100/80">
              <a
                href={EXPERT.phoneHref}
                className="inline-flex items-center gap-2 font-semibold text-white transition hover:text-gold-300"
              >
                <Icon name="phone" className="h-4 w-4 text-gold-300" />
                {EXPERT.phoneDisplay}
              </a>
              <a
                href={EXPERT.whatsapp[0].href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-white transition hover:text-gold-300"
              >
                <Icon name="whatsapp" className="h-4 w-4 text-gold-300" />
                WhatsApp {EXPERT.whatsapp[0].display}
              </a>
            </div>

            <dl className="mt-9 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6 sm:grid-cols-4">
              {[
                [SERVICES.length, 'services'],
                [TAX_TYPES.length, 'tax heads filed'],
                [TAX_LAWS.length, 'laws auto-updated'],
                [TRAINING_SESSIONS.length, 'training sessions'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-2xl font-extrabold text-gold-300 sm:text-3xl">{value}</dd>
                  <dd className="mt-0.5 text-xs font-medium text-pine-100/70">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-white/15 sm:aspect-[4/3]">
              <ActivityArt kind="hero" rounded={false} className="h-full w-full" />
              <div
                className="absolute inset-0 bg-gradient-to-t from-pine-950/45 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
            {/* floating card: filing */}
            <div className="absolute left-2 top-4 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 text-ink shadow-xl backdrop-blur sm:-left-6 sm:top-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-100 text-pine-700">
                <Icon name="docCheck" className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-[13px] font-extrabold">VAT return acknowledged</span>
                <span className="block text-[11px] font-medium text-slate-500">
                  December 2026 · demo reference
                </span>
              </span>
            </div>
            {/* floating card: training */}
            <div className="absolute bottom-4 right-2 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 text-ink shadow-xl backdrop-blur sm:-right-5 sm:bottom-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                <Icon name="graduation" className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-[13px] font-extrabold">Seat reserved: EFRIS lab</span>
                <span className="block text-[11px] font-medium text-slate-500">
                  28 January 2027 · Kampala
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Regulator strip */}
        <div className="relative border-t border-white/10 bg-pine-950/70">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 text-xs">
            <span className="font-semibold uppercase tracking-[0.14em] text-pine-100/60">
              Filing through official portals
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {['URA', 'NSSF', 'URSB', 'ASYCUDA World', 'Bank of Uganda'].map((r) => (
                <span
                  key={r}
                  className="rounded-full bg-white/5 px-3 py-1 font-semibold text-pine-50 ring-1 ring-inset ring-white/10"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Activities */}
      <section className="wrap py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle
            eyebrow="What we do"
            title="Tax, registration, EFRIS, customs and training"
            sub="One team for the whole business lifecycle. Register your entity, get EFRIS right, clear cargo at the border, stay compliant and train your finance team."
          />
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-pine-900 transition hover:border-pine-600"
          >
            View all {SERVICES.length} services
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {ACTIVITIES.map((a) => (
            <ActivityCard key={a.key} a={a} />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
            Also popular
          </span>
          {MORE_SERVICES.map(([id, label]) => (
            <Link
              key={id}
              to={`/services#svc-${id}`}
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-stone-200 transition hover:text-pine-800 hover:ring-pine-500"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------- Tax law, simplified */}
      <section className="border-y border-stone-200 bg-gradient-to-b from-pine-50/80 via-cream to-cream py-16 sm:py-20">
        <div className="wrap">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <p className="eyebrow text-pine-700">No jargon, no long Act</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Uganda tax law, simplified in one box
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Every major tax in one sentence, with the rate, the deadline and what to do next. Start
              here, then open the full law library when you need the detail.
            </p>
          </div>
          <TaxLawSimplifier />
        </div>
      </section>

      {/* ---------------------------------------------------------- Training */}
      <section className="wrap py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle
            eyebrow="Training sessions"
            title="Learn tax with PearlTax, online or in Kampala"
            sub="Short, practical sessions with step-by-step notes, worked examples and templates you can use the same week. Book a seat in under a minute."
          />
          <Link
            to="/training"
            className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine-900"
          >
            <Icon name="graduation" className="h-4 w-4" />
            See all {TRAINING_SESSIONS.length} sessions
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((s) => (
            <TrainingCard key={s.id} s={s} />
          ))}
        </div>

        <div className="mt-8 grid gap-3 rounded-3xl bg-white p-5 ring-1 ring-stone-200/80 sm:grid-cols-4 sm:p-6">
          {[
            ['1', 'Choose a session', 'Open the session notes to read the step-by-step agenda.'],
            ['2', 'Book a seat', 'Fill in the short form and get a PTR booking reference.'],
            ['3', 'Get joining details', 'Zoom link or venue directions arrive the day before.'],
            ['4', 'Attend and keep notes', 'Workbooks, templates and 14 days of follow-up support.'],
          ].map(([n, title, note]) => (
            <div key={n} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400 text-xs font-extrabold text-pine-950">
                {n}
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------- Big Four tax news */}
      <section className="border-t border-stone-200 bg-white py-16 sm:py-20">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              eyebrow="Big Four tax news · auto-updating"
              title="What PwC, Deloitte, EY and KPMG are saying on tax"
              sub="A living newsroom with illustrative updates from the four largest professional services firms, a plain English comment on each one and an automatic feed that refreshes itself."
            />
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine-900"
            >
              <Icon name="bell" className="h-4 w-4" />
              Open the full newsroom
            </Link>
          </div>
          <div className="mt-9">
            <BigFourNews compact limit={3} />
          </div>
        </div>
      </section>

      {/* -------------------------------------------- How to navigate the app */}
      <section className="relative overflow-hidden border-y border-pine-900 bg-pine-950 py-16 text-white sm:py-20">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="wrap relative">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="eyebrow text-gold-300">How to navigate the app</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                New here? Find your way in minutes
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-pine-100/80">
                Pick a journey below and follow the numbered steps. Each step tells you exactly where
                to click, from booking a training session to filing a return or uploading documents
                in your portal.
              </p>
            </div>
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Icon name="compass" className="h-4 w-4 text-gold-300" />
              Open the full app guide
            </Link>
          </div>

          <div className="mt-10 rounded-[2rem] bg-cream p-4 text-ink shadow-2xl sm:p-6">
            <GuideExplorer topics={journeys} />
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-200 px-1 pt-4 text-xs">
              <span className="font-bold uppercase tracking-[0.12em] text-slate-400">
                More journeys
              </span>
              {GUIDE_TOPICS.slice(7).map((t) => (
                <Link
                  key={t.id}
                  to="/guide"
                  state={{ topic: t.id }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-semibold text-pine-800 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-500"
                >
                  <Icon name={t.icon} className="h-3.5 w-3.5" />
                  {t.short}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            {[
              ['/', 'Home'],
              ['/services', 'Services'],
              ['/training', 'Training'],
              ['/tax-guide', 'Tax law guide'],
              ['/tax-laws', 'Law library'],
              ['/calculators', 'Calculators'],
              ['/compliance', 'Compliance calendar'],
              ['/filings', 'Filing desk'],
              ['/portal', 'Client portal'],
              ['/admin', 'Admin backend'],
              ['/guide', 'App guide'],
              ['/download', 'Get the app'],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className="rounded-full bg-white/5 px-3 py-1.5 text-pine-50 ring-1 ring-inset ring-white/10 transition hover:bg-white/10 hover:text-gold-300"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Android app */}
      <section className="wrap py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-gold-300 via-gold-400 to-gold-500 px-6 py-10 shadow-xl sm:px-10 sm:py-12 lg:px-14">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/25 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-pine-950 px-3.5 py-1.5 text-xs font-bold text-gold-300">
                <Icon name="smartphone" className="h-3.5 w-3.5" />
                Android app · APK download
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-pine-950 sm:text-4xl">
                Carry PearlTax in your pocket
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-pine-950/80">
                Install the PearlTax Android package and use the same filing desk, tax law guide,
                client portal, training bookings and calculators on your phone.
              </p>
              <ul className="mt-5 grid gap-2 text-sm font-semibold text-pine-950 sm:grid-cols-2">
                {[
                  'Works offline once installed',
                  'Same demo accounts and data',
                  'Book training and upload files',
                  'Tax law, simplified on the go',
                ].map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <Icon name="check" className="h-4 w-4 text-pine-900" />
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={APK.href}
                  download={APK.fileName}
                  className="inline-flex items-center gap-2 rounded-full bg-pine-950 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-pine-900"
                >
                  <Icon name="download" className="h-4 w-4 text-gold-300" />
                  Download APK ({APK.sizeLabel})
                </a>
                <Link
                  to="/download"
                  className="inline-flex items-center gap-2 rounded-full border border-pine-950/25 px-6 py-3 text-sm font-bold text-pine-950 transition hover:bg-pine-950/5"
                >
                  <Icon name="list" className="h-4 w-4" />
                  How to install
                </Link>
              </div>
              <p className="mt-3 text-xs font-medium text-pine-950/65">
                Version {APK.version} · {APK.minAndroid} · demo build
              </p>
            </div>
            <div className="pb-1">
              <PhoneMockup className="rotate-2 transition duration-500 hover:rotate-0" />
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------- One platform, two doors */}
      <section className="border-y border-stone-200 bg-white py-16 sm:py-20">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              eyebrow="One platform, two doors"
              title="Clients upload. Staff run the backend. The law keeps itself current."
              sub="The client portal and the admin backend share one record, so every upload, return and deadline is visible on both sides and every rate follows the auto-updating tax law library."
            />
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine-900"
            >
              <Icon name="user" className="h-4 w-4" />
              Sign in or try the demo
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM.map((p) => (
              <Card key={p.to} className="flex flex-col p-6 transition hover:shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded-xl bg-pine-50 p-2.5 text-pine-700">
                    <Icon name={p.icon} className="h-5 w-5" />
                  </span>
                  <Badge tone="emerald">Built in</Badge>
                </div>
                <h3 className="mt-4 text-base font-bold leading-snug text-ink">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.body}</p>
                <Link
                  to={p.to}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-700 hover:text-pine-900"
                >
                  {p.cta}
                  <Icon name="arrowRight" className="h-3.5 w-3.5" />
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ Portals */}
      <section className="wrap py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle
            eyebrow="Regulatory portals"
            title="We file straight through the official portals"
            sub="One click to every regulator and payment system a Ugandan filing passes through: URA, NSSF, ASYCUDA World and the Bank of Uganda."
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="slate">
              <Icon name="external" className="h-3 w-3" />
              Opens external sites
            </Badge>
            <Link
              to="/portals"
              className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-900"
            >
              Open the portals page
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PORTAL_LINKS.map((p) => (
            <a
              key={p.href}
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-pine-500"
            >
              <span className="inline-flex w-fit rounded-xl bg-pine-50 p-2.5 text-pine-700">
                <Icon name={p.icon} className="h-5 w-5" />
              </span>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700">
                {p.label}
              </p>
              <h3 className="mt-0.5 text-sm font-bold text-ink">{p.name}</h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{p.blurb}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition group-hover:text-pine-700">
                {p.href.replace('https://', '')}
                <Icon name="external" className="h-3.5 w-3.5" />
              </span>
            </a>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-400">
          External links open in a new tab. PearlTax is not affiliated with URA, NSSF, URSB,
          URA Customs (ASYCUDA World) or the Bank of Uganda.
        </p>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="wrap pb-16 sm:pb-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-pine-950 px-6 py-12 text-white shadow-xl sm:px-12">
          <div
            className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-gold-400/15 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-pine-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <Badge tone="emerald">
                <Icon name="phone" className="h-3 w-3" />
                Talk to a human
              </Badge>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to register, file or train with confidence?
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-pine-100/80 sm:text-base">
                Tell us what your business needs, from a company registration or EFRIS setup to a
                monthly filing or a team training day. Speak directly to a qualified Ugandan tax
                professional, with no call centre and no script.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-pine-100/80">
                <span className="rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
                  Mon to Sat · 8:00 AM to 6:00 PM EAT
                </span>
                <span className="rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
                  First consultation free
                </span>
                <span className="rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
                  Remote or in person, Kampala
                </span>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-pine-950 transition hover:bg-gold-300"
                >
                  <Icon name="user" className="h-4 w-4" />
                  Create a free account
                </Link>
                <Link
                  to="/training"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <Icon name="graduation" className="h-4 w-4" />
                  Book a training session
                </Link>
              </div>
            </div>
            <div className="space-y-3">
              <a
                href={EXPERT.phoneHref}
                className="flex items-center gap-3 rounded-2xl bg-gold-400 px-5 py-4 text-pine-950 shadow-lg shadow-gold-400/20 transition hover:bg-gold-300"
              >
                <span className="rounded-xl bg-pine-950/10 p-2.5">
                  <Icon name="phone" className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-pine-900/70">
                    Call now
                  </span>
                  <span className="block text-lg font-extrabold tabular-nums">
                    {EXPERT.phoneDisplay}
                  </span>
                </span>
              </a>
              {EXPERT.whatsapp.map((w) => (
                <a
                  key={w.href}
                  href={w.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-2xl bg-pine-800 px-5 py-3.5 text-white ring-1 ring-white/10 transition hover:bg-pine-700"
                >
                  <span className="rounded-xl bg-white/10 p-2.5">
                    <Icon name="whatsapp" className="h-5 w-5" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-pine-200">
                      WhatsApp
                    </span>
                    <span className="block text-base font-bold tabular-nums">{w.display}</span>
                  </span>
                  <Icon name="external" className="ml-auto h-4 w-4 text-pine-300" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <Disclaimer>
            PearlTax is a demonstration of an automated tax agency. Rates, deadlines and fees are
            indicative defaults reflecting Ugandan tax law as amended for FY 2025/26. Verify against
            current legislation and URA guidance before relying on them.
          </Disclaimer>
        </div>
      </section>
    </div>
  )
}
