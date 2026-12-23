import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, Disclaimer, EmptyState, Field, INPUT_CLS, SectionTitle } from '../components/ui.jsx'
import {
  TAX_BY_KEY,
  TAX_CATEGORIES,
  TAX_FIELD_DEFAULTS,
  TAX_TYPES,
  periodOptionsFor,
} from '../data/taxes.js'
import { calendarRows } from '../data/statutory.js'
import { PORTAL_LINKS } from '../data/portals.js'
import { clientForUser, fileReturn, useDb } from '../lib/store.js'
import { useAuth } from '../lib/auth.js'
import { daysUntil, fmtDate, ugx } from '../lib/dates.js'

const signed = (amount) => (amount < 0 ? '− ' + ugx(Math.abs(amount)) : ugx(amount))

export default function Filings() {
  const user = useAuth()
  const { db, refresh } = useDb()
  const isAdmin = !user || user.role !== 'client'

  const myClient = isAdmin ? null : clientForUser(user)
  const clients = db.clients
  const [pickedClientId, setPickedClientId] = useState(clients[0]?.id || '')
  const client = isAdmin ? clients.find((c) => c.id === pickedClientId) || clients[0] || null : myClient

  const [taxKey, setTaxKey] = useState('PAYE')
  const [category, setCategory] = useState('All')
  const [values, setValues] = useState(() => TAX_FIELD_DEFAULTS(TAX_BY_KEY.PAYE))
  const [periodIdx, setPeriodIdx] = useState(0)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [histTax, setHistTax] = useState('All')
  const [histClient, setHistClient] = useState('All')

  const tax = TAX_BY_KEY[taxKey] || TAX_TYPES[0]
  const periods = useMemo(
    () => periodOptionsFor(tax, client),
    [tax, client?.id, client?.fyEndMonth, tax.periodMode],
  )
  const period = periods[Math.min(periodIdx, periods.length - 1)] || periods[0]
  const result = useMemo(() => tax.compute(values), [tax, values])

  const visibleTaxes = useMemo(
    () => (category === 'All' ? TAX_TYPES : TAX_TYPES.filter((t) => t.category === category)),
    [category],
  )

  const returnsAll = db.filings
    .filter((f) => f.kind === 'return')
    .sort((a, b) => (b.filedAt || '').localeCompare(a.filedAt || ''))

  const scopeClientIds = isAdmin ? null : client ? [client.id] : []
  const scopeReturns = isAdmin ? returnsAll : returnsAll.filter((f) => f.clientId === client?.id)
  const scopeClients = isAdmin ? db.clients : client ? [client] : []
  const scopeRows = useMemo(() => calendarRows(scopeClients, db.filings), [db.clients, db.filings, isAdmin, client?.id])
  const overdue = scopeRows.filter((r) => r.status === 'overdue').length
  const totalFiled = scopeReturns.reduce((s, f) => s + (Number(f.amount) || 0), 0)

  const history = scopeReturns.filter(
    (f) =>
      (histTax === 'All' || f.taxKey === histTax) &&
      (histClient === 'All' || f.clientId === histClient),
  )

  const chooseTax = (key) => {
    const t = TAX_BY_KEY[key]
    if (!t) return
    setTaxKey(key)
    setValues(TAX_FIELD_DEFAULTS(t))
    setPeriodIdx(0)
    setError('')
    setReceipt(null)
  }

  const setField = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (receipt) setReceipt(null)
    if (error) setError('')
  }

  const pickClient = (id) => {
    setPickedClientId(id)
    setPeriodIdx(0)
    setReceipt(null)
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!client) {
      setError('Select a client before filing.')
      return
    }
    for (const f of tax.fields) {
      if (f.type === 'money' || f.type === 'percent') {
        const raw = String(values[f.key] ?? '').trim()
        const num = Number(raw.replace(/,/g, ''))
        if (raw === '' || !Number.isFinite(num)) {
          setError(`Enter a valid amount for “${f.label}”.`)
          return
        }
        if (num < 0) {
          setError(`“${f.label}” cannot be negative.`)
          return
        }
      }
    }
    if (result.invalid) {
      setError(result.invalid)
      return
    }

    const obKey = tax.obligationKey || tax.key
    const res = fileReturn({
      clientId: client.id,
      obKey,
      taxKey: tax.key,
      taxName: tax.name,
      periodLabel: period.label,
      dueISO: period.dueISO,
      amount: result.total,
      lines: result.lines,
      note: result.note || '',
      filedBy: user ? user.name : 'Guest',
      filedByRole: user ? user.role : 'admin',
    })
    if (!res.ok) {
      setError(res.error)
      if (res.existing && res.existing.kind === 'return') setReceipt(res.existing)
      return
    }
    setReceipt(res.filing)
    refresh()
  }

  if (!user) return null

  const clientOption = isAdmin ? (
    <Field label="Client / taxpayer" hint="Admin can file returns for any client in the registry.">
      <select
        className={INPUT_CLS}
        value={client ? client.id : ''}
        onChange={(e) => pickClient(e.target.value)}
        aria-label="Select client"
      >
        {clients.length === 0 && <option value="">No clients yet</option>}
        {clients.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} · TIN {c.tin || 'Not set'}
          </option>
        ))}
      </select>
    </Field>
  ) : (
    <Field label="Filing for" hint="You are filing for your own business. Ask your PearlTax manager for help at any time.">
      <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 ring-1 ring-inset ring-emerald-600/20">
        <Icon name="building" className="h-4 w-4 shrink-0" />
        {client ? client.name : 'Not linked to a client record'}
      </div>
    </Field>
  )

  const receiptCard = receipt && (
    <Card className="overflow-hidden ring-2 ring-emerald-500/40">
      <div className="flex items-start gap-3 border-b border-emerald-100 bg-emerald-50/70 px-5 py-4">
        <span className="rounded-xl bg-emerald-600 p-2 text-white">
          <Icon name="check" className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
            Filing acknowledgement
          </p>
          <h3 className="text-base font-extrabold text-slate-900">
            {receipt.taxName || receipt.taxKey || receipt.obKey} return acknowledged
          </h3>
          <p className="mt-0.5 break-all font-mono text-xs font-bold text-emerald-800">
            {receipt.reference || receipt.id}
          </p>
        </div>
        <Badge tone="emerald">
          <Icon name="shield" className="h-3 w-3" />
          {receipt.status || 'Acknowledged'}
        </Badge>
      </div>
      <div className="space-y-4 px-5 py-4">
        <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Client</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {(db.clients.find((c) => c.id === receipt.clientId) || {}).name || 'Not set'}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Period</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{receipt.periodLabel}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Filed by</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {receipt.filedBy || 'Not set'}
              {receipt.filedByRole ? ` (${receipt.filedByRole})` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Filed on</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              {new Date(receipt.filedAt).toLocaleString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </dd>
          </div>
        </dl>

        {Array.isArray(receipt.lines) && receipt.lines.length > 0 && (
          <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-inset ring-slate-200">
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-200/70">
                {receipt.lines.map((l, i) => (
                  <tr key={i} className={l.strong ? 'font-bold text-slate-900' : 'text-slate-600'}>
                    <td className="py-1.5 pr-3">{l.label}</td>
                    <td className="py-1.5 text-right tabular-nums">{signed(l.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl bg-emerald-700 px-4 py-3 text-white">
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-100">
            Tax payable on this return
          </span>
          <span className="text-base font-extrabold tabular-nums">{ugx(receipt.amount || 0)}</span>
        </div>

        {receipt.note && <p className="text-[11px] leading-relaxed text-slate-500">{receipt.note}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={(PORTAL_LINKS.find((p) => p.label === (receipt.taxKey === 'NSSF' ? 'NSSF' : 'URA')) || PORTAL_LINKS[0]).href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-slate-700"
          >
            Pay / confirm on the official portal
            <Icon name="external" className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-3.5 py-2 text-[11px] font-bold text-slate-600 transition hover:border-emerald-500 hover:text-emerald-800"
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            Back to the computation
          </button>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Demonstration acknowledgement only · not an official URA or NSSF receipt. Pay and confirm
          the return on the regulator portal shown above.
        </p>
      </div>
    </Card>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle
          eyebrow={isAdmin ? 'Filing desk · admin backend' : 'Filing desk · client portal'}
          title="File every Uganda tax in one place"
          sub="PAYE, NSSF, VAT, WHT, corporate and personal income tax, rental, turnover, excise, customs, stamp duty and gaming tax · compute, validate and submit with an acknowledgement receipt."
        />
        <div className="flex flex-wrap gap-2">
          <Link
            to="/tax-laws"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-800"
          >
            <Icon name="book" className="h-4 w-4" />
            Tax law library
          </Link>
          <Link
            to={isAdmin ? '/admin' : '/portal'}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Icon name={isAdmin ? 'server' : 'user'} className="h-4 w-4" />
            {isAdmin ? 'Admin backend' : 'Client portal'}
          </Link>
        </div>
      </div>

      {/* stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: 'receipt', label: 'Tax types covered', value: TAX_TYPES.length, tone: 'text-emerald-600' },
          { icon: 'docCheck', label: 'Returns filed on record', value: scopeReturns.length, tone: 'text-emerald-600' },
          { icon: 'wallet', label: 'Tax on filed returns', value: ugx(totalFiled), tone: 'text-emerald-600', small: true },
          { icon: 'alert', label: 'Overdue obligations', value: overdue, tone: overdue ? 'text-rose-600' : 'text-emerald-600' },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-5">
            <span className={`rounded-xl bg-slate-50 p-2.5 ${s.tone}`}>
              <Icon name={s.icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className={`truncate font-bold tracking-tight text-slate-900 ${s.small ? 'text-lg' : 'text-2xl'}`}>
                {s.value}
              </p>
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {!client ? (
        <div className="mt-10">
          <EmptyState
            icon="building"
            title="No client record linked yet"
            sub="Your login is not linked to a client profile. Contact your PearlTax manager or sign in with a client account that has a client record."
          >
            <Link
              to="/portal"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Back to the client portal
            </Link>
          </EmptyState>
        </div>
      ) : (
        <>
          {/* tax catalogue */}
          <div className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Icon name="receipt" className="h-5 w-5 text-emerald-600" />
                  All Uganda taxes · filing catalogue
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Pick the tax to file. Rates are indicative for FY 2025/26 and driven by the tax law library.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TAX_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      category === c
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleTaxes.map((t) => {
                const active = t.key === tax.key
                return (
                  <button
                    key={t.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseTax(t.key)}
                    className={`flex items-start gap-3 rounded-2xl p-3.5 text-left transition ${
                      active
                        ? 'bg-emerald-700 text-white shadow-md ring-2 ring-emerald-700'
                        : 'bg-white ring-1 ring-slate-200 hover:ring-emerald-500'
                    }`}
                  >
                    <span
                      className={`rounded-xl p-2 ${
                        active ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <Icon name={t.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-tight">{t.name}</span>
                      <span
                        className={`mt-0.5 block text-[11px] leading-snug ${
                          active ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        {t.freq}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* desk */}
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            {/* form */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                    {tax.category} · {tax.freq}
                  </p>
                  <h3 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900">
                    {tax.fullName}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-slate-500">{tax.formName}</p>
                </div>
                <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                  <Icon name={tax.icon} className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{tax.blurb}</p>

              <div className="mt-4 grid gap-2 text-[11px] text-slate-500 sm:grid-cols-2">
                <p className="flex items-start gap-1.5">
                  <Icon name="calendar" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    <span className="font-semibold text-slate-700">Due:</span> {tax.due}
                  </span>
                </p>
                <p className="flex items-start gap-1.5">
                  <Icon name="external" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    <span className="font-semibold text-slate-700">Official channel:</span> {tax.official}
                  </span>
                </p>
              </div>

              <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">{clientOption}</div>
                  <Field
                    label={`Return period · ${tax.periodMode === 'event' ? 'date of the transaction' : 'select the period'}`}
                    hint={
                      period
                        ? `Assessed due date ${fmtDate(period.dueISO)}${
                            daysUntil(period.dueISO) < 0
                              ? ' · this period is past its due date (late filing applies)'
                              : ''
                          }`
                        : ''
                    }
                  >
                    <select
                      className={INPUT_CLS}
                      value={period ? period.label : ''}
                      onChange={(e) => {
                        const idx = periods.findIndex((p) => p.label === e.target.value)
                        setPeriodIdx(idx >= 0 ? idx : 0)
                        if (receipt) setReceipt(null)
                      }}
                      aria-label="Return period"
                    >
                      {periods.map((p) => (
                        <option key={p.label} value={p.label}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Recorded with (law)">
                    <Link
                      to="/tax-laws"
                      className="flex h-[38px] items-center gap-2 rounded-lg bg-slate-50 px-3 text-sm font-semibold text-emerald-800 ring-1 ring-inset ring-slate-200 transition hover:ring-emerald-500"
                    >
                      <Icon name="book" className="h-4 w-4" />
                      Law library →
                    </Link>
                  </Field>
                </div>

                {tax.fields.map((f) =>
                  f.type === 'select' ? (
                    <Field key={f.key} label={f.label} hint={f.hint}>
                      <select
                        className={INPUT_CLS}
                        value={values[f.key] ?? ''}
                        onChange={(e) => setField(f.key, e.target.value)}
                        aria-label={f.label}
                      >
                        {f.options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  ) : (
                    <Field key={f.key} label={f.label} hint={f.hint}>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="decimal"
                          className={`${INPUT_CLS} ${f.type === 'percent' ? 'pr-9' : ''}`}
                          value={values[f.key] ?? ''}
                          onChange={(e) => setField(f.key, e.target.value)}
                          placeholder={f.placeholder}
                          aria-label={f.label}
                        />
                        {f.type === 'percent' && (
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                            %
                          </span>
                        )}
                      </div>
                    </Field>
                  ),
                )}

                {tax.obligationKey && !(client.obligations || []).includes(tax.obligationKey) && (
                  <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 ring-1 ring-inset ring-amber-600/20">
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {client.name} is not registered for {tax.name} on the compliance calendar. The
                      return can still be filed; an admin can add the obligation from the admin
                      backend.
                    </span>
                  </p>
                )}

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15"
                  >
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    <Icon name="docCheck" className="h-4 w-4" />
                    Validate & submit return
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Submitting records the return and marks the period filed where it is on the
                    compliance calendar.
                  </span>
                </div>
              </form>
            </Card>

            {/* computation / receipt */}
            <div className="space-y-5 lg:sticky lg:top-24">
              {receipt ? (
                receiptCard
              ) : (
                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Icon name="calculator" className="h-4 w-4 text-emerald-600" />
                      Computation preview
                    </h3>
                    <Badge tone="emerald">Live</Badge>
                  </div>
                  <div className="px-5 py-4">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-slate-100">
                        {(result.lines || []).map((l, i) => (
                          <tr key={i} className={l.strong ? 'font-bold text-slate-900' : 'text-slate-600'}>
                            <td className="py-2 pr-3 text-xs leading-snug sm:text-[13px]">{l.label}</td>
                            <td className="whitespace-nowrap py-2 text-right text-xs tabular-nums sm:text-[13px]">
                              {signed(l.amount)}
                            </td>
                          </tr>
                        ))}
                        {(result.lines || []).length === 0 && (
                          <tr>
                            <td className="py-2 text-xs text-slate-400">
                              Enter the amounts to see the computation.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-950 px-4 py-3.5 text-white">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300">
                          {tax.name} payable
                        </p>
                        <p className="text-[11px] text-emerald-100/70">{period ? period.label : ''}</p>
                      </div>
                      <p className="text-lg font-extrabold tabular-nums">{ugx(result.total || 0)}</p>
                    </div>

                    {result.invalid && (
                      <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15">
                        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                        {result.invalid}
                      </p>
                    )}
                    {result.note && (
                      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">{result.note}</p>
                    )}
                  </div>
                </Card>
              )}

              <Disclaimer>
                Returns filed here are recorded in this demo for illustration and do not reach URA or
                NSSF. Pay and confirm every return on the official regulator portal (Portals tab).
                Rates and due dates are indicative · confirm current law before filing.
              </Disclaimer>
            </div>
          </div>

          {/* history */}
          <div className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Icon name="history" className="h-5 w-5 text-emerald-600" />
                  Filed returns & acknowledgements
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {isAdmin ? 'All returns filed through the desk, across every client.' : `Returns filed for ${client.name}.`}{' '}
                  Click a row to open its acknowledgement.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 outline-none focus:ring-2 focus:ring-emerald-600"
                  value={histTax}
                  onChange={(e) => setHistTax(e.target.value)}
                  aria-label="Filter returns by tax"
                >
                  <option value="All">All taxes</option>
                  {TAX_TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {isAdmin && (
                  <select
                    className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 outline-none focus:ring-2 focus:ring-emerald-600"
                    value={histClient}
                    onChange={(e) => setHistClient(e.target.value)}
                    aria-label="Filter returns by client"
                  >
                    <option value="All">All clients</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[46rem] bg-white text-sm">
                  <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Acknowledgement</th>
                      <th className="px-4 py-3 font-semibold">Tax</th>
                      <th className="px-4 py-3 font-semibold">Period</th>
                      {isAdmin && <th className="px-4 py-3 font-semibold">Client</th>}
                      <th className="px-4 py-3 text-right font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Filed</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] font-bold text-emerald-800">
                          {f.reference}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-800">
                          {f.taxName || f.taxKey || f.obKey}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{f.periodLabel}</td>
                        {isAdmin && (
                          <td className="px-4 py-3 text-xs text-slate-600">
                            {(db.clients.find((c) => c.id === f.clientId) || {}).name || 'Not set'}
                          </td>
                        )}
                        <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold tabular-nums text-slate-900">
                          {ugx(f.amount || 0)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                          {fmtDate((f.filedAt || '').slice(0, 10))}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setReceipt(f)}
                            className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 transition hover:bg-emerald-100"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {history.length === 0 && (
                      <tr>
                        <td colSpan={isAdmin ? 7 : 6} className="px-4 py-10 text-center text-sm text-slate-400">
                          No returns on record yet. Compute one above and submit it · the
                          acknowledgement will appear here.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
