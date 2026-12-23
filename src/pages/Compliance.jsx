import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, Disclaimer, EmptyState, SectionTitle } from '../components/ui.jsx'
import { OBLIGATIONS, calendarRows } from '../data/statutory.js'
import { PORTAL_LINKS } from '../data/portals.js'
import { markFiled, useDb } from '../lib/store.js'
import {
  FILING_LABELS,
  FILING_TONES,
  fmtDate,
  monthLabel,
  daysUntil,
} from '../lib/dates.js'

export default function Compliance() {
  const { db, act } = useDb()
  const [filter, setFilter] = useState('All')

  const rows = calendarRows(db.clients, db.filings)
  const categories = ['All', ...new Set(OBLIGATIONS.map((o) => o.category))]
  const filtered = filter === 'All' ? rows : rows.filter((r) => r.ob.category === filter)

  // group rows by month of the due date
  const groups = []
  let current = null
  for (const r of filtered) {
    const d = new Date(r.dueISO + 'T00:00:00')
    const label = monthLabel(d.getFullYear(), d.getMonth())
    if (!current || current.label !== label) {
      current = { label, rows: [] }
      groups.push(current)
    }
    current.rows.push(r)
  }

  const overdue = rows.filter((r) => r.status === 'overdue').length
  const dueSoon = rows.filter((r) => r.status === 'due-soon').length

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Deadline engine"
        title="Compliance calendar"
        sub="Every registered obligation of every client · scheduled, tracked and rolled forward automatically. Mark a filing done and the engine moves to the next period."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <span className="rounded-xl bg-rose-50 p-2 text-rose-600">
            <Icon name="alert" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-slate-900">{overdue}</p>
            <p className="text-xs text-slate-500">Overdue filings</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="rounded-xl bg-amber-50 p-2 text-amber-600">
            <Icon name="clock" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-slate-900">{dueSoon}</p>
            <p className="text-xs text-slate-500">Due within 7 days</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
            <Icon name="check" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-bold text-slate-900">
              {rows.filter((r) => r.filed).length}
            </p>
            <p className="text-xs text-slate-500">Filed in this window</p>
          </div>
        </Card>
      </div>

      {db.clients.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon="calendar"
            title="No clients registered yet"
            sub="Once you onboard a client and register their statutory obligations, the deadline engine schedules every PAYE, VAT, WHT, NSSF and CIT filing automatically."
          >
            <Link
              to="/onboard"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Icon name="plus" className="h-4 w-4" />
              Onboard the first client
            </Link>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          {/* calendar */}
          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    filter === c
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-8">
              {groups.map((g) => (
                <div key={g.label}>
                  <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500">
                    <Icon name="calendar" className="h-4 w-4 text-emerald-600" />
                    {g.label}
                  </h3>
                  <Card className="mt-3 divide-y divide-slate-100">
                    {g.rows.map((r) => (
                      <div
                        key={r.client.id + r.ob.key + r.dueISO}
                        className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5"
                      >
                        <div className="w-20 shrink-0 text-sm font-semibold text-slate-900">
                          {fmtDate(r.dueISO)}
                        </div>
                        <div className="min-w-[10rem] flex-1">
                          <p className="text-sm font-semibold text-slate-800">{r.client.name}</p>
                          <p className="text-xs text-slate-500">
                            {r.ob.label} · period: {r.periodLabel}
                          </p>
                        </div>
                        <Badge tone={FILING_TONES[r.status]}>
                          {r.status === 'overdue' && <Icon name="alert" className="h-3 w-3" />}
                          {r.status === 'due-soon' && <Icon name="clock" className="h-3 w-3" />}
                          {r.status === 'filed' && <Icon name="check" className="h-3 w-3" />}
                          {FILING_LABELS[r.status]}
                          {r.status !== 'filed' && (
                            <span className="font-normal opacity-80">
                              ·{' '}
                              {daysUntil(r.dueISO) < 0
                                ? Math.abs(daysUntil(r.dueISO)) + 'd late'
                                : daysUntil(r.dueISO) + 'd'}
                            </span>
                          )}
                        </Badge>
                        {!r.filed ? (
                          <button
                            type="button"
                            onClick={() =>
                              act(() =>
                                markFiled(r.client.id, r.ob.key, r.periodLabel, r.dueISO),
                              )
                            }
                            className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 transition hover:bg-emerald-100"
                          >
                            Mark filed
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            evidenced {fmtDate((r.filedAt || '').slice(0, 10))}
                          </span>
                        )}
                      </div>
                    ))}
                  </Card>
                </div>
              ))}
              {groups.length === 0 && (
                <EmptyState icon="calendar" title="Nothing scheduled" sub="No filings match this filter." />
              )}
            </div>
          </div>

          {/* reference panel */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Icon name="shield" className="h-4 w-4 text-emerald-600" />
                Statutory obligations tracked
              </h3>
              <div className="mt-4 space-y-4">
                {OBLIGATIONS.map((o) => (
                  <div key={o.key} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">{o.label}</p>
                      <Badge tone="slate">{o.freq}</Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{o.note}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Icon name="external" className="h-4 w-4 text-emerald-600" />
                File directly · regulator portals
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Returns and payments are submitted through the official portals. Open them here.
              </p>
              <div className="mt-4 grid gap-2">
                {PORTAL_LINKS.map((p) => (
                  <a
                    key={p.href}
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-inset ring-slate-200 transition hover:bg-emerald-50 hover:ring-emerald-500"
                  >
                    <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
                      <Icon name={p.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-800">{p.label}</span>
                      <span className="block truncate text-[11px] text-slate-500">
                        {p.href.replace('https://', '')}
                      </span>
                    </span>
                    <Icon name="external" className="h-4 w-4 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </Card>
            <Disclaimer>
              Deadline defaults reflect common Ugandan statutory practice (Income Tax Act, VAT Act
              and NSSF Act, as amended). They are configurable in{' '}
              <code className="rounded bg-slate-200 px-1">src/data/statutory.js</code> · verify
              against the current URA schedule before production use. PearlTax is not affiliated
              with the Uganda Revenue Authority.
            </Disclaimer>
          </div>
        </div>
      )}
    </div>
  )
}
