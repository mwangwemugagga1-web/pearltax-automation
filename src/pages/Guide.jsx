import { Link, useLocation, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import GuideExplorer, { GuideTopicPanel } from '../components/GuideExplorer.jsx'
import { Disclaimer } from '../components/ui.jsx'
import { GUIDE_TOPICS, guideTopicById } from '../data/guide.js'
import { BOOKING_STEPS, TRAINING_SESSIONS } from '../data/training.js'
import { APK } from '../data/downloads.js'

const SITEMAP = [
  {
    group: 'Learn and explore',
    items: [
      { to: '/', label: 'Home', icon: 'compass', note: 'Overview of every activity, the simplified tax box, training and the app guide.' },
      { to: '/services', label: 'Services', icon: 'briefcase', note: 'All services with deliverables and workflow: registration, EFRIS, customs, tax and training.' },
      { to: '/training', label: 'Training sessions', icon: 'graduation', note: 'Session cards, step-by-step notes, booking form and My bookings.' },
      { to: '/tax-guide', label: 'Tax law guide', icon: 'book', note: 'The plain-English tax law box in full, with links into the law library.' },
      { to: '/tax-laws', label: 'Law library', icon: 'landmark', note: 'Summaries of the Acts and regulations, with automatic update feed and changelog.' },
      { to: '/calculators', label: 'Calculators', icon: 'calculator', note: 'PAYE, VAT, withholding, corporate and rental tax estimates.' },
      { to: '/compliance', label: 'Compliance calendar', icon: 'calendar', note: 'Upcoming and overdue obligations for registered clients.' },
      { to: '/portals', label: 'Portals directory', icon: 'globe', note: 'Official links: URA, NSSF, ASYCUDA World and Bank of Uganda.' },
    ],
  },
  {
    group: 'Work in the app',
    items: [
      { to: '/filings', label: 'Filing desk', icon: 'docCheck', note: 'File a return for any of the 12 tax heads (sign in required).' },
      { to: '/portal', label: 'Client portal', icon: 'user', note: 'Upload documents and notes, follow deadlines and read review notes (client accounts).' },
      { to: '/admin', label: 'Admin backend', icon: 'server', note: 'Manage clients, logins, uploads, filings, training bookings and law updates (staff accounts).' },
      { to: '/dashboard', label: 'Staff dashboard', icon: 'briefcase', note: 'Engagement pipeline, next filings and the client registry (staff accounts).' },
      { to: '/payroll', label: 'Payroll cycle', icon: 'wallet', note: 'Run monthly payroll and file PAYE and NSSF (staff accounts).' },
      { to: '/onboard', label: 'Client onboarding', icon: 'plus', note: 'Launch a new engagement with checklists, document vault and deadlines.' },
      { to: '/login', label: 'Sign in / Create account', icon: 'lock', note: 'Email or Ugandan phone, password and a one-time code (demo mode shows the code on screen).' },
    ],
  },
  {
    group: 'Get the app',
    items: [
      { to: '/download', label: 'Android app download', icon: 'smartphone', note: `Install ${APK.fileName} (${APK.sizeLabel}) and follow the four install steps.` },
    ],
  },
]

export default function Guide() {
  const location = useLocation()
  const [params] = useSearchParams()
  const requested = params.get('topic') || location.state?.topic
  const initial = guideTopicById(requested) ? requested : 'start'
  const active = guideTopicById(initial) || GUIDE_TOPICS[0]

  return (
    <div className="bg-cream">
      {/* Header */}
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="wrap relative py-14 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
            <Icon name="compass" className="h-3.5 w-3.5 text-gold-300" />
            App guide · {GUIDE_TOPICS.length} step-by-step journeys
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            How to navigate <span className="text-gold-300">PearlTax.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-pine-100/85">
            Every page, every link and every booking in one guide. Pick a journey on the left, then
            follow the numbered steps. Each step tells you exactly where to click and links straight to
            the page you need, including training sessions with notes.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {GUIDE_TOPICS.map((t, i) => (
              <Link
                key={t.id}
                to={`/guide?topic=${t.id}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
                  t.id === active.id
                    ? 'bg-gold-400 text-pine-950 ring-gold-300'
                    : 'bg-white/5 text-pine-50 ring-white/15 hover:bg-white/10 hover:text-gold-300'
                }`}
              >
                <span className="font-extrabold">{i + 1}</span>
                {t.short}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Explorer */}
      <section className="wrap py-12 sm:py-16">
        <GuideExplorer key={active.id} topics={GUIDE_TOPICS} initialId={active.id} />
      </section>

      {/* Training session notes */}
      <section className="border-y border-stone-200 bg-white py-14 sm:py-16">
        <div className="wrap grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow text-pine-700">Training sessions with notes</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              How a training booking works, step by step
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              The training page carries two sets of notes for every session: the booking steps below and
              the agenda notes on each session card. Read the notes, then book a seat.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/training"
                className="inline-flex items-center gap-2 rounded-full bg-pine-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-pine-900"
              >
                <Icon name="graduation" className="h-4 w-4" />
                Open training sessions
              </Link>
              <Link
                to="/training?session=tax-basics&notes=1"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-pine-900 transition hover:border-pine-500"
              >
                <Icon name="book" className="h-4 w-4" />
                See sample session notes
              </Link>
            </div>
            <div className="mt-6 rounded-2xl bg-gold-50 p-4 text-sm leading-relaxed text-gold-900 ring-1 ring-inset ring-gold-300/50">
              <span className="font-bold">Link format: </span>
              A session deep link looks like <code className="rounded bg-white px-1.5 py-0.5 text-xs">/training?session=efris-lab&amp;notes=1</code>.
              It opens the page, selects the session and scrolls to its notes. Without <code className="rounded bg-white px-1.5 py-0.5 text-xs">&amp;notes=1</code> it scrolls to the booking form.
            </div>
          </div>
          <div className="rounded-3xl bg-cream p-6 ring-1 ring-stone-200/80 sm:p-8">
            <ol className="space-y-0">
              {BOOKING_STEPS.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < BOOKING_STEPS.length - 1 && (
                    <span
                      className="absolute left-[15px] top-8 h-[calc(100%-28px)] w-0.5 rounded-full bg-pine-200"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 text-xs font-extrabold text-pine-950">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{s.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.note}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-5 border-t border-stone-200 pt-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Open sessions right now
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TRAINING_SESSIONS.map((s) => (
                  <Link
                    key={s.id}
                    to={`/training?session=${s.id}&notes=1`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-pine-800 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-500"
                  >
                    <Icon name="book" className="h-3.5 w-3.5" />
                    {s.title.split(':')[0].split(' the ')[0]}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Link directory */}
      <section className="wrap py-14 sm:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow text-pine-700">Every link in the app</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            The full link directory
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            Each page in PearlTax, what it does and who can open it. Signed-out visitors can browse
            everything except the filing desk, client portal and staff tools.
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SITEMAP.map((g) => (
            <div key={g.group} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80">
              <h3 className="text-base font-extrabold text-ink">{g.group}</h3>
              <ul className="mt-4 space-y-3">
                {g.items.map((it) => (
                  <li key={it.to}>
                    <Link to={it.to} className="group flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cream text-pine-700 ring-1 ring-inset ring-stone-200 transition group-hover:bg-pine-800 group-hover:text-gold-300">
                        <Icon name={it.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 text-sm font-bold text-ink group-hover:text-pine-800">
                          {it.label}
                          <Icon name="arrowRight" className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{it.note}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* All journeys at a glance */}
      <section className="wrap pb-14 sm:pb-16">
        <div className="rounded-3xl bg-pine-950 p-6 text-white sm:p-8">
          <p className="eyebrow text-gold-300">Quick reference</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
            All {GUIDE_TOPICS.length} journeys at a glance
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {GUIDE_TOPICS.map((t, i) => (
              <div
                key={t.id}
                className="flex items-start gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 text-xs font-extrabold text-pine-950">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{t.title}</p>
                  <p className="mt-0.5 text-xs text-pine-100/70">
                    {t.steps.length} steps · about {t.time}
                  </p>
                  <Link
                    to={`/guide?topic=${t.id}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-gold-300 transition hover:text-gold-200"
                  >
                    Read this journey
                    <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl bg-white/5 p-5 ring-1 ring-inset ring-white/10">
            <GuideTopicPanel topic={GUIDE_TOPICS[0]} />
          </div>
        </div>
      </section>

      <div className="wrap pb-14 sm:pb-16">
        <Disclaimer>
          This guide is a demonstration. Links inside PearlTax go to official portals (URA, NSSF,
          ASYCUDA World, Bank of Uganda) that open in a new tab. PearlTax Automation is not affiliated
          with any regulator.
        </Disclaimer>
      </div>
    </div>
  )
}
