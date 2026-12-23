import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Card, Disclaimer, INPUT_CLS, SectionTitle } from '../components/ui.jsx'
import { RATES, computePaye, computeVat, computeWht, computeCit, computeRental } from '../lib/taxRates.js'
import { ugx, num } from '../lib/dates.js'

function NumInput({ value, onChange, step = 1000 }) {
  return (
    <input
      type="number"
      min="0"
      step={step}
      value={value}
      onChange={(e) => onChange(Math.max(0, parseFloat(e.target.value) || 0))}
      className={INPUT_CLS}
    />
  )
}

function Row({ label, value, strong = false, muted = false }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 border-b border-slate-100 py-2.5 text-sm last:border-0 ${
        strong ? 'font-bold text-slate-900' : muted ? 'text-slate-500' : 'text-slate-700'
      }`}
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

const TABS = [
  { key: 'paye', label: 'PAYE', icon: 'users' },
  { key: 'vat', label: 'VAT', icon: 'receipt' },
  { key: 'wht', label: 'Withholding', icon: 'wallet' },
  { key: 'cit', label: 'Corporate', icon: 'building' },
  { key: 'rental', label: 'Rental income', icon: 'mapPin' },
]

// ---------------------------------------------------------------- PAYE ------
function PayePanel() {
  const [gross, setGross] = useState(2000000)
  const c = computePaye(gross)
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <label className="block text-xs font-semibold text-slate-700">
          Gross monthly salary (UGX)
        </label>
        <div className="mt-2">
          <NumInput value={gross} onChange={setGross} step={50000} />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Try: 500,000 · 2,000,000 · 12,000,000 (hits the 40% top band)
        </p>
        <div className="mt-4">
          <Row label="Gross salary" value={ugx(c.grossMonthly)} />
          <Row label="NSSF · employee (5%)" value={'− ' + ugx(c.nssfEmployee)} muted />
          <Row label="Taxable income (after NSSF)" value={ugx(c.taxable)} />
          <Row label="PAYE" value={'− ' + ugx(c.paye)} strong />
          <Row
            label="Net take-home"
            value={ugx(c.net)}
            strong
          />
          <Row label="NSSF · employer cost (10%)" value={ugx(c.nssfEmployer)} muted />
          <Row
            label="Effective PAYE rate"
            value={(c.effectiveRate * 100).toFixed(1) + '%'}
            muted
          />
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900">Monthly band computation</h3>
        <p className="mt-1 text-xs text-slate-500">
          Chargeable income = gross less the 5% employee NSSF contribution.
        </p>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 font-semibold">Band (UGX)</th>
              <th className="py-2 text-right font-semibold">Amount</th>
              <th className="py-2 text-right font-semibold">Rate</th>
              <th className="py-2 text-right font-semibold">Tax</th>
            </tr>
          </thead>
          <tbody>
            {c.bands.length === 0 && (
              <tr>
                <td colSpan="4" className="py-3 text-slate-500">
                  No chargeable income.
                </td>
              </tr>
            )}
            {c.bands.map((b) => (
              <tr key={b.range} className="border-b border-slate-100">
                <td className="py-2 text-slate-700">{b.range}</td>
                <td className="py-2 text-right tabular-nums text-slate-700">{num(b.amount)}</td>
                <td className="py-2 text-right tabular-nums text-slate-700">
                  {(b.rate * 100).toFixed(0)}%
                </td>
                <td className="py-2 text-right font-semibold tabular-nums text-slate-900">
                  {num(b.tax)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          The top 40% band (30% + 10% surcharge) applies to monthly chargeable income above UGX
          10,000,000 · Income Tax (Amendment) Act 2025.
        </p>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- VAT -------
function VatPanel() {
  const [amount, setAmount] = useState(10000000)
  const [mode, setMode] = useState('add')
  const c = computeVat(amount, mode)
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <label className="block text-xs font-semibold text-slate-700">Amount (UGX)</label>
        <div className="mt-2">
          <NumInput value={amount} onChange={setAmount} step={100000} />
        </div>
        <div className="mt-4 flex gap-2">
          {[
            ['add', 'Add VAT (price excludes VAT)'],
            ['extract', 'Extract VAT (price includes VAT)'],
          ].map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mode === m
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">Standard rate: 18% (VAT Act, as amended).</p>
      </Card>
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900">Result</h3>
        <div className="mt-4">
          <Row label="Net (excluding VAT)" value={ugx(c.net)} />
          <Row label="VAT at 18%" value={ugx(c.vat)} strong />
          <Row label="Gross (including VAT)" value={ugx(c.gross)} strong />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          EFRIS requires VAT to be shown separately on e-invoices · use “Add VAT” when pricing and
          “Extract VAT” to check the VAT in a tax-inclusive price.
        </p>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- WHT -------
function WhtPanel() {
  const [catKey, setCatKey] = useState(RATES.wht[3].key)
  const [residency, setResidency] = useState('resident')
  const [gross, setGross] = useState(20000000)
  const c = computeWht(gross, catKey, residency)
  const residentUnavailable = c.category.resident === null
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <label className="block text-xs font-semibold text-slate-700">Payment type</label>
        <select
          value={catKey}
          onChange={(e) => setCatKey(e.target.value)}
          className={INPUT_CLS + ' mt-2'}
        >
          {RATES.wht.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>

        <label className="mt-4 block text-xs font-semibold text-slate-700">Recipient</label>
        <div className="mt-2 flex gap-2">
          {[
            ['resident', 'Resident'],
            ['non-resident', 'Non-resident'],
          ].map(([r, label]) => (
            <button
              key={r}
              type="button"
              onClick={() => setResidency(r)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                (residentUnavailable ? 'non-resident' : residency) === r
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-xs font-semibold text-slate-700">
          Gross payment (UGX)
        </label>
        <div className="mt-2">
          <NumInput value={gross} onChange={setGross} step={1000000} />
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900">Result</h3>
        <div className="mt-4">
          <Row label="Withholding rate" value={(c.rate * 100).toFixed(0) + '%'} muted />
          <Row label="Gross payment" value={ugx(gross)} />
          <Row label="Withholding tax" value={'− ' + ugx(c.wht)} strong />
          <Row label="Net paid to recipient" value={ugx(c.net)} strong />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Withheld tax is creditable by the recipient against their annual income tax · ensure
          withholding certificates are issued each month. Treaty relief may reduce non-resident
          rates where conditions are met.
        </p>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- CIT -------
function CitPanel() {
  const [profit, setProfit] = useState(150000000)
  const c = computeCit(profit)
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <label className="block text-xs font-semibold text-slate-700">
          Chargeable / taxable profit for the year (UGX)
        </label>
        <div className="mt-2">
          <NumInput value={profit} onChange={setProfit} step={1000000} />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          This is profit after allowable deductions and capital allowances.
        </p>
      </Card>
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900">Result</h3>
        <div className="mt-4">
          <Row label="Taxable profit" value={ugx(profit)} />
          <Row label="Corporate income tax at 30%" value={ugx(c.tax)} strong />
          <Row label="Profit after tax" value={ugx(c.net)} strong />
          <Row label="Effective rate" value={(c.rate * 100).toFixed(0) + '%'} muted />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Standard corporate rate: 30%. Special regimes (e.g. certain exempt organisations, licensed
          funds and free-zone incentives) may differ · ask about our tax health check.
        </p>
      </Card>
    </div>
  )
}

// ------------------------------------------------------------- Rental -------
function RentalPanel() {
  const [mode, setMode] = useState('individual')
  const [gross, setGross] = useState(24000000)
  const [expenses, setExpenses] = useState(6000000)
  const c = computeRental(gross, mode, expenses)
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <div className="flex gap-2">
          {[
            ['individual', 'Individual landlord'],
            ['company', 'Company'],
          ].map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mode === m
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-xs font-semibold text-slate-700">
          Gross rental income for the year (UGX)
        </label>
        <div className="mt-2">
          <NumInput value={gross} onChange={setGross} step={1000000} />
        </div>
        {mode === 'company' && (
          <>
            <label className="mt-4 block text-xs font-semibold text-slate-700">
              Deductible expenses (UGX)
            </label>
            <div className="mt-2">
              <NumInput value={expenses} onChange={setExpenses} step={500000} />
            </div>
          </>
        )}
      </Card>
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900">Result</h3>
        <div className="mt-4">
          <Row label="Gross rental income" value={ugx(gross)} />
          <Row label="Chargeable income" value={ugx(c.chargeable)} />
          <Row label={`Tax at ${(c.rate * 100).toFixed(0)}%`} value={ugx(c.tax)} strong />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          {c.basis}
          {mode === 'individual' && (
            <>
              {' '}
              The first UGX 2,640,000 of annual gross rent (UGX 220,000/month) is below the
              chargeable threshold.
            </>
          )}
        </p>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- page ------
export default function Calculators() {
  const [tab, setTab] = useState('paye')
  const panel =
    tab === 'paye' ? <PayePanel /> :
    tab === 'vat' ? <VatPanel /> :
    tab === 'wht' ? <WhtPanel /> :
    tab === 'cit' ? <CitPanel /> :
    <RentalPanel />

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Client tools"
        title="Uganda tax calculators"
        sub="Live, indicative computations built on the same rate engine the platform uses · PAYE, VAT, withholding, corporate and rental income."
      />

      <div className="mt-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t.key
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-emerald-500'
            }`}
          >
            <Icon name={t.icon} className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">{panel}</div>

      <div className="mx-auto mt-8 max-w-3xl">
        <Disclaimer>
          {RATES.reviewedLabel} These calculators are for demonstration only and do not constitute
          tax advice · engage a professional before acting.
        </Disclaimer>
      </div>
    </div>
  )
}
