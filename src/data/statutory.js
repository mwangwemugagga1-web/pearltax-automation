import { filingStatus, monthLabel } from '../lib/dates.js'

// ---------------------------------------------------------------------------
// Uganda statutory obligations & deadline engine.
//
// These defaults reflect the common understanding of Ugandan filing
// deadlines (Income Tax Act / VAT Act / NSSF Act, as amended). They are
// intentionally data-driven: edit this file to change due dates, or add
// new obligations, without touching any page code.
// ---------------------------------------------------------------------------

export const OBLIGATIONS = [
  {
    key: 'PAYE',
    label: 'PAYE return & remittance',
    short: 'PAYE',
    category: 'Payroll',
    freq: 'Monthly',
    rule: { type: 'monthly', day: 15, offset: 1 },
    note: 'Monthly PAYE return and remittance due by the 15th of the following month · Income Tax Act (as amended).',
  },
  {
    key: 'NSSF',
    label: 'NSSF contributions (5% employee + 10% employer)',
    short: 'NSSF',
    category: 'Payroll',
    freq: 'Monthly',
    rule: { type: 'monthly', day: 15, offset: 1 },
    note: 'NSSF contributions fall due by the 15th of the following month · NSSF Act (as amended). Not a tax, but tracked as payroll compliance.',
  },
  {
    key: 'VAT',
    label: 'VAT return & payment',
    short: 'VAT',
    category: 'VAT',
    freq: 'Monthly',
    rule: { type: 'monthly', day: 15, offset: 1 },
    note: 'Monthly VAT return and net tax due · VAT Act (as amended). Confirm the current URA e-tax schedule.',
  },
  {
    key: 'WHT',
    label: 'Withholding tax return & remittance',
    short: 'WHT',
    category: 'Withholding',
    freq: 'Monthly',
    rule: { type: 'monthly', day: 15, offset: 1 },
    note: 'Monthly WHT return and remittance due by the 15th of the following month.',
  },
  {
    key: 'EXCISE',
    label: 'Excise duty return & payment',
    short: 'Excise',
    category: 'Indirect',
    freq: 'Monthly',
    rule: { type: 'monthly', day: 15, offset: 1 },
    note: 'Monthly excise returns due by the 15th of the following month for licensed excise taxpayers.',
  },
  {
    key: 'CIT-RETURN',
    label: 'Annual income tax return',
    short: 'CIT return',
    category: 'Income tax',
    freq: 'Annual',
    rule: { type: 'fyPlusMonths', months: 6 },
    note: 'Annual self-assessment return due 6 months after the financial year-end · e.g. 31 December for a 30 June year-end.',
  },
  {
    key: 'PIT-RETURN',
    label: 'Personal income tax return',
    short: 'PIT return',
    category: 'Income tax',
    freq: 'Annual',
    rule: { type: 'fixedAnnual', month: 2, day: 31 },
    note: 'Individuals with income beyond PAYE file by 31 March for the prior calendar year.',
  },
  {
    key: 'RENTAL-Q',
    label: 'Rental income tax instalment',
    short: 'Rental',
    category: 'Income tax',
    freq: 'Quarterly',
    rule: { type: 'quarterlyEnds' },
    note: 'Quarterly instalments for individual rental income at the close of Mar/Jun/Sep/Dec · verify current URA practice.',
  },
]

function isoFromDate(d) {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)
}

export function isoDate(y, mIndex, day) {
  return new Date(Date.UTC(y, mIndex, day)).toISOString().slice(0, 10)
}

// Generate upcoming (and just-lapsed) occurrences for one obligation.
// `back` days of recent past are included so unfiled items surface as
// overdue; `ahead` days of future occurrences populate the calendar.
export function occurrences(ob, opts = {}) {
  const { from = new Date(), back = 45, ahead = 95, fyEndMonth = 5 } = opts
  const now = new Date(from)
  now.setHours(0, 0, 0, 0)
  const min = new Date(now)
  min.setDate(min.getDate() - back)
  const max = new Date(now)
  max.setDate(max.getDate() + ahead)
  const rows = []

  if (ob.rule.type === 'monthly') {
    const { day, offset } = ob.rule
    const startPeriod = new Date(min.getFullYear(), min.getMonth() - offset, 1)
    const endPeriod = new Date(max.getFullYear(), max.getMonth() - offset, 1)
    for (let p = new Date(startPeriod); p <= endPeriod; p.setMonth(p.getMonth() + 1)) {
      const py = p.getFullYear()
      const pm = p.getMonth()
      const due = new Date(py, pm + offset, day)
      if (due < min || due > max) continue
      rows.push({ dueISO: isoFromDate(due), periodLabel: monthLabel(py, pm) })
    }
  } else if (ob.rule.type === 'fixedAnnual') {
    const { month, day } = ob.rule
    for (let y = min.getFullYear() - 1; y <= max.getFullYear() + 1; y++) {
      const due = new Date(y, month, day)
      if (due < min || due > max) continue
      rows.push({ dueISO: isoFromDate(due), periodLabel: 'Calendar year ' + (y - 1) })
    }
  } else if (ob.rule.type === 'fyPlusMonths') {
    const months = ob.rule.months
    for (let y = min.getFullYear() - 1; y <= max.getFullYear() + 1; y++) {
      const fye = new Date(y, fyEndMonth + 1, 0) // last day of FY-end month
      const due = new Date(y, fyEndMonth + months + 1, 0) // last day of (fyEndMonth + months)
      if (due < min || due > max) continue
      rows.push({
        dueISO: isoFromDate(due),
        periodLabel:
          'FY ended ' +
          fye.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      })
    }
  } else if (ob.rule.type === 'quarterlyEnds') {
    for (let y = min.getFullYear() - 1; y <= max.getFullYear() + 1; y++) {
      for (const qm of [2, 5, 8, 11]) {
        const due = new Date(y, qm + 1, 0)
        if (due < min || due > max) continue
        rows.push({
          dueISO: isoFromDate(due),
          periodLabel:
            'Quarter ending ' +
            due.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        })
      }
    }
  }

  rows.sort((a, b) => a.dueISO.localeCompare(b.dueISO))
  return rows
}

// Full practice calendar: every client x every registered obligation,
// with filed/overdue status. filings = [{clientId, obKey, periodLabel, ...}]
export function calendarRows(clients, filings, opts = {}) {
  const rows = []
  for (const c of clients) {
    for (const key of c.obligations || []) {
      const ob = OBLIGATIONS.find((o) => o.key === key)
      if (!ob) continue
      const occ = occurrences(ob, { fyEndMonth: c.fyEndMonth ?? 5, ...opts })
      for (const o of occ) {
        const rec = (filings || []).find(
          (f) => f.clientId === c.id && f.obKey === key && f.periodLabel === o.periodLabel,
        )
        rows.push({
          client: c,
          ob,
          dueISO: o.dueISO,
          periodLabel: o.periodLabel,
          filed: !!rec,
          filedAt: rec && rec.filedAt,
          status: filingStatus(o.dueISO, !!rec),
        })
      }
    }
  }
  rows.sort((a, b) => a.dueISO.localeCompare(b.dueISO))
  return rows
}

export function obByKey(key) {
  return OBLIGATIONS.find((o) => o.key === key)
}
