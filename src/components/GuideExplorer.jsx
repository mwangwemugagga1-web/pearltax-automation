import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { GUIDE_TOPICS } from '../data/guide.js'

export function GuideLink({ to, external, className = '', children }) {
  if (external) {
    return (
      <a href={to} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}

export function GuideTopicPanel({ topic }) {
  return (
    <div key={topic.id} className="animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
            <Icon name={topic.icon} className="h-6 w-6" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700">
              Step-by-step guide
            </p>
            <h3 className="mt-1 text-xl font-extrabold leading-snug text-ink sm:text-2xl">
              {topic.title}
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-400">Takes about {topic.time}</p>
          </div>
        </div>
        <GuideLink
          to={topic.to}
          external={topic.external}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-sm font-bold text-pine-950 shadow-sm transition hover:bg-gold-300"
        >
          {topic.linkLabel}
          <Icon name={topic.external ? 'external' : 'arrowRight'} className="h-4 w-4" />
        </GuideLink>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">{topic.intro}</p>

      <ol className="mt-6 space-y-0">
        {topic.steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 pb-5 last:pb-0">
            {i < topic.steps.length - 1 && (
              <span
                className="absolute left-[15px] top-8 h-[calc(100%-28px)] w-0.5 rounded-full bg-pine-100"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-800 text-xs font-bold text-white">
              {i + 1}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-bold text-ink">{s.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.note}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex items-start gap-3 rounded-2xl bg-gold-50 p-4 ring-1 ring-inset ring-gold-300/50">
        <Icon name="sparkles" className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
        <p className="text-sm leading-relaxed text-gold-900">
          <span className="font-bold">Note: </span>
          {topic.tip}
        </p>
      </div>

      {topic.extraLinks && topic.extraLinks.length > 0 && (
        <div className="mt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Useful links
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {topic.extraLinks.map((l) => (
              <GuideLink
                key={l.to + l.label}
                to={l.to}
                external={topic.external}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-pine-600 hover:text-pine-800"
              >
                {l.label}
                <Icon name={l.external ? 'external' : 'arrowRight'} className="h-3.5 w-3.5" />
              </GuideLink>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Interactive "how to navigate the app" explorer: a list of journeys on the
// left and numbered steps with links on the right.
export default function GuideExplorer({ topics = GUIDE_TOPICS, initialId = 'start' }) {
  const [activeId, setActiveId] = useState(initialId)
  const active = topics.find((t) => t.id === activeId) || topics[0]

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr] lg:gap-6">
      {/* Selector */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        {/* Mobile / tablet chips */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:hidden">
          {topics.map((t, i) => {
            const on = t.id === active.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                aria-pressed={on}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  on
                    ? 'bg-pine-800 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-stone-200'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    on ? 'bg-gold-400 text-pine-950' : 'bg-cream text-pine-800'
                  }`}
                >
                  {i + 1}
                </span>
                {t.short}
              </button>
            )
          })}
        </div>

        {/* Desktop list */}
        <div className="hidden rounded-3xl bg-white p-3 shadow-sm ring-1 ring-stone-200/80 lg:block">
          <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700/70">
            Choose a journey
          </p>
          <div className="space-y-1">
            {topics.map((t, i) => {
              const on = t.id === active.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                    on ? 'bg-pine-800 text-white shadow-sm' : 'text-slate-600 hover:bg-cream'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                      on ? 'bg-gold-400 text-pine-950' : 'bg-cream text-pine-800'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold leading-tight">{t.short}</span>
                    <span
                      className={`mt-0.5 block text-[11px] font-medium ${on ? 'text-pine-100/75' : 'text-slate-400'}`}
                    >
                      {t.steps.length} steps · {t.time}
                    </span>
                  </span>
                  <Icon
                    name={t.icon}
                    className={`h-4 w-4 shrink-0 ${on ? 'text-gold-300' : 'text-pine-600'}`}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Panel */}
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8">
        <GuideTopicPanel topic={active} />
      </div>
    </div>
  )
}
