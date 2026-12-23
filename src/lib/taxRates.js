// ---------------------------------------------------------------------------
// Uganda tax rates & calculators.
//
// Rates reflect the FY 2025/26 amendments (Income Tax (Amendment) Act 2025,
// VAT Act as amended). They are kept in one data-driven config so they can
// be updated as Finance Acts change. Indicative only · always confirm
// against current legislation and URA practice before acting.
// ---------------------------------------------------------------------------

export const RATES = {
  reviewedLabel:
    'Indicative rates per the Income Tax (Amendment) Act 2025 and VAT Act (as amended). Confirm current law & URA practice before acting.',

  vat: { rate: 0.18 },

  cit: { rate: 0.3 },

  nssf: { employee: 0.05, employer: 0.1 },

  // Monthly PAYE bands (chargeable income = gross less 5% employee NSSF)
  paye: {
    bands: [
      { cap: 235000, rate: 0.0 },
      { cap: 335000, rate: 0.1 },
      { cap: 410000, rate: 0.2 },
      { cap: 10000000, rate: 0.3 },
      { cap: Infinity, rate: 0.4 },
    ],
  },

  rental: {
    individualRate: 0.2,
    individualThreshold: 2640000, // annual gross rental income threshold
    companyRate: 0.3,
  },

  wht: [
    { key: 'dividends', label: 'Dividends', resident: 0.15, nonResident: 0.15 },
    { key: 'interest', label: 'Interest', resident: 0.15, nonResident: 0.15 },
    { key: 'royalties', label: 'Royalties', resident: 0.15, nonResident: 0.15 },
    { key: 'management', label: 'Management & professional fees', resident: 0.06, nonResident: 0.15 },
    { key: 'gov-supplies', label: 'Supplies of goods & services to Government', resident: 0.06, nonResident: 0.15 },
    { key: 'rent-nonres', label: 'Rent paid to a non-resident landlord', resident: null, nonResident: 0.15 },
    { key: 'imports', label: 'Imported goods (on customs value)', resident: 0.06, nonResident: 0.06 },
  ],
}

export function payeFromTaxableMonthly(taxable) {
  const { bands } = RATES.paye
  let tax = 0
  let prev = 0
  for (const b of bands) {
    if (taxable > prev) tax += (Math.min(taxable, b.cap) - prev) * b.rate
    prev = b.cap
    if (taxable <= b.cap) break
  }
  return tax
}

export function payeBandBreakdown(taxable) {
  const { bands } = RATES.paye
  const labels = [
    '0 to 235,000',
    '235,001 to 335,000',
    '335,001 to 410,000',
    '410,001 to 10,000,000',
    'Above 10,000,000',
  ]
  const rows = []
  let prev = 0
  for (let i = 0; i < bands.length; i++) {
    const b = bands[i]
    const amount = Math.max(0, Math.min(taxable, b.cap) - prev)
    if (amount > 0) {
      rows.push({ range: labels[i], amount, rate: b.rate, tax: amount * b.rate })
    }
    prev = b.cap
    if (taxable <= b.cap) break
  }
  return rows
}

export function computePaye(grossMonthly) {
  const nssfEmployee = grossMonthly * RATES.nssf.employee
  const nssfEmployer = grossMonthly * RATES.nssf.employer
  const taxable = Math.max(0, grossMonthly - nssfEmployee)
  const paye = payeFromTaxableMonthly(taxable)
  const net = grossMonthly - nssfEmployee - paye
  return {
    grossMonthly,
    nssfEmployee,
    nssfEmployer,
    taxable,
    paye,
    net,
    effectiveRate: grossMonthly > 0 ? paye / grossMonthly : 0,
    bands: payeBandBreakdown(taxable),
  }
}

export function computeVat(amount, mode) {
  const r = RATES.vat.rate
  if (mode === 'extract') {
    const net = amount / (1 + r)
    return { net, vat: amount - net, gross: amount }
  }
  return { net: amount, vat: amount * r, gross: amount * (1 + r) }
}

export function computeWht(gross, categoryKey, residency) {
  const cat = RATES.wht.find((c) => c.key === categoryKey) || RATES.wht[0]
  const rate = residency === 'non-resident' ? cat.nonResident : cat.resident
  const wht = gross * (rate ?? 0)
  return { category: cat, rate: rate ?? 0, wht, net: gross - wht }
}

export function computeCit(taxableProfit) {
  const tax = taxableProfit * RATES.cit.rate
  return { tax, net: taxableProfit - tax, rate: RATES.cit.rate }
}

export function computeRental(annualGross, mode, expenses = 0) {
  if (mode === 'company') {
    const chargeable = Math.max(0, annualGross - (expenses || 0))
    const tax = chargeable * RATES.rental.companyRate
    return {
      chargeable,
      tax,
      rate: RATES.rental.companyRate,
      basis: 'Net rental income taxed at the corporate rate (30%). Deductible expenses allowed.',
    }
  }
  const chargeable = Math.max(0, annualGross - RATES.rental.individualThreshold)
  const tax = chargeable * RATES.rental.individualRate
  return {
    chargeable,
    tax,
    rate: RATES.rental.individualRate,
    basis: 'Gross rental income above the annual threshold taxed at 20% (individuals).',
  }
}
