// ---------------------------------------------------------------------------
// PearlTax training sessions and booking notes.
//
// Sessions are bookable from the /training page. Bookings are stored in this
// browser (localStorage) by src/lib/training.js. Dates are illustrative.
// ---------------------------------------------------------------------------

export const TRAINING_CATEGORIES = [
  'Essentials',
  'Registration',
  'EFRIS & digital',
  'Payroll',
  'VAT',
  'Customs',
]

export const TRAINING_SESSIONS = [
  {
    id: 'tax-basics',
    title: 'Tax compliance essentials for business owners',
    category: 'Essentials',
    level: 'Beginner',
    dateISO: '2027-01-19',
    time: '9:00 AM to 1:00 PM EAT',
    mode: 'Online',
    venue: 'Live on Zoom',
    feeUGX: 120000,
    seats: 40,
    art: 'taxlaw',
    icon: 'book',
    facilitator: 'PearlTax tax team',
    summary:
      'A plain-English tour of PAYE, VAT, WHT, NSSF and income tax for founders and managers who sign off on tax.',
    audience: 'Business owners, directors and managers new to tax compliance.',
    outcomes: [
      'Know which taxes your business must file and when',
      'Read a tax computation without guessing',
      'Know what records to keep for every filing',
      'Respond calmly to URA letters and queries',
    ],
    agenda: [
      {
        title: 'Map your tax calendar',
        note: 'List every tax your business must file and the date each one falls due.',
      },
      {
        title: 'Understand the four monthly taxes',
        note: 'PAYE, NSSF, VAT and WHT explained with worked Ugandan examples.',
      },
      {
        title: 'Read a tax computation',
        note: 'Spot the numbers that change your bill: bands, input VAT and capital allowances.',
      },
      {
        title: 'Handle URA letters with confidence',
        note: 'What to do when an assessment or query arrives, and when to call an expert.',
      },
      {
        title: 'Build a one-page compliance file',
        note: 'A checklist of records to keep so every filing is easy to support.',
      },
    ],
    bring: 'A notebook and your current tax registration details (optional).',
  },
  {
    id: 'register-business',
    title: 'Register your company or business name the right way',
    category: 'Registration',
    level: 'Beginner',
    dateISO: '2027-01-26',
    time: '10:00 AM to 12:30 PM EAT',
    mode: 'Online',
    venue: 'Live on Zoom',
    feeUGX: 0,
    seats: 100,
    art: 'company',
    icon: 'building',
    facilitator: 'PearlTax registration desk',
    summary:
      'Free session on choosing a structure, passing the URSB name search, incorporation or business name filing, TIN and your first compliance steps.',
    audience: 'Anyone starting a business, registering a company or formalising a side business.',
    outcomes: [
      'Choose between a company and a business name',
      'Pick names that pass URSB search first time',
      'Prepare the right incorporation pack',
      'Get a TIN and set up URA e-services',
    ],
    agenda: [
      {
        title: 'Choose between a company and a business name',
        note: 'Ownership, liability, taxes and what each structure means for your bank account.',
      },
      {
        title: 'Pass the URSB name search',
        note: 'How to pick names that are accepted first time, and what to avoid.',
      },
      {
        title: 'Prepare the incorporation pack',
        note: 'Directors, shareholders, share capital, registered address and the forms URSB asks for.',
      },
      {
        title: 'Get your TIN and e-services',
        note: 'Register with URA after URSB and set up the tax obligations that follow.',
      },
      {
        title: 'Start invoicing and banking',
        note: 'Open a bank account, set up EFRIS if needed and track your first filing dates.',
      },
    ],
    bring: 'Your questions and three business name ideas.',
  },
  {
    id: 'efris-lab',
    title: 'EFRIS invoicing and stock setup lab',
    category: 'EFRIS & digital',
    level: 'Hands-on',
    dateISO: '2027-01-28',
    time: '9:00 AM to 4:00 PM EAT',
    mode: 'In person',
    venue: 'PearlTax training room, Plot 22 Kampala Road',
    feeUGX: 250000,
    seats: 24,
    art: 'efris',
    icon: 'monitor',
    facilitator: 'PearlTax digital team',
    summary:
      'A laptop-on workshop where you configure EFRIS, load products, test invoices and credit notes, and practise reconciling EFRIS reports to your books.',
    audience: 'Cashiers, storekeepers, accountants and business owners using or moving to EFRIS.',
    outcomes: [
      'Configure an EFRIS device or POS with confidence',
      'Load a clean product and stock catalogue',
      'Issue invoices, credit notes and receipts correctly',
      'Reconcile EFRIS reports to your accounting records',
    ],
    agenda: [
      {
        title: 'Set up your EFRIS device or POS',
        note: 'Registration, device configuration and a walk-through of the URA EFRIS portal.',
      },
      {
        title: 'Build the product and service catalogue',
        note: 'Units, tax categories, prices and stock codes that match how you actually sell.',
      },
      {
        title: 'Issue invoices, credit notes and receipts',
        note: 'Test each document type and learn what cannot be edited after issue.',
      },
      {
        title: 'Handle stock and returns',
        note: 'Stock adjustments, branch setup, offline mode and common error messages.',
      },
      {
        title: 'Reconcile EFRIS to your accounting',
        note: 'Pull reports, match sales and VAT to your ledger and prepare for the VAT return.',
      },
      {
        title: 'Go-live checklist',
        note: 'Staff roles, daily routine, back-ups and who to call when something breaks.',
      },
    ],
    bring: 'A laptop, your URA e-services login and a list of products or services with prices.',
  },
  {
    id: 'paye-nssf',
    title: 'PAYE and NSSF monthly payroll clinic',
    category: 'Payroll',
    level: 'Intermediate',
    dateISO: '2027-02-10',
    time: '10:00 AM to 1:00 PM EAT',
    mode: 'Hybrid',
    venue: 'Zoom and PearlTax training room, Kampala',
    feeUGX: 150000,
    seats: 35,
    art: 'payroll',
    icon: 'users',
    facilitator: 'PearlTax payroll team',
    summary:
      'Run a clean payroll every month: per-employee PAYE, NSSF at 5% and 10%, benefits, payslips and filing by the 15th.',
    audience: 'HR and finance staff who prepare or approve monthly payroll.',
    outcomes: [
      'Build a payroll register that supports accurate PAYE',
      'Compute PAYE per employee using the current bands',
      'Prepare the monthly NSSF schedule',
      'Run a 15th-of-the-month filing checklist',
    ],
    agenda: [
      {
        title: 'Build a payroll register that works',
        note: 'The columns you need for accurate PAYE and NSSF, including part-timers and joiners.',
      },
      {
        title: 'Compute PAYE per employee',
        note: 'Apply the monthly bands after NSSF and handle allowances and benefits.',
      },
      {
        title: 'NSSF employee and employer shares',
        note: 'Which pay items count, who is exempt and how to prepare the monthly schedule.',
      },
      {
        title: 'Payslips and year-end',
        note: 'What a payslip must show, and how to keep cumulative records clean.',
      },
      {
        title: 'File and pay on time',
        note: 'A 15th-of-the-month checklist for PAYE returns, NSSF schedules and payments.',
      },
    ],
    bring: 'A sample payslip or payroll register with names and figures removed.',
  },
  {
    id: 'vat-clinic',
    title: 'VAT returns clinic: from EFRIS data to filing',
    category: 'VAT',
    level: 'Intermediate',
    dateISO: '2027-02-18',
    time: '9:00 AM to 1:00 PM EAT',
    mode: 'Online',
    venue: 'Live on Zoom',
    feeUGX: 120000,
    seats: 40,
    art: 'taxlaw',
    icon: 'receipt',
    facilitator: 'PearlTax indirect tax team',
    summary:
      'Close your VAT month faster: reconcile EFRIS sales and purchases, deal with credit notes and exemptions, and file a return that matches your books.',
    audience: 'Accountants and finance officers responsible for monthly VAT returns.',
    outcomes: [
      'Classify sales as standard-rated, zero-rated or exempt',
      'Reconcile EFRIS sales and purchases to your ledger',
      'Claim only input VAT that is supported',
      'Prepare and file a VAT return with confidence',
    ],
    agenda: [
      {
        title: 'Know what is standard-rated, zero-rated and exempt',
        note: 'Common misclassifications that cost businesses money.',
      },
      {
        title: 'Reconcile sales to EFRIS',
        note: 'Match invoices, credit notes and receipts, and explain the differences.',
      },
      {
        title: 'Claim the right input VAT',
        note: 'Blocked credits, customs documents and supplier invoices that fail the test.',
      },
      {
        title: 'Prepare the VAT return',
        note: 'Work through a full month end to end with a worked example.',
      },
      {
        title: 'Pay and handle queries',
        note: 'Payment routes, refunds and how to respond when URA asks about a variance.',
      },
    ],
    bring: 'A recent EFRIS sales report with customer names removed.',
  },
  {
    id: 'customs-basics',
    title: 'Customs clearing and forwarding essentials',
    category: 'Customs',
    level: 'Beginner',
    dateISO: '2027-03-11',
    time: '9:00 AM to 4:00 PM EAT',
    mode: 'In person',
    venue: 'PearlTax training room, Plot 22 Kampala Road',
    feeUGX: 280000,
    seats: 24,
    art: 'customs',
    icon: 'ship',
    facilitator: 'PearlTax customs team',
    summary:
      'Understand how imports and exports move through URA Customs and ASYCUDA World, from HS classification and valuation to release and delivery.',
    audience: 'Importers, logistics officers, procurement staff and clearing assistants.',
    outcomes: [
      'Read and check an import document pack',
      'Classify goods using HS codes and EAC CET bands',
      'Understand how customs value is assessed',
      'Follow a declaration from lodgement to release',
    ],
    agenda: [
      {
        title: 'Read the import document pack',
        note: 'Invoice, packing list, bill of lading, certificate of origin and permits.',
      },
      {
        title: 'Classify goods with HS codes',
        note: 'Use EAC CET bands to estimate duty and spot classification risks.',
      },
      {
        title: 'Customs valuation explained',
        note: 'Transaction value, freight and insurance, and what URA checks.',
      },
      {
        title: 'Lodge a declaration in ASYCUDA World',
        note: 'A walk-through of the declaration, assessment and query workflow.',
      },
      {
        title: 'Pay duty and clear cargo',
        note: 'Payment channels, release, transit, bonded warehouses and delivery.',
      },
      {
        title: 'Avoid delays and penalties',
        note: 'The five document mistakes that hold up cargo most often.',
      },
    ],
    bring: 'A laptop or notebook and one recent shipment example (optional).',
  },
]

// How every session runs, from booking to follow-up. Shown on the training
// page and in the app navigation guide as step-by-step notes.
export const BOOKING_STEPS = [
  {
    title: 'Choose a session',
    note: 'Compare the sessions on this page and open the session notes to read the agenda before you book.',
  },
  {
    title: 'Reserve your seat',
    note: 'Click Book a seat, share your name, email and phone number, and submit the form. A PTR booking reference appears on screen.',
  },
  {
    title: 'Save the date',
    note: 'Use Add to calendar on your booking confirmation so the session is in your diary right away.',
  },
  {
    title: 'Confirm and pay',
    note: 'Free sessions are confirmed instantly. For paid sessions, our team sends payment details on WhatsApp or email within one working day.',
  },
  {
    title: 'Get joining details',
    note: 'The Zoom link or venue directions arrive by email the day before the session. Bring the item listed under What to bring.',
  },
  {
    title: 'Attend and keep your notes',
    note: 'Workbooks, templates and a certificate of attendance are shared after the session, plus 14 days of follow-up support by email.',
  },
]

export function sessionById(id) {
  return TRAINING_SESSIONS.find((s) => s.id === id)
}

export function sessionDate(iso) {
  // No timezone surprises: build from parts in local time at noon.
  const [y, m, d] = String(iso || '').split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0)
}

export function longDate(iso) {
  const d = sessionDate(iso)
  if (Number.isNaN(d.getTime())) return 'Date to be confirmed'
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function shortDate(iso) {
  const d = sessionDate(iso)
  if (Number.isNaN(d.getTime())) return { day: '--', month: 'TBA' }
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(),
  }
}

export function feeLabel(feeUGX) {
  const fee = Number(feeUGX) || 0
  if (fee <= 0) return 'Free'
  return 'UGX ' + fee.toLocaleString('en-US')
}
