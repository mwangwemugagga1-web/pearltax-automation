import { RATES, payeFromTaxableMonthly } from './taxRates.js'
import { monthLabel } from './dates.js'

// ---------------------------------------------------------------------------
// Payroll processing cycle: stages & computation helpers.
//
// One "run" = one client's payroll for one period (calendar month).
// An employee record is stored as:
//   { id, name, category, basic, allowances: [{ id, name, category, amount,
//     taxable, nssf }] }
// Older records with only { id, name, gross } still work: gross is treated as
// basic pay. Statutory amounts are derived fresh from the current rate engine.
//
// Allowance treatment:
//   gross      = basic + every allowance amount
//   taxable    = basic + allowances flagged taxable, less employee NSSF
//   NSSF base  = basic + allowances flagged nssf
// Reimbursement-only allowances (receipted travel, business expenses) sit
// outside gross unless added as "Other allowance" rows.
// ---------------------------------------------------------------------------

export const STAGES = ['Inputs', 'Computation', 'Approval', 'Payment', 'Filed']

export const STAGE_TONES = {
  Inputs: 'sky',
  Computation: 'violet',
  Approval: 'amber',
  Payment: 'emerald',
  Filed: 'emerald',
}

// Action shown on the "advance stage" button for each current stage
export const STAGE_ACTIONS = {
  Inputs: 'Validate & compute',
  Computation: 'Send for approval',
  Approval: 'Approve & pay',
  Payment: 'File PAYE & NSSF',
}

export function periodOptions(n = 3, d = new Date()) {
  const opts = []
  for (let i = 0; i < n; i++) {
    const p = new Date(d.getFullYear(), d.getMonth() - i, 1)
    opts.push(monthLabel(p.getFullYear(), p.getMonth()))
  }
  return opts
}

// Fill in defaults so legacy { gross } records and newer allowance records
// can be processed by the same engine.
export function normaliseEmployee(emp = {}) {
  const allowances = Array.isArray(emp.allowances)
    ? emp.allowances.map((a) => ({
        id: a.id || 'al_' + Math.random().toString(36).slice(2, 8),
        typeId: a.typeId || '',
        name: a.name || 'Allowance',
        category: a.category || 'Cash benefits',
        amount: Math.max(0, Number(a.amount) || 0),
        taxable: a.taxable !== false,
        nssf: a.nssf !== false,
      }))
    : []
  const hasBasic = emp.basic !== undefined && emp.basic !== null && emp.basic !== ''
  const basic = Math.max(0, Number(hasBasic ? emp.basic : emp.gross) || 0)
  return {
    ...emp,
    category: emp.category || 'Full-time',
    basic,
    allowances,
  }
}

// Compute one employee row: basic + allowances -> gross, NSSF, PAYE, net.
// For a legacy { gross } record this gives exactly the same result as before:
// NSSF 5% of gross, PAYE on gross less employee NSSF, net = gross - NSSF - PAYE.
export function computeRow(emp) {
  const e = normaliseEmployee(emp)
  const allowanceTotal = e.allowances.reduce((s, a) => s + a.amount, 0)
  const gross = e.basic + allowanceTotal
  const taxableBeforeNssf =
    e.basic + e.allowances.reduce((s, a) => s + (a.taxable ? a.amount : 0), 0)
  const nssfBase = e.basic + e.allowances.reduce((s, a) => s + (a.nssf ? a.amount : 0), 0)
  const nssfE = nssfBase * RATES.nssf.employee
  const nssfEr = nssfBase * RATES.nssf.employer
  const taxable = Math.max(0, taxableBeforeNssf - nssfE)
  const paye = payeFromTaxableMonthly(taxable)
  const net = gross - nssfE - paye
  return {
    ...e,
    gross,
    allowanceTotal,
    taxablePay: taxable,
    nssfBase,
    nssfE,
    nssfEr,
    paye,
    net,
  }
}

export function computeTotals(rows) {
  return rows.reduce(
    (t, r) => ({
      basic: t.basic + (r.basic || 0),
      allowances: t.allowances + (r.allowanceTotal || 0),
      gross: t.gross + r.gross,
      paye: t.paye + r.paye,
      nssfE: t.nssfE + r.nssfE,
      nssfEr: t.nssfEr + r.nssfEr,
      net: t.net + r.net,
    }),
    { basic: 0, allowances: 0, gross: 0, paye: 0, nssfE: 0, nssfEr: 0, net: 0 },
  )
}

// Copy an employee from one month's run into a new run, preserving the
// category, basic pay and allowances (legacy gross-only records become basic).
export function cloneEmployeeForRun(e) {
  const n = normaliseEmployee(e)
  return {
    id: 'emp_' + Math.random().toString(36).slice(2, 10),
    name: n.name,
    category: n.category,
    basic: n.basic,
    allowances: n.allowances.map((a) => ({ ...a, id: 'al_' + Math.random().toString(36).slice(2, 8) })),
  }
}
