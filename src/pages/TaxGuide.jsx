import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import TaxLawSimplifier from '../components/TaxLawSimplifier.jsx'
import { Disclaimer } from '../components/ui.jsx'
import { SIMPLIFIED_TAXES } from '../data/taxSimplified.js'
import { TAX_LAWS } from '../data/taxLaws.js'

export default function TaxGuide() {
  return (
    <div className="bg-cream">
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="wrap relative py-14 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
            <Icon name="book" className="h-3.5 w-3.5 text-gold-300" />
            Tax law, simplified
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            Uganda tax law in <span className="text-gold-300">plain English.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-pine-100/85">
            {SIMPLIFIED_TAXES.length} tax heads explained in one box: what each tax is, who pays it,
            the indicative rate, the deadline and what to do step by step. When you need the full Act,
            the law library has all {TAX_LAWS.length} summaries with an automatic update feed.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/tax-laws"
              className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-pine-950 transition hover:bg-gold-300"
            >
              <Icon name="landmark" className="h-4 w-4" />
              Open the law library
            </Link>
            <Link
              to="/filings"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Icon name="docCheck" className="h-4 w-4 text-gold-300" />
              File a return
            </Link>
            <Link
              to="/training?session=tax-basics&notes=1"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Icon name="graduation" className="h-4 w-4 text-gold-300" />
              Learn it in a session
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap py-12 sm:py-14">
        <TaxLawSimplifier />
      </section>

      <section className="wrap pb-14 sm:pb-16">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8">
          <p className="eyebrow text-pine-700">Go deeper</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
            The Acts behind the plain-English box
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Each summary below opens the full library entry with key points, versions, source links
            and revision notes. The library checks its feed automatically and shows what changed.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TAX_LAWS.map((law) => (
              <Link
                key={law.id}
                to={`/tax-laws?law=${law.id}`}
                className="group flex items-start gap-3 rounded-2xl bg-cream p-4 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-500"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pine-800 text-gold-300">
                  <Icon name="landmark" className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-snug text-ink group-hover:text-pine-800">
                    {law.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {law.category} · enacted {law.enacted}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-6">
          <Disclaimer>
            The simplified summaries are for general guidance only. Rates, thresholds and deadlines
            are indicative FY 2025/26 defaults for this demonstration and can change with each Finance
            Act. Confirm the current Act and URA guidance before acting.
          </Disclaimer>
        </div>
      </section>
    </div>
  )
}
