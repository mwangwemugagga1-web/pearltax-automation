import { useEffect, useMemo, useState } from 'react'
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
import { SECTORS } from '../data/services.js'
import { OBLIGATIONS, calendarRows } from '../data/statutory.js'
import { TAX_TYPES } from '../data/taxes.js'
import { createClientUser, useAuth, useUsers } from '../lib/auth.js'
import { cancelBooking, useBookings } from '../lib/training.js'
import {
  FILING_LABELS,
  FILING_TONES,
  MONTHS_SHORT,
  daysUntil,
  fmtDate,
  ugx,
} from '../lib/dates.js'
import {
  intervalLabel,
  isDueForCheck,
  nextCheckAt,
  publishLawUpdate,
  setLawPrefs,
  syncLaws,
  timeAgo,
  timeUntil,
  useLawState,
} from '../lib/lawSync.js'
import {
  UPLOAD_CATEGORIES,
  clientForUser,
  deleteClient,
  markFiled,
  registerClientEntity,
  resetDemo,
  reviewUpload,
  updateClient,
  useDb,
} from '../lib/store.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'pulse' },
  { id: 'clients', label: 'Clients', icon: 'building' },
  { id: 'users', label: 'Live accounts', icon: 'users' },
  { id: 'demo', label: 'Demo accounts', icon: 'lock' },
  { id: 'training', label: 'Training bookings', icon: 'graduation' },
  { id: 'uploads', label: 'Uploads inbox', icon: 'inbox' },
  { id: 'filings', label: 'Filings', icon: 'docCheck' },
  { id: 'laws', label: 'Law library', icon: 'book' },
  { id: 'activity', label: 'Activity log', icon: 'history' },
]

const UPLOAD_TONE = {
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

function initialsOf(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U'
  )
}

function Flash({ tone = 'emerald', children }) {
  if (!children) return null
  if (tone === 'rose')
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15"
      >
        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{children}</span>
      </p>
    )
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/15"
    >
      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

// ---------------------------------------------------------------------------
// Client add / edit form
// ---------------------------------------------------------------------------

const EMPTY_CLIENT = {
  name: '',
  tin: '',
  sector: 'Other',
  fyEndMonth: 5,
  contact: '',
  email: '',
  phone: '',
  obligations: [],
}

function ClientForm({ initial, onSubmit, onCancel, submitLabel = 'Save client' }) {
  const [values, setValues] = useState(() => ({
    ...EMPTY_CLIENT,
    ...(initial || {}),
    obligations: [...((initial && initial.obligations) || [])],
  }))
  const [error, setError] = useState('')

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  const toggleOb = (key) =>
    setValues((v) => ({
      ...v,
      obligations: v.obligations.includes(key)
        ? v.obligations.filter((k) => k !== key)
        : [...v.obligations, key],
    }))

  const submit = (e) => {
    e.preventDefault()
    const name = String(values.name || '').trim()
    if (name.length < 2) {
      setError('Enter the client’s registered name.')
      return
    }
    const email = String(values.email || '').trim()
    if (email && !EMAIL_RE.test(email)) {
      setError('Enter a valid email address, or leave it blank.')
      return
    }
    setError('')
    const res = onSubmit({
      name,
      tin: String(values.tin || '').trim(),
      sector: values.sector || 'Other',
      fyEndMonth: Number(values.fyEndMonth),
      contact: String(values.contact || '').trim(),
      email,
      phone: String(values.phone || '').trim(),
      obligations: values.obligations,
    })
    if (res && res.ok === false) setError(res.error || 'The client could not be saved.')
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Registered name">
          <input
            className={INPUT_CLS}
            value={values.name}
            onChange={set('name')}
            placeholder="e.g. Kigezi Coffee Processors Ltd"
            aria-label="Client name"
          />
        </Field>
        <Field label="TIN" hint="Tax Identification Number (optional at this stage).">
          <input
            className={INPUT_CLS}
            value={values.tin}
            onChange={set('tin')}
            placeholder="e.g. 1009876543"
            aria-label="Client TIN"
          />
        </Field>
        <Field label="Sector">
          <select className={INPUT_CLS} value={values.sector} onChange={set('sector')} aria-label="Client sector">
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Financial year-end (month)">
          <select
            className={INPUT_CLS}
            value={values.fyEndMonth}
            onChange={(e) => setValues((v) => ({ ...v, fyEndMonth: Number(e.target.value) }))}
            aria-label="Financial year-end month"
          >
            {MONTHS_SHORT.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Contact person">
          <input
            className={INPUT_CLS}
            value={values.contact}
            onChange={set('contact')}
            placeholder="e.g. Aisha Namutebi"
            aria-label="Contact person"
          />
        </Field>
        <Field label="Phone">
          <input
            className={INPUT_CLS}
            value={values.phone}
            onChange={set('phone')}
            placeholder="e.g. 0772 000 000"
            aria-label="Client phone"
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Email (used to link a portal login)">
            <input
              className={INPUT_CLS}
              type="email"
              value={values.email}
              onChange={set('email')}
              placeholder="e.g. finance@company.ug"
              aria-label="Client email"
            />
          </Field>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-semibold text-slate-700">
          Registered obligations{' '}
          <span className="font-normal text-slate-400">
            · drives the compliance calendar and filing reminders
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {OBLIGATIONS.map((ob) => {
            const on = values.obligations.includes(ob.key)
            return (
              <button
                key={ob.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleOb(ob.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  on
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
                }`}
              >
                {on ? '✓ ' : ''}
                {ob.short}
              </button>
            )
          })}
        </div>
      </div>

      <Flash tone="rose">{error}</Flash>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          <Icon name="check" className="h-4 w-4" />
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

function OverviewTab({ db, users, law, setTab, trainingCount = 0 }) {
  const rows = useMemo(() => calendarRows(db.clients, db.filings), [db.clients, db.filings])
  const overdue = rows.filter((r) => r.status === 'overdue')
  const pendingUploads = db.uploads.filter((u) => u.status === 'Pending review')
  const liveAccounts = users.filter((u) => u.accountType === 'live')
  const demoAccounts = users.filter((u) => u.accountType === 'demo')
  const returns = db.filings.filter((f) => f.kind === 'return')
  const taxFiled = returns.reduce((s, f) => s + (Number(f.amount) || 0), 0)

  const stats = [
    { icon: 'building', label: 'Clients on record', value: db.clients.length, tone: 'text-emerald-600', tab: 'clients' },
    { icon: 'users', label: 'Live accounts', value: liveAccounts.length, tone: 'text-pine-700', tab: 'users' },
    { icon: 'lock', label: 'Demo accounts (separate)', value: demoAccounts.length, tone: 'text-amber-600', tab: 'demo' },
    { icon: 'graduation', label: 'Training bookings', value: trainingCount, tone: 'text-violet-600', tab: 'training' },
    { icon: 'inbox', label: 'Uploads awaiting review', value: pendingUploads.length, tone: pendingUploads.length ? 'text-amber-600' : 'text-emerald-600', tab: 'uploads' },
    { icon: 'alert', label: 'Overdue obligations', value: overdue.length, tone: overdue.length ? 'text-rose-600' : 'text-emerald-600', tab: 'filings' },
    { icon: 'docCheck', label: 'Returns filed', value: returns.length, tone: 'text-emerald-600', tab: 'filings' },
    { icon: 'book', label: 'Law feed updates applied', value: law.updates.length, tone: 'text-violet-600', tab: 'laws' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setTab(s.tab)}
            className="rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:ring-emerald-500"
          >
            <span className={`inline-flex rounded-xl bg-slate-50 p-2.5 ${s.tone}`}>
              <Icon name={s.icon} className="h-5 w-5" />
            </span>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">{s.value}</p>
            <p className="text-[11px] font-medium leading-tight text-slate-500">{s.label}</p>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="inbox" className="h-4 w-4 text-emerald-600" />
              Client uploads waiting for review
            </h3>
            <button
              type="button"
              onClick={() => setTab('uploads')}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Open inbox →
            </button>
          </div>
          <ul className="divide-y divide-slate-100">
            {pendingUploads.slice(0, 5).map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <span className="rounded-xl bg-amber-50 p-2 text-amber-700">
                  <Icon name={u.dataUrl ? 'file' : 'edit'} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{u.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {(db.clients.find((c) => c.id === u.clientId) || {}).name || 'Client'} ·{' '}
                    {u.category} · {whenLabel(u.uploadedAt)}
                  </p>
                </div>
                <Badge tone="amber">Pending review</Badge>
              </li>
            ))}
            {pendingUploads.length === 0 && (
              <li className="px-5 py-8 text-center text-xs text-slate-500">
                The inbox is clear · every client upload has been reviewed.
              </li>
            )}
          </ul>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="pulse" className="h-4 w-4 text-emerald-600" />
              Quick actions
            </h3>
          </div>
          <div className="space-y-2 p-4">
            {[
              { to: '/onboard', icon: 'plus', label: 'Onboard a client (full engagement)', desc: 'Entity, services & obligations wizard' },
              { to: '/filings', icon: 'docCheck', label: 'Open the filing desk', desc: `${TAX_TYPES.length} tax types · compute & submit returns` },
              { to: '/dashboard', icon: 'briefcase', label: 'Staff practice dashboard', desc: 'Engagement pipeline & client registry' },
              { to: '/payroll', icon: 'wallet', label: 'Run a payroll cycle', desc: 'PAYE, NSSF & payslips' },
              { to: '/tax-laws', icon: 'book', label: 'Public tax law library', desc: 'Auto-updating Uganda tax laws' },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ring-inset ring-slate-200 transition hover:bg-emerald-50 hover:ring-emerald-500"
              >
                <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                  <Icon name={a.icon} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-slate-800">{a.label}</span>
                  <span className="block text-[11px] text-slate-500">{a.desc}</span>
                </span>
                <Icon name="arrowRight" className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="history" className="h-4 w-4 text-emerald-600" />
              Latest activity
            </h3>
            <button
              type="button"
              onClick={() => setTab('activity')}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Full log →
            </button>
          </div>
          <ul className="divide-y divide-slate-100">
            {(db.activity || []).slice(0, 6).map((a) => (
              <li key={a.id} className="px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{a.action}</p>
                  <Badge tone={a.role === 'client' ? 'sky' : 'slate'}>{a.role === 'client' ? 'Client' : 'Staff'}</Badge>
                  <span className="ml-auto text-[11px] text-slate-400">{whenLabel(a.at)}</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{a.detail}</p>
                <p className="text-[11px] text-slate-400">by {a.actor}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="book" className="h-4 w-4 text-emerald-600" />
              Law library auto-update
            </h3>
            <Badge tone={law.autoSync ? 'emerald' : 'slate'}>
              {law.autoSync ? 'Auto-update on' : 'Paused'}
            </Badge>
          </div>
          <div className="space-y-3 px-5 py-4 text-xs text-slate-600">
            <p>
              <span className="font-semibold text-slate-800">{law.acts.length} Acts & regulations</span>{' '}
              tracked · last checked {timeAgo(law.lastCheckedAt)} ·{' '}
              {law.autoSync ? `next check ${timeUntil(nextCheckAt(law))}` : 'automatic checks paused'}
            </p>
            <p>
              Returns filed through the desk carry{' '}
              <span className="font-semibold text-slate-800">{ugx(taxFiled)}</span> of tax in total.
              Rates in the calculators, payroll engine and filing desk follow the law library.
            </p>
            <button
              type="button"
              onClick={() => setTab('laws')}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              <Icon name="server" className="h-3.5 w-3.5" />
              Manage law sync & publish updates
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Clients
// ---------------------------------------------------------------------------

function ClientsTab({ user, db, refresh, users, onAddLogin, onOpenUploads }) {
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [flash, setFlash] = useState('')

  const loginCount = (c) =>
    users.filter(
      (u) =>
        u.role === 'client' &&
        (u.clientId === c.id ||
          (u.clientEmail && c.email && u.clientEmail.toLowerCase() === c.email.toLowerCase())),
    ).length

  const list = db.clients.filter((c) =>
    `${c.name} ${c.tin || ''} ${c.sector || ''} ${c.contact || ''}`.toLowerCase().includes(query.toLowerCase()),
  )

  const editing = editingId ? db.clients.find((c) => c.id === editingId) : null

  const addClient = (values) => {
    if (db.clients.some((c) => c.name.toLowerCase() === values.name.toLowerCase())) {
      return { ok: false, error: 'A client with this name already exists.' }
    }
    const client = registerClientEntity({ ...values, actor: user.name, role: 'admin', source: 'admin' })
    refresh()
    setAdding(false)
    setFlash(
      `“${client.name}” was added to the client registry. Add a portal login for them from the Users & logins tab, or start a full engagement from Onboard.`,
    )
    return { ok: true }
  }

  const saveEdit = (id) => (values) => {
    if (db.clients.some((c) => c.id !== id && c.name.toLowerCase() === values.name.toLowerCase())) {
      return { ok: false, error: 'Another client already uses this name.' }
    }
    updateClient(id, values, user.name)
    refresh()
    setEditingId(null)
    setFlash(`“${values.name}” was updated.`)
    return { ok: true }
  }

  const removeClient = (c) => {
    const ok = window.confirm(
      `Remove “${c.name}” from the registry?\n\nThis also removes their engagements, filings, payroll runs and portal uploads. Portal logins stay but become unlinked.`,
    )
    if (!ok) return
    deleteClient(c.id, user.name)
    refresh()
    setFlash(`“${c.name}” and their records were removed.`)
  }

  return (
    <div className="space-y-5">
      <Flash>{flash}</Flash>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clients, TIN, sector or contact…"
            aria-label="Search clients"
            className="w-full rounded-xl border-0 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/onboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800"
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            Full onboarding wizard
          </Link>
          <button
            type="button"
            onClick={() => {
              setAdding((v) => !v)
              setEditingId(null)
              setFlash('')
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            <Icon name={adding ? 'x' : 'plus'} className="h-3.5 w-3.5" />
            {adding ? 'Close form' : 'Add client'}
          </button>
        </div>
      </div>

      {adding && (
        <Card className="p-5 ring-emerald-500/30">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="plus" className="h-4 w-4 text-emerald-600" />
            Add a client to the registry
          </h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">
            Creates the client record straight away. Portal logins are created from the Users &amp;
            logins tab; engagements from the Onboard wizard.
          </p>
          <ClientForm onSubmit={addClient} onCancel={() => setAdding(false)} submitLabel="Add client" />
        </Card>
      )}

      {editing && (
        <Card className="p-5 ring-emerald-500/30">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="edit" className="h-4 w-4 text-emerald-600" />
            Edit · {editing.name}
          </h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">
            Update the profile or change which obligations appear on the compliance calendar.
          </p>
          <ClientForm
            key={editing.id}
            initial={editing}
            onSubmit={saveEdit(editing.id)}
            onCancel={() => setEditingId(null)}
            submitLabel="Save changes"
          />
        </Card>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[54rem] text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Sector</th>
                <th className="px-4 py-3 font-semibold">Obligations</th>
                <th className="px-4 py-3 font-semibold">Portal access</th>
                <th className="px-4 py-3 font-semibold">Uploads</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((c) => {
                const logins = loginCount(c)
                const mine = db.uploads.filter((u) => u.clientId === c.id)
                const pending = mine.filter((u) => u.status === 'Pending review').length
                return (
                  <tr key={c.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] text-slate-500">
                        TIN {c.tin || 'Not set'} · FY-end {MONTHS_SHORT[c.fyEndMonth ?? 5]}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {c.contact || 'No contact'} {c.email ? `· ${c.email}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{c.sector || 'Not set'}</td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-[15rem] flex-wrap gap-1">
                        {(c.obligations || []).map((k) => {
                          const ob = OBLIGATIONS.find((o) => o.key === k)
                          return (
                            <span
                              key={k}
                              className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20"
                            >
                              {ob ? ob.short : k}
                            </span>
                          )
                        })}
                        {(c.obligations || []).length === 0 && (
                          <span className="text-[11px] text-slate-400">None registered</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {logins > 0 ? (
                        <Badge tone="emerald">
                          <Icon name="user" className="h-3 w-3" />
                          {logins} login{logins === 1 ? '' : 's'}
                        </Badge>
                      ) : (
                        <Badge tone="slate">No login</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onOpenUploads(c.id)}
                        className="text-xs font-semibold text-slate-600 hover:text-emerald-800 hover:underline"
                      >
                        {mine.length} file{mine.length === 1 ? '' : 's'}
                        {pending > 0 ? ` · ${pending} pending` : ''}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(c.id)
                            setAdding(false)
                            setFlash('')
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          <Icon name="edit" className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAddLogin({
                              clientId: c.id,
                              name: c.contact || '',
                              email: c.email || '',
                              phone: c.phone || '',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          <Icon name="user" className="h-3 w-3" />
                          {logins > 0 ? 'New login' : 'Add login'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeClient(c)}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Icon name="trash" className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                    {db.clients.length === 0
                      ? 'No clients yet. Add a client or onboard one to get started.'
                      : 'No clients match your search.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Users & logins
// ---------------------------------------------------------------------------

const EMPTY_LOGIN = { clientId: '', name: '', email: '', phone: '', password: '' }

function UsersTab({ user, db, users, preset, onPresetUsed }) {
  const [form, setForm] = useState(EMPTY_LOGIN)
  const [errors, setErrors] = useState({})
  const [flash, setFlash] = useState('')
  const [showForm, setShowForm] = useState(false)
  const liveUsers = users.filter((u) => u.accountType === 'live')

  useEffect(() => {
    if (!preset) return
    setForm({
      clientId: preset.clientId || '',
      name: preset.name || '',
      email: preset.email || '',
      phone: preset.phone || '',
      password: '',
    })
    setErrors({})
    setFlash('')
    setShowForm(true)
  }, [preset])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const generatePassword = () =>
    setForm((f) => ({ ...f, password: 'Client@' + Math.floor(1000 + Math.random() * 9000) }))

  const submit = (e) => {
    e.preventDefault()
    setFlash('')
    const res = createClientUser({ ...form, actor: user.name })
    if (!res.ok) {
      setErrors(res.errors || {})
      return
    }
    setErrors({})
    const client = db.clients.find((c) => c.id === form.clientId)
    setFlash(
      `Portal login created for ${res.user.name} (${res.user.email}) · ${client ? client.name : 'client'}. Share the temporary password securely; their first sign-in needs a one-time code.`,
    )
    setForm(EMPTY_LOGIN)
    setShowForm(false)
    if (onPresetUsed) onPresetUsed()
  }

  return (
    <div className="space-y-5">
      <Flash>{flash}</Flash>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="users" className="h-4 w-4 text-emerald-600" />
            Live accounts ({liveUsers.length})
          </h3>
          <p className="mt-0.5 max-w-2xl text-xs text-slate-500">
            Live accounts are real sign ups and client portal logins created by PearlTax staff. They
            are stored separately from the {users.length - liveUsers.length} demo accounts, which live in
            their own tab. Staff accounts open the admin backend; client logins see only their own
            portal, uploads, deadlines and returns.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v)
            setErrors({})
            setFlash('')
            if (onPresetUsed) onPresetUsed()
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
        >
          <Icon name={showForm ? 'x' : 'plus'} className="h-3.5 w-3.5" />
          {showForm ? 'Close form' : 'Create client login'}
        </button>
      </div>

      {showForm && (
        <Card className="p-5 ring-emerald-500/30">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="user" className="h-4 w-4 text-emerald-600" />
            Create a client portal login
          </h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">
            The login is linked to the client record you choose, so the client immediately sees their
            uploads, deadlines and returns.
          </p>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Client record">
                <select
                  className={INPUT_CLS}
                  value={form.clientId}
                  onChange={set('clientId')}
                  aria-label="Client record"
                >
                  <option value="">Select a client…</option>
                  {db.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.clientId && <span className="mt-1 block text-xs text-rose-600">{errors.clientId}</span>}
              </Field>
              <Field label="Contact’s full name">
                <input className={INPUT_CLS} value={form.name} onChange={set('name')} placeholder="e.g. Aisha Namutebi" aria-label="Login full name" />
                {errors.name && <span className="mt-1 block text-xs text-rose-600">{errors.name}</span>}
              </Field>
              <Field label="Email address">
                <input className={INPUT_CLS} type="email" value={form.email} onChange={set('email')} placeholder="e.g. finance@company.ug" aria-label="Login email" />
                {errors.email && <span className="mt-1 block text-xs text-rose-600">{errors.email}</span>}
              </Field>
              <Field label="Phone number">
                <input className={INPUT_CLS} type="tel" value={form.phone} onChange={set('phone')} placeholder="e.g. 0708 531 725" aria-label="Login phone" />
                {errors.phone && <span className="mt-1 block text-xs text-rose-600">{errors.phone}</span>}
              </Field>
              <div className="sm:col-span-2">
                <Field
                  label="Temporary password"
                  hint="At least 8 characters with a letter and a number. Share it with the client securely · they can change it later."
                >
                  <div className="flex gap-2">
                    <input className={INPUT_CLS} value={form.password} onChange={set('password')} placeholder="e.g. Client@2026" aria-label="Temporary password" />
                    <button
                      type="button"
                      onClick={generatePassword}
                      className="shrink-0 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      Generate
                    </button>
                  </div>
                  {errors.password && <span className="mt-1 block text-xs text-rose-600">{errors.password}</span>}
                </Field>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                <Icon name="user" className="h-4 w-4" />
                Create login
              </button>
              <span className="text-[11px] text-slate-400">
                Demo auth · the account lives in this browser only.
              </span>
            </div>
          </form>
        </Card>
      )}

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Account</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Linked client</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Last sign-in</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {liveUsers.map((u) => {
                const linked = u.role === 'client' ? clientForUser(u) : null
                return (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white">
                          {initialsOf(u.name)}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {u.name}
                            {u.id === user.id && <span className="ml-1.5 text-[10px] font-semibold text-emerald-700">(you)</span>}
                          </p>
                          <p className="text-[11px] text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={u.role === 'admin' ? 'emerald' : 'sky'}>
                        {u.role === 'admin' ? 'Staff / admin' : 'Client'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {u.role === 'admin' ? (
                        <span className="text-slate-400">Not set</span>
                      ) : linked ? (
                        linked.name
                      ) : (
                        <span className="font-semibold text-amber-700">
                          {u.companyName || 'Unlinked'} (no client record)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{u.phone || 'Not set'}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {u.lastLoginAt ? whenLabel(u.lastLoginAt) : 'Never'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Demo accounts (kept separate from live accounts)
// ---------------------------------------------------------------------------

function DemoAccountsTab({ users, currentUserId }) {
  const demoUsers = users.filter((u) => u.accountType === 'demo')
  return (
    <div className="space-y-5">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Icon name="lock" className="h-4 w-4 text-amber-600" />
          Demo accounts ({demoUsers.length})
        </h3>
        <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-slate-500">
          These are the seeded accounts built into PearlTax for exploring the app. They are stored
          separately from live accounts, so nothing a visitor signs up for or a staff member creates
          ever appears in this list.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {demoUsers.map((u) => {
          const linked = u.role === 'client' ? clientForUser(u) : null
          return (
            <Card key={u.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-100 text-xs font-extrabold text-gold-800">
                    {initialsOf(u.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {u.name}
                      {u.id === currentUserId && (
                        <span className="ml-1.5 text-[10px] font-semibold text-amber-700">(you)</span>
                      )}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{u.email}</p>
                  </div>
                </div>
                <Badge tone="amber">Demo</Badge>
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Role</span>
                  <span className="font-semibold text-slate-800">
                    {u.role === 'admin' ? 'Staff / admin' : 'Client portal'}
                  </span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Linked client</span>
                  <span className="truncate text-right font-semibold text-slate-800">
                    {u.role === 'admin' ? 'Not applicable' : linked ? linked.name : u.companyName || 'Unlinked'}
                  </span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Phone</span>
                  <span className="font-semibold text-slate-800">{u.phone || 'Not set'}</span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Last sign in</span>
                  <span className="font-semibold text-slate-800">
                    {u.lastLoginAt ? whenLabel(u.lastLoginAt) : 'Never'}
                  </span>
                </p>
              </div>
              <p className="mt-4 rounded-xl bg-gold-50 px-3 py-2 text-[11px] leading-relaxed text-gold-900 ring-1 ring-inset ring-gold-600/15">
                Demo credentials are shown on the sign in page under Demo account. They always work,
                even after live accounts are added.
              </p>
            </Card>
          )
        })}
      </div>

      <Card className="p-5">
        <h4 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <Icon name="shield" className="h-4 w-4 text-emerald-600" />
          How live and demo accounts are kept apart
        </h4>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-inset ring-emerald-600/15">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Live accounts</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Stored in their own browser store. Includes accounts created from the Create account
              tab and client portal logins created by staff. Listed under the Live accounts tab.
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50/70 p-4 ring-1 ring-inset ring-amber-600/20">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-800">Demo accounts</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              The three seeded logins: one staff account and two client accounts. Kept in their own
              store and listed only here under Demo accounts.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Training bookings
// ---------------------------------------------------------------------------

function TrainingTab({ bookings, refreshBookings }) {
  const [flash, setFlash] = useState('')
  const paid = bookings.filter((b) => Number(b.feeUGX) > 0)
  const free = bookings.filter((b) => !(Number(b.feeUGX) > 0))
  const expected = bookings.reduce((s, b) => s + (Number(b.feeUGX) || 0), 0)

  const cancel = (b) => {
    if (!window.confirm(`Cancel booking ${b.ref} for ${b.name}?`)) return
    cancelBooking(b.id)
    refreshBookings()
    setFlash(`Booking ${b.ref} for ${b.name} was cancelled and removed from the register.`)
  }

  const stats = [
    ['Total bookings', bookings.length, 'graduation'],
    ['Free session seats', free.length, 'check'],
    ['Paid seats reserved', paid.length, 'ticket'],
    ['Expected fees', ugx(expected), 'receipt'],
  ]

  return (
    <div className="space-y-5">
      {flash && <Flash>{flash}</Flash>}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="graduation" className="h-4 w-4 text-emerald-600" />
            Training bookings ({bookings.length})
          </h3>
          <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-slate-500">
            Every seat booked from the Training page, newest first. Confirm paid seats once payment
            is received and cancel a booking if an attendee cannot make it.
          </p>
        </div>
        <Link
          to="/training"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-800"
        >
          Open training page
          <Icon name="external" className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, icon]) => (
          <Card key={label} className="p-4">
            <div className="flex items-center gap-2 text-slate-400">
              <Icon name={icon} className="h-4 w-4" />
              <p className="text-[11px] font-semibold uppercase tracking-wide">{label}</p>
            </div>
            <p className="mt-1.5 text-xl font-extrabold tabular-nums text-slate-900">{value}</p>
          </Card>
        ))}
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon="graduation"
          title="No training bookings yet"
          sub="When someone books a seat from the Training page, the booking reference, session and contact details will appear here."
        >
          <Link
            to="/training"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            View training sessions
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[62rem] text-sm">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Session</th>
                  <th className="px-4 py-3 font-semibold">Attendee</th>
                  <th className="px-4 py-3 font-semibold">Fee</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Booked</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold text-slate-900">{b.ref}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        {b.source === 'admin' ? 'Admin entry' : 'Website'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[15rem] text-xs font-bold text-slate-900">{b.sessionTitle}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {fmtDate(b.dateISO)} · {b.time}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {b.mode} · {b.venue}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-900">{b.name}</p>
                      <p className="text-[11px] text-slate-500">{b.email}</p>
                      <p className="text-[11px] text-slate-500">{b.phone}</p>
                      {b.company && <p className="text-[11px] text-slate-400">{b.company}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-slate-800">
                      {Number(b.feeUGX) > 0 ? ugx(b.feeUGX) : 'Free'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={Number(b.feeUGX) > 0 ? 'amber' : 'emerald'}>{b.status}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-500">
                      {whenLabel(b.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => cancel(b)}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                        aria-label={`Cancel booking ${b.ref}`}
                      >
                        <Icon name="x" className="h-3 w-3" />
                        Cancel
                      </button>
                      {b.notes && (
                        <p className="mt-1.5 max-w-[11rem] whitespace-normal text-left text-[11px] leading-snug text-slate-500">
                          Note: {b.notes}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Uploads inbox
// ---------------------------------------------------------------------------

function UploadsTab({ user, db, refresh, clientFilter = null }) {
  const [filter, setFilter] = useState('All')
  const [clientOnly, setClientOnly] = useState(clientFilter || null)
  const [notes, setNotes] = useState({})
  const [flash, setFlash] = useState('')

  const all = useMemo(
    () => [...db.uploads].sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || '')),
    [db.uploads],
  )
  const scoped = clientOnly ? all.filter((u) => u.clientId === clientOnly) : all
  const counts = {
    All: scoped.length,
    'Pending review': scoped.filter((u) => u.status === 'Pending review').length,
    Accepted: scoped.filter((u) => u.status === 'Accepted').length,
    'Needs attention': scoped.filter((u) => u.status === 'Needs attention').length,
  }
  const list = scoped.filter((u) => filter === 'All' || u.status === filter)
  const clientOnlyName = clientOnly
    ? (db.clients.find((c) => c.id === clientOnly) || {}).name || 'selected client'
    : ''
  const noteFor = (u) => (notes[u.id] !== undefined ? notes[u.id] : u.reviewNote || '')

  const review = (u, status) => {
    let note = noteFor(u).trim()
    if (status === 'Needs attention' && !note) {
      note = 'Please check this and upload the missing or corrected information.'
    }
    reviewUpload(u.id, { status, note, reviewer: user.name })
    setNotes((n) => ({ ...n, [u.id]: note }))
    refresh()
    setFlash(
      status === 'Accepted'
        ? `“${u.name}” accepted · the client can see your review note.`
        : `“${u.name}” marked as needing attention · the client will see your review note.`,
    )
  }

  return (
    <div className="space-y-5">
      {flash && <Flash>{flash}</Flash>}

      {clientOnly && (
        <p className="flex flex-wrap items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-2.5 text-xs font-medium text-sky-800 ring-1 ring-inset ring-sky-600/15">
          <Icon name="building" className="h-4 w-4 shrink-0" />
          Showing uploads for {clientOnlyName} only.
          <button
            type="button"
            onClick={() => setClientOnly(null)}
            className="font-bold underline underline-offset-2 hover:text-sky-950"
          >
            Show all clients
          </button>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="inbox" className="h-4 w-4 text-emerald-600" />
            Client uploads inbox
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Everything clients send from their portal · sales reports, bank statements, payroll
            registers, notices and notes. Accept it or raise a query; the client sees your note.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending review', 'Accepted', 'Needs attention'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                filter === s
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
              }`}
            >
              {s === 'Needs attention' ? 'Queried' : s === 'Pending review' ? 'Pending' : s} ({counts[s]})
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {list.map((u) => {
          const clientName = (db.clients.find((c) => c.id === u.clientId) || {}).name || 'Unknown client'
          return (
            <Card key={u.id} className="overflow-hidden">
              <div className="flex flex-wrap items-start gap-3 border-b border-slate-100 px-5 py-4">
                <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                  <Icon name={u.dataUrl ? 'file' : 'edit'} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="break-all text-sm font-bold text-slate-900">{u.name}</h4>
                    <Badge tone={UPLOAD_TONE[u.status] || 'slate'}>{u.status}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-800">{clientName}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {u.category} · {u.dataUrl ? fmtSize(u.size) : 'Written note'} · sent by{' '}
                    {u.uploadedBy || 'Client'}
                    {u.uploadedByEmail ? ` (${u.uploadedByEmail})` : ''} · {whenLabel(u.uploadedAt)}
                  </p>
                </div>
                {u.dataUrl ? (
                  <a
                    href={u.dataUrl}
                    download={u.name}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-slate-700"
                  >
                    <Icon name="download" className="h-3.5 w-3.5" />
                    Download file
                  </a>
                ) : (
                  <Badge tone="slate">Text only</Badge>
                )}
              </div>

              <div className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_1.1fr]">
                <div className="space-y-2 text-xs leading-relaxed">
                  {u.note ? (
                    <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-slate-700">
                      <span className="font-bold">Client’s note: </span>
                      {u.note}
                    </p>
                  ) : (
                    <p className="text-slate-400">The client did not add a note.</p>
                  )}
                  {u.reviewedAt && (
                    <p className="text-[11px] text-slate-500">
                      Last reviewed by {u.reviewedBy || 'Admin'} · {whenLabel(u.reviewedAt)}
                    </p>
                  )}
                  {u.stripped && (
                    <p className="text-[11px] font-medium text-amber-700">
                      The embedded file was dropped because browser storage was full.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Review note to the client
                    </span>
                    <textarea
                      rows={2}
                      className={INPUT_CLS}
                      value={noteFor(u)}
                      onChange={(e) => setNotes((n) => ({ ...n, [u.id]: e.target.value }))}
                      placeholder="e.g. Received · reconciled to the November VAT return."
                      aria-label={`Review note for ${u.name}`}
                    />
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => review(u, 'Accepted')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-800"
                    >
                      <Icon name="check" className="h-3.5 w-3.5" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => review(u, 'Needs attention')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-2 text-[11px] font-bold text-amber-800 transition hover:bg-amber-100"
                    >
                      <Icon name="alert" className="h-3.5 w-3.5" />
                      Needs attention
                    </button>
                    {u.status !== 'Pending review' && (
                      <button
                        type="button"
                        onClick={() => review(u, 'Pending review')}
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-bold text-slate-500 transition hover:bg-slate-100"
                      >
                        Re-open
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )
        })}

        {list.length === 0 && (
          <EmptyState
            icon="inbox"
            title={all.length === 0 ? 'No client uploads yet' : 'Nothing with this status'}
            sub={
              all.length === 0
                ? 'When a client sends documents or notes from their portal, they land here for review.'
                : 'Try a different filter to see other uploads.'
            }
          />
        )}
      </div>

      <p className="text-[11px] text-slate-400">
        Upload categories clients can choose: {UPLOAD_CATEGORIES.join(' · ')}.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Filings oversight
// ---------------------------------------------------------------------------

function FilingsTab({ user, db, refresh }) {
  const [clientFilter, setClientFilter] = useState('All')
  const [taxFilter, setTaxFilter] = useState('All')
  const [flash, setFlash] = useState('')

  const rows = useMemo(() => calendarRows(db.clients, db.filings), [db.clients, db.filings])
  const overdue = rows.filter((r) => r.status === 'overdue')
  const dueSoon = rows.filter((r) => r.status === 'due-soon')

  const returns = db.filings
    .filter((f) => f.kind === 'return')
    .filter((f) => clientFilter === 'All' || f.clientId === clientFilter)
    .filter((f) => taxFilter === 'All' || f.taxKey === taxFilter)
    .sort((a, b) => (b.filedAt || '').localeCompare(a.filedAt || ''))

  const allReturns = db.filings.filter((f) => f.kind === 'return')
  const total = allReturns.reduce((s, f) => s + (Number(f.amount) || 0), 0)
  const taxesUsed = [...new Set(allReturns.map((f) => f.taxKey))]

  const fileNow = (r) => {
    markFiled(r.client.id, r.ob.key, r.periodLabel, r.dueISO, user.name)
    refresh()
    setFlash(`${r.ob.label} for ${r.client.name} (${r.periodLabel}) marked as filed.`)
  }

  return (
    <div className="space-y-6">
      {flash && <Flash>{flash}</Flash>}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="docCheck" className="h-4 w-4 text-emerald-600" />
            Filing oversight
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {allReturns.length} return{allReturns.length === 1 ? '' : 's'} filed across{' '}
            {taxesUsed.length || 0} of {TAX_TYPES.length} tax types · {ugx(total)} of tax on record.
          </p>
        </div>
        <Link
          to="/filings"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
        >
          <Icon name="receipt" className="h-3.5 w-3.5" />
          Open the filing desk
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="alert" className="h-4 w-4 text-rose-600" />
              Overdue &amp; due soon
            </h4>
            <Badge tone={overdue.length ? 'rose' : 'emerald'}>
              {overdue.length} overdue · {dueSoon.length} due soon
            </Badge>
          </div>
          <ul className="max-h-[28rem] divide-y divide-slate-100 overflow-y-auto">
            {[...overdue, ...dueSoon].slice(0, 14).map((r, i) => (
              <li key={`${r.client.id}-${r.ob.key}-${r.periodLabel}-${i}`} className="flex flex-wrap items-center gap-2 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {r.ob.label} <span className="font-normal text-slate-500">· {r.client.name}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {r.periodLabel} · due {fmtDate(r.dueISO)}{' '}
                    {daysUntil(r.dueISO) < 0
                      ? `(${Math.abs(daysUntil(r.dueISO))} day${Math.abs(daysUntil(r.dueISO)) === 1 ? '' : 's'} late)`
                      : ''}
                  </p>
                </div>
                <Badge tone={FILING_TONES[r.status]}>{FILING_LABELS[r.status]}</Badge>
                <button
                  type="button"
                  onClick={() => fileNow(r)}
                  className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20 transition hover:bg-emerald-100"
                >
                  Mark filed
                </button>
              </li>
            ))}
            {overdue.length + dueSoon.length === 0 && (
              <li className="px-5 py-10 text-center text-xs text-slate-500">
                Nothing overdue and nothing due in the next 7 days. Use the filing desk to submit a
                return · it marks the period filed automatically.
              </li>
            )}
          </ul>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Icon name="receipt" className="h-4 w-4 text-emerald-600" />
              Filed returns
            </h4>
            <div className="flex flex-wrap gap-2">
              <select
                className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 outline-none focus:ring-2 focus:ring-emerald-600"
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
                aria-label="Filter filings by client"
              >
                <option value="All">All clients</option>
                {db.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 outline-none focus:ring-2 focus:ring-emerald-600"
                value={taxFilter}
                onChange={(e) => setTaxFilter(e.target.value)}
                aria-label="Filter filings by tax"
              >
                <option value="All">All taxes</option>
                {TAX_TYPES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Tax / period</th>
                  <th className="px-4 py-2.5 font-semibold">Client</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Amount</th>
                  <th className="px-4 py-2.5 font-semibold">Acknowledgement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {returns.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-900">{f.taxName || f.taxKey}</p>
                      <p className="text-[11px] text-slate-500">{f.periodLabel}</p>
                      <p className="text-[10px] text-slate-400">
                        {fmtDate((f.filedAt || '').slice(0, 10))} · {f.filedBy || 'Not set'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {(db.clients.find((c) => c.id === f.clientId) || {}).name || 'Not set'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold tabular-nums text-slate-900">
                      {ugx(f.amount || 0)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[10px] font-bold text-emerald-800">
                      {f.reference}
                    </td>
                  </tr>
                ))}
                {returns.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-xs text-slate-400">
                      No returns filed yet with these filters. Open the filing desk to compute and
                      submit a return.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Law library controls
// ---------------------------------------------------------------------------

const INTERVALS = [15, 30, 60, 180, 360, 720, 1440]

function LawsTab({ user }) {
  const law = useLawState()
  const [prefs, setPrefs] = useState({ autoSync: law.autoSync, intervalMin: law.intervalMin, feedUrl: law.feedUrl })
  const [prefsFlash, setPrefsFlash] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [syncFlash, setSyncFlash] = useState('')
  const [pub, setPub] = useState({ title: '', summary: '', severity: 'major', note: '', version: '', actIds: [] })
  const [pubMsg, setPubMsg] = useState(null)

  useEffect(() => {
    setPrefs({ autoSync: law.autoSync, intervalMin: law.intervalMin, feedUrl: law.feedUrl })
  }, [law.autoSync, law.intervalMin, law.feedUrl])

  const savePrefs = (e) => {
    e.preventDefault()
    setLawPrefs(prefs)
    setPrefsFlash(
      `Settings saved · automatic updates are ${prefs.autoSync ? `on (${intervalLabel(Number(prefs.intervalMin) || 60)})` : 'paused'}.`,
    )
  }

  const runSync = async () => {
    if (syncing) return
    setSyncing(true)
    setSyncFlash('')
    try {
      const res = await syncLaws('manual')
      setSyncFlash(res.message)
    } catch {
      setSyncFlash('The sync could not complete. Please try again.')
    } finally {
      setSyncing(false)
    }
  }

  const toggleAct = (id) =>
    setPub((p) => ({
      ...p,
      actIds: p.actIds.includes(id) ? p.actIds.filter((x) => x !== id) : [...p.actIds, id],
    }))

  const publish = (e) => {
    e.preventDefault()
    const res = publishLawUpdate({ ...pub, publisher: user.name })
    if (!res.ok) {
      setPubMsg({ tone: 'rose', text: res.error })
      return
    }
    setPubMsg({
      tone: 'emerald',
      text: `Published “${res.update.title}” · ${pub.actIds.length} Act${pub.actIds.length === 1 ? '' : 's'} re-versioned and the change is live in the public library.`,
    })
    setPub({ title: '', summary: '', severity: 'major', note: '', version: '', actIds: [] })
  }

  const due = isDueForCheck(law)

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        {/* Auto-sync controls */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Icon name="refresh" className="h-4 w-4 text-emerald-600" />
              Automatic law updates
            </h3>
            <Badge tone={law.autoSync ? 'emerald' : 'slate'}>
              <span className={`h-1.5 w-1.5 rounded-full ${law.autoSync ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
              {law.autoSync ? 'On' : 'Paused'}
            </Badge>
          </div>
          <div className="space-y-4 px-5 py-5">
            <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              {[
                ['Last checked', timeAgo(law.lastCheckedAt)],
                ['Next check', law.autoSync ? timeUntil(nextCheckAt(law)) : 'Paused'],
                ['Last update', timeAgo(law.lastSyncAt)],
                ['Acts tracked', String(law.acts.length)],
                ['Updates applied', String(law.updates.length)],
                ['Source', law.lastSource],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k}</dt>
                  <dd className="mt-0.5 truncate font-bold capitalize text-slate-800">{v}</dd>
                </div>
              ))}
            </dl>
            {due && law.autoSync && (
              <p className="rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                A check is due now · the background sync loop runs it within seconds, or press “Sync
                now”.
              </p>
            )}

            <form onSubmit={savePrefs} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Automatic updates">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.autoSync}
                    onClick={() => setPrefs((p) => ({ ...p, autoSync: !p.autoSync }))}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold ring-1 ring-inset transition ${
                      prefs.autoSync
                        ? 'bg-emerald-50 text-emerald-800 ring-emerald-600/30'
                        : 'bg-slate-50 text-slate-600 ring-slate-300'
                    }`}
                  >
                    {prefs.autoSync ? 'Checking the feed automatically' : 'Paused · manual checks only'}
                    <span
                      className={`relative h-5 w-9 rounded-full transition ${prefs.autoSync ? 'bg-emerald-600' : 'bg-slate-300'}`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                          prefs.autoSync ? 'left-[1.125rem]' : 'left-0.5'
                        }`}
                      />
                    </span>
                  </button>
                </Field>
                <Field label="Check for updates">
                  <select
                    className={INPUT_CLS}
                    value={prefs.intervalMin}
                    onChange={(e) => setPrefs((p) => ({ ...p, intervalMin: Number(e.target.value) }))}
                    aria-label="Automatic update interval"
                  >
                    {[...new Set([...INTERVALS, Number(law.intervalMin) || 60])]
                      .sort((a, b) => a - b)
                      .map((m) => (
                        <option key={m} value={m}>
                          {intervalLabel(m)}
                        </option>
                      ))}
                  </select>
                </Field>
              </div>
              <Field
                label="Remote feed URL (optional)"
                hint="An HTTPS JSON feed shaped { updates: [{ id, title, summary, publishedAt, severity, changes: [{ actId, version, note }] }] }. CORS must allow browser requests. Leave blank to use the bundled PearlTax law feed; if the remote feed is unreachable the bundled feed is used instead."
              >
                <input
                  className={INPUT_CLS}
                  type="url"
                  value={prefs.feedUrl}
                  onChange={(e) => setPrefs((p) => ({ ...p, feedUrl: e.target.value }))}
                  placeholder="https://example.org/pearltax-law-feed.json"
                  aria-label="Remote law feed URL"
                />
              </Field>
              {prefsFlash && <Flash>{prefsFlash}</Flash>}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  <Icon name="check" className="h-4 w-4" />
                  Save settings
                </button>
                <button
                  type="button"
                  onClick={runSync}
                  disabled={syncing}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800 disabled:opacity-60"
                >
                  <Icon name="refresh" className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Checking feed…' : 'Sync now'}
                </button>
                <Link to="/tax-laws" className="text-xs font-bold text-emerald-700 hover:underline">
                  Open public library →
                </Link>
              </div>
              {syncFlash && <Flash>{syncFlash}</Flash>}
            </form>
          </div>
        </Card>

        {/* Publish update */}
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Icon name="edit" className="h-4 w-4 text-emerald-600" />
              Publish a law update
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Use this when the Gazette, a Finance Act or URA guidance changes a rule. Selected Acts
              get a new version and revision note; the update appears in the public library and
              changelog immediately.
            </p>
          </div>
          <form onSubmit={publish} className="space-y-4 px-5 py-5" noValidate>
            <Field label="Headline">
              <input
                className={INPUT_CLS}
                value={pub.title}
                onChange={(e) => setPub((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Finance Act (Amendment) · PAYE band adjustment"
                aria-label="Update headline"
              />
            </Field>
            <Field label="What changed? (shown in the public changelog)">
              <textarea
                rows={2}
                className={INPUT_CLS}
                value={pub.summary}
                onChange={(e) => setPub((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Short plain-English summary for clients and staff."
                aria-label="Update summary"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Severity">
                <select
                  className={INPUT_CLS}
                  value={pub.severity}
                  onChange={(e) => setPub((p) => ({ ...p, severity: e.target.value }))}
                  aria-label="Update severity"
                >
                  <option value="major">Major · rate or rule change</option>
                  <option value="minor">Minor · clarification</option>
                </select>
              </Field>
              <Field label="New version label (optional)">
                <input
                  className={INPUT_CLS}
                  value={pub.version}
                  onChange={(e) => setPub((p) => ({ ...p, version: e.target.value }))}
                  placeholder="e.g. Rev. Jan 2027"
                  aria-label="New version label"
                />
              </Field>
              <Field label="Revision note (optional)">
                <input
                  className={INPUT_CLS}
                  value={pub.note}
                  onChange={(e) => setPub((p) => ({ ...p, note: e.target.value }))}
                  placeholder="e.g. PAYE band updated"
                  aria-label="Revision note"
                />
              </Field>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-700">
                Acts &amp; regulations affected <span className="font-normal text-slate-400">(select at least one)</span>
              </p>
              <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto rounded-xl bg-slate-50 p-3 ring-1 ring-inset ring-slate-200">
                {law.acts.map((a) => {
                  const on = pub.actIds.includes(a.id)
                  return (
                    <button
                      key={a.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleAct(a.id)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                        on
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
                      }`}
                    >
                      {on ? '✓ ' : ''}
                      {a.short || a.title}
                    </button>
                  )
                })}
              </div>
            </div>
            {pubMsg && <Flash tone={pubMsg.tone}>{pubMsg.text}</Flash>}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                <Icon name="upload" className="h-4 w-4" />
                Publish update
              </button>
              <span className="text-[11px] text-slate-400">
                Demo governance · in production publishing would go through review and sign-off.
              </span>
            </div>
          </form>
        </Card>
      </div>

      <div className="space-y-6">
        {/* Sync log */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Icon name="history" className="h-4 w-4 text-emerald-600" />
              Sync log
            </h3>
            <Badge tone="slate">{law.syncLog.length} entries</Badge>
          </div>
          <ul className="max-h-[24rem] divide-y divide-slate-100 overflow-y-auto">
            {law.syncLog.map((l) => (
              <li key={l.id} className="px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={l.status === 'updated' ? 'emerald' : l.status === 'published' ? 'violet' : 'slate'}>
                    {l.status === 'up-to-date' ? 'Up to date' : l.status === 'updated' ? `Updated +${l.applied}` : 'Published'}
                  </Badge>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {l.trigger === 'auto' ? 'Automatic' : l.trigger === 'manual' ? 'Manual sync' : 'Admin publish'}
                  </span>
                  <span className="ml-auto text-[11px] text-slate-400">{timeAgo(l.at)}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{l.message}</p>
                {l.warning && <p className="mt-1 text-[11px] text-amber-700">{l.warning}</p>}
                {l.source && <p className="mt-0.5 text-[10px] text-slate-400">Source: {l.source}</p>}
              </li>
            ))}
          </ul>
        </Card>

        {/* Acts versions */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Icon name="book" className="h-4 w-4 text-emerald-600" />
              Library versions
            </h3>
            <Badge tone="emerald">{law.acts.length} Acts</Badge>
          </div>
          <ul className="max-h-[24rem] divide-y divide-slate-100 overflow-y-auto">
            {law.acts.map((a) => (
              <li key={a.id} className="flex items-start gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {a.cap} · {a.category}
                    {a.lastRevisionNote ? ` · ${a.lastRevisionNote}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <Badge tone="emerald">{a.version}</Badge>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {a.revisedAt ? timeAgo(a.revisedAt) : 'Seed snapshot'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Disclaimer>
          Law sync is a client-side demonstration: the “feed” ships with the app (plus an optional
          remote JSON URL) and updates are stored in this browser. In production a server-side job
          would ingest the Uganda Gazette and URA publications, with review and sign-off. Summaries
          are indicative (FY 2025/26) and not the gazetted text of any Act.
        </Disclaimer>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Activity log
// ---------------------------------------------------------------------------

function ActivityTab({ db }) {
  const [roleFilter, setRoleFilter] = useState('All')
  const list = (db.activity || []).filter((a) => roleFilter === 'All' || a.role === roleFilter)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon name="history" className="h-4 w-4 text-emerald-600" />
            Activity &amp; audit trail
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Every client add, upload, review, filing and removal recorded in this browser.
          </p>
        </div>
        <div className="flex gap-1.5">
          {['All', 'admin', 'client'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              aria-pressed={roleFilter === r}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                roleFilter === r
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
              }`}
            >
              {r === 'All' ? 'All' : r === 'admin' ? 'Staff' : 'Clients'}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {list.map((a) => (
            <li key={a.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5">
              <span className={`mt-0.5 rounded-xl p-2 ${a.role === 'client' ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'}`}>
                <Icon name={a.role === 'client' ? 'user' : 'shield'} className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{a.action}</p>
                  <Badge tone={a.role === 'client' ? 'sky' : 'slate'}>{a.role === 'client' ? 'Client' : 'Staff'}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{a.detail}</p>
                <p className="text-[11px] text-slate-400">by {a.actor}</p>
              </div>
              <span className="whitespace-nowrap text-[11px] text-slate-400">{whenLabel(a.at)}</span>
            </li>
          ))}
          {list.length === 0 && (
            <li className="px-5 py-12 text-center text-sm text-slate-400">No activity recorded yet.</li>
          )}
        </ul>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Admin backend shell
// ---------------------------------------------------------------------------

export default function Admin() {
  const user = useAuth()
  const { db, refresh } = useDb()
  const users = useUsers()
  const { bookings, refresh: refreshBookings } = useBookings()
  const law = useLawState()
  const [tab, setTab] = useState('overview')
  const [loginPreset, setLoginPreset] = useState(null)
  const [uploadClientId, setUploadClientId] = useState(null)

  if (!user) return null

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon="user"
          title="Staff access only"
          sub="The admin backend is for PearlTax staff accounts. Your client portal is the place to upload documents, follow deadlines and file returns."
        >
          <Link
            to="/portal"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Icon name="arrowRight" className="h-4 w-4" />
            Go to my client portal
          </Link>
        </EmptyState>
      </div>
    )
  }

  const pendingUploads = db.uploads.filter((u) => u.status === 'Pending review').length

  const counts = {
    clients: db.clients.length,
    uploads: pendingUploads,
    live: users.filter((u) => u.accountType === 'live').length,
    training: bookings.length,
  }

  const reset = () => {
    if (!window.confirm('Restore the original demo data? Client uploads, returns and edits will be lost.')) return
    resetDemo()
    window.location.reload()
  }

  const openUploadsFor = (clientId) => {
    setUploadClientId(clientId)
    setTab('uploads')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle
          eyebrow="Admin backend · Staff only"
          title="PearlTax control room"
          sub="Manage the client registry, live accounts and training bookings, review what clients upload, oversee every return filed, and keep the Uganda tax law library current. Demo accounts live in their own separate tab."
        />
        <div className="flex flex-wrap gap-2">
          <Link
            to="/onboard"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Icon name="plus" className="h-4 w-4" />
            Onboard a client
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800"
          >
            <Icon name="briefcase" className="h-4 w-4" />
            Staff dashboard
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

      {/* Tabs */}
      <div className="mt-8 flex gap-1.5 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
        {TABS.map((t) => {
          const on = tab === t.id
          const badge =
            t.id === 'uploads' && counts.uploads > 0
              ? counts.uploads
              : t.id === 'clients'
                ? counts.clients
                : t.id === 'users'
                  ? counts.live
                  : t.id === 'training' && counts.training > 0
                    ? counts.training
                    : null
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-pressed={on}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                on ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              <Icon name={t.icon} className="h-4 w-4" />
              {t.label}
              {badge !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    on ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-7">
        {tab === 'overview' && (
          <OverviewTab
            db={db}
            users={users}
            law={law}
            setTab={setTab}
            trainingCount={bookings.length}
          />
        )}
        {tab === 'clients' && (
          <ClientsTab
            user={user}
            db={db}
            refresh={refresh}
            users={users}
            onAddLogin={(preset) => {
              setLoginPreset({ ...preset, _at: Date.now() })
              setTab('users')
            }}
            onOpenUploads={openUploadsFor}
          />
        )}
        {tab === 'users' && (
          <UsersTab
            user={user}
            db={db}
            users={users}
            preset={loginPreset}
            onPresetUsed={() => setLoginPreset(null)}
          />
        )}
        {tab === 'demo' && <DemoAccountsTab users={users} currentUserId={user.id} />}
        {tab === 'training' && (
          <TrainingTab bookings={bookings} refreshBookings={refreshBookings} />
        )}
        {tab === 'uploads' && (
          <UploadsTab
            key={uploadClientId || 'all'}
            user={user}
            db={db}
            refresh={refresh}
            clientFilter={uploadClientId}
          />
        )}
        {tab === 'filings' && <FilingsTab user={user} db={db} refresh={refresh} />}
        {tab === 'laws' && <LawsTab user={user} />}
        {tab === 'activity' && <ActivityTab db={db} />}
      </div>
    </div>
  )
}
