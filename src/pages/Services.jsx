import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import ActivityArt from '../components/ActivityArt.jsx'
import { Badge, Card, Disclaimer } from '../components/ui.jsx'
import { SERVICES, SERVICE_CATEGORIES } from '../data/services.js'
import { APK } from '../data/downloads.js'

const CATEGORY_TONE = {
  Compliance: 'emerald',
  Registration: 'amber',
  Digital: 'sky',
  Customs: 'slate',
  Training: 'violet',
  Advisory: 'emerald',
  Transactions: 'sky',
  Specialist: 'slate',
}

function ServiceCard({ s }) {
  const [open, setOpen] = useState(false)
  const hasArt = Boolean(s.art)
  return (
    <Card
      id={`svc-${s.id}`}
      className={`scroll-mt-28 overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        s.featured ? 'ring-2 ring-gold-300/70' : ''
      }`}
    >
      {hasArt && (
        <div className="relative aspect-[16/9] overflow-hidden bg-cream">
          <ActivityArt kind={s.art} rounded={false} className="h-full w-full" />
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-pine-900 shadow-sm">
            {s.category}
          </span>
          {s.featured && (
            <span className="absolute right-4 top-4 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-extrabold text-pine-950 shadow-sm">
              Featured
            </span>
          )}
        </div>
      )}
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-gold-100 p-2.5 text-gold-700">
              <Icon name={s.icon} className="h-5 w-5" />
            </span>
            {!hasArt && <Badge tone={CATEGORY_TONE[s.category] || 'slate'}>{s.category}</Badge>}
            {s.duration && <span className="text-xs font-medium text-slate-400">{s.duration}</span>}
          </div>
        </div>
        <h3 className="mt-4 text-lg font-extrabold leading-snug text-ink">{s.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.blurb}</p>

        <div className="mt-4 space-y-1.5">
          {s.deliverables.slice(0, hasArt ? 5 : 4).map((d) => (
            <p key={d} className="flex items-start gap-2 text-sm text-slate-700">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              {d}
            </p>
          ))}
        </div>

        {open && (
          <div className="mt-5 rounded-2xl bg-cream p-4 ring-1 ring-inset ring-stone-200">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700">
              Engagement workflow
            </p>
            <ol className="mt-2.5 space-y-2">
              {s.tasks.map((t, i) => (
                <li key={t} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pine-800 text-[10px] font-bold text-white">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700">
              Documents we request
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {s.docs.map((d) => (
                <span
                  key={d}
                  className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-stone-200"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
          {s.id === 'training' ? (
            <>
              <Link
                to="/training"
                className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-900"
              >
                <Icon name="graduation" className="h-3.5 w-3.5" />
                Book a session
              </Link>
              <Link
                to="/onboard?service=training"
                className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-bold text-pine-800 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-400"
              >
                <Icon name="plus" className="h-3.5 w-3.5" />
                Request in-house training
              </Link>
            </>
          ) : (
            <Link
              to={`/onboard?service=${s.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-900"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Start an engagement
            </Link>
          )}
          {s.id === 'payroll' && (
            <Link
              to="/payroll"
              className="inline-flex items-center gap-1 rounded-full bg-cream px-4 py-2 text-xs font-bold text-pine-800 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-400"
            >
              Run a payroll cycle
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 transition hover:text-pine-800"
            aria-expanded={open}
          >
            {open ? 'Hide details' : 'Show workflow'}
            <Icon name="chevronDown" className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    </Card>
  )
}

export default function Services() {
  const { hash } = useLocation()
  const [filter, setFilter] = useState('All')

  const list = useMemo(
    () => (filter === 'All' ? SERVICES : SERVICES.filter((s) => s.category === filter)),
    [filter],
  )

  // Deep links such as /services#svc-company-registration scroll to the card.
  useEffect(() => {
    const id = String(hash || '').replace(/^#/, '')
    if (!id.startsWith('svc-')) return
    setFilter('All')
    const t = setTimeout(() => {
      const el = document.getElementById(id)
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => clearTimeout(t)
  }, [hash])

  return (
    <div className="bg-cream">
      {/* Header */}
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="wrap relative py-14 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
            <Icon name="briefcase" className="h-3.5 w-3.5 text-gold-300" />
            Service catalogue · {SERVICES.length} services
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            From registration to filing, <span className="text-gold-300">we handle it.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-pine-100/85">
            Register your company or business name, set up EFRIS properly, clear cargo through
            customs, keep every return on time and train your finance team. Pick a service to see
            the workflow, the documents we ask for and what is included.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/training"
              className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-pine-950 transition hover:bg-gold-300"
            >
              <Icon name="graduation" className="h-4 w-4" />
              Book a training session
            </Link>
            <Link
              to="/guide?topic=services"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Icon name="compass" className="h-4 w-4 text-gold-300" />
              How to request a service
            </Link>
          </div>
        </div>
      </section>

      <div className="wrap py-12 sm:py-14">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...SERVICE_CATEGORIES].map((c) => {
            const count = c === 'All' ? SERVICES.length : SERVICES.filter((s) => s.category === c).length
            if (count === 0) return null
            return (
              <button
                key={c}
                type="button"
                onClick={() => setFilter(c)}
                aria-pressed={filter === c}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  filter === c
                    ? 'bg-pine-800 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-stone-200 hover:text-pine-800 hover:ring-pine-400'
                }`}
              >
                {c}
                <span className={`ml-1.5 text-xs ${filter === c ? 'text-pine-200' : 'text-slate-400'}`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <ServiceCard key={s.id} s={s} />
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Disclaimer>
            All engagements follow the same managed pipeline: intake, in progress, review, filed.
            Deliverables, timelines and fees are indicative for this demonstration and are
            configurable in the source data. PearlTax Automation is not affiliated with URSB, URA,
            URA Customs, NSSF or the Bank of Uganda.
          </Disclaimer>
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-pine-950 px-5 py-4 text-white">
            <div>
              <p className="text-sm font-bold">Prefer to do it on your phone?</p>
              <p className="mt-0.5 text-xs text-pine-100/70">
                Android app · {APK.sizeLabel} · works offline
              </p>
            </div>
            <Link
              to="/download"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-pine-950 transition hover:bg-gold-300"
            >
              <Icon name="download" className="h-3.5 w-3.5" />
              Get the app
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
