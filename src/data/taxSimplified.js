// ---------------------------------------------------------------------------
// Uganda tax law, simplified.
//
// Plain-English summaries of every major tax head for the home-page
// "Tax law, simplified" box. Figures are INDICATIVE defaults for FY 2025/26
// and can change with each Finance Act. Always confirm the current Act and
// URA guidance before relying on them.
// ---------------------------------------------------------------------------

export const SIMPLIFIED_TAXES = [
  {
    id: 'paye',
    chip: 'PAYE',
    name: 'Pay As You Earn',
    icon: 'users',
    tagline: 'Tax on salaries, deducted by the employer every month.',
    plain:
      'If you pay employees, you deduct income tax from each person’s monthly pay and send it to URA by the 15th of the next month. Tax rises in bands, so lower earners pay less and the top rate is 40%.',
    rate: '0% up to UGX 235,000 a month, then 10%, 20% and 30%, and 40% above UGX 10,000,000 (after 5% employee NSSF).',
    who: 'Every employer with staff, and employees earning above the tax-free band.',
    when: 'By the 15th of the following month.',
    form: 'PAYE monthly return on URA e-services.',
    steps: [
      'Deduct PAYE from each employee’s monthly pay using the current bands.',
      'File the PAYE return on URA e-services by the 15th.',
      'Pay the tax due and save the acknowledgement with your payroll records.',
    ],
    tip: 'Adding all salaries together and applying the bands once gives a different answer from computing per employee. Use the payroll tool for per-person accuracy.',
  },
  {
    id: 'nssf',
    chip: 'NSSF',
    name: 'National Social Security Fund',
    icon: 'shield',
    tagline: 'Retirement savings for employees, shared by worker and employer.',
    plain:
      'NSSF is a retirement savings contribution for your staff. It is not a tax, but it is declared and paid alongside PAYE by the 15th of the following month.',
    rate: '15% of gross monthly pay: 5% deducted from the employee and 10% paid by the employer.',
    who: 'Employers with staff. Some employees are exempt under the NSSF Act.',
    when: 'By the 15th of the following month.',
    form: 'Monthly NSSF contribution schedule on the NSSF portal.',
    steps: [
      'Register the employer and each employee with NSSF.',
      'Compute 5% employee and 10% employer contributions on gross monthly pay.',
      'Submit the monthly schedule and pay by the 15th.',
      'Keep the NSSF receipt next to your payroll records.',
    ],
    tip: 'NSSF is checked alongside PAYE during audits. The payroll cycle in PearlTax computes both at the same time.',
  },
  {
    id: 'vat',
    chip: 'VAT',
    name: 'Value Added Tax',
    icon: 'receipt',
    tagline: '18% on most goods and services, charged on sales and claimed on purchases.',
    plain:
      'VAT is an 18% tax on most goods and services. Registered businesses add it to their sales, claim back the VAT paid on business purchases, and send the difference to URA every month.',
    rate: 'Standard rate 18%. Exports and some essentials are zero-rated, while some goods and services are exempt.',
    who: 'Businesses whose annual turnover reaches UGX 150 million, and anyone who registers voluntarily.',
    when: 'Monthly return and payment by the 15th of the next month.',
    form: 'Monthly VAT return, backed by EFRIS invoices.',
    steps: [
      'Issue EFRIS invoices on every sale and keep supplier invoices for purchases.',
      'Reconcile output VAT on sales and input VAT on purchases.',
      'File the VAT return and pay the net amount by the 15th.',
      'Fix any EFRIS or ledger differences before the next month closes.',
    ],
    tip: 'Only claim input VAT that you can support with a valid EFRIS invoice or customs document.',
  },
  {
    id: 'wht',
    chip: 'WHT',
    name: 'Withholding Tax',
    icon: 'wallet',
    tagline: 'Tax you keep back from certain payments and send to URA on the payee’s behalf.',
    plain:
      'When you pay for rent, professional fees, commissions, management fees and similar services, you keep back a percentage of the payment and send it to URA on the provider’s behalf.',
    rate: 'Commonly 6% on resident rent, professional fees, commissions and management fees. Different rates apply to non-residents.',
    who: 'Businesses, organisations and government bodies making these payments.',
    when: 'By the 15th of the following month.',
    form: 'Monthly withholding tax return.',
    steps: [
      'Check whether the payment falls under a withholding schedule.',
      'Deduct the right rate when you pay the supplier.',
      'File the WHT return and pay by the 15th.',
      'Issue a withholding certificate so the payee can claim the credit.',
    ],
    tip: 'Always give the payee a withholding certificate for every deduction. They need it to reduce their own tax.',
  },
  {
    id: 'cit',
    chip: 'Corporate tax',
    name: 'Corporate Income Tax',
    icon: 'building',
    tagline: '30% of a company’s taxable profit for the year.',
    plain:
      'A company pays 30% of its taxable profit for the year. It pays provisional instalments during the year and files an annual return within six months of its financial year-end.',
    rate: '30%. Listed companies with at least 40% public shareholding pay 25%, and 35% applies above UGX 50 billion turnover.',
    who: 'Limited companies and other corporate bodies.',
    when: 'Annual return within 6 months of the financial year-end.',
    form: 'Annual income tax return for companies.',
    steps: [
      'Start from your accounting profit and add back disallowed expenses.',
      'Deduct capital allowances, approved deductions and losses brought forward.',
      'Apply 30% and subtract provisional tax already paid.',
      'File the return and pay the balance within six months of year-end.',
    ],
    tip: 'Keep your trial balance, fixed asset register and expense schedules. They decide which costs URA will allow.',
  },
  {
    id: 'pit',
    chip: 'Personal income tax',
    name: 'Personal Income Tax',
    icon: 'user',
    tagline: 'Annual return for income that is not just a single salary.',
    plain:
      'Individuals who earn income outside a single salary (business, professional work or several sources) file an annual return to declare that income.',
    rate: 'Graduated annual bands, the same as the monthly PAYE bands multiplied by twelve, up to 40%.',
    who: 'Self-employed people and individuals with more than one source of income.',
    when: 'By 31 March for the preceding calendar year (indicative).',
    form: 'Individual income tax return.',
    steps: [
      'Add up all your income sources for the calendar year.',
      'Deduct allowable expenses and reliefs.',
      'Apply the annual graduated bands and subtract tax already paid.',
      'File the return and pay any balance due.',
    ],
    tip: 'Keep your records by income source. URA may ask how each figure was arrived at.',
  },
  {
    id: 'rental',
    chip: 'Rental income',
    name: 'Rental Income Tax',
    icon: 'landmark',
    tagline: 'Tax on rent you receive from residential or commercial property.',
    plain:
      'If you earn rent, individuals pay 20% on gross rent above the threshold, while companies include rent in their taxable income and pay 30% on the net.',
    rate: 'Individuals: 20% on gross rent above UGX 2.64 million a year. Companies: 30% on net rental income.',
    who: 'Landlords and property owners letting out premises.',
    when: 'Quarterly instalments, then an annual reconciliation with the income tax return.',
    form: 'Rental income tax return.',
    steps: [
      'Keep a schedule of rent received for each property.',
      'For individuals, apply 20% to gross rent above the annual threshold.',
      'Pay quarterly instalments and file the annual return.',
      'Keep separate records for service charges and VAT.',
    ],
    tip: 'Individual rental tax is charged on gross rent, not profit, so keep service charges and VAT clearly separate.',
  },
  {
    id: 'tot',
    chip: 'Turnover tax',
    name: 'Turnover Tax',
    icon: 'store',
    tagline: 'A simple tax for small businesses, based on total sales.',
    plain:
      'Turnover tax is a simplified tax for small businesses. It is charged as a small percentage of total annual sales instead of profit.',
    rate: 'Indicative bands in this demo: 0.5% up to UGX 10m, 1% from UGX 10m to 50m, and 1.5% from UGX 50m to 200m.',
    who: 'Small businesses with annual turnover below UGX 200 million that are not registered for VAT.',
    when: 'Per the current Finance Act schedule (commonly four months after the year-end).',
    form: 'Turnover tax return.',
    steps: [
      'Add up your total sales for the year.',
      'Find your band and apply the percentage to turnover.',
      'File the return by the due date and pay the tax.',
      'Check whether growth means you must register for VAT.',
    ],
    tip: 'If turnover crosses UGX 200 million, you must move to VAT and corporate or personal income tax.',
  },
  {
    id: 'excise',
    chip: 'Excise duty',
    name: 'Excise Duty',
    icon: 'package',
    tagline: 'An extra tax on specific goods and services.',
    plain:
      'Excise duty is charged on specific goods and services such as fuel, alcohol, tobacco, sugary drinks, airtime, data and bank charges.',
    rate: 'Varies by product: a fixed shilling amount per quantity, or a percentage of the value.',
    who: 'Manufacturers, importers and providers of excisable goods and services.',
    when: 'Monthly by the 15th, or at the point of import for goods.',
    form: 'Excise duty monthly return.',
    steps: [
      'Confirm that your product or service is in the excise schedule.',
      'Apply the specific or ad valorem rate for the period.',
      'File the excise return and pay by the 15th.',
      'Keep production, sales and import records for reconciliation.',
    ],
    tip: 'Rates change with every Finance Act, so check the schedule for your product each July.',
  },
  {
    id: 'customs',
    chip: 'Customs duty',
    name: 'Customs Duty',
    icon: 'ship',
    tagline: 'Tax on imported goods, paid at the border before release.',
    plain:
      'Customs duty is a tax on goods coming into Uganda. It is collected at the border before your cargo is released, together with import VAT and other levies.',
    rate: 'EAC Common External Tariff bands: 0% for raw materials and capital goods, 10% for intermediate goods and 25% for finished goods, plus 18% import VAT.',
    who: 'Importers bringing goods into Uganda.',
    when: 'At import, before URA Customs releases the goods.',
    form: 'Import declaration in ASYCUDA World.',
    steps: [
      'Classify your goods and collect the invoice, packing list and transport documents.',
      'Compute duty, import VAT and levies before the cargo arrives.',
      'Lodge the declaration and pay duty through your bank.',
      'Clear the goods and keep the release documents.',
    ],
    tip: 'Correct HS codes and a complete document pack prevent costly delays. Our customs clearing service can handle the whole process.',
  },
  {
    id: 'stamp',
    chip: 'Stamp duty',
    name: 'Stamp Duty',
    icon: 'stamp',
    tagline: 'A tax on certain written agreements and transactions.',
    plain:
      'Stamp duty is a tax on certain written instruments such as leases, share transfers, security documents and transfers of land.',
    rate: 'Depends on the instrument (commonly 0.5% or 1% of value, and some instruments are exempt).',
    who: 'The parties executing or registering the instrument.',
    when: 'On execution or before registration of the instrument.',
    form: 'Stamp duty assessment and payment through URA.',
    steps: [
      'Identify the type of instrument and the duty in the schedule.',
      'Assess the value and compute the stamp duty.',
      'Pay the duty and have the instrument stamped.',
      'Keep the stamped copy with the transaction records.',
    ],
    tip: 'Unstamped instruments can be rejected or attract penalties, so check the duty before signing.',
  },
  {
    id: 'gaming',
    chip: 'Gaming tax',
    name: 'Gaming and Betting Tax',
    icon: 'gamepad',
    tagline: 'Tax on licensed gaming, betting and lottery operators.',
    plain:
      'Gaming tax is charged on licensed betting, gaming and lottery operators. It is based on stakes, gross gaming revenue or another measure set by law.',
    rate: 'Indicative 25% for this demo. Rates differ by product and licence.',
    who: 'Licensed gaming and betting operators.',
    when: 'Monthly, as set out in the licence conditions.',
    form: 'Gaming and betting tax return.',
    steps: [
      'Confirm the rate that applies to your licence category.',
      'Reconcile stakes, payouts and gross gaming revenue for the month.',
      'File the return and pay the tax due.',
      'Keep the licence and regulator records on file.',
    ],
    tip: 'Confirm your rate with URA and the regulator before filing. Rates differ between betting, casinos and lotteries.',
  },
]

export const SIMPLIFIER_NOTE =
  'Plain-English summaries for general guidance only. Figures are indicative FY 2025/26 defaults and can change with each Finance Act. Confirm the current Act and URA guidance before you act.'
