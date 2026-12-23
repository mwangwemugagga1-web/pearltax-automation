import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, Disclaimer, EmptyState } from '../components/ui.jsx'
import { calendarRows } from '../data/statutory.js'
import { serviceById } from '../data/services.js'
import {
  clientById,
  engagementById,
  markFiled,
  setDocStatus,
  toggleTask,
  updateEngagement,
  useDb,
} from '../lib/store.js'
import {
  ENG_STATUSES,
  ENG_TONES,
  FILING_LABELS,
  FILING_TONES,
  fmtDate,
  daysUntil,
} from '../lib/dates.js'

const TABS = [
  ['tasks', 'Checklist', 'check'],
  ['docs', 'Documents', 'folder'],
  ['deadlines', 'Deadlines', 'calendar'],
  ['notes', 'Notes', 'file'],
]

function Progress({ tasks }) {
  const done = tasks.filter((t) => t.done).length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: pct + '%' }} />
      </div>
      <span className="text-xs font-semibold text-slate-500">
        {done}/{tasks.length} tasks · {pct}%
      </span>
    </div>
  )
}

export default function Engagement() {
  const { id } = useParams()
  const { db, act } = useDb()
  const [tab, setTab] = useState('tasks')
  const [noteDraft, setNoteDraft] = useState(null)

  const engagement = engagementById(id)
  const client = engagement ? clientById(engagement.clientId) : null

  if (!engagement || !client) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="briefcase"
          title="Engagement not found"
          sub="It may have been removed when demo data was reset."
        >
          <Link
            to="/dashboard"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
          >
            <Icon name="arrowRight" className="h-4 w-4" />
            Back to dashboard
          </Link>
        </EmptyState>
      </div>
    )
  }

  const statusIdx = ENG_STATUSES.indexOf(engagement.status)
  const nextStatus = statusIdx < ENG_STATUSES.length - 1 ? ENG_STATUSES[statusIdx + 1] : null
  const rows = calendarRows([client], db.filings)

  const groups = []
  for (const sid of engagement.services) {
    const s = serviceById(sid)
    if (!s) continue
    groups.push({
      service: s,
      tasks: engagement.tasks.filter((t) => t.service === sid),
      docs: engagement.docs.filter((d) => d.service === sid),
    })
  }

  const advance = () => {
    if (nextStatus) act(() => updateEngagement(engagement.id, { status: nextStatus }))
  }

  const saveNote = () => {
    act(() => updateEngagement(engagement.id, { notes: noteDraft }))
    setNoteDraft(null)
  }

  const notes = noteDraft !== null ? noteDraft : (engagement.notes || '')

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-emerald-700"
      >
        <Icon name="arrowRight" className="h-3.5 w-3.5 rotate-180" />
        Dashboard
      </Link>

      {/* header */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {engagement.code}
            </h1>
            <Badge tone={ENG_TONES[engagement.status]}>{engagement.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {client.name} · {client.sector} · TIN {client.tin || 'Not set'} · lead {engagement.lead}
          </p>
          <p className="text-xs text-slate-400">
            Opened {fmtDate((engagement.createdAt || '').slice(0, 10))} ·{' '}
            {engagement.services.length} service lines
          </p>
          <div className="mt-3">
            <Progress tasks={engagement.tasks} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex flex-wrap gap-1.5">
            {engagement.services.map((sid) => (
              <Badge key={sid} tone="slate">
                {serviceById(sid)?.title || sid}
              </Badge>
            ))}
          </div>
          {nextStatus ? (
            <button
              type="button"
              onClick={advance}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Move to {nextStatus}
              <Icon name="arrowRight" className="h-4 w-4" />
            </button>
          ) : (
            <Badge tone="emerald">Completed</Badge>
          )}
        </div>
      </div>

      {/* tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-1">
        {TABS.map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2.5 text-sm font-semibold transition ${
              tab === key
                ? 'border-b-2 border-emerald-600 text-emerald-800'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon name={icon} className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* checklist */}
      {tab === 'tasks' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {groups.map((g) => (
            <Card key={g.service.id} className="p-5">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700">
                  <Icon name={g.service.icon} className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-bold text-slate-900">{g.service.title}</h3>
              </div>
              <ul className="mt-4 space-y-2">
                {g.tasks.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => act(() => toggleTask(engagement.id, t.id))}
                      className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-slate-50"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          t.done
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {t.done && <Icon name="check" className="h-3 w-3" />}
                      </span>
                      <span
                        className={`text-sm ${
                          t.done ? 'text-slate-400 line-through' : 'text-slate-700'
                        }`}
                      >
                        {t.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {/* documents */}
      {tab === 'docs' && (
        <div className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((g) => (
              <Card key={g.service.id} className="p-5">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700">
                    <Icon name="folder" className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{g.service.title}</h3>
                  <Badge tone="slate">
                    {g.docs.filter((d) => d.status === 'received').length}/{g.docs.length} received
                  </Badge>
                </div>
                <ul className="mt-4 space-y-2">
                  {g.docs.map((d) => (
                    <li
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-inset ring-slate-200"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{d.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {d.status === 'received' && d.fileName
                            ? `${d.fileName} · ${Math.max(1, Math.round((d.fileSize || 0) / 1024))} KB`
                            : 'Awaiting upload'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={d.status === 'received' ? 'emerald' : 'amber'}>
                          {d.status === 'received' ? 'Received' : 'Requested'}
                        </Badge>
                        <label
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-300 transition hover:text-emerald-700"
                        >
                          <Icon name="upload" className="h-3 w-3" />
                          {d.status === 'received' ? 'Replace' : 'Upload'}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files && e.target.files[0]
                              if (f)
                                act(() =>
                                  setDocStatus(engagement.id, d.id, {
                                    status: 'received',
                                    fileName: f.name,
                                    fileSize: f.size,
                                    uploadedAt: new Date().toISOString(),
                                  }),
                                )
                            }}
                          />
                        </label>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
          <div className="mx-auto mt-6 max-w-3xl">
            <Disclaimer>
              This demo records file metadata only · nothing is uploaded anywhere. In production,
              each upload would land in an encrypted client vault with retention policies.
            </Disclaimer>
          </div>
        </div>
      )}

      {/* deadlines */}
      {tab === 'deadlines' && (
        <Card className="mt-6 divide-y divide-slate-100">
          {rows.map((r) => (
            <div
              key={r.ob.key + r.dueISO}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5"
            >
              <span className="w-20 shrink-0 text-sm font-semibold text-slate-900">
                {fmtDate(r.dueISO)}
              </span>
              <div className="min-w-[12rem] flex-1">
                <p className="text-sm font-medium text-slate-800">{r.ob.label}</p>
                <p className="text-xs text-slate-500">Period: {r.periodLabel}</p>
              </div>
              <Badge tone={FILING_TONES[r.status]}>
                {FILING_LABELS[r.status]}
                {r.status !== 'filed' && (
                  <span className="font-normal opacity-80">
                    · {daysUntil(r.dueISO) < 0 ? Math.abs(daysUntil(r.dueISO)) + 'd late' : daysUntil(r.dueISO) + 'd'}
                  </span>
                )}
              </Badge>
              {!r.filed ? (
                <button
                  type="button"
                  onClick={() =>
                    act(() => markFiled(r.client.id, r.ob.key, r.periodLabel, r.dueISO))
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
          {rows.length === 0 && (
            <p className="px-5 py-6 text-center text-sm text-slate-400">
              No obligations registered for this client.
            </p>
          )}
        </Card>
      )}

      {/* notes */}
      {tab === 'notes' && (
        <Card className="mt-6 p-6">
          <h3 className="text-sm font-bold text-slate-900">Engagement notes</h3>
          <p className="mt-1 text-xs text-slate-500">
            Visible to the engagement team. Saved locally in this demo.
          </p>
          <textarea
            value={notes}
            onChange={(e) => setNoteDraft(e.target.value)}
            rows={6}
            placeholder="e.g. Client confirmed EFRIS reconciliation gaps in Q1 · TP Local File draft due to URA review on 15th…"
            className="mt-4 w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600"
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={saveNote}
              disabled={noteDraft === null}
              className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-40"
            >
              Save note
            </button>
            {engagement.updatedAt && (
              <span className="text-xs text-slate-400">
                Last updated {new Date(engagement.updatedAt).toLocaleString('en-GB')}
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
