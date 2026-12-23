import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import BigFourNews from '../components/BigFourNews.jsx'
import { Disclaimer } from '../components/ui.jsx'
import { NEWS_FIRMS } from '../data/bigFourNews.js'
import {
  newsIntervalLabel,
  newsNextCheckAt,
  newsTimeAgo,
  newsTimeUntil,
  useNewsState,
} from '../lib/newsSync.js'

export default function News() {
  const [params] = useSearchParams()
  const requested = params.get('firm') || 'all'
  const initialFirm = NEWS_FIRMS.some((f) => f.id === requested) ? requested : 'all'
  const state = useNewsState()
  const nextAt = newsNextCheckAt(state)

  return (
    <div className="bg-cream">
      {/* Header */}
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-gold-400/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="wrap relative py-14 lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
            <Icon name="bell" className="h-3.5 w-3.5 text-gold-300" />
            Big Four tax news · auto-updating demo newsroom
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            What the Big Four are <span className="text-gold-300">talking about on tax.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-pine-100/85">
            PwC, Deloitte, EY and KPMG shape how Ugandan finance teams think about tax, customs,
            EFRIS and payroll. This newsroom collects illustrative updates by firm, adds a plain
            English comment on each one and refreshes itself automatically.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 font-semibold text-pine-50 ring-1 ring-inset ring-white/15">
              <span
                className={`h-2 w-2 rounded-full ${state.autoSync ? 'bg-pine-300' : 'bg-slate-400'}`}
                aria-hidden="true"
              />
              {state.autoSync ? 'Auto-update on' : 'Auto-update paused'} · {newsIntervalLabel(state.intervalMin)}
            </span>
            <span className="rounded-full bg-white/5 px-3.5 py-1.5 font-medium text-pine-100/80 ring-1 ring-inset ring-white/10">
              Last checked {newsTimeAgo(state.lastCheckedAt)}
            </span>
            {state.autoSync && (
              <span className="rounded-full bg-white/5 px-3.5 py-1.5 font-medium text-pine-100/80 ring-1 ring-inset ring-white/10">
                Next check {newsTimeUntil(nextAt)}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Feed */}
      <section className="wrap py-10 sm:py-14">
        <BigFourNews initialFirm={initialFirm} />
      </section>

      {/* Official firm sites */}
      <section className="border-y border-stone-200 bg-white py-14 sm:py-16">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="eyebrow text-pine-700">Go straight to the source</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              The firms’ official newsrooms
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              PearlTax is independent and not affiliated with any of the Big Four firms. These
              links open the firms’ own Uganda or global pages so you can read their real
              publications, releases and contact details.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {NEWS_FIRMS.map((f) => (
              <a
                key={f.id}
                href={f.site}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col rounded-3xl bg-cream p-5 ring-1 ring-stone-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-pine-500"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: f.color, color: f.ink === '#00338d' ? '#ffffff' : '#10231b' }}
                >
                  {f.name}
                </span>
                <h3 className="mt-4 text-base font-extrabold text-ink">{f.full}</h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-600">{f.focus}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-pine-800">
                  {f.siteLabel}
                  <Icon name="external" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* How it works + log */}
      <section className="wrap py-14 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="eyebrow text-pine-700">How the auto-update works</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              A living newsroom, not a static page
            </h2>
            <div className="mt-7 space-y-4">
              {[
                {
                  icon: 'server',
                  title: '1. The feed is loaded on boot',
                  note: 'New items waiting in the bundled demo feed are applied shortly after the app opens. You can see the status dot and the last-checked time update on this page and on the home page.',
                },
                {
                  icon: 'clock',
                  title: '2. Automatic checks keep it current',
                  note: `The news engine checks the feed ${newsIntervalLabel(state.intervalMin)} and logs each check. Pause auto-update or run a manual refresh at any time from the toolbar above.`,
                },
                {
                  icon: 'sparkles',
                  title: '3. Firm views are added in plain English',
                  note: 'Each item carries a short summary, key points and an illustrative comment on what the firm’s position might mean for a Ugandan business, with a link to the firm’s official site.',
                },
                {
                  icon: 'shield',
                  title: '4. Clearly labelled demonstration content',
                  note: 'Nothing here is scraped from the firms or presented as a real quote. In a production newsroom, a server-side job would ingest licensed feeds or official publications and attribute every comment.',
                },
              ].map((s) => (
                <div key={s.title} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200/80">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-ink">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-ink">
                  <Icon name="history" className="h-4 w-4 text-pine-600" />
                  Auto-update log
                </h3>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Demo
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Every automatic or manual check is recorded in this browser.
              </p>
              <ul className="mt-4 divide-y divide-stone-100">
                {state.syncLog.slice(0, 8).map((l) => (
                  <li key={l.id} className="py-3 first:pt-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          l.applied > 0
                            ? 'bg-pine-100 text-pine-800'
                            : 'bg-stone-100 text-slate-600'
                        }`}
                      >
                        {l.applied > 0 ? `New +${l.applied}` : 'Up to date'}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {l.trigger === 'manual' ? 'Manual refresh' : 'Automatic check'}
                      </span>
                      <span className="ml-auto text-[11px] text-slate-400">{newsTimeAgo(l.at)}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{l.message}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-pine-950 p-6 text-white">
              <p className="eyebrow text-gold-300">Need a human view?</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight">
                Turn a headline into a plan for your business
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-pine-100/80">
                Our tax team can review your payroll, VAT, customs or transfer pricing position
                and tell you which developments actually affect you.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-pine-950 transition hover:bg-gold-300"
                >
                  Explore services
                  <Icon name="arrowRight" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/guide?topic=news"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  <Icon name="compass" className="h-3.5 w-3.5" />
                  How to use this page
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          <Disclaimer>
            PearlTax Automation is a demonstration product and is not affiliated with PwC,
            Deloitte, EY, KPMG, URA or any government agency. All news items on this page are
            illustrative demo content and the comments are not verbatim statements by the firms.
          </Disclaimer>
        </div>
      </section>
    </div>
  )
}
