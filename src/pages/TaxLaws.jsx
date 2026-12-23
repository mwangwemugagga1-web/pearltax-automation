import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, Disclaimer, SectionTitle } from '../components/ui.jsx'
import { LAW_CATEGORIES } from '../data/taxLaws.js'
import {
  intervalLabel,
  isDueForCheck,
  nextCheckAt,
  syncLaws,
  timeAgo,
  timeUntil,
  useLawState,
} from '../lib/lawSync.js'

function isRecent(iso) {
  if (!iso) return false
  return Date.now() - new Date(iso).getTime() < 3 * 86400000
}

export default function TaxLaws() {
  const state = useLawState()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [openId, setOpenId] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [flash, setFlash] = useState('')
  const [params] = useSearchParams()
  const lawParam = params.get('law')

  // Deep link support: /tax-laws?law=vat opens that Act and scrolls to it.
  useEffect(() => {
    if (!lawParam) return
    if (!state.acts.some((a) => a.id === lawParam)) return
    setOpenId(lawParam)
    const t = setTimeout(() => {
      const el = document.getElementById(`law-${lawParam}`)
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => clearTimeout(t)
  }, [lawParam, state.acts])

  const categories = ['All', ...LAW_CATEGORIES.filter((c) => state.acts.some((a) => a.category === c))]

  const acts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.acts.filter((a) => {
      if (category !== 'All' && a.category !== category) return false
      if (!q) return true
      return [a.title, a.short, a.cap, a.category, a.summary, ...(a.tags || [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [state.acts, query, category])

  const actTitle = (id) => {
    const a = state.acts.find((x) => x.id === id)
    return a ? a.short || a.title : id
  }

  const runSync = async () => {
    if (syncing) return
    setSyncing(true)
    setFlash('')
    try {
      const res = await syncLaws('manual')
      setFlash(res.message)
    } catch {
      setFlash('The sync could not complete. Please try again.')
    } finally {
      setSyncing(false)
    }
  }

  const due = isDueForCheck(state)

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionTitle
          eyebrow="Uganda tax law library"
          title="Every major tax law, kept current automatically"
          sub="Plain-English summaries of the Acts and regulations that drive Ugandan tax · with a live feed that keeps versions, revision notes and the filing rules in this app up to date."
        />
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={state.autoSync ? 'emerald' : 'slate'}>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                state.autoSync ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {state.autoSync ? 'Auto-update on' : 'Auto-update paused'}
          </Badge>
          <button
            type="button"
            onClick={runSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            <Icon name="refresh" className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Checking feed…' : 'Sync now'}
          </button>
        </div>
      </div>

      {/* Sync status */}
      <Card className="mt-8 overflow-hidden">
        <div className="grid gap-0 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-slate-100">
          {[
            {
              icon: 'refresh',
              label: 'Automatic updates',
              value: state.autoSync ? intervalLabel(state.intervalMin) : 'Paused',
              sub: state.autoSync
                ? `Next check ${timeUntil(nextCheckAt(state))}${due ? ' · due now' : ''}`
                : 'An admin can switch this back on',
            },
            {
              icon: 'clock',
              label: 'Last checked',
              value: timeAgo(state.lastCheckedAt),
              sub: new Date(state.lastCheckedAt).toLocaleString('en-GB', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
            {
              icon: 'book',
              label: 'Acts & regulations',
              value: state.acts.length,
              sub: `${state.updates.length} feed update${state.updates.length === 1 ? '' : 's'} applied`,
            },
            {
              icon: 'shield',
              label: 'Feed source',
              value: state.lastSource === 'bundled feed' ? 'PearlTax law feed' : state.lastSource,
              sub: 'Checked automatically in the background',
            },
          ].map((s) => (
            <div key={s.label} className="flex items-start gap-3 p-5">
              <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
                <Icon name={s.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {s.label}
                </p>
                <p className="mt-0.5 truncate text-sm font-bold capitalize text-slate-900">{s.value}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>
        {flash && (
          <p className="flex items-start gap-2 border-t border-emerald-100 bg-emerald-50/70 px-5 py-3 text-xs font-medium text-emerald-800">
            <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {flash}
          </p>
        )}
      </Card>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Library */}
        <div className="lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Icon
                name="search"
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Acts, caps, rates or topics (e.g. PAYE, VAT, EFRIS)…"
                aria-label="Search the tax law library"
                className="w-full rounded-xl border-0 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === c
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {acts.map((a) => {
              const open = openId === a.id
              return (
                <Card key={a.id} id={`law-${a.id}`} className="scroll-mt-24 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : a.id)}
                    aria-expanded={open}
                    className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-slate-50/70"
                  >
                    <span className="mt-0.5 rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                      <Icon name="book" className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{a.title}</span>
                        <Badge tone="slate">{a.cap}</Badge>
                        <Badge tone="emerald">{a.version}</Badge>
                        {isRecent(a.revisedAt) && <Badge tone="amber">Updated</Badge>}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                        {a.category}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                        {a.summary}
                      </span>
                    </span>
                    <Icon
                      name="chevronDown"
                      className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {open && (
                    <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-5 sm:px-5">
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Version
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-slate-900">{a.version}</p>
                        </div>
                        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Last amended
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-slate-900">
                            {a.lastAmended}
                            <span className="ml-1 text-xs font-normal text-slate-400">
                              · in force {a.effective}
                            </span>
                          </p>
                        </div>
                        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Last library revision
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-slate-900">
                            {a.revisedAt ? timeAgo(a.revisedAt) : 'Seed snapshot'}
                          </p>
                        </div>
                      </div>

                      <h4 className="mt-5 text-xs font-bold uppercase tracking-wide text-slate-500">
                        What the Act says · key points
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {(a.keyPoints || []).map((k, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                            <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{k}</span>
                          </li>
                        ))}
                      </ul>

                      {a.lastRevisionNote && (
                        <p className="mt-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
                          <span className="font-bold">Latest revision note: </span>
                          {a.lastRevisionNote}
                          <span className="text-emerald-700/70"> ({timeAgo(a.revisedAt)})</span>
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {a.tags?.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-inset ring-slate-200"
                          >
                            #{t}
                          </span>
                        ))}
                        <span className="ml-auto flex flex-wrap gap-2">
                          <a
                            href={a.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                          >
                            {a.sourceName}
                            <Icon name="external" className="h-3.5 w-3.5" />
                          </a>
                          {a.altSourceUrl && (
                            <a
                              href={a.altSourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-emerald-800"
                            >
                              {a.altSourceName}
                              <Icon name="external" className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </Card>
              )
            })}
            {acts.length === 0 && (
              <Card className="p-10 text-center">
                <p className="text-sm font-semibold text-slate-700">No Acts match your search.</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try a different keyword or clear the category filter.
                </p>
              </Card>
            )}
          </div>
        </div>

        {/* Updates feed */}
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Icon name="bell" className="h-4 w-4 text-emerald-600" />
                Latest updates
              </h3>
              <Badge tone="emerald">{state.updates.length}</Badge>
            </div>
            <div className="max-h-[34rem] divide-y divide-slate-100 overflow-y-auto">
              {state.updates.map((u) => (
                <article key={u.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${
                        u.severity === 'major'
                          ? 'bg-amber-50 text-amber-800 ring-amber-600/25'
                          : 'bg-sky-50 text-sky-700 ring-sky-600/20'
                      }`}
                    >
                      {u.severity === 'major' ? 'Major' : 'Update'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {timeAgo(u.publishedAt)}
                    </span>
                    {isRecent(u.appliedAt) && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        New
                      </span>
                    )}
                    {u.source === 'admin' && (
                      <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Admin
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold leading-snug text-slate-900">{u.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{u.summary}</p>
                  <ul className="mt-2 space-y-1.5">
                    {(u.changes || []).slice(0, 3).map((c, i) => (
                      <li key={i} className="text-[11px] leading-snug text-slate-500">
                        <button
                          type="button"
                          onClick={() => {
                            setCategory('All')
                            setQuery('')
                            setOpenId(c.actId)
                          }}
                          className="font-bold text-emerald-700 hover:underline"
                        >
                          {actTitle(c.actId)}
                        </button>
                        {c.version ? ` → ${c.version}` : ''}
                        {c.note ? ` · ${c.note}` : ''}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[10px] font-medium text-slate-400">
                    Applied {timeAgo(u.appliedAt)} · {u.source === 'admin' ? 'admin console' : 'law feed'}
                  </p>
                </article>
              ))}
              {state.updates.length === 0 && (
                <p className="px-5 py-8 text-center text-xs text-slate-400">
                  No updates have been published yet.
                </p>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="docCheck" className="h-4 w-4 text-emerald-600" />
              Put the law to work
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Every rate in the calculators, payroll engine and filing desk is driven by this library.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <Link
                to="/filings"
                className="inline-flex items-center justify-between rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800"
              >
                Open the filing desk
                <Icon name="arrowRight" className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/calculators"
                className="inline-flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
              >
                Tax calculators
                <Icon name="arrowRight" className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
              >
                Manage auto-sync (admin)
                <Icon name="arrowRight" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          <Disclaimer>
            This library is a plain-English demonstration summary maintained by the PearlTax law
            feed · it is not the gazetted text of any Act and rates, thresholds and dates are
            indicative (FY 2025/26). Always read the Act, the Finance Act and current URA guidance
            before acting. PearlTax is not affiliated with URA.
          </Disclaimer>
        </div>
      </div>
    </div>
  )
}
