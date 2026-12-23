import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import { NEWS_DISCLAIMER, NEWS_FIRMS, firmById } from '../data/bigFourNews.js'
import {
  newsIntervalLabel,
  newsNextCheckAt,
  newsTimeAgo,
  newsTimeUntil,
  setNewsPrefs,
  syncNews,
  useNewsState,
} from '../lib/newsSync.js'

function fmtNewsDate(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function FirmMark({ firm, size = 'sm' }) {
  const dim = size === 'lg' ? 'h-10 w-10 text-sm' : 'h-7 w-7 text-[10px]'
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl font-extrabold tracking-tight ${dim}`}
      style={{ backgroundColor: firm.color, color: firm.ink === '#00338d' ? '#ffffff' : '#10231b' }}
      aria-hidden="true"
    >
      {firm.name}
    </span>
  )
}

function NewsCard({ item, featured = false, compact = false }) {
  const firm = firmById(item.firm)
  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/80 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        featured ? 'sm:col-span-2' : ''
      }`}
    >
      <div className="h-1.5 w-full" style={{ backgroundColor: firm.color }} aria-hidden="true" />
      <div className={`flex flex-1 flex-col ${featured ? 'p-6 sm:p-8' : 'p-5 sm:p-6'}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-2">
            <FirmMark firm={firm} size={featured ? 'lg' : 'sm'} />
            <span className="leading-tight">
              <span className="block text-sm font-extrabold text-ink">{firm.name}</span>
              <span className={`block text-[10px] font-semibold uppercase tracking-[0.12em] ${compact ? 'text-slate-400' : 'text-slate-500'}`}>
                {firm.full}
              </span>
            </span>
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Icon name="calendar" className="h-3.5 w-3.5 text-pine-600" />
            {fmtNewsDate(item.dateISO)}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-pine-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-pine-800 ring-1 ring-inset ring-pine-600/15">
            {item.topic}
          </span>
          <span className="rounded-full bg-gold-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gold-800 ring-1 ring-inset ring-gold-600/20">
            Illustrative demo item
          </span>
        </div>

        <h3
          className={`mt-3 font-extrabold leading-snug tracking-tight text-ink ${
            featured ? 'text-2xl sm:text-[1.7rem]' : 'text-lg'
          }`}
        >
          {item.headline}
        </h3>
        <p className={`mt-2.5 leading-relaxed text-slate-600 ${featured ? 'text-[15px]' : 'text-sm'}`}>
          {item.dek}
        </p>

        {!compact && item.points && item.points.length > 0 && (
          <ul className="mt-4 space-y-2">
            {item.points.map((p) => (
              <li key={p} className="flex items-start gap-2 text-[13px] leading-relaxed text-slate-700">
                <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine-600" />
                {p}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 rounded-2xl bg-cream p-4 ring-1 ring-inset ring-stone-200">
          <p className="flex items-start gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-gold-800">
            <Icon name="sparkles" className="mt-px h-3.5 w-3.5 shrink-0" />
            Illustrative {firm.name} comment (not a verbatim quote)
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-700">{item.commentary}</p>
        </div>

        {!compact && (
          <div className="mt-3.5 flex items-start gap-2.5 rounded-2xl bg-pine-50 px-4 py-3 ring-1 ring-inset ring-pine-600/10">
            <Icon name="compass" className="mt-0.5 h-4 w-4 shrink-0 text-pine-700" />
            <p className="text-[13px] leading-relaxed text-pine-950">
              <span className="font-bold">What it means for you: </span>
              {item.takeaway}
            </p>
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Icon name="clock" className="h-3.5 w-3.5" />
            {item.readMinutes || 3} min read
            {item.appliedAt ? ` · added ${newsTimeAgo(item.appliedAt)}` : ''}
          </span>
          <a
            href={firm.site}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-pine-800 transition hover:text-pine-950"
          >
            {firm.name} official site
            <Icon name="external" className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  )
}

export default function BigFourNews({ limit = 0, compact = false, initialFirm = 'all' }) {
  const state = useNewsState()
  const [firm, setFirm] = useState(initialFirm)
  const [syncing, setSyncing] = useState(false)
  const [flash, setFlash] = useState('')

  const counts = useMemo(() => {
    const map = { all: state.items.length }
    for (const f of NEWS_FIRMS) map[f.id] = state.items.filter((i) => i.firm === f.id).length
    return map
  }, [state.items])

  const visible = useMemo(() => {
    const filtered =
      firm === 'all' ? state.items : state.items.filter((i) => i.firm === firm)
    return limit > 0 ? filtered.slice(0, limit) : filtered
  }, [state.items, firm, limit])

  const refresh = async () => {
    if (syncing) return
    setSyncing(true)
    setFlash('')
    const res = await syncNews('manual')
    setSyncing(false)
    setFlash(res.message)
  }

  const nextAt = newsNextCheckAt(state)

  return (
    <div>
      {/* Auto-update status and controls */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/80 ${
          compact ? 'p-3.5' : 'p-4 sm:px-5'
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="inline-flex items-center gap-2 font-bold text-ink">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              {state.autoSync && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pine-400 opacity-70" />
              )}
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  state.autoSync ? 'bg-pine-600' : 'bg-slate-400'
                }`}
              />
            </span>
            Newsroom auto-update {state.autoSync ? 'on' : 'paused'}
          </span>
          <span className="text-slate-500">
            Last checked <span className="font-semibold text-slate-700">{newsTimeAgo(state.lastCheckedAt)}</span>
          </span>
          {state.autoSync && (
            <span className="text-slate-500">
              Next check <span className="font-semibold text-slate-700">{newsTimeUntil(nextAt)}</span>
              <span className="hidden sm:inline"> ({newsIntervalLabel(state.intervalMin)})</span>
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNewsPrefs({ autoSync: !state.autoSync })
              setFlash(!state.autoSync ? 'Automatic news checks paused.' : 'Automatic news checks resumed.')
            }}
            className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-pine-500 hover:text-pine-800"
          >
            {state.autoSync ? 'Pause auto-update' : 'Resume auto-update'}
          </button>
          <button
            type="button"
            onClick={refresh}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-pine-900 disabled:cursor-wait disabled:opacity-60"
          >
            <Icon name="refresh" className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Checking feed' : 'Refresh news'}
          </button>
        </div>
      </div>
      <p role="status" aria-live="polite" className={`${flash ? 'mt-2 block' : 'sr-only'} text-xs font-semibold text-pine-800`}>
        {flash}
      </p>

      {!compact && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFirm('all')}
            aria-pressed={firm === 'all'}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              firm === 'all'
                ? 'bg-pine-800 text-white'
                : 'bg-white text-slate-700 ring-1 ring-inset ring-stone-300 hover:ring-pine-500'
            }`}
          >
            All firms
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${firm === 'all' ? 'bg-white/20' : 'bg-stone-100 text-slate-600'}`}>
              {counts.all}
            </span>
          </button>
          {NEWS_FIRMS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFirm(f.id)}
              aria-pressed={firm === f.id}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                firm === f.id
                  ? 'bg-pine-950 text-white'
                  : 'bg-white text-slate-700 ring-1 ring-inset ring-stone-300 hover:ring-pine-500'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: f.color }}
                aria-hidden="true"
              />
              {f.name}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${firm === f.id ? 'bg-white/20' : 'bg-stone-100 text-slate-600'}`}>
                {counts[f.id]}
              </span>
            </button>
          ))}
        </div>
      )}

      {visible.length > 0 ? (
        <div
          className={`mt-5 grid gap-5 ${
            compact
              ? 'md:grid-cols-2 xl:grid-cols-3'
              : firm === 'all' && !limit
                ? 'sm:grid-cols-2'
                : 'md:grid-cols-2 xl:grid-cols-3'
          }`}
        >
          {visible.map((item, idx) => (
            <NewsCard
              key={item.id}
              item={item}
              compact={compact}
              featured={!compact && firm === 'all' && !limit && idx === 0}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-3xl bg-white p-8 text-center text-sm text-slate-500 ring-1 ring-stone-200">
          No illustrative items for this firm yet. Refresh the feed or choose another firm.
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-start gap-2.5 rounded-2xl bg-gold-50 px-4 py-3 text-xs leading-relaxed text-gold-900 ring-1 ring-inset ring-gold-300/60">
        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
        <p>
          <span className="font-bold">Read this first: </span>
          {NEWS_DISCLAIMER}
        </p>
      </div>
    </div>
  )
}
