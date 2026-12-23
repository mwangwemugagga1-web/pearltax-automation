// ---------------------------------------------------------------------------
// Big Four tax newsroom: bundled demonstration feed.
//
// IMPORTANT: every item below is an ILLUSTRATIVE DEMO SCENARIO written for the
// PearlTax demo. The firm "comments" are paraphrased illustrations of how a
// firm might frame the issue. They are NOT real reporting, NOT official firm
// statements and NOT verbatim quotes. Each card links to the firm's official
// site so readers can check real publications for themselves.
//
// src/lib/newsSync.js treats this like a feed: items marked releaseAfterBoot
// are held back on first load and then applied automatically a moment after
// the app boots (and whenever the auto-sync interval is due), so the demo
// shows the auto-update behaviour. Everything is stored in localStorage.
// ---------------------------------------------------------------------------

export const NEWS_DISCLAIMER =
  'Demo newsroom: these items are illustrative scenarios written for the PearlTax demonstration. Firm comments are paraphrased illustrations, not verbatim quotes, and should not be read as official statements by PwC, Deloitte, EY or KPMG. Follow the source link to check each firm’s real publications.'

export const NEWS_FIRMS = [
  {
    id: 'pwc',
    name: 'PwC',
    full: 'PricewaterhouseCoopers',
    site: 'https://www.pwc.com/ug',
    siteLabel: 'pwc.com/ug',
    color: '#d04a02',
    soft: '#fff1e8',
    ink: '#8a2f00',
    focus: 'Tax and regulatory insight for growing groups',
  },
  {
    id: 'deloitte',
    name: 'Deloitte',
    full: 'Deloitte Uganda',
    site: 'https://www.deloitte.com/ug',
    siteLabel: 'deloitte.com/ug',
    color: '#86bc25',
    soft: '#f0f8e2',
    ink: '#3f5f0d',
    focus: 'Tax, audit and compliance for local and regional business',
  },
  {
    id: 'ey',
    name: 'EY',
    full: 'Ernst & Young Uganda',
    site: 'https://www.ey.com/en_ug',
    siteLabel: 'ey.com/en_ug',
    color: '#ffe600',
    soft: '#fffbe0',
    ink: '#5c5200',
    focus: 'Tax policy, transactions and digital compliance',
  },
  {
    id: 'kpmg',
    name: 'KPMG',
    full: 'KPMG Uganda',
    site: 'https://kpmg.com/ug/en/home.html',
    siteLabel: 'kpmg.com/ug',
    color: '#00338d',
    soft: '#e8efff',
    ink: '#00338d',
    focus: 'Tax, customs and trade, and enterprise risk',
  },
]

export const firmById = (id) => NEWS_FIRMS.find((f) => f.id === id) || NEWS_FIRMS[0]

// `releaseAfterBoot: true` means the auto-sync engine publishes it after the
// app has been opened, so first-time visitors see a live newsroom update.
export const NEWS_FEED = [
  {
    id: 'pwc-payroll-year-end-2026',
    firm: 'pwc',
    topic: 'Year-end payroll',
    dateISO: '2026-12-23T07:15:00.000Z',
    readMinutes: 3,
    releaseAfterBoot: true,
    headline: 'PwC spotlights the December payroll cut-offs that decide January PAYE',
    dek: 'In this illustrative briefing, PwC’s Uganda tax desk walks through the checks employers should complete before the December payroll is closed.',
    points: [
      'Reconcile the payroll register to the general ledger before the holidays, not after the January filing window opens.',
      'Split basic pay, taxable allowances and NSSF-flag allowances so each employee’s PAYE base is easy to support.',
      'Check terminal dues, leave pay and performance bonuses against the month in which they are actually paid.',
    ],
    commentary:
      'The illustrative PwC view in this demo is that December errors are expensive because they surface twice: once in the final monthly return and again in the employee’s annual PAYE certificate. Closing the register early leaves time to correct allowances before the 15 January deadline.',
    takeaway:
      'If December pay includes transport, housing, airtime or a year-end bonus, confirm the PAYE and NSSF treatment now and keep the working in the payroll file.',
    sourceLabel: 'PwC Uganda official site',
  },
  {
    id: 'kpmg-customs-valuation-2026',
    firm: 'kpmg',
    topic: 'Customs & trade',
    dateISO: '2026-12-22T10:00:00.000Z',
    readMinutes: 3,
    releaseAfterBoot: true,
    headline: 'KPMG commentary: customs valuation is where importers quietly lose margin',
    dek: 'An illustrative customs note arguing that the invoice value is only the starting point for duty, VAT and withholding tax on imports.',
    points: [
      'Freight, insurance and assists can change the customs value used in ASYCUDA World.',
      'A wrong HS code does not only change duty; it can also change whether a licence or standard applies.',
      'Keep the supplier invoice, packing list, freight invoice and payment proof together before the declaration is lodged.',
    ],
    commentary:
      'The illustrative KPMG-style point here is that valuation disputes are usually won or lost on paperwork that existed before the goods arrived. Importers who review freight and assist costs early avoid both surprise duty and costly port storage.',
    takeaway:
      'Before the next consignment lands, ask your clearing agent for a landed-cost estimate and compare it with the cash you have set aside.',
    sourceLabel: 'KPMG Uganda official site',
  },
  {
    id: 'ey-efris-vat-health-check-2026',
    firm: 'ey',
    topic: 'Digital tax',
    dateISO: '2026-12-21T12:00:00.000Z',
    readMinutes: 3,
    releaseAfterBoot: true,
    headline: 'EY looks at EFRIS data as the first line of a VAT health check',
    dek: 'An illustrative digital-tax note on why the VAT return should reconcile to EFRIS reports before it is filed.',
    points: [
      'Match EFRIS sales, credit notes and receipts to the sales ledger every month.',
      'Investigate invoices stuck in a failed or pending state before the filing period closes.',
      'Keep a short reconciliation file showing how EFRIS totals reach the VAT return boxes.',
    ],
    commentary:
      'The illustrative EY lens in this demo is that EFRIS has turned VAT from a once-a-month calculation into a daily data discipline. Teams that review exceptions weekly spend far less time cleaning up returns at the deadline.',
    takeaway:
      'Run an EFRIS-to-VAT reconciliation five working days before the 15th and clear failed invoices while there is still time to correct them.',
    sourceLabel: 'EY Uganda official site',
  },
  {
    id: 'deloitte-finance-act-readiness-2026',
    firm: 'deloitte',
    topic: 'Finance Act planning',
    dateISO: '2026-12-19T09:00:00.000Z',
    readMinutes: 4,
    headline: 'Deloitte outlines a 2027 Finance Act readiness checklist for finance teams',
    dek: 'An illustrative planning note on turning next year’s tax changes into a short, owned action list.',
    points: [
      'List every rate, threshold or filing change that touches your business and assign one owner to each.',
      'Model the cash-flow effect for the first two quarters rather than only the annual tax charge.',
      'Update payroll, EFRIS and accounting system settings before the effective date.',
    ],
    commentary:
      'The illustrative Deloitte view in this demo is that most Finance Act surprises are operational, not technical. A one-page register of changes, owners and effective dates does more for compliance than a long technical memo.',
    takeaway:
      'Book a 45-minute Finance Act review with your finance lead and tax adviser before the first filing affected by the new rules.',
    sourceLabel: 'Deloitte Uganda official site',
  },
  {
    id: 'pwc-transfer-pricing-docs-2026',
    firm: 'pwc',
    topic: 'Transfer pricing',
    dateISO: '2026-12-17T08:30:00.000Z',
    readMinutes: 4,
    headline: 'PwC flags documentation deadlines for related-party transactions',
    dek: 'An illustrative transfer pricing note on keeping Local File and Master File evidence ready before questions arrive.',
    points: [
      'Identify related-party transactions early, including management fees, royalties and intercompany loans.',
      'Show the commercial rationale and how the price compares with independent benchmarks.',
      'Keep contemporaneous documentation so the file reflects decisions made at the time, not a reconstruction.',
    ],
    commentary:
      'The illustrative PwC reading in this demo is that transfer pricing risk starts with weak facts, not weak law. A clear functional analysis and a bench-marked price are easier to defend than a file assembled after an assessment notice arrives.',
    takeaway:
      'Ask whether any cross-border payments this year lack a signed agreement, an invoice trail and a benchmark note.',
    sourceLabel: 'PwC Uganda official site',
  },
  {
    id: 'deloitte-payroll-allowances-2026',
    firm: 'deloitte',
    topic: 'Payroll & NSSF',
    dateISO: '2026-12-15T11:00:00.000Z',
    readMinutes: 3,
    headline: 'Deloitte maps the allowance categories that most often trip up PAYE',
    dek: 'An illustrative payroll note separating genuine reimbursements from cash allowances that form part of taxable pay.',
    points: [
      'Document the business purpose and approval for every allowance paid through payroll.',
      'Decide per allowance whether it is taxable for PAYE and whether it attracts NSSF.',
      'Keep reimbursements supported by receipts and outside the payroll register.',
    ],
    commentary:
      'The illustrative Deloitte view in this demo is that labels such as “transport” or “airtime” do not settle the tax treatment. What matters is whether the payment is a reimbursement of a business cost or a cash benefit that forms part of remuneration.',
    takeaway:
      'Run the PearlTax payroll allowance check before December closes: mark each allowance as PAYE-able, NSSF-able, or both.',
    sourceLabel: 'Deloitte Uganda official site',
  },
  {
    id: 'ey-ura-audit-playbook-2026',
    firm: 'ey',
    topic: 'Tax disputes',
    dateISO: '2026-12-12T09:30:00.000Z',
    readMinutes: 4,
    headline: 'EY sets out a calm playbook for answering URA audit queries',
    dek: 'An illustrative dispute note on organising facts, records and responses when a query or audit notice lands.',
    points: [
      'Read the notice carefully and note every date, period and document requested.',
      'Give one person ownership of the response and a single index of the evidence pack.',
      'Escalate early if the query touches a technical position rather than a missing document.',
    ],
    commentary:
      'The illustrative EY point in this demo is that tone and structure matter. A prompt, indexed and courteous response narrows the question, while a rushed data dump usually invites a broader request.',
    takeaway:
      'Create an audit folder the day a notice arrives and log what was sent, to whom and when.',
    sourceLabel: 'EY Uganda official site',
  },
  {
    id: 'kpmg-sme-compliance-calendar-2026',
    firm: 'kpmg',
    topic: 'SME tax',
    dateISO: '2026-12-10T10:30:00.000Z',
    readMinutes: 3,
    headline: 'KPMG on simplifying the monthly compliance calendar for growing SMEs',
    dek: 'An illustrative small-business note on turning a crowded list of tax dates into a repeatable monthly routine.',
    points: [
      'List only the taxes the business is actually registered for, then add the due date and the person responsible.',
      'Work backwards from each due date to set invoice cut-off, reconciliation and approval days.',
      'Review the calendar each quarter as turnover, staff numbers and registrations change.',
    ],
    commentary:
      'The illustrative KPMG view in this demo is that growing businesses rarely miss deadlines because they do not know the date. They miss them because five people assume someone else is preparing the return. Naming one owner per tax fixes most of the problem.',
    takeaway:
      'Put every registered tax on a single page with three dates: data ready, review done and filing submitted.',
    sourceLabel: 'KPMG Uganda official site',
  },
  {
    id: 'pwc-pillar-two-uganda-groups-2026',
    firm: 'pwc',
    topic: 'Global minimum tax',
    dateISO: '2026-12-08T08:00:00.000Z',
    readMinutes: 5,
    headline: 'PwC unpacks what Pillar Two means for Ugandan groups with foreign operations',
    dek: 'An illustrative international tax note for locally headquartered groups that own businesses in countries applying the global minimum tax rules.',
    points: [
      'Map group entities by jurisdiction and check where top-up tax or filing duties could arise.',
      'Assess whether existing incentives reduce the group’s effective tax rate below the minimum threshold.',
      'Plan for data collection across entities, currencies and accounting systems.',
    ],
    commentary:
      'The illustrative PwC lens in this demo is that Pillar Two is as much a data programme as a tax calculation. Groups with overseas subsidiaries should know which entity supplies which figures long before the first return is due.',
    takeaway:
      'Ask your group finance team which foreign subsidiaries sit in countries that have adopted the global minimum tax rules.',
    sourceLabel: 'PwC Uganda official site',
  },
  {
    id: 'deloitte-efris-vat-routines-2026',
    firm: 'deloitte',
    topic: 'EFRIS & VAT',
    dateISO: '2026-12-05T09:00:00.000Z',
    readMinutes: 3,
    headline: 'Deloitte highlights five EFRIS routines that make VAT returns cleaner',
    dek: 'An illustrative note on small daily habits that reduce month-end VAT adjustments.',
    points: [
      'Issue invoices as the sale happens and review cancelled or credit notes weekly.',
      'Check product tax categories whenever a new item is loaded into EFRIS.',
      'Compare EFRIS stock adjustments with the stock records before month end.',
    ],
    commentary:
      'The illustrative Deloitte view in this demo is that EFRIS rewards consistency. A short daily check by the person who raises invoices prevents most of the corrections that otherwise land on the accountant at month end.',
    takeaway:
      'Add a ten-minute EFRIS exception review to the weekly finance meeting.',
    sourceLabel: 'Deloitte Uganda official site',
  },
  {
    id: 'ey-investment-incentives-2026',
    firm: 'ey',
    topic: 'Tax incentives',
    dateISO: '2026-12-03T11:00:00.000Z',
    readMinutes: 4,
    headline: 'EY weighs up investment incentives against the cost of compliance',
    dek: 'An illustrative note on reading incentive regimes carefully before building a business case around them.',
    points: [
      'Confirm the qualifying investment, location, sector and approval conditions.',
      'Model the cash cost of the records, audits and reporting attached to the incentive.',
      'Stress-test the plan if the incentive is delayed or withdrawn.',
    ],
    commentary:
      'The illustrative EY view in this demo is that incentives should be treated as a cash-flow benefit with conditions attached, not as a reason to ignore the underlying commercial case. Documentation is usually the difference between claiming the benefit and losing it on review.',
    takeaway:
      'Before relying on an incentive, list the approvals and records URA would ask to see.',
    sourceLabel: 'EY Uganda official site',
  },
  {
    id: 'kpmg-tax-risk-register-2026',
    firm: 'kpmg',
    topic: 'Tax governance',
    dateISO: '2026-12-01T08:45:00.000Z',
    readMinutes: 3,
    headline: 'KPMG argues for a board-level tax risk register',
    dek: 'An illustrative governance note on giving directors a simple view of the tax risks that could affect cash and reputation.',
    points: [
      'Record the risk, the likelihood, the cash exposure and the person who owns the response.',
      'Include indirect taxes and payroll, not only corporate income tax.',
      'Review the register alongside the management accounts each quarter.',
    ],
    commentary:
      'The illustrative KPMG reading in this demo is that tax risk becomes manageable once it is written down in plain business language. A short register helps the board ask better questions and helps management fix issues before they become assessments.',
    takeaway:
      'Start with five rows: VAT, PAYE, NSSF, withholding tax and any cross-border payments.',
    sourceLabel: 'KPMG Uganda official site',
  },
]
