import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  Badge,
  Card,
  Disclaimer,
  EmptyState,
  Field,
  INPUT_CLS,
  SectionTitle,
} from '../components/ui.jsx'
import { EXPERT } from '../data/contact.js'
import { OBLIGATIONS, calendarRows } from '../data/statutory.js'
import { useAuth } from '../lib/auth.js'
import {
  FILING_LABELS,
  FILING_TONES,
  MONTHS_SHORT,
  daysUntil,
  fmtDate,
  ugx,
} from '../lib/dates.js'
import {
  UPLOAD_CATEGORIES,
  UPLOAD_LIMIT_BYTES,
  addUpload,
  clientForUser,
  deleteUpload,
  useDb,
} from '../lib/store.js'

const STATUS_TONE = {
  'Pending review': 'amber',
  Accepted: 'emerald',
  'Needs attention': 'rose',
}

function fmtSize(bytes) {
  const n = Number(bytes) || 0
  if (n <= 0) return 'Not set'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / (1024 * 1024)).toFixed(2)} MB`
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('The file could not be read.'))
    reader.readAsDataURL(file)
  })
}

function whenLabel(iso) {
  if (!iso) return 'Not set'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Not set'
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ClientPortal() {
  const user = useAuth()
  const { db, refresh } = useDb()
  const client = clientForUser(user)

  const fileRef = useRef(null)
  const [category, setCategory] = useState(UPLOAD_CATEGORIES[0])
  const [note, setNote] = useState('')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState('')
  const [filter, setFilter] = useState('All')

  const uploads = useMemo(
    () =>
      db.uploads
        .filter((u) => client && u.clientId === client.id)
        .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || '')),
    [db.uploads, client],
  )

  const returns = useMemo(
    () =>
      db.filings
        .filter((f) => client && f.clientId === client.id && f.kind === 'return')
        .sort((a, b) => (b.filedAt || '').localeCompare(a.filedAt || '')),
    [db.filings, client],
  )

  const rows = useMemo(
    () => (client ? calendarRows([client], db.filings) : []),
    [client, db.filings],
  )

  if (!user) return null

  // Guard fallback · the router normally redirects staff to /admin.
  if (user.role !== 'client') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon="server"
          title="This is the client portal"
          sub="You are signed in with a staff account. The admin backend is where staff manage clients, review uploads and run the law library."
        >
          <Link
            to="/admin"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Icon name="server" className="h-4 w-4" />
            Open the admin backend
          </Link>
        </EmptyState>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon="building"
          title="Your login isn’t linked to a client profile yet"
          sub="Ask your PearlTax manager to link your account to your business record (or add you as a client from the admin backend). Once linked, your uploads, deadlines and returns will appear here."
        >
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <a
              href={EXPERT.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
            >
              <Icon name="phone" className="h-4 w-4" />
              Call {EXPERT.phoneDisplay}
            </a>
            <a
              href={EXPERT.whatsapp[0].href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              <Icon name="whatsapp" className="h-4 w-4" />
              WhatsApp {EXPERT.whatsapp[0].display}
            </a>
          </div>
        </EmptyState>
      </div>
    )
  }

  const pendingCount = uploads.filter((u) => u.status === 'Pending review').length
  const acceptedCount = uploads.filter((u) => u.status === 'Accepted').length
  const queriedCount = uploads.filter((u) => u.status === 'Needs attention').length
  const openRows = rows.filter((r) => !r.filed)
  const nextRows = openRows.filter((r) => daysUntil(r.dueISO) >= 0).slice(0, 6)
  const overdueRows = openRows.filter((r) => daysUntil(r.dueISO) < 0)
  const visibleUploads = uploads.filter((u) => filter === 'All' || u.status === filter)

  const onPickFile = (e) => {
    const f = e.target.files && e.target.files[0]
    setError('')
    setFlash('')
    if (!f) {
      setFile(null)
      return
    }
    if (f.size > UPLOAD_LIMIT_BYTES) {
      setFile(null)
      if (e.target) e.target.value = ''
      setError(
        `“${f.name}” is ${fmtSize(f.size)}. The demo keeps uploads in this browser, so files must be ${fmtSize(
          UPLOAD_LIMIT_BYTES,
        )} or smaller. Split large reports or send them via WhatsApp.`,
      )
      return
    }
    setFile(f)
  }

  const submitUpload = async (e) => {
    e.preventDefault()
    if (busy) return
    setError('')
    setFlash('')
    const cleanNote = note.trim()
    if (!file && cleanNote.length < 2) {
      setError('Choose a file to upload, or write a short note describing the information.')
      return
    }
    setBusy(true)
    try {
      let dataUrl = null
      if (file) {
        try {
          dataUrl = await readAsDataUrl(file)
        } catch (err) {
          setError(err.message || 'The file could not be read.')
          setBusy(false)
          return
        }
      }
      const res = addUpload({
        clientId: client.id,
        name: file
          ? file.name
          : `Note · ${new Date().toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}`,
        category,
        note: cleanNote,
        size: file ? file.size : 0,
        mime: file ? file.type : 'text/plain',
        dataUrl,
        uploadedBy: user.name,
        uploadedByEmail: user.email,
      })
      if (!res.ok) {
        setError(res.error || 'The upload could not be saved. Please try again.')
        setBusy(false)
        return
      }
      refresh()
      setNote('')
      setFile(null)
      if (fileRef.current) fileRef.current.value = ''
      setFilter('All')
      setFlash(
        res.stripped
          ? `“${res.upload.name}” was recorded, but the browser storage was full so the file itself was not embedded. Mention this to your manager.`
          : `“${res.upload.name}” uploaded. Your PearlTax team has been notified and will review it.`,
      )
    } finally {
      setBusy(false)
    }
  }

  const removeUpload = (u) => {
    if (!window.confirm(`Remove “${u.name}” from your uploads?`)) return
    deleteUpload(u.id, user.name)
    refresh()
    setFlash(`“${u.name}” was removed.`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle
          eyebrow="Client portal"
          title={`Welcome, ${user.name.split(' ')[0]} · ${client.name}`}
          sub="Upload your tax information, follow every deadline, see what has been filed and talk to your PearlTax manager · all in one secure workspace."
        />
        <div className="flex flex-wrap gap-2">
          <Link
            to="/filings"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Icon name="docCheck" className="h-4 w-4" />
            File a return
          </Link>
          <Link
            to="/tax-laws"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800"
          >
            <Icon name="book" className="h-4 w-4" />
            Tax law library
          </Link>
        </div>
      </div>

      {/* stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { icon: 'upload', label: 'Awaiting review', value: pendingCount, tone: pendingCount ? 'text-amber-600' : 'text-emerald-600' },
          { icon: 'docCheck', label: 'Accepted documents', value: acceptedCount, tone: 'text-emerald-600' },
          { icon: 'clock', label: 'Deadlines in the calendar', value: openRows.length, tone: 'text-sky-600' },
          { icon: 'alert', label: 'Overdue', value: overdueRows.length, tone: overdueRows.length ? 'text-rose-600' : 'text-emerald-600' },
          { icon: 'receipt', label: 'Returns filed', value: returns.length, tone: 'text-emerald-600' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3.5 p-4">
            <span className={`rounded-xl bg-slate-50 p-2.5 ${s.tone}`}>
              <Icon name={s.icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-2xl font-bold tracking-tight text-slate-900">{s.value}</p>
              <p className="text-[11px] font-medium leading-tight text-slate-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {queriedCount > 0 && (
        <p className="mt-5 flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 ring-1 ring-inset ring-rose-600/15">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {queriedCount} upload{queriedCount === 1 ? ' has' : 's have'} a query from your PearlTax
            manager. Read the review note below and upload the missing information.
          </span>
        </p>
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* ------------------------------------------------ left column */}
        <div className="space-y-6">
          {/* Upload */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Icon name="upload" className="h-4 w-4 text-emerald-600" />
                Upload information &amp; documents
              </h3>
              <Badge tone="emerald">
                <Icon name="lock" className="h-3 w-3" />
                Private to you &amp; PearlTax
              </Badge>
            </div>
            <form onSubmit={submitUpload} className="space-y-4 px-5 py-5" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="What are you sending?">
                  <select
                    className={INPUT_CLS}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Upload category"
                  >
                    {UPLOAD_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="File"
                  hint={`PDF, Excel, CSV, Word, image or text · max ${fmtSize(UPLOAD_LIMIT_BYTES)} in this demo`}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg,.txt"
                    onChange={onPickFile}
                    aria-label="Choose file to upload"
                    className="block w-full cursor-pointer rounded-lg bg-white text-xs text-slate-600 ring-1 ring-inset ring-slate-300 file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2.5 file:text-xs file:font-bold file:text-emerald-800 hover:file:bg-emerald-100"
                  />
                </Field>
              </div>
              {file && (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
                  <Icon name="file" className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="shrink-0 font-normal text-emerald-700">{fmtSize(file.size)}</span>
                </p>
              )}
              <Field
                label="Note for your PearlTax manager (optional)"
                hint="Tell us the period, what changed, or anything we should check. No file? Just write the information here and upload it as a note."
              >
                <textarea
                  rows={3}
                  className={INPUT_CLS}
                  placeholder="e.g. November EFRIS sales export and the bank statement for the same month."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  aria-label="Upload note"
                />
              </Field>

              {error && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15"
                >
                  <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}
              {flash && (
                <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{flash}</span>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  <Icon name="upload" className="h-4 w-4" />
                  {busy ? 'Uploading…' : 'Upload to PearlTax'}
                </button>
                <span className="text-[11px] leading-snug text-slate-400">
                  Files stay in this browser (demo). In production uploads are encrypted in transit
                  and at rest.
                </span>
              </div>
            </form>
          </Card>

          {/* My uploads */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Icon name="inbox" className="h-4 w-4 text-emerald-600" />
                My uploads
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                  {uploads.length}
                </span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Pending review', 'Accepted', 'Needs attention'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFilter(s)}
                    aria-pressed={filter === s}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      filter === s
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
                    }`}
                  >
                    {s === 'All' ? 'All' : s === 'Needs attention' ? 'Queried' : s === 'Pending review' ? 'Pending' : s}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {visibleUploads.map((u) => (
                <article key={u.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start gap-3">
                    <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                      <Icon name={u.dataUrl ? 'file' : 'edit'} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-all text-sm font-bold text-slate-900">{u.name}</h4>
                        <Badge tone={STATUS_TONE[u.status] || 'slate'}>{u.status}</Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                        {u.category}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {whenLabel(u.uploadedAt)} · {u.dataUrl ? fmtSize(u.size) : 'Written note'}
                        {u.uploadedBy ? ` · by ${u.uploadedBy}` : ''}
                      </p>
                      {u.note && (
                        <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                          <span className="font-semibold text-slate-700">Your note: </span>
                          {u.note}
                        </p>
                      )}
                      {u.reviewNote && (
                        <p
                          className={`mt-2 rounded-xl px-3 py-2 text-xs leading-relaxed ring-1 ring-inset ${
                            u.status === 'Needs attention'
                              ? 'bg-rose-50 text-rose-800 ring-rose-600/15'
                              : 'bg-emerald-50 text-emerald-800 ring-emerald-600/15'
                          }`}
                        >
                          <span className="font-bold">PearlTax review: </span>
                          {u.reviewNote}
                          {u.reviewedBy ? (
                            <span className="opacity-70">
                              {' '}
                              · {u.reviewedBy}, {fmtDate((u.reviewedAt || '').slice(0, 10))}
                            </span>
                          ) : null}
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {u.dataUrl && (
                          <a
                            href={u.dataUrl}
                            download={u.name}
                            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                          >
                            <Icon name="download" className="h-3.5 w-3.5" />
                            Download copy
                          </a>
                        )}
                        {u.status === 'Pending review' && (
                          <button
                            type="button"
                            onClick={() => removeUpload(u)}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Icon name="trash" className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        )}
                        {u.stripped && (
                          <span className="text-[11px] font-medium text-amber-700">
                            File not embedded · browser storage was full.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
              {visibleUploads.length === 0 && (
                <div className="px-5 py-10 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    {uploads.length === 0 ? 'No uploads yet' : 'Nothing with this status'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {uploads.length === 0
                      ? 'Send us your EFRIS reports, bank statements, payroll registers or URA notices using the form above.'
                      : 'Try a different filter to see your other uploads.'}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* ------------------------------------------------ right column */}
        <div className="space-y-6">
          {/* Profile */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Icon name="building" className="h-4 w-4 text-emerald-600" />
                Your business profile
              </h3>
              <Badge tone="slate">TIN {client.tin || 'Not set'}</Badge>
            </div>
            <dl className="grid grid-cols-2 gap-px bg-slate-100 text-xs">
              {[
                ['Business name', client.name],
                ['Sector', client.sector || 'Not set'],
                ['Financial year-end', `${MONTHS_SHORT[client.fyEndMonth ?? 5]} ${new Date().getFullYear()}`],
                ['Contact person', client.contact || 'Not set'],
                ['Email', client.email || 'Not set'],
                ['Phone', client.phone || 'Not set'],
              ].map(([k, v]) => (
                <div key={k} className="bg-white px-4 py-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k}</dt>
                  <dd className="mt-0.5 break-words font-semibold text-slate-800">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Registered obligations
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(client.obligations || []).map((k) => {
                  const ob = OBLIGATIONS.find((o) => o.key === k)
                  return (
                    <span
                      key={k}
                      className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20"
                    >
                      {ob ? ob.short : k}
                    </span>
                  )
                })}
                {(client.obligations || []).length === 0 && (
                  <span className="text-xs text-slate-500">
                    No obligations registered yet · your manager will add them after onboarding.
                  </span>
                )}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                Need to change a detail or add a new tax? Message your manager below and the PearlTax
                team will update your record from the admin backend.
              </p>
            </div>
          </Card>

          {/* Deadlines */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Icon name="calendar" className="h-4 w-4 text-emerald-600" />
                Your upcoming deadlines
              </h3>
              <Badge tone={overdueRows.length ? 'rose' : 'emerald'}>
                {overdueRows.length ? `${overdueRows.length} overdue` : 'On track'}
              </Badge>
            </div>
            <ul className="divide-y divide-slate-100">
              {[...overdueRows, ...nextRows].slice(0, 7).map((r, i) => {
                const d = daysUntil(r.dueISO)
                return (
                  <li key={`${r.ob.key}-${r.periodLabel}-${i}`} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">{r.ob.label}</p>
                      <p className="text-[11px] text-slate-500">{r.periodLabel}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-800">{fmtDate(r.dueISO)}</p>
                      <p
                        className={`text-[11px] font-semibold ${
                          d < 0 ? 'text-rose-600' : d <= 7 ? 'text-amber-600' : 'text-slate-400'
                        }`}
                      >
                        {d < 0 ? `${Math.abs(d)} day${Math.abs(d) === 1 ? '' : 's'} overdue` : d === 0 ? 'Due today' : `in ${d} day${d === 1 ? '' : 's'}`}
                      </p>
                    </div>
                    <Badge tone={FILING_TONES[r.status]}>{FILING_LABELS[r.status]}</Badge>
                  </li>
                )
              })}
              {openRows.length === 0 && (
                <li className="px-5 py-8 text-center text-xs text-slate-500">
                  Nothing outstanding · all your registered obligations are filed for the periods in
                  the calendar.
                </li>
              )}
            </ul>
          </Card>

          {/* Returns */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Icon name="docCheck" className="h-4 w-4 text-emerald-600" />
                Recently filed returns
              </h3>
              <Link to="/filings" className="text-[11px] font-bold text-emerald-700 hover:underline">
                Filing desk →
              </Link>
            </div>
            <ul className="divide-y divide-slate-100">
              {returns.slice(0, 5).map((f) => (
                <li key={f.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{f.taxName || f.taxKey}</p>
                    <p className="text-xs font-bold tabular-nums text-slate-900">{ugx(f.amount || 0)}</p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {f.periodLabel} · filed {fmtDate((f.filedAt || '').slice(0, 10))}
                  </p>
                  <p className="mt-0.5 break-all font-mono text-[10px] font-bold text-emerald-800">
                    {f.reference}
                  </p>
                </li>
              ))}
              {returns.length === 0 && (
                <li className="px-5 py-8 text-center text-xs text-slate-500">
                  No returns have been filed for {client.name} yet. You or your manager can file one
                  from the filing desk.
                </li>
              )}
            </ul>
          </Card>

          {/* Contact */}
          <Card className="bg-emerald-950 p-5 text-white">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Icon name="whatsapp" className="h-4 w-4 text-emerald-300" />
              Talk to your PearlTax manager
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/80">
              Questions about an upload, a deadline or a URA notice? Call or WhatsApp the team.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={EXPERT.phoneHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50"
              >
                <Icon name="phone" className="h-3.5 w-3.5" />
                {EXPERT.phoneDisplay}
              </a>
              {EXPERT.whatsapp.map((w) => (
                <a
                  key={w.href}
                  href={w.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-bold text-white ring-1 ring-inset ring-white/20 transition hover:bg-white/20"
                >
                  <Icon name="whatsapp" className="h-3.5 w-3.5" />
                  {w.display}
                </a>
              ))}
            </div>
          </Card>

          <Disclaimer>
            Demo client portal · uploads, profiles and returns are stored in this browser only and do
            not reach PearlTax staff, URA or NSSF. Do not upload real sensitive documents. Rates and
            deadlines are indicative (FY 2025/26).
          </Disclaimer>
        </div>
      </div>
    </div>
  )
}
