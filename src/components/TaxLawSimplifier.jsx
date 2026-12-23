import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { SIMPLIFIED_TAXES, SIMPLIFIER_NOTE } from '../data/taxSimplified.js'

// The "Tax law, simplified" box: every major Uganda tax in one place, with a
// one-line explanation, the key facts and practical steps.
export default function TaxLawSimplifier({ heading = true }) {
  const [activeId, setActiveId] = useState('paye')
  const active = SIMPLIFIED_TAXES.find((t) => t.id === activeId) || SIMPLIFIED_TAXES[0]

  return (
    <div className="overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-pine-900/10">
      {/* Header */}
      <div className="relative overflow-hidden bg-pine-950 px-6 py-7 text-white sm:px-8">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-gold-300">Tax law, simplified</p>
            {heading && (
              <h3 className="mt-2 max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                Uganda tax law in plain English
              </h3>
            )}
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-pine-100/85">
              Tap a tax to see what it is in one sentence, who pays it, the rate, the deadline and
              what to do next. No jargon, no long Act.
            </p>
          </div>
          <Link
            to="/tax-laws"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            <Icon name="book" className="h-3.5 w-3.5" />
            Full law library
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-[264px_1fr]">
        {/* Mobile chips */}
        <div className="flex gap-2 overflow-x-auto border-b border-stone-200 bg-cream px-4 py-3 lg:hidden">
          {SIMPLIFIED_TAXES.map((t) => {
            const on = t.id === active.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                aria-pressed={on}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  on
                    ? 'bg-pine-800 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-stone-200 hover:text-pine-800'
                }`}
              >
                <Icon name={t.icon} className="h-3.5 w-3.5" />
                {t.chip}
              </button>
            )
          })}
        </div>

        {/* Desktop list */}
        <div className="hidden border-r border-stone-200 bg-cream p-3 lg:block">
          <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700/70">
            Choose a tax
          </p>
          <div className="space-y-0.5">
            {SIMPLIFIED_TAXES.map((t) => {
              const on = t.id === active.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                    on
                      ? 'bg-pine-800 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-pine-900'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      on ? 'bg-gold-400 text-pine-950' : 'bg-white text-pine-700 ring-1 ring-inset ring-stone-200'
                    }`}
                  >
                    <Icon name={t.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block leading-tight">{t.chip}</span>
                    <span
                      className={`block truncate text-[11px] font-medium ${on ? 'text-pine-100/80' : 'text-slate-400'}`}
                    >
                      {t.name}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Detail panel */}
        <div key={active.id} className="animate-fade-up p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
              <Icon name={active.icon} className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700">
                {active.chip}
              </p>
              <h4 className="mt-0.5 text-xl font-extrabold text-ink sm:text-2xl">{active.name}</h4>
              <p className="mt-1 text-sm font-medium text-slate-500">{active.tagline}</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-pine-50 p-4 ring-1 ring-inset ring-pine-700/10 sm:p-5">
            <p className="eyebrow text-pine-700">In one sentence</p>
            <p className="mt-1.5 text-[15px] font-medium leading-relaxed text-pine-950 sm:text-base">
              {active.plain}
            </p>
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">
                <Icon name="calculator" className="h-3.5 w-3.5" />
                Rate for FY 2025/26
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{active.rate}</dd>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">
                <Icon name="clock" className="h-3.5 w-3.5" />
                When it is due
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{active.when}</dd>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">
                <Icon name="users" className="h-3.5 w-3.5" />
                Who pays
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{active.who}</dd>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">
                <Icon name="file" className="h-3.5 w-3.5" />
                Return to file
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{active.form}</dd>
            </div>
          </dl>

          <div className="mt-6">
            <p className="eyebrow text-pine-700">What to do, step by step</p>
            <ol className="mt-3 space-y-3">
              {active.steps.map((s, i) => (
                <li key={s} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pine-800 text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-gold-50 p-4 ring-1 ring-inset ring-gold-300/50">
            <Icon name="sparkles" className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
            <p className="text-sm leading-relaxed text-gold-900">
              <span className="font-bold">Good to know: </span>
              {active.tip}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              to="/filings"
              className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine-900"
            >
              <Icon name="docCheck" className="h-4 w-4" />
              File this tax
            </Link>
            <Link
              to="/tax-laws"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-pine-600 hover:text-pine-800"
            >
              <Icon name="book" className="h-4 w-4" />
              Read the Act summary
            </Link>
            <Link
              to="/training"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-pine-600 hover:text-pine-800"
            >
              <Icon name="graduation" className="h-4 w-4" />
              Learn it in a session
            </Link>
          </div>
        </div>
      </div>

      <p className="border-t border-stone-200 bg-cream px-6 py-3 text-[11px] leading-relaxed text-slate-500 sm:px-8">
        {SIMPLIFIER_NOTE}
      </p>
    </div>
  )
}
