import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  Badge,
  Card,
  Disclaimer,
  EmptyState,
  INPUT_CLS,
  SectionTitle,
} from '../components/ui.jsx'
import { obByKey, occurrences } from '../data/statutory.js'
import { markFiled, latestRunFor, uid, upsertPayrollRun, useDb } from '../lib/store.js'
import {
  STAGES,
  STAGE_ACTIONS,
  STAGE_TONES,
  cloneEmployeeForRun,
  computeRow,
  computeTotals,
  normaliseEmployee,
  periodOptions,
} from '../lib/payroll.js'
import {
  ALLOWANCE_CATEGORIES,
  ALLOWANCE_TYPES,
  EMPLOYEE_CATEGORIES,
  EXCLUDE_NOTES,
  INCLUDE_NOTES,
  PAYROLL_DISCLAIMER,
} from '../data/payrollOptions.js'
import { ugx } from '../lib/dates.js'
import { payeBandBreakdown } from '../lib/taxRates.js'

function StageTracker({ run }) {
  const idx = STAGES.indexOf(run.stage)
  return (
    <div className="flex items-start">
      {STAGES.map((s, i) => (
        <div key={s} className="flex flex-1 items-start">
          <div className="flex w-24 flex-col items-center">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                i < idx
                  ? 'bg-pine-600 text-white'
                  : i === idx
                    ? 'bg-pine-800 text-white ring-4 ring-gold-100'
                    : 'bg-stone-200 text-slate-500'
              }`}
            >
              {i < idx ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
            <span
              className={`mt-1.5 text-center text-[10px] font-bold uppercase tracking-wide ${
                i === idx ? 'text-pine-900' : i < idx ? 'text-pine-600' : 'text-slate-400'
              }`}
            >
              {s}
            </span>
          </div>
          {i < STAGES.length - 1 && (
            <div className={`mt-4 h-0.5 flex-1 rounded ${i < idx ? 'bg-pine-500' : 'bg-stone-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

function Payslip({ slip, onClose }) {
  const taxable = slip.taxablePay
  const bands = payeBandBreakdown(taxable)
  const allowances = slip.allowances || []
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-pine-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-pine-700">
                PearlTax · Payslip
              </p>
              <p className="text-xs text-slate-500">{slip.period}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
              aria-label="Close payslip"
            >
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>
          <h3 className="mt-3 text-lg font-bold text-slate-900">{slip.name}</h3>
          <p className="text-xs text-slate-500">
            {slip.clientName} · {slip.category || 'Full-time'}
          </p>
          <div className="mt-4 space-y-0">
            <div className="flex items-center justify-between border-b border-stone-100 py-2 text-sm text-slate-600">
              <span>Basic pay</span>
              <span className="tabular-nums">{ugx(slip.basic)}</span>
            </div>
            {allowances.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 border-b border-stone-100 py-2 text-sm text-slate-600"
              >
                <span className="min-w-0">
                  <span className="block truncate">{a.name}</span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {a.taxable ? 'Taxable' : 'Not taxable'} · {a.nssf ? 'NSSF' : 'No NSSF'}
                  </span>
                </span>
                <span className="tabular-nums">{ugx(a.amount)}</span>
              </div>
            ))}
            {[
              ['Gross pay', ugx(slip.gross)],
              ['NSSF employee (5%)', '- ' + ugx(slip.nssfE)],
              ['Taxable pay (taxable gross less NSSF)', ugx(taxable)],
              ['PAYE', '- ' + ugx(slip.paye)],
            ].map(([l, v]) => (
              <div
                key={l}
                className="flex items-center justify-between gap-3 border-b border-stone-100 py-2 text-sm text-slate-600"
              >
                <span>{l}</span>
                <span className="whitespace-nowrap tabular-nums">{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-pine-50 px-4 py-3">
            <span className="text-sm font-bold text-pine-900">Net pay</span>
            <span className="text-lg font-extrabold tabular-nums text-pine-900">{ugx(slip.net)}</span>
          </div>

          {/* PAYE band computation */}
          <h4 className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            PAYE computation by band (monthly)
          </h4>
          <div className="mt-2 overflow-hidden rounded-xl ring-1 ring-stone-200">
            <table className="w-full text-xs">
              <thead className="bg-cream text-left text-[10px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-semibold">Chargeable income (UGX)</th>
                  <th className="px-3 py-2 text-right font-semibold">Rate</th>
                  <th className="px-3 py-2 text-right font-semibold">Tax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bands.map((b) => (
                  <tr key={b.range}>
                    <td className="px-3 py-1.5 text-slate-600">
                      {b.range}
                      <span className="block text-[10px] text-slate-400">on {ugx(b.amount)}</span>
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-slate-600">
                      {Math.round(b.rate * 100)}%
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-slate-800">
                      {ugx(b.tax)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-cream font-bold text-slate-900">
                <tr>
                  <td className="px-3 py-2" colSpan="2">
                    Total PAYE
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{ugx(slip.paye)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Employer cost */}
          <div className="mt-3 space-y-1.5 rounded-xl bg-cream px-4 py-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>NSSF employer (10%)</span>
              <span className="tabular-nums">{ugx(slip.nssfEr || 0)}</span>
            </div>
            <div className="flex justify-between font-semibold text-slate-800">
              <span>Total cost to employer</span>
              <span className="tabular-nums">{ugx(slip.gross + (slip.nssfEr || 0))}</span>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
            Statutory amounts computed per the FY 2025/26 rate engine (NSSF 5% + 10%, PAYE bands 0
            to 40%). Only allowances flagged as taxable are taxed; only allowances flagged for NSSF
            attract NSSF. Demo payslip, not for circulation.
          </p>
        </Card>
      </div>
    </div>
  )
}

function AllowanceEditor({ row, editable, onPatch, onRemove }) {
  const [typeId, setTypeId] = useState('transport')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  const addable = ALLOWANCE_TYPES.filter((a) => a.include)
  const chosen = ALLOWANCE_TYPES.find((a) => a.id === typeId)

  const add = () => {
    const value = Number(amount)
    if (!amount || !Number.isFinite(value) || value <= 0) {
      setError('Enter an allowance amount above zero.')
      return
    }
    setError('')
    const t = chosen || addable[0]
    onPatch({
      allowances: [
        ...row.allowances,
        {
          id: uid(),
          typeId: t.id,
          name: t.name,
          category: t.category,
          amount: value,
          taxable: t.taxable,
          nssf: t.nssf,
        },
      ],
    })
    setAmount('')
  }

  const setAmt = (id, raw) => {
    const value = Math.max(0, Number(raw) || 0)
    onPatch({
      allowances: row.allowances.map((a) => (a.id === id ? { ...a, amount: value } : a)),
    })
  }

  const remove = (id) => {
    onPatch({ allowances: row.allowances.filter((a) => a.id !== id) })
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-cream p-4 ring-1 ring-inset ring-stone-200">
        <label className="min-w-[15rem] flex-1">
          <span className="mb-1.5 block text-xs font-bold text-slate-700">Add an allowance</span>
          <select
            className={INPUT_CLS}
            value={typeId}
            onChange={(e) => {
              setTypeId(e.target.value)
              setError('')
            }}
            disabled={!editable}
            aria-label="Allowance type"
          >
            {ALLOWANCE_CATEGORIES.map((cat) => {
              const items = addable.filter((a) => a.category === cat)
              if (!items.length) return null
              return (
                <optgroup key={cat} label={cat}>
                  {items.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </optgroup>
              )
            })}
          </select>
        </label>
        <label className="w-36">
          <span className="mb-1.5 block text-xs font-bold text-slate-700">Amount (UGX)</span>
          <input
            type="number"
            min="0"
            step="10000"
            className={INPUT_CLS + ' tabular-nums'}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              setError('')
            }}
            placeholder="e.g. 150000"
            disabled={!editable}
            aria-label="Allowance amount"
          />
        </label>
        <button
          type="button"
          onClick={add}
          disabled={!editable}
          className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-pine-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="plus" className="h-3.5 w-3.5" />
          Add allowance
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-rose-600">
          {error}
        </p>
      )}
      {chosen && (
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          <span className="font-bold text-slate-700">{chosen.name}: </span>
          {chosen.note}
        </p>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-stone-200">
        <table className="w-full text-sm">
          <thead className="bg-cream text-left text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2 font-semibold">Allowance</th>
              <th className="px-3 py-2 font-semibold">Tax treatment</th>
              <th className="px-3 py-2 text-right font-semibold">Amount (UGX)</th>
              <th className="px-3 py-2 text-right font-semibold" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {row.allowances.map((a) => (
              <tr key={a.id}>
                <td className="px-3 py-2">
                  <p className="text-xs font-bold text-ink">{a.name}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {a.category}
                  </p>
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`mr-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      a.taxable ? 'bg-gold-100 text-gold-800' : 'bg-stone-100 text-slate-600'
                    }`}
                  >
                    {a.taxable ? 'PAYE' : 'No PAYE'}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      a.nssf ? 'bg-pine-100 text-pine-800' : 'bg-stone-100 text-slate-600'
                    }`}
                  >
                    {a.nssf ? 'NSSF' : 'No NSSF'}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={a.amount}
                    onChange={(e) => setAmt(a.id, e.target.value)}
                    disabled={!editable}
                    aria-label={`${a.name} amount`}
                    className={INPUT_CLS + ' ml-auto w-32 text-right tabular-nums'}
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(a.id)}
                    disabled={!editable}
                    title="Remove allowance"
                    aria-label={`Remove ${a.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {row.allowances.length === 0 && (
              <tr>
                <td colSpan="4" className="px-3 py-5 text-center text-xs text-slate-400">
                  No allowances yet for {row.name}. Basic pay only: {ugx(row.basic)}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          ['Gross pay', row.gross],
          ['Taxable pay', row.taxablePay],
          ['PAYE', row.paye],
          ['NSSF 5%', row.nssfE],
          ['Net pay', row.net],
        ].map(([label, value], i) => (
          <div
            key={label}
            className={`rounded-2xl px-3.5 py-3 ${
              i === 4 ? 'bg-pine-800 text-white' : 'bg-cream ring-1 ring-inset ring-stone-200'
            }`}
          >
            <p
              className={`text-[10px] font-bold uppercase tracking-wide ${
                i === 4 ? 'text-pine-200' : 'text-slate-500'
              }`}
            >
              {label}
            </p>
            <p
              className={`mt-0.5 text-sm font-extrabold tabular-nums ${
                i === 4 ? 'text-white' : 'text-ink'
              }`}
            >
              {ugx(value)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Payroll() {
  const { db, act } = useDb()
  const [clientId, setClientId] = useState(db.clients[0] ? db.clients[0].id : '')
  const [period, setPeriod] = useState(periodOptions()[0])
  const [payslip, setPayslip] = useState(null)
  const [error, setError] = useState('')
  const [selectedEmpId, setSelectedEmpId] = useState(null)

  const client = db.clients.find((c) => c.id === clientId) || db.clients[0]

  const run = client
    ? db.payrollRuns.find((r) => r.clientId === client.id && r.periodLabel === period)
    : null
  // Recompute on every render: payroll runs are edited in place in local
  // state/store, so memoising on the `run` reference would go stale.
  const rows = run ? run.employees.map(computeRow) : []
  const totals = computeTotals(rows)
  const selectedRow = rows.find((r) => r.id === selectedEmpId) || rows[0] || null

  if (db.clients.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon="users"
          title="No clients to run payroll for"
          sub="Onboard a client first, then their monthly payroll cycle lives here."
        >
          <Link
            to="/onboard"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-sm font-semibold text-white"
          >
            <Icon name="plus" className="h-4 w-4" />
            Onboard a client
          </Link>
        </EmptyState>
      </div>
    )
  }

  const stageIdx = run ? STAGES.indexOf(run.stage) : -1
  const editable = run && stageIdx <= 1
  const latest = latestRunFor(client.id)

  const startRun = () => {
    const employees =
      latest && latest.employees.length
        ? latest.employees.map(cloneEmployeeForRun)
        : [
            {
              id: uid(),
              name: 'New employee',
              category: 'Full-time',
              basic: 1000000,
              allowances: [],
            },
          ]
    setSelectedEmpId(null)
    act(() =>
      upsertPayrollRun({
        id: uid(),
        clientId: client.id,
        periodLabel: period,
        stage: 'Inputs',
        employees,
        autoFiled: [],
        createdAt: new Date().toISOString(),
      }),
    )
  }

  const updateEmp = (empId, patch) => {
    if (!run.employees.some((x) => x.id === empId)) return
    act(() =>
      upsertPayrollRun({
        ...run,
        employees: run.employees.map((x) => (x.id === empId ? { ...x, ...patch } : x)),
      }),
    )
  }

  const addEmp = () => {
    const emp = {
      id: uid(),
      name: 'New employee',
      category: 'Full-time',
      basic: 1000000,
      allowances: [],
    }
    setSelectedEmpId(emp.id)
    act(() => upsertPayrollRun({ ...run, employees: [...run.employees, emp] }))
  }

  const removeEmp = (empId) => {
    if (selectedEmpId === empId) setSelectedEmpId(null)
    act(() =>
      upsertPayrollRun({ ...run, employees: run.employees.filter((x) => x.id !== empId) }),
    )
  }

  const focusAllowances = (empId) => {
    setSelectedEmpId(empId)
    setTimeout(() => {
      const el = document.getElementById('allowances-panel')
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const completeStage = () => {
    const idx = STAGES.indexOf(run.stage)
    const next = STAGES[idx + 1]
    if (!next) return
    if (idx === 1 && run.employees.length === 0) {
      return setError('Add at least one employee before sending the run for approval.')
    }
    setError('')
    const patch = { stage: next }
    // Completing the cycle files PAYE & NSSF for this period automatically
    if (next === 'Filed') {
      const filed = []
      for (const key of ['PAYE', 'NSSF']) {
        if (!(client.obligations || []).includes(key)) continue
        const ob = obByKey(key)
        const occ = occurrences(ob, { fyEndMonth: client.fyEndMonth ?? 5 }).find(
          (o) => o.periodLabel === run.periodLabel,
        )
        if (occ) {
          markFiled(client.id, key, run.periodLabel, occ.dueISO)
          filed.push(key)
        }
      }
      patch.autoFiled = filed
      patch.filedAt = new Date().toISOString()
    }
    act(() => upsertPayrollRun({ ...run, ...patch }))
  }

  const openRun = (r) => {
    setClientId(r.clientId)
    setPeriod(r.periodLabel)
    setError('')
    setSelectedEmpId(null)
  }

  // Keep the editor pointed at a valid row after roster edits.
  let editorRow = selectedRow
  if (editorRow) {
    const raw = run.employees.find((e) => e.id === editorRow.id)
    editorRow = raw ? computeRow(raw) : editorRow
  }

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Payroll · Staff tool"
          title="Payroll processing cycle"
          sub="Every client's monthly run, end to end: inputs, computation, approval, payment, filing. Add worker categories and allowances, see PAYE and NSSF update live, and file both when the cycle completes."
        />

        {/* controls */}
        <Card className="mt-8 flex flex-wrap items-end gap-4 p-5">
          <label className="min-w-[16rem] flex-1">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Client</span>
            <select
              className={INPUT_CLS}
              value={client.id}
              onChange={(e) => {
                setClientId(e.target.value)
                setError('')
                setSelectedEmpId(null)
              }}
            >
              {db.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-[12rem] flex-1">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Pay period</span>
            <select
              className={INPUT_CLS}
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value)
                setSelectedEmpId(null)
                setError('')
              }}
            >
              {periodOptions(4).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <Badge tone="slate">
            <Icon name="users" className="h-3 w-3" />
            {(client.obligations || []).includes('PAYE') ? 'PAYE registered' : 'PAYE not registered'}
          </Badge>
          <Badge tone="slate">
            <Icon name="shield" className="h-3 w-3" />
            {(client.obligations || []).includes('NSSF') ? 'NSSF registered' : 'NSSF not registered'}
          </Badge>
        </Card>

        {/* run workspace */}
        {!run ? (
          <Card className="mt-6 p-10 text-center">
            <div className="mx-auto inline-flex rounded-2xl bg-gold-100 p-3 text-gold-700">
              <Icon name="users" className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-ink">
              No payroll run for {client.name} · {period}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              {latest
                ? `The roster, categories and allowances will be carried forward from the ${latest.periodLabel} run.`
                : 'A starter roster will be created for you. Add allowances and categories once the run is open.'}
            </p>
            <button
              type="button"
              onClick={startRun}
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-pine-900"
            >
              <Icon name="sparkles" className="h-4 w-4" />
              Start payroll run
            </button>
          </Card>
        ) : (
          <>
            {/* stage tracker + advance */}
            <Card className="mt-6 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Icon name="calendar" className="h-4 w-4 text-pine-600" />
                  {client.name} · {run.periodLabel}
                </h3>
                <div className="flex items-center gap-3">
                  <Badge tone={STAGE_TONES[run.stage]}>{run.stage}</Badge>
                  {run.stage !== 'Filed' && (
                    <button
                      type="button"
                      onClick={completeStage}
                      className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-900"
                    >
                      {STAGE_ACTIONS[run.stage]}
                      <Icon name="arrowRight" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-6">
                <StageTracker run={run} />
              </div>
              {error && (
                <p className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                  {error}
                </p>
              )}
            </Card>

            {/* filed banner */}
            {run.stage === 'Filed' && (
              <Card className="mt-4 border-l-4 border-pine-500 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm text-slate-700">
                    <Icon name="check" className="h-4 w-4 text-pine-600" />
                    <span>
                      Payroll cycle complete.{' '}
                      {run.autoFiled && run.autoFiled.length > 0 ? (
                        <>
                          <span className="font-semibold text-pine-800">
                            {run.autoFiled.join(' & ')}
                          </span>{' '}
                          for {run.periodLabel}{' '}
                          {run.autoFiled.length > 1 ? 'were' : 'was'} marked as filed on the
                          compliance calendar automatically.
                        </>
                      ) : (
                        <>No PAYE or NSSF obligations registered for this client, so nothing was auto-filed.</>
                      )}
                    </span>
                  </p>
                  <Link
                    to="/compliance"
                    className="inline-flex items-center gap-1 text-xs font-bold text-pine-700 hover:text-pine-900"
                  >
                    View compliance calendar
                    <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            )}

            {/* employee table */}
            <Card className="mt-6 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-4">
                <div>
                  <h3 className="text-base font-extrabold text-ink">Employee roster</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Basic pay plus allowances gives gross. Use Allowances to add or change an
                    employee’s allowance lines.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="emerald">{rows.length} employees</Badge>
                  {run.stage !== 'Filed' && stageIdx >= 2 && (
                    <Badge tone="amber">Locked after approval</Badge>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[64rem] text-sm">
                  <thead className="bg-cream text-left text-[11px] uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Employee</th>
                      <th className="px-4 py-2.5 font-semibold">Category</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Basic pay</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Allowances</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Gross</th>
                      <th className="px-4 py-2.5 text-right font-semibold">NSSF 5%</th>
                      <th className="px-4 py-2.5 text-right font-semibold">PAYE</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Net pay</th>
                      <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {rows.map((r) => (
                      <tr
                        key={r.id}
                        className={`hover:bg-cream/60 ${
                          editorRow && editorRow.id === r.id ? 'bg-gold-50/50' : ''
                        }`}
                      >
                        <td className="px-4 py-2.5">
                          {editable ? (
                            <input
                              className={INPUT_CLS + ' min-w-[10rem]'}
                              value={r.name}
                              aria-label="Employee name"
                              onChange={(e) => updateEmp(r.id, { name: e.target.value })}
                            />
                          ) : (
                            <span className="font-semibold text-ink">{r.name}</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="inline-flex whitespace-nowrap rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                            {r.category}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          {editable ? (
                            <input
                              type="number"
                              min="0"
                              step="50000"
                              className={INPUT_CLS + ' ml-auto w-32 text-right tabular-nums'}
                              value={r.basic}
                              aria-label="Basic pay"
                              onChange={(e) =>
                                updateEmp(r.id, {
                                  basic: Math.max(0, parseFloat(e.target.value) || 0),
                                })
                              }
                            />
                          ) : (
                            <span className="block text-right tabular-nums text-slate-700">
                              {ugx(r.basic)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => focusAllowances(r.id)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
                              r.allowances.length
                                ? 'bg-gold-100 text-gold-800 hover:bg-gold-200'
                                : 'bg-stone-100 text-slate-600 hover:bg-pine-50 hover:text-pine-800'
                            }`}
                            title="Open allowances for this employee"
                          >
                            <Icon name="wallet" className="h-3.5 w-3.5" />
                            {r.allowances.length ? ugx(r.allowanceTotal) : 'Add'}
                          </button>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-ink">
                          {ugx(r.gross)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-slate-600">
                          {ugx(r.nssfE)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-slate-600">
                          {ugx(r.paye)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold tabular-nums text-pine-900">
                          {ugx(r.net)}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              title="View payslip"
                              aria-label={`View payslip for ${r.name}`}
                              onClick={() =>
                                setPayslip({
                                  ...r,
                                  period: run.periodLabel,
                                  clientName: client.name,
                                })
                              }
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-pine-50 hover:text-pine-700"
                            >
                              <Icon name="receipt" className="h-4 w-4" />
                            </button>
                            {editable && (
                              <button
                                type="button"
                                title="Remove employee"
                                aria-label={`Remove ${r.name}`}
                                onClick={() => removeEmp(r.id)}
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Icon name="trash" className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan="9" className="px-4 py-6 text-center text-sm text-slate-400">
                          No employees yet. Add your first below.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot className="bg-cream font-semibold text-slate-800">
                    <tr>
                      <td className="px-4 py-2.5 text-xs uppercase tracking-wide" colSpan="2">
                        Totals ({rows.length})
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{ugx(totals.basic)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{ugx(totals.allowances)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{ugx(totals.gross)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{ugx(totals.nssfE)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{ugx(totals.paye)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{ugx(totals.net)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
              {editable && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-4 py-3">
                  <button
                    type="button"
                    onClick={addEmp}
                    className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-pine-900"
                  >
                    <Icon name="plus" className="h-3.5 w-3.5" />
                    Add employee
                  </button>
                  <p className="text-xs text-slate-400">
                    Statutory amounts recompute live from the rate engine.
                  </p>
                </div>
              )}
              {!editable && run.stage !== 'Filed' && (
                <p className="border-t border-stone-100 px-4 py-3 text-xs text-slate-400">
                  Run locked: amounts are fixed after approval. Payslips remain available.
                </p>
              )}
            </Card>

            {/* Allowances & categories */}
            <section id="allowances-panel" className="mt-8 scroll-mt-28">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-pine-700">Allowances & categories</p>
                  <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                    Add allowances and set worker categories
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                    Pick an employee, choose their category and add each allowance with an amount.
                    PearlTax decides what counts for PAYE and NSSF from the allowance type, and the
                    preview updates as you type.
                  </p>
                </div>
                <Badge tone={editable ? 'emerald' : 'amber'}>
                  {editable ? 'Editable in Inputs and Computation' : 'Run locked'}
                </Badge>
              </div>

              {/* Worker categories reference */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {EMPLOYEE_CATEGORIES.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/80"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex rounded-xl bg-pine-50 p-2 text-pine-700">
                        <Icon name={c.icon} className="h-4 w-4" />
                      </span>
                      <p className="text-sm font-extrabold text-ink">{c.label}</p>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{c.note}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
                {/* Editor */}
                <Card className="p-5 sm:p-6">
                  {editorRow ? (
                    <>
                      <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr_1fr]">
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold text-slate-700">
                            Employee
                          </span>
                          <select
                            className={INPUT_CLS}
                            value={editorRow.id}
                            onChange={(e) => setSelectedEmpId(e.target.value)}
                            aria-label="Employee to edit allowances for"
                          >
                            {rows.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold text-slate-700">
                            Worker category
                          </span>
                          <select
                            className={INPUT_CLS}
                            value={editorRow.category}
                            disabled={!editable}
                            aria-label="Worker category"
                            onChange={(e) => updateEmp(editorRow.id, { category: e.target.value })}
                          >
                            {EMPLOYEE_CATEGORIES.map((c) => (
                              <option key={c.label} value={c.label}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold text-slate-700">
                            Basic pay (UGX)
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="50000"
                            className={INPUT_CLS + ' tabular-nums'}
                            value={editorRow.basic}
                            disabled={!editable}
                            aria-label="Basic pay in the allowance editor"
                            onChange={(e) =>
                              updateEmp(editorRow.id, {
                                basic: Math.max(0, parseFloat(e.target.value) || 0),
                              })
                            }
                          />
                        </label>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        {EMPLOYEE_CATEGORIES.find((c) => c.label === editorRow.category)?.note}
                      </p>

                      <div className="mt-5">
                        <AllowanceEditor
                          key={editorRow.id}
                          row={editorRow}
                          editable={Boolean(editable)}
                          onPatch={(patch) => updateEmp(editorRow.id, patch)}
                          onRemove={removeEmp}
                        />
                      </div>
                      {!editable && (
                        <p className="mt-3 rounded-xl bg-gold-50 px-4 py-2.5 text-xs font-medium text-gold-900 ring-1 ring-inset ring-gold-300/50">
                          This run is {run.stage.toLowerCase()}, so allowances and categories are
                          view-only. Start the next period from the Inputs stage to make changes.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Add an employee to the roster to set their category and allowances.
                    </p>
                  )}
                </Card>

                {/* Include / do not include */}
                <div className="space-y-5">
                  <Card className="p-5 sm:p-6">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-ink">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine-100 text-pine-700">
                        <Icon name="check" className="h-3.5 w-3.5" />
                      </span>
                      What to include in payroll
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {INCLUDE_NOTES.map((n) => (
                        <li key={n} className="flex items-start gap-2 text-[13px] leading-relaxed text-slate-700">
                          <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine-600" />
                          {n}
                        </li>
                      ))}
                    </ul>
                  </Card>
                  <Card className="p-5 sm:p-6">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-ink">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                        <Icon name="x" className="h-3.5 w-3.5" />
                      </span>
                      What not to include as pay
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {EXCLUDE_NOTES.map((n) => (
                        <li key={n} className="flex items-start gap-2 text-[13px] leading-relaxed text-slate-700">
                          <Icon name="x" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                          {n}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded-xl bg-cream px-3.5 py-3 text-xs leading-relaxed text-slate-600 ring-1 ring-inset ring-stone-200">
                      Reimbursements, employer-paid benefits and loans are paid outside payroll, so
                      they do not appear in the allowance picker. Only earnings and cash benefits
                      that form part of pay can be added above.
                    </p>
                  </Card>
                </div>
              </div>
            </section>

            {/* totals summary */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                ['Gross payroll', totals.gross, 'building'],
                ['Allowances included', totals.allowances, 'wallet'],
                ['PAYE payable', totals.paye, 'receipt'],
                ['NSSF employee 5%', totals.nssfE, 'users'],
                ['NSSF employer 10%', totals.nssfEr, 'shield'],
                ['Net disbursement', totals.net, 'arrowRight'],
              ].map(([label, value, icon]) => (
                <Card key={label} className="p-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Icon name={icon} className="h-4 w-4" />
                    <p className="text-[11px] font-semibold uppercase tracking-wide">{label}</p>
                  </div>
                  <p className="mt-1.5 text-lg font-extrabold tabular-nums text-ink">{ugx(value)}</p>
                </Card>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Total employment cost:{' '}
              <span className="font-semibold">{ugx(totals.gross + totals.nssfEr)}</span> (gross pay
              plus employer NSSF). Basic pay across the roster: {ugx(totals.basic)}.
            </p>
          </>
        )}

        {/* recent runs */}
        <h3 className="mt-12 flex items-center gap-2 text-lg font-bold text-ink">
          <Icon name="clock" className="h-5 w-5 text-pine-600" />
          Recent payroll runs
        </h3>
        {db.payrollRuns.length === 0 ? (
          <Card className="mt-4 p-8 text-center text-sm text-slate-400">No payroll runs yet.</Card>
        ) : (
          <Card className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="bg-cream text-left text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Client</th>
                  <th className="px-4 py-2.5 font-semibold">Period</th>
                  <th className="px-4 py-2.5 font-semibold">Stage</th>
                  <th className="px-4 py-2.5 font-semibold">Employees</th>
                  <th className="px-4 py-2.5 font-semibold">Gross pay</th>
                  <th className="px-4 py-2.5 font-semibold">Net disbursed</th>
                  <th className="px-4 py-2.5 text-right font-semibold" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {[...db.payrollRuns]
                  .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
                  .map((r) => {
                    const c = db.clients.find((x) => x.id === r.clientId)
                    const t = computeTotals(r.employees.map(computeRow))
                    return (
                      <tr key={r.id} className="hover:bg-cream/60">
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {c ? c.name : 'Unknown client'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{r.periodLabel}</td>
                        <td className="px-4 py-3">
                          <Badge tone={STAGE_TONES[r.stage]}>{r.stage}</Badge>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-slate-600">{r.employees.length}</td>
                        <td className="px-4 py-3 tabular-nums text-slate-700">{ugx(t.gross)}</td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-pine-900">
                          {ugx(t.net)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openRun(r)}
                            className="text-xs font-bold text-pine-700 hover:text-pine-900"
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </Card>
        )}

        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          <Disclaimer>{PAYROLL_DISCLAIMER}</Disclaimer>
          <Disclaimer>
            Payroll amounts are computed with the same indicative rate engine as the calculators:
            NSSF 5% (employee) and 10% (employer) and monthly PAYE bands (0 to 40%), per the Income
            Tax (Amendment) Act 2025 and NSSF Act (as amended). Verify against current law before
            production use. This demo stores data only in your browser.
          </Disclaimer>
        </div>
      </div>

      {payslip && <Payslip slip={payslip} onClose={() => setPayslip(null)} />}
    </div>
  )
}
