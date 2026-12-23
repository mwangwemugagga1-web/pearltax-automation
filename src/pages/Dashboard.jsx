import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, EmptyState, SectionTitle } from '../components/ui.jsx'
import { calendarRows } from '../data/statutory.js'
import { clientById, engagementById, markFiled, resetDemo, useDb } from '../lib/store.js'
import { serviceById } from '../data/services.js'
import {
  ENG_STATUSES,
  ENG_TONES,
  FILING_LABELS,
  FILING_TONES,
  fmtDate,
  daysUntil,
} from '../lib/dates.js'

const PIPELINE = ['Intake', 'In Progress', 'Under Review', 'Filed', 'Closed']

export default function Dashboard() {
  const { db, act } = useDb()
  const [query, setQuery] = useState('')

  const rows = useMemo(
    () => calendarRows(db.clients, db.filings),
    [db.clients, db.filings],
  )

  const active = db.engagements.filter((e) => !['Filed', 'Closed'].includes(e.status))
  const dueIn30 = rows.filter((r) => !r.filed && daysUntil(r.dueISO) >= 0 && daysUntil(r.dueISO) <= 30)
  const overdue = rows.filter((r) => r.status === 'overdue')

  const clients = db.clients.filter((c) =>
    (c.name + ' ' + (c.tin || '') + ' ' + (c.sector || ''))
      .toLowerCase()
      .includes(query.toLowerCase()),
  )

  const reset = () => {
    if (window.confirm('Restore the original demo data? All changes will be lost.')) {
      resetDemo()
      window.location.reload()
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle
          eyebrow="Staff workspace"
          title="Practice dashboard"
          sub="Engagements, workload and statutory deadlines across the whole client base · in one view."
        />
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Icon name="server" className="h-4 w-4" />
            Admin backend
          </Link>
          <Link
            to="/onboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800"
          >
            <Icon name="plus" className="h-4 w-4" />
            Onboard a client
          </Link>
          <button
            type="button"
            onClick={reset}
            title="Restore seeded demo data"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-400 hover:text-rose-600"
          >
            <Icon name="refresh" className="h-4 w-4" />
            Reset demo
          </button>
        </div>
      </div>

      {/* stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: 'users', label: 'Clients', value: db.clients.length, tone: 'text-emerald-600' },
          { icon: 'briefcase', label: 'Active engagements', value: active.length, tone: 'text-emerald-600' },
          { icon: 'clock', label: 'Due in 30 days', value: dueIn30.length, tone: 'text-amber-600' },
          { icon: 'alert', label: 'Overdue filings', value: overdue.length, tone: 'text-rose-600' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-5">
            <span className={`rounded-xl bg-slate-50 p-2.5 ${s.tone}`}>
              <Icon name={s.icon} className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold tracking-tight text-slate-900">{s.value}</p>
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* pipeline */}
      <h3 className="mt-12 flex items-center gap-2 text-lg font-bold text-slate-900">
        <Icon name="sparkles" className="h-5 w-5 text-emerald-600" />
        Engagement pipeline
      </h3>
      <div className="mt-4 grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {PIPELINE.map((status) => {
          const cards = db.engagements.filter((e) => e.status === status)
          return (
            <div key={status} className="rounded-2xl bg-slate-100/80 p-3 ring-1 ring-inset ring-slate-200/60">
              <div className="flex items-center justify-between px-1.5 pb-2">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{status}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-600 ring-1 ring-inset ring-slate-200">
                  {cards.length}
                </span>
              </div>
              <div className="space-y-2">
                {cards.map((e) => {
                  const client = clientById(e.clientId)
                  const done = e.tasks.filter((t) => t.done).length
                  const pct = e.tasks.length ? Math.round((done / e.tasks.length) * 100) : 0
                  return (
                    <Link
                      key={e.id}
                      to={`/dashboard/engagement/${e.id}`}
                      className="block rounded-xl bg-white p-3 shadow-sm ring-1 ring-inset ring-slate-200 transition hover:ring-emerald-500"
                    >
                      <p className="text-[11px] font-bold text-emerald-700">{e.code}</p>
                      <p className="mt-0.5 truncate text-[13px] font-semibold text-slate-900">
                        {client ? client.name : 'Not set'}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {e.services.map((s) => serviceById(s)?.title.split(' ')[0]).join(' · ')}
                      </p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: pct + '%' }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] font-medium text-slate-400">
                        {done}/{e.tasks.length} tasks · {e.lead}
                      </p>
                    </Link>
                  )
                })}
                {cards.length === 0 && (
                  <p className="px-1.5 py-3 text-center text-[11px] text-slate-400">Empty</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* upcoming deadlines */}
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Icon name="calendar" className="h-5 w-5 text-emerald-600" />
              Next filings
            </h3>
            <Link
              to="/compliance"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
            >
              Full calendar →
            </Link>
          </div>
          <Card className="mt-4 divide-y divide-slate-100">
            {rows
              .filter((r) => !r.filed)
              .slice(0, 8)
              .map((r) => (
                <div
                  key={r.client.id + r.ob.key + r.dueISO}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3"
                >
                  <span className="w-20 shrink-0 text-xs font-bold text-slate-900">
                    {fmtDate(r.dueISO)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{r.client.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {r.ob.short} · {r.periodLabel}
                    </p>
                  </div>
                  <Badge tone={FILING_TONES[r.status]}>
                    {FILING_LABELS[r.status]}
                    {r.status !== 'filed' && (
                      <span className="font-normal opacity-80">· {Math.abs(daysUntil(r.dueISO))}d</span>
                    )}
                  </Badge>
                  <button
                    type="button"
                    onClick={() =>
                      act(() => markFiled(r.client.id, r.ob.key, r.periodLabel, r.dueISO))
                    }
                    className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 hover:bg-emerald-100"
                  >
                    Mark filed
                  </button>
                </div>
              ))}
            {rows.filter((r) => !r.filed).length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-slate-400">
                Nothing pending · every filing in the window is done. 🎉
              </p>
            )}
          </Card>
        </div>

        {/* clients */}
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Icon name="users" className="h-5 w-5 text-emerald-600" />
            Clients
          </h3>
          <div className="mt-4">
            <div className="relative">
              <Icon
                name="search"
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clients, TIN or sector…"
                className="w-full rounded-xl border-0 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>
          {clients.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon="users" title="No clients found" sub="Try a different search." />
            </div>
          ) : (
            <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-slate-200">
              <table className="w-full bg-white text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Client</th>
                    <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">TIN</th>
                    <th className="px-4 py-2.5 font-semibold">Obligations</th>
                    <th className="px-4 py-2.5 font-semibold">Engagement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clients.map((c) => {
                    const eng = db.engagements.find((e) => e.clientId === c.id)
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{c.name}</p>
                          <p className="text-[11px] text-slate-500">{c.sector}</p>
                        </td>
                        <td className="hidden px-4 py-3 tabular-nums text-slate-600 sm:table-cell">
                          {c.tin || 'Not set'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {(c.obligations || []).slice(0, 4).map((k) => (
                              <Badge key={k} tone="sky">
                                {k}
                              </Badge>
                            ))}
                            {(c.obligations || []).length > 4 && (
                              <Badge tone="slate">+{c.obligations.length - 4}</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {eng ? (
                            <Link
                              to={`/dashboard/engagement/${eng.id}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                            >
                              {eng.code} <Icon name="arrowRight" className="h-3 w-3" />
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">Not set</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
