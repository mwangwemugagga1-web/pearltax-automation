import {
  RATES,
  payeFromTaxableMonthly,
  computeRental,
  computeWht,
} from '../lib/taxRates.js'

// ---------------------------------------------------------------------------
// Uganda filing catalogue · every major tax head with a filing form schema
// and a transparent computation. Figures are indicative (FY 2025/26) and
// configurable; confirm the current Act / Finance Act and URA practice.
//
// Field types:  money | percent | select
// compute(values) must return:
//   { total, lines: [{ label, amount, strong? }], note?, invalid? }
// `invalid` disables submission and is shown as an error.
// ---------------------------------------------------------------------------

const n = (v) => {
  const x = Number(String(v ?? '').replace(/,/g, '').trim())
  return Number.isFinite(x) ? x : 0
}

const money = (key, label, hint, placeholder = '0') => ({
  key,
  label,
  type: 'money',
  placeholder,
  hint,
})

// Turnover tax bands · INDICATIVE demo bands for the small-business regime.
// Confirm the current Finance Act schedule before relying on them.
export const TURNOVER_BANDS = [
  { upTo: 10000000, rate: 0.005, label: 'Up to UGX 10m' },
  { upTo: 50000000, rate: 0.01, label: 'UGX 10m to 50m' },
  { upTo: 200000000, rate: 0.015, label: 'UGX 50m to 200m' },
]

export const TAX_TYPES = [
  // ------------------------------------------------------------------ PAYE
  {
    key: 'PAYE',
    name: 'PAYE',
    fullName: 'Pay As You Earn (employment income tax)',
    category: 'Employment',
    icon: 'users',
    blurb:
      'Monthly tax withheld from employees’ pay and remitted to URA. The filing desk computes PAYE on total monthly chargeable pay using the graduated bands.',
    freq: 'Monthly',
    due: 'By the 15th of the following month',
    formName: 'PAYE monthly return',
    lawId: 'income-tax',
    obligationKey: 'PAYE',
    periodMode: 'monthly',
    official: 'URA e-services · PAYE return',
    fields: [
      money(
        'chargeable',
        'Total chargeable employment income for the month (UGX)',
        'Gross pay for the month less employee NSSF (5%). For per-employee accuracy use the Payroll cycle, which files PAYE automatically when the cycle reaches “Filed”.',
        'e.g. 18,000,000',
      ),
    ],
    compute(v) {
      const chargeable = n(v.chargeable)
      const paye = payeFromTaxableMonthly(chargeable)
      return {
        total: paye,
        lines: [
          { label: 'Chargeable employment income', amount: chargeable },
          { label: 'PAYE at graduated monthly bands (0% to 40%)', amount: paye, strong: true },
        ],
        note: 'Bands: 0% to 235,000 · 10% to 335,000 · 20% to 410,000 · 30% to 10,000,000 · 40% above. Aggregating several employees into one total can differ slightly from per-employee PAYE · use Payroll for the exact figure.',
      }
    },
  },

  // ------------------------------------------------------------------ NSSF
  {
    key: 'NSSF',
    name: 'NSSF',
    fullName: 'National Social Security Fund contributions',
    category: 'Employment',
    icon: 'shield',
    blurb:
      'Monthly social-security contributions · 5% deducted from employees and 10% paid by the employer on gross pay.',
    freq: 'Monthly',
    due: 'By the 15th of the following month',
    formName: 'NSSF monthly contribution schedule',
    lawId: 'nssf',
    obligationKey: 'NSSF',
    periodMode: 'monthly',
    official: 'NSSF employer portal',
    fields: [
      money(
        'gross',
        'Total gross monthly payroll (UGX)',
        'Before any deductions. NSSF is computed on gross pay.',
        'e.g. 24,000,000',
      ),
    ],
    compute(v) {
      const gross = n(v.gross)
      const employee = gross * RATES.nssf.employee
      const employer = gross * RATES.nssf.employer
      return {
        total: employee + employer,
        lines: [
          { label: 'Employee contribution (5%)', amount: employee },
          { label: 'Employer contribution (10%)', amount: employer },
          { label: 'Total remitted to NSSF (15%)', amount: employee + employer, strong: true },
        ],
        note: 'The employee share is deducted from pay; the employer share is an additional cost to the business.',
      }
    },
  },

  // ------------------------------------------------------------------ VAT
  {
    key: 'VAT',
    name: 'VAT',
    fullName: 'Value Added Tax',
    category: 'Indirect tax',
    icon: 'receipt',
    blurb:
      'Monthly VAT return of output tax on standard-rated sales less input tax on standard-rated purchases, at 18%.',
    freq: 'Monthly',
    due: 'By the 15th of the following month',
    formName: 'VAT return (monthly)',
    lawId: 'vat',
    obligationKey: 'VAT',
    periodMode: 'monthly',
    official: 'URA e-services · VAT return',
    fields: [
      money(
        'sales',
        'Standard-rated sales (exclusive of VAT) (UGX)',
        'Exclude zero-rated exports and exempt supplies. EFRIS sales reports are the usual source.',
        'e.g. 120,000,000',
      ),
      money(
        'purchases',
        'Standard-rated purchases and expenses (exclusive of VAT) (UGX)',
        'Only purchases supported by valid tax invoices / EFRIS receipts.',
        'e.g. 65,000,000',
      ),
    ],
    compute(v) {
      const sales = n(v.sales)
      const purchases = n(v.purchases)
      const output = sales * RATES.vat.rate
      const input = purchases * RATES.vat.rate
      const net = output - input
      const payable = Math.max(0, net)
      const credit = Math.max(0, -net)
      return {
        total: payable,
        lines: [
          { label: 'Output VAT on standard-rated sales (18%)', amount: output },
          { label: 'Less: input VAT on standard-rated purchases (18%)', amount: -input },
          { label: 'Net VAT before credit brought forward', amount: net, strong: true },
          ...(credit > 0
            ? [{ label: 'Credit carried forward to next period', amount: credit }]
            : []),
        ],
        note:
          credit > 0
            ? 'Input tax exceeds output tax · the return is a credit return. The credit is carried forward to offset future VAT (or refund claimed separately).'
            : 'Pay the net VAT by the 15th through URA e-services / the designated bank.',
      }
    },
  },

  // ------------------------------------------------------------------ WHT
  {
    key: 'WHT',
    name: 'WHT',
    fullName: 'Withholding tax',
    category: 'Withholding',
    icon: 'wallet',
    blurb:
      'Tax withheld at source on payments such as dividends, interest, royalties, management fees, government supplies and non-resident rent.',
    freq: 'Monthly',
    due: 'By the 15th of the following month',
    formName: 'WHT return & remittance schedule',
    lawId: 'income-tax',
    obligationKey: 'WHT',
    periodMode: 'monthly',
    official: 'URA e-services · withholding tax return',
    fields: [
      {
        key: 'category',
        label: 'Type of payment',
        type: 'select',
        options: RATES.wht.map((c) => ({ value: c.key, label: c.label })),
      },
      {
        key: 'residency',
        label: 'Payee residency',
        type: 'select',
        options: [
          { value: 'resident', label: 'Resident' },
          { value: 'non-resident', label: 'Non-resident' },
        ],
      },
      money(
        'gross',
        'Gross amount paid / credited (UGX)',
        'Before withholding. For rent paid to a non-resident landlord, enter the gross rent.',
        'e.g. 20,000,000',
      ),
    ],
    compute(v) {
      const cat = RATES.wht.find((c) => c.key === v.category) || RATES.wht[0]
      const residency = v.residency === 'non-resident' ? 'non-resident' : 'resident'
      const res = computeWht(n(v.gross), cat.key, residency)
      const rate = res.rate
      const wht = res.wht
      return {
        total: wht,
        lines: [
          { label: 'Gross payment', amount: n(v.gross) },
          { label: `WHT · ${cat.label} (${residency}, ${(rate * 100).toFixed(rate * 100 % 1 === 0 ? 0 : 1)}%)`, amount: wht, strong: true },
          { label: 'Net paid to the payee', amount: n(v.gross) - wht },
        ],
        note:
          rate === 0
            ? 'No WHT rate is prescribed for this combination · e.g., rent paid to a resident landlord is not subject to WHT under this schedule.'
            : 'WHT rates are indicative (Income Tax Act / Finance Act 2025). Issue the payee a WHT credit certificate.',
      }
    },
  },

  // ------------------------------------------------------------------ CIT
  {
    key: 'CIT',
    name: 'Corporate tax',
    fullName: 'Corporate income tax (annual return)',
    category: 'Income tax',
    icon: 'building',
    blurb:
      'Annual self-assessment return of company income tax at 30%, plus provisional instalment planning.',
    freq: 'Annual',
    due: 'Within 6 months of the financial year-end',
    formName: 'Annual income tax return (companies)',
    lawId: 'income-tax',
    obligationKey: 'CIT-RETURN',
    periodMode: 'fyPlusMonths',
    official: 'URA e-services · annual income tax return',
    fields: [
      money('profit', 'Accounting profit / (loss) before tax (UGX)', 'Per the audited or management accounts for the year.', 'e.g. 180,000,000'),
      money('addBacks', 'Add-backs / disallowable expenses (UGX)', 'e.g. non-deductible entertainment, fines, excessive interest, depreciation.', '0'),
      money('capitalAllowances', 'Capital allowances & approved deductions (UGX)', 'Wear-and-tear, industrial building and other allowances for the year.', '0'),
      money('losses', 'Losses brought forward utilised (UGX)', 'Subject to the loss-relief restrictions in the Act.', '0'),
      money('taxPaid', 'Provisional / instalment tax already paid (UGX)', 'Credit for provisional returns and WHT credits on income.', '0'),
    ],
    compute(v) {
      const profit = n(v.profit)
      const addBacks = n(v.addBacks)
      const capAllow = n(v.capitalAllowances)
      const losses = n(v.losses)
      const taxPaid = n(v.taxPaid)
      const taxable = Math.max(0, profit + addBacks - capAllow - losses)
      const tax = taxable * RATES.cit.rate
      const balance = Math.max(0, tax - taxPaid)
      const credit = Math.max(0, taxPaid - tax)
      return {
        total: balance,
        lines: [
          { label: 'Accounting profit before tax', amount: profit },
          { label: 'Add: disallowable expenses', amount: addBacks },
          { label: 'Less: capital allowances & approved deductions', amount: -capAllow },
          { label: 'Less: losses brought forward utilised', amount: -losses },
          { label: 'Chargeable (taxable) income', amount: taxable },
          { label: 'Corporate income tax at 30%', amount: tax, strong: true },
          { label: 'Less: provisional / instalment tax paid', amount: -taxPaid },
          { label: credit > 0 ? 'Credit available' : 'Balance payable with the return', amount: credit > 0 ? credit : balance, strong: true },
        ],
        note: 'Companies also file provisional returns during the year. Where taxPaid exceeds the liability the excess is a credit (refund / offset).',
      }
    },
  },

  // ------------------------------------------------------------------ PIT
  {
    key: 'PIT',
    name: 'Personal income tax',
    fullName: 'Individual income tax return (non-PAYE income)',
    category: 'Income tax',
    icon: 'user',
    blurb:
      'Annual return for individuals with income beyond PAYE · business, professional, rental or other income. Resident individuals use the graduated bands.',
    freq: 'Annual',
    due: 'By 31 March for the preceding calendar year',
    formName: 'Individual income tax return',
    lawId: 'income-tax',
    obligationKey: 'PIT-RETURN',
    periodMode: 'calendarYearPIT',
    official: 'URA e-services · individual income tax return',
    fields: [
      money('income', 'Total annual chargeable income (UGX)', 'After allowable expenses and deductions, for the calendar year.', 'e.g. 60,000,000'),
      {
        key: 'residency',
        label: 'Residency',
        type: 'select',
        options: [
          { value: 'resident', label: 'Resident · graduated annual bands' },
          { value: 'non-resident', label: 'Non-resident · 30% flat' },
        ],
      },
      money('credits', 'Tax already paid / credits (PAYE, WHT, instalments) (UGX)', 'Credit for tax withheld or paid during the year.', '0'),
    ],
    compute(v) {
      const income = n(v.income)
      const credits = n(v.credits)
      const nonRes = v.residency === 'non-resident'
      const tax = nonRes ? income * 0.3 : payeFromTaxableMonthly(income / 12) * 12
      const balance = Math.max(0, tax - credits)
      const refund = Math.max(0, credits - tax)
      return {
        total: balance,
        lines: [
          { label: 'Annual chargeable income', amount: income },
          ...(nonRes
            ? [{ label: 'Income tax · non-resident (30% flat)', amount: tax, strong: true }]
            : [{ label: 'Income tax · graduated annual bands (12 × monthly PAYE scale)', amount: tax, strong: true }]),
          { label: 'Less: tax already paid / credits', amount: -credits },
          { label: refund > 0 ? 'Refund / credit due' : 'Balance payable', amount: refund > 0 ? refund : balance, strong: true },
        ],
        note: 'Resident individuals are taxed on annual chargeable income at the equivalent of the monthly PAYE bands (0% to 40%).',
      }
    },
  },

  // ------------------------------------------------------------------ RENTAL
  {
    key: 'RENTAL',
    name: 'Rental income',
    fullName: 'Rental income tax',
    category: 'Income tax',
    icon: 'landmark',
    blurb:
      'Annual tax on rental income · individuals pay 20% on gross rent above the threshold; companies pay 30% on net rental income.',
    freq: 'Annual (quarterly instalments tracked separately)',
    due: 'Quarterly instalments; annual reconciliation with the income tax return',
    formName: 'Rental income return',
    lawId: 'income-tax',
    obligationKey: null,
    periodMode: 'calendarYear',
    official: 'URA e-services · rental income tax',
    fields: [
      {
        key: 'mode',
        label: 'Landlord type',
        type: 'select',
        options: [
          { value: 'individual', label: 'Individual · 20% on gross rent above the threshold' },
          { value: 'company', label: 'Company · 30% on net rental income' },
        ],
      },
      money('gross', 'Gross rental income for the year (UGX)', 'Total rent received or receivable in the year.', 'e.g. 36,000,000'),
      money('expenses', 'Allowable expenses (companies only) (UGX)', 'e.g. repairs, rates, insurance, management fees. Ignored for individuals.', '0'),
    ],
    compute(v) {
      const mode = v.mode === 'company' ? 'company' : 'individual'
      const gross = n(v.gross)
      const r = computeRental(gross, mode, n(v.expenses))
      return {
        total: r.tax,
        lines: [
          { label: 'Gross rental income', amount: gross },
          ...(mode === 'individual'
            ? [{ label: 'Less: annual threshold (UGX 2,640,000)', amount: -RATES.rental.individualThreshold }]
            : [{ label: 'Less: allowable expenses', amount: -n(v.expenses) }]),
          { label: 'Chargeable rental income', amount: r.chargeable },
          { label: `Rental income tax at ${(r.rate * 100).toFixed(0)}%`, amount: r.tax, strong: true },
        ],
        note: r.basis + ' Quarterly instalments for individuals are tracked on the compliance calendar.',
      }
    },
  },

  // ------------------------------------------------------------------ TURNOVER
  {
    key: 'TURNOVER',
    name: 'Turnover tax',
    fullName: 'Turnover tax (small business / presumptive regime)',
    category: 'Income tax',
    icon: 'pulse',
    blurb:
      'Simplified annual tax for small businesses with turnover below the statutory threshold · a small percentage of annual turnover.',
    freq: 'Annual',
    due: 'Per the Finance Act schedule (commonly 4 months after the year-end)',
    formName: 'Turnover tax return',
    lawId: 'finance-2025',
    obligationKey: null,
    periodMode: 'calendarYear',
    official: 'URA e-services · turnover tax',
    fields: [
      money('turnover', 'Annual turnover (gross business receipts) (UGX)', 'Total sales for the year. The regime applies up to UGX 200m · above that, file CIT or PIT.', 'e.g. 24,000,000'),
    ],
    compute(v) {
      const turnover = n(v.turnover)
      const top = TURNOVER_BANDS[TURNOVER_BANDS.length - 1]
      if (turnover > top.upTo) {
        return {
          total: 0,
          lines: [{ label: 'Annual turnover', amount: turnover }],
          invalid: `Turnover above UGX ${top.upTo.toLocaleString('en-US')} is outside the turnover tax regime · file corporate or personal income tax instead.`,
        }
      }
      const band = TURNOVER_BANDS.find((b) => turnover <= b.upTo) || top
      const tax = turnover * band.rate
      return {
        total: tax,
        lines: [
          { label: 'Annual turnover', amount: turnover },
          { label: `Band: ${band.label} at ${(band.rate * 100).toFixed(1)}%`, amount: tax, strong: true },
        ],
        note: 'Indicative bands for this demo · confirm the current Finance Act schedule and eligibility (sector exclusions) with URA.',
      }
    },
  },

  // ------------------------------------------------------------------ EXCISE
  {
    key: 'EXCISE',
    name: 'Excise duty',
    fullName: 'Excise duty (goods & specified services)',
    category: 'Indirect tax',
    icon: 'boxes',
    blurb:
      'Monthly excise return for licensed manufacturers and providers of excisable services · ad valorem and specific duty.',
    freq: 'Monthly',
    due: 'By the 15th of the following month',
    formName: 'Excise duty return',
    lawId: 'excise',
    obligationKey: 'EXCISE',
    periodMode: 'monthly',
    official: 'URA e-services · excise return',
    fields: [
      money('base', 'Ad valorem excise base · taxable value / sales (UGX)', 'Excisable value for the period, per the Excise Duty Act Schedule.', 'e.g. 50,000,000'),
      { key: 'rate', label: 'Ad valorem rate (%)', type: 'percent', placeholder: '12', hint: 'Rates vary by product or service (e.g. airtime & data, bank charges) · enter the applicable Schedule rate.', default: '12' },
      money('specific', 'Specific duty (fixed amount per unit × quantity) (UGX)', 'Enter the total specific duty from the Schedule; leave 0 if only ad valorem applies.', '0'),
    ],
    compute(v) {
      const base = n(v.base)
      const rate = n(v.rate)
      const specific = n(v.specific)
      const adValorem = base * (rate / 100)
      return {
        total: adValorem + specific,
        lines: [
          { label: 'Ad valorem excise base', amount: base },
          { label: `Ad valorem excise at ${rate}%`, amount: adValorem },
          ...(specific > 0 ? [{ label: 'Specific excise duty', amount: specific }] : []),
          { label: 'Total excise duty payable', amount: adValorem + specific, strong: true },
        ],
        note: 'Excise rates and specific duty amounts are product-specific and change with each Finance Act · confirm the current Schedules.',
      }
    },
  },

  // ------------------------------------------------------------------ CUSTOMS
  {
    key: 'CUSTOMS',
    name: 'Customs duty',
    fullName: 'Import duty, import VAT & withholding on imports',
    category: 'Customs',
    icon: 'exchange',
    blurb:
      'Compute the taxes on a single import consignment · customs duty at the EAC CET rate, import VAT at 18% and the 6% WHT on imports. Declarations are lodged in ASYCUDA World.',
    freq: 'Per consignment (bill of entry)',
    due: 'At importation / clearance',
    formName: 'Import tax computation (single bill of entry)',
    lawId: 'eaccma',
    obligationKey: null,
    periodMode: 'event',
    official: 'ASYCUDA World (URA Customs)',
    fields: [
      money('cif', 'Customs value · CIF (cost, insurance, freight) (UGX)', 'The customs value of the consignment in UGX.', 'e.g. 80,000,000'),
      {
        key: 'dutyRate',
        label: 'EAC CET duty band',
        type: 'select',
        options: [
          { value: '0', label: '0% · raw materials / capital goods' },
          { value: '10', label: '10% · intermediate goods' },
          { value: '25', label: '25% · finished goods' },
        ],
        default: '25',
      },
      money('excise', 'Excise duty on the import (if any) (UGX)', 'Enter the excise duty assessed on the consignment, else 0.', '0'),
    ],
    compute(v) {
      const cif = n(v.cif)
      const dutyRate = n(v.dutyRate)
      const excise = n(v.excise)
      const duty = cif * (dutyRate / 100)
      const vatBase = cif + duty + excise
      const vat = vatBase * RATES.vat.rate
      const wht = cif * 0.06
      return {
        total: duty + excise + vat + wht,
        lines: [
          { label: 'Customs value (CIF)', amount: cif },
          { label: `Customs duty at ${dutyRate}% (EAC CET)`, amount: duty },
          ...(excise > 0 ? [{ label: 'Excise duty on import', amount: excise }] : []),
          { label: 'VAT base (CIF + duty + excise)', amount: vatBase },
          { label: 'Import VAT at 18%', amount: vat },
          { label: 'Withholding tax on imports at 6% of CIF', amount: wht },
          { label: 'Total taxes payable at importation', amount: duty + excise + vat + wht, strong: true },
        ],
        note: 'Declared and assessed in ASYCUDA World. Preferential rates may apply with valid proof of origin; this desk uses the standard EAC CET bands.',
      }
    },
  },

  // ------------------------------------------------------------------ STAMP
  {
    key: 'STAMP',
    name: 'Stamp duty',
    fullName: 'Stamp duty on instruments',
    category: 'Indirect tax',
    icon: 'docCheck',
    blurb:
      'Duty on specified instruments · agreements, leases, share transfers and security documents · at the value stated in the instrument.',
    freq: 'Per instrument',
    due: 'On execution / before registration',
    formName: 'Stamp duty assessment',
    lawId: 'stamp',
    obligationKey: null,
    periodMode: 'event',
    official: 'URA e-services · stamp duty',
    fields: [
      money('value', 'Value / consideration stated in the instrument (UGX)', 'The assessable value of the transaction or property.', 'e.g. 50,000,000'),
      { key: 'rate', label: 'Applicable stamp duty rate (%)', type: 'percent', default: '0.5', hint: 'Enter the rate in the Stamp Duty Act Schedule for this instrument (indicative default 0.5%).' },
    ],
    compute(v) {
      const value = n(v.value)
      const rate = n(v.rate)
      const duty = value * (rate / 100)
      return {
        total: duty,
        lines: [
          { label: 'Assessable value', amount: value },
          { label: `Stamp duty at ${rate}%`, amount: duty, strong: true },
        ],
        note: 'Stamp duty rates depend on the instrument type · confirm the Schedule. Unstamped instruments may be inadmissible in evidence.',
      }
    },
  },

  // ------------------------------------------------------------------ GAMING
  {
    key: 'GAMING',
    name: 'Gaming tax',
    fullName: 'Gaming & betting tax',
    category: 'Sector',
    icon: 'sparkles',
    blurb:
      'Tax on licensed gaming and betting operators · applied to gross gaming revenue, stakes or another defined base depending on the product.',
    freq: 'Monthly (per licence terms)',
    due: 'As prescribed for the licence / monthly return',
    formName: 'Gaming & betting tax return',
    lawId: 'gaming',
    obligationKey: null,
    periodMode: 'event',
    official: 'URA e-services · gaming & betting tax',
    fields: [
      money('revenue', 'Taxable base for the period (gross gaming revenue / stakes) (UGX)', 'Use the base prescribed for the product (casino, sports betting, pool betting, lotteries).', 'e.g. 200,000,000'),
      { key: 'rate', label: 'Applicable gaming tax rate (%)', type: 'percent', default: '25', hint: 'Indicative default · confirm the rate for your product and licence.' },
    ],
    compute(v) {
      const revenue = n(v.revenue)
      const rate = n(v.rate)
      const tax = revenue * (rate / 100)
      return {
        total: tax,
        lines: [
          { label: 'Taxable base', amount: revenue },
          { label: `Gaming tax at ${rate}%`, amount: tax, strong: true },
        ],
        note: 'Rates vary by gaming product and are set under the Lotteries and Gaming Act and the Finance Act · verify with URA / the regulator.',
      }
    },
  },
]

export const TAX_BY_KEY = Object.fromEntries(TAX_TYPES.map((t) => [t.key, t]))

export const TAX_CATEGORIES = ['All', ...new Set(TAX_TYPES.map((t) => t.category))]

export const TAX_FIELD_DEFAULTS = (tax) =>
  Object.fromEntries(
    (tax.fields || []).map((f) => [
      f.key,
      f.type === 'select' ? f.default || (f.options[0] && f.options[0].value) || '' : f.default || '',
    ]),
  )

// Human-readable period label + due date used by the filing desk.
export function periodOptionsFor(tax, client) {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()

  if (tax.periodMode === 'monthly') {
    const rows = []
    for (let k = 0; k < 6; k++) {
      const d = new Date(y, m - k, 1)
      const label = d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
      const dueISO = new Date(Date.UTC(d.getFullYear(), d.getMonth() + 1, 15)).toISOString().slice(0, 10)
      rows.push({ label, dueISO })
    }
    return rows
  }

  if (tax.periodMode === 'fyPlusMonths') {
    const fyEndMonth = client ? client.fyEndMonth ?? 5 : 5
    const rows = []
    for (let yy = y; yy >= y - 2; yy--) {
      const fye = new Date(Date.UTC(yy, fyEndMonth + 1, 0))
      const label =
        'FY ended ' +
        fye.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
      const dueISO = new Date(Date.UTC(yy, fyEndMonth + 7, 0)).toISOString().slice(0, 10)
      rows.push({ label, dueISO, y: yy })
    }
    // Show the year-end whose due date is nearest in the future first.
    rows.sort((a, b) => {
      const da = Math.abs(new Date(a.dueISO) - now)
      const db = Math.abs(new Date(b.dueISO) - now)
      return da - db
    })
    return rows.map(({ label, dueISO }) => ({ label, dueISO }))
  }

  if (tax.periodMode === 'calendarYearPIT') {
    return [y + 1, y, y - 1].map((yy) => ({
      label: 'Calendar year ' + (yy - 1),
      dueISO: new Date(Date.UTC(yy, 2, 31)).toISOString().slice(0, 10),
    }))
  }

  if (tax.periodMode === 'calendarYear') {
    return [y, y - 1, y - 2].map((yy) => ({
      label: 'Calendar year ' + yy,
      dueISO: new Date(Date.UTC(yy + 1, 2, 31)).toISOString().slice(0, 10),
    }))
  }

  // one-off / per-event taxes
  const today = new Date()
  const label =
    'One-off · ' +
    today.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return [{ label, dueISO: new Date().toISOString().slice(0, 10) }]
}
