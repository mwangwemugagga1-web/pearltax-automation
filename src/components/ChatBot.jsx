import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { PORTAL_LINKS } from '../data/portals.js'
import { EXPERT } from '../data/contact.js'
import { TAX_TYPES } from '../data/taxes.js'
import { TAX_LAWS } from '../data/taxLaws.js'
import { TRAINING_SESSIONS } from '../data/training.js'
import { APK } from '../data/downloads.js'

// ---------------------------------------------------------------------------
// Client navigation assistant: rule-based and fully local (no external calls).
// It answers with short pointers and quick links, and hands off to the expert
// contacts (phone / WhatsApp) when the visitor wants a human.
// ---------------------------------------------------------------------------

const QUICK = [
  { label: 'Big Four news', msg: 'Show me the latest Big Four tax news' },
  { label: 'Book training', msg: 'How do I book a tax training session?' },
  { label: 'Tax law simplified', msg: 'Simplify the tax law of Uganda' },
  { label: 'Company registration', msg: 'Help me register a company' },
  { label: 'EFRIS setup', msg: 'How does EFRIS planning and setup work?' },
  { label: 'Customs clearing', msg: 'Tell me about customs clearing and forwarding' },
  { label: 'Payroll allowances', msg: 'How do I add allowances and categories in payroll?' },
  { label: 'Download APK', msg: 'Where can I download the Android APK?' },
  { label: 'App guide', msg: 'Show me how to navigate the app' },
  { label: 'File a return', msg: 'How do I file a VAT return?' },
  { label: 'Law library', msg: 'Which tax laws are in the library?' },
  { label: 'Calculators', msg: 'Compute PAYE and VAT' },
  { label: 'Portals', msg: 'Show me the regulator portals' },
  { label: 'Book an expert', msg: 'I want to book an expert' },
]

function botReply(text) {
  const t = (text || '').toLowerCase()
  const has = (...ws) => ws.some((w) => t.includes(w))

  // --- Big Four news -------------------------------------------------------
  if (
    has('big four', 'big 4', 'pwc', 'deloitte', 'kpmg', 'tax news', 'newsroom', 'news', 'headline', 'commentary') ||
    /\bey\b/.test(t)
  )
    return {
      text: 'The Big Four newsroom on the Tax news page collects illustrative tax updates from PwC, Deloitte, EY and KPMG. Each card has the key points, an illustrative comment in the firm’s style and a What it means for you box. The feed updates itself automatically: new items are applied shortly after the app opens, and the Auto-update log records every check. Every item is clearly labelled demo content, not a verbatim quote.',
      links: [
        { to: '/news', label: 'Open the Big Four newsroom' },
        { to: '/news?firm=pwc', label: 'PwC items' },
        { to: '/news?firm=deloitte', label: 'Deloitte items' },
        { to: '/news?firm=ey', label: 'EY items' },
        { to: '/news?firm=kpmg', label: 'KPMG items' },
      ],
    }

  // --- Training sessions ---------------------------------------------------
  if (
    has(
      'training', 'train me', 'course', 'workshop', 'classes', 'class', 'book a seat', 'session',
      'sessions', 'efris lab', 'learn tax', 'bootcamp',
    )
  )
    return {
      text: `PearlTax runs ${TRAINING_SESSIONS.length} practical tax training sessions from January to March 2027, online, in person in Kampala and hybrid. Each session has step-by-step notes, a clear fee and a seat booking form. Open Training, pick a session, read the notes, then book. After booking you get a PTR reference, can add the session to your calendar and can cancel from My bookings.`,
      links: [
        { to: '/training', label: 'All training sessions' },
        { to: '/training?session=efris-lab&notes=1', label: 'EFRIS lab notes' },
        { to: '/training?session=register-business', label: 'Free registration session' },
        { to: '/guide?topic=training', label: 'Step-by-step booking guide' },
      ],
    }

  // --- Company and business name registration ------------------------------
  if (
    has(
      'company registration', 'register a company', 'register company', 'incorporat', 'limited company',
      'business name', 'register a business', 'register business', 'register my business', 'ursb',
      'sole trader', 'partnership', 'certificate of registration',
    )
  )
    return {
      text: 'We handle both URSB routes. Company registration covers name search, incorporation, TIN and URA e-services setup, usually in 3 to 7 working days. Business name registration is for sole traders and partnerships: name search, business name certificate, TIN and licence guidance, usually in 2 to 5 working days. Open the service card to see deliverables and start an engagement, or book the free registration training session.',
      links: [
        { to: '/services#svc-company-registration', label: 'Company registration' },
        { to: '/services#svc-business-name-registration', label: 'Business name registration' },
        { to: '/training?session=register-business', label: 'Free registration session' },
        { to: '/guide?topic=services', label: 'How to request a service' },
      ],
    }

  // --- EFRIS planning and setup -------------------------------------------
  if (has('efris', 'e-invoic', 'einvoice', 'e invoic', 'fiscalis', 'fiscal device'))
    return {
      text: 'EFRIS planning and setup covers device or POS configuration, product and stock catalogue upload, invoice and credit note testing, staff training and a go-live checklist. We also reconcile EFRIS reports to your VAT return. Book the hands-on EFRIS invoicing and stock setup lab to see the whole workflow step by step.',
      links: [
        { to: '/services#svc-efris-setup', label: 'EFRIS planning & setup' },
        { to: '/training?session=efris-lab&notes=1', label: 'EFRIS lab notes' },
        { to: '/calculators', label: 'VAT calculator' },
      ],
    }

  // --- Customs clearing and forwarding ------------------------------------
  if (
    has(
      'customs clearing', 'clearing and forwarding', 'clearing & forwarding', 'customs', 'asycuda',
      'import', 'export', 'cargo', 'consignment', 'duty', 'port', 'forwarding',
    )
  )
    return {
      text: 'Customs clearing and forwarding covers HS code classification, duty and VAT estimates, ASYCUDA World declaration filing, URA queries and cargo release. Send us the supplier invoice, packing list and bill of lading or airway bill before the goods arrive, so we can classify the cargo and estimate the landed cost early.',
      links: [
        { to: '/services#svc-customs-clearing', label: 'Customs clearing & forwarding' },
        { to: '/portals', label: 'Portals directory' },
        { href: 'https://asycura.ura.go.ug', label: 'ASYCUDA World' },
      ],
    }

  // --- Simplified tax law --------------------------------------------------
  if (
    has(
      'simplif', 'plain english', 'plain-english', 'one sentence', 'explain tax', 'tax made simple',
      'tax guide', 'tax law box', 'understand tax', 'basics of tax',
    )
  )
    return {
      text: 'The Tax law, simplified box turns every major Uganda tax into one plain-English card: what it is, who pays, the indicative rate, the deadline and what to do next. Open the full Tax law guide for the complete box, or use the simplified box on the home page. Rates are indicative FY 2025/26 defaults, so confirm the current Act before relying on them.',
      links: [
        { to: '/tax-guide', label: 'Tax law guide' },
        { to: '/tax-laws', label: 'Full law library' },
        { to: '/guide?topic=taxlaw', label: 'How to read the tax law box' },
      ],
    }

  // --- Law library ---------------------------------------------------------
  if (
    has(
      'law library', 'tax laws', 'laws of uganda', 'which law', 'finance act', 'gazette', 'legislation',
      'statute', 'legal library', 'updated law', 'law update', 'acts and regulations',
    )
  )
    return {
      text: `The Uganda tax law library keeps plain-English summaries of ${TAX_LAWS.length} Acts and regulations: Income Tax, VAT, Tax Procedures Code, NSSF, Excise, EAC Customs, Stamp Duty, Gaming and more. An automatic update job checks the law feed on a schedule and publishes new versions and a changelog, so the calculators, payroll engine and filing desk stay current.`,
      links: [
        { to: '/tax-laws', label: 'Open the law library' },
        { to: '/tax-guide', label: 'Tax law, simplified' },
      ],
    }

  // --- Live accounts and sign in ------------------------------------------
  if (
    has(
      'live account', 'demo account', 'sign in', 'signin', 'sign up', 'signup', 'log in', 'login',
      'log out', 'logout', 'create account', 'create an account', 'register account', 'password',
      'otp', 'one-time', 'one time', 'account type',
    )
  )
    return {
      text: 'The sign in page now keeps Live accounts and Demo accounts separate. Live accounts are the ones you create on the Create account tab or that PearlTax staff set up for a client. They are stored separately from demo accounts and appear under Live accounts in the admin backend. Demo accounts are seeded for exploring: staff demo@pearltax.ug with Demo@2026, client client@victoriaagro.ug with Client@2026. Creating an account and your first sign-in both ask for a 6-digit one-time code, shown on screen in this demo.',
      links: [
        { to: '/login', label: 'Sign in / Create account' },
        { to: '/guide?topic=start', label: 'Sign in steps' },
        { to: '/download', label: 'Get the Android app' },
      ],
    }

  // --- Payroll allowances and categories ----------------------------------
  if (
    has(
      'payroll', 'payslip', 'pay slip', 'salary', 'salaries', 'pay run', 'allowance', 'allowances',
      'worker categor', 'employee categor', 'employee category', 'paye',
    )
  )
    return {
      text: 'The Payroll page now has dedicated Allowances and categories sections. Choose an employee, set their worker category, then add each allowance with an amount. PearlTax shows which allowances count for PAYE and NSSF and recalculates gross pay, PAYE, NSSF and net pay live. There are also two checklists: what to include in payroll (basic pay, taxable allowances, benefits and statutory deductions) and what not to include as pay (reimbursements, employer-paid costs, loans). Finish the cycle and PAYE and NSSF are marked filed automatically.',
      links: [
        { to: '/payroll', label: 'Open payroll' },
        { to: '/training?session=paye-nssf', label: 'PAYE & NSSF payroll clinic' },
        { to: '/calculators', label: 'PAYE calculator' },
      ],
    }

  // --- Android APK ---------------------------------------------------------
  if (
    has(
      'apk', 'android', 'download the app', 'download app', 'get the app', 'mobile app', 'phone app',
      'install the app', 'download page', 'offline', 'smartphone',
    )
  )
    return {
      text: `You can download ${APK.fileName} (${APK.sizeLabel}) from the Get the app page. It is an Android package for ${APK.minAndroid}, version ${APK.version}. Download the APK, allow installs from your browser or file manager, then open the PearlTax icon. Once installed it bundles the same app and works offline.`,
      links: [
        { to: '/download', label: 'Download and install the APK' },
        { to: '/guide?topic=app', label: 'Step-by-step install guide' },
      ],
    }

  // --- App guide -----------------------------------------------------------
  if (
    has(
      'navigate', 'navigation', 'app guide', 'how do i use', 'how to use', 'where do i', 'find my way',
      'step by step', 'step-by-step', 'steps', 'walkthrough', 'show me around', 'how does the app work',
    )
  )
    return {
      text: 'The App guide covers every journey in PearlTax with numbered steps and direct links: signing in, booking training, requesting registration or EFRIS, filing returns, using the client portal, reading tax law, following Big Four news, getting the APK and running the admin backend. There is also a full link directory for every page.',
      links: [
        { to: '/guide', label: 'Open the app guide' },
        { to: '/guide?topic=training', label: 'Training steps and notes' },
        { to: '/guide?topic=news', label: 'How to use Big Four news' },
      ],
    }

  // --- Filing --------------------------------------------------------------
  if (
    /\b(file|filing)\b/.test(t) ||
    has(
      'all taxes', 'tax types', 'tax heads', 'efiling', 'e-filing', 'submit a return', 'submit return',
      'returns', 'vat return', 'paye return',
    )
  )
    return {
      text: `The filing desk covers every major Uganda tax: ${TAX_TYPES.map((x) => x.name).join(', ')}. Pick a tax, choose the period, enter the figures and see a transparent computation, then validate and submit. Each return gets a demo acknowledgement reference and automatically marks that period filed on the compliance calendar.`,
      links: [
        { to: '/filings', label: 'Open the filing desk' },
        { to: '/tax-guide', label: 'Tax law, simplified' },
        { to: '/guide?topic=filings', label: 'Filing steps' },
      ],
    }

  // --- NSSF ----------------------------------------------------------------
  if (has('nssf', 'social security'))
    return {
      text: 'NSSF contributions are 5% from the employee and 10% from the employer, generally due by the 15th of the following month. The payroll cycle computes both shares per employee and files NSSF together with PAYE when the run completes.',
      links: [
        { to: '/payroll', label: 'Payroll cycle' },
        { to: '/portals', label: 'Portals directory' },
        { href: 'https://www.nssfug.org', label: 'NSSF portal' },
      ],
    }

  // --- Calculators ---------------------------------------------------------
  if (has('withholding', 'wht'))
    return {
      text: 'The withholding tax calculator covers dividends, interest, royalties, management fees, government supplies and more, with resident and non-resident rates.',
      links: [{ to: '/calculators', label: 'WHT calculator' }],
    }
  if (has('rental'))
    return {
      text: 'Rental income: individuals pay 20% on gross rent above the annual threshold, while companies pay 30% on net rental income. The rental calculator shows the working.',
      links: [{ to: '/calculators', label: 'Rental calculator' }],
    }
  if (has('vat', 'value added tax'))
    return {
      text: 'Add or extract 18% VAT with the VAT calculator. It is handy for EFRIS tax-inclusive pricing and refund checks. For EFRIS setup itself, open the EFRIS planning and setup service.',
      links: [
        { to: '/calculators', label: 'VAT calculator' },
        { to: '/services#svc-efris-setup', label: 'EFRIS setup service' },
      ],
    }
  if (has('calculator', 'calculate', 'compute', 'how much', 'corporate tax', 'income tax'))
    return {
      text: 'All five calculators (PAYE, VAT, withholding, corporate and rental income) run on the same current rate engine used by payroll and the filing desk.',
      links: [
        { to: '/calculators', label: 'Open calculators' },
        { to: '/guide?topic=calculators', label: 'Calculator guide' },
      ],
    }

  // --- Deadlines and compliance -------------------------------------------
  if (has('deadline', 'due', 'compliance', 'calendar', 'overdue', '15th'))
    return {
      text: 'The compliance calendar schedules every registered obligation (PAYE, VAT, WHT, NSSF, CIT returns and more), flags overdue filings and rolls to the next period when you mark one filed. Submitting a return from the filing desk marks that period filed automatically.',
      links: [
        { to: '/compliance', label: 'Compliance calendar' },
        { to: '/filings', label: 'Filing desk' },
      ],
    }

  // --- Client portal -------------------------------------------------------
  if (
    has(
      'client portal', 'upload', 'document', 'my portal', 'client login', 'client account',
      'client sign', 'share information',
    )
  )
    return {
      text: 'Every client gets a portal: upload EFRIS reports, bank statements, payroll registers, URA notices or written notes, follow your deadlines, see returns filed and read review notes from the PearlTax team. Create a live account and choose Client portal, or try the client demo account client@victoriaagro.ug with Client@2026.',
      links: [
        { to: '/portal', label: 'Client portal' },
        { to: '/login', label: 'Sign in / Create account' },
        { to: '/guide?topic=portal', label: 'Portal steps' },
      ],
    }

  // --- Admin backend -------------------------------------------------------
  if (
    has(
      'admin', 'backend', 'back end', 'back-office', 'manage clients', 'client registry', 'staff account',
      'staff login', 'staff portal',
    )
  )
    return {
      text: 'The admin backend is for PearlTax staff: manage the client registry, review Live accounts and Demo accounts in separate tabs, clear the uploads inbox, oversee every return filed, manage Training bookings and control the automatic law and news feeds. Try the staff demo account demo@pearltax.ug with Demo@2026, or create a live staff account with the demo invite code PEARL-STAFF-2026.',
      links: [
        { to: '/admin', label: 'Admin backend' },
        { to: '/login', label: 'Sign in' },
      ],
    }

  // --- Onboarding ----------------------------------------------------------
  if (has('onboard', 'new client', 'get started'))
    return {
      text: 'The onboarding wizard creates the client, engagement, checklists, document vault and compliance calendar in about three minutes. To give a client their own portal login, add one from Live accounts in the admin backend, or the client can sign up for a live Client portal account.',
      links: [
        { to: '/onboard', label: 'Onboard a client' },
        { to: '/admin', label: 'Admin backend' },
      ],
    }

  // --- Staff dashboard -----------------------------------------------------
  if (has('dashboard', 'engagement', 'pipeline', 'status of'))
    return {
      text: 'The staff dashboard shows the engagement pipeline, next filings and the full client registry. The admin backend adds client management, live accounts, the uploads inbox, training bookings, filing oversight and law library controls.',
      links: [
        { to: '/dashboard', label: 'Staff dashboard' },
        { to: '/admin', label: 'Admin backend' },
      ],
    }

  // --- Portals -------------------------------------------------------------
  if (
    /\bura\b/.test(t) ||
    has('portal', 'bank of uganda', 'bou', 'regulator', 'official website', 'government')
  )
    return {
      text: 'Direct links to the official portals we file through. Open the Portals page for the full directory, or jump straight to a regulator:',
      links: [
        { to: '/portals', label: 'Portals directory' },
        ...PORTAL_LINKS.map((p) => ({ href: p.href, label: p.label })),
      ],
    }

  // --- Contact -------------------------------------------------------------
  if (
    has(
      'book', 'expert', 'consult', 'talk to', 'call', 'phone', 'whatsapp', 'contact', 'human', 'agent',
      'meeting', 'appointment', 'price', 'cost', 'fee', 'quote',
    )
  )
    return {
      text: 'Talk to a Uganda tax expert directly. Call or WhatsApp us and we will respond within the hour:',
      contact: true,
      links: [{ to: '/guide?topic=support', label: 'How to reach us' }],
    }

  // --- Services ------------------------------------------------------------
  if (
    has(
      'service', 'offer', 'help with', 'advisory', 'structur', 'merger', 'acquisition', 'm&a',
      'transfer pricing', 'audit', 'dispute', 'objection', 'tribunal', 'excise',
    )
  )
    return {
      text: 'We offer company registration, business name registration, EFRIS planning and setup, customs clearing and forwarding, tax training and core tax services: corporate tax, VAT, withholding tax, payroll, transfer pricing, tax health checks, URA audit support, international structuring, M&A tax and sector advisory.',
      links: [
        { to: '/services', label: 'Service catalogue' },
        { to: '/guide?topic=services', label: 'How to request a service' },
      ],
    }

  // --- Small talk and fallback --------------------------------------------
  if (has('thank'))
    return { text: 'You are welcome. Anything else I can help you find?' }
  if (has('hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening') && t.length < 25)
    return {
      text: 'Hello! I am the PearlTax assistant. Ask about Big Four tax news, training sessions, company registration, EFRIS setup, customs clearing, payroll allowances, the APK download or the app guide. You can also ask about filing, calculators or the law library.',
    }

  return {
    text: "I can help you get around. Try Big Four news, book training, company registration, EFRIS setup, customs clearing, payroll allowances, tax law simplified, download the APK or the app guide. You can also ask about filing a return, calculators, deadlines or portals.",
  }
}

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Habari! I am the PearlTax assistant. I can guide you to Big Four tax news, training sessions, company registration, EFRIS setup, customs clearing, payroll allowances, the APK download, the app guide or your workspace. Where to?',
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    if (open && endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing, open])

  const send = (raw) => {
    const text = (raw || '').trim()
    if (!text || typing) return
    setInput('')
    setMessages((m) => [...m, { from: 'user', text }])
    setTyping(true)
    const reply = botReply(text)
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', ...reply }])
      setTyping(false)
    }, 500)
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="PearlTax assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[32rem] max-h-[calc(100vh-7rem)] w-[min(23.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-pine-950/10 sm:right-6"
        >
          {/* header */}
          <div className="flex items-center justify-between bg-pine-950 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400 text-pine-950">
                <Icon name="sparkles" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">PearlTax Assistant</p>
                <p className="flex items-center gap-1.5 text-[10px] text-pine-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold-300" />
                  Online · replies instantly
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-pine-200 transition hover:bg-white/10"
              aria-label="Close chat"
            >
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>

          {/* messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-cream p-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                    m.from === 'user'
                      ? 'rounded-br-md bg-pine-800 text-white'
                      : 'rounded-bl-md bg-white text-slate-700 ring-1 ring-stone-200'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.contact && (
                    <div className="mt-2 space-y-1.5">
                      <a
                        href={EXPERT.phoneHref}
                        className="flex items-center gap-2 rounded-xl bg-gold-50 px-3 py-2 text-xs font-bold text-gold-900 ring-1 ring-inset ring-gold-600/20 transition hover:bg-gold-100"
                      >
                        <Icon name="phone" className="h-3.5 w-3.5" />
                        Call {EXPERT.phoneDisplay}
                      </a>
                      {EXPERT.whatsapp.map((w) => (
                        <a
                          key={w.href}
                          href={w.href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 rounded-xl bg-pine-50 px-3 py-2 text-xs font-bold text-pine-800 ring-1 ring-inset ring-pine-600/15 transition hover:bg-pine-100"
                        >
                          <Icon name="whatsapp" className="h-3.5 w-3.5" />
                          WhatsApp {w.display}
                        </a>
                      ))}
                    </div>
                  )}
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.links.map((l, j) =>
                        l.to ? (
                          <Link
                            key={j}
                            to={l.to}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-full bg-pine-50 px-2.5 py-1 text-[11px] font-bold text-pine-800 ring-1 ring-inset ring-pine-600/15 transition hover:bg-pine-100"
                          >
                            {l.label}
                            <Icon name="arrowRight" className="h-3 w-3" />
                          </Link>
                        ) : (
                          <a
                            key={j}
                            href={l.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-pine-50 hover:text-pine-800"
                          >
                            {l.label}
                            <Icon name="external" className="h-3 w-3" />
                          </a>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm ring-1 ring-stone-200">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-pine-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-pine-400 [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-pine-400 [animation-delay:240ms]" />
                  </span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* quick chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-stone-100 bg-white px-3 py-2">
            {QUICK.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => send(q.msg)}
                className="shrink-0 rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-pine-50 hover:text-pine-800"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about tax, training, EFRIS…"
              aria-label="Ask the PearlTax assistant"
              className="flex-1 rounded-full bg-cream px-4 py-2.5 text-sm text-ink outline-none ring-1 ring-inset ring-stone-200 placeholder:text-slate-400 focus:ring-2 focus:ring-pine-600"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-full bg-pine-800 p-2.5 text-white transition hover:bg-pine-900 disabled:opacity-40"
              aria-label="Send message"
            >
              <Icon name="arrowRight" className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* launcher */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-pine-800 text-white shadow-xl ring-4 ring-cream transition hover:scale-105 hover:bg-pine-900 sm:right-6"
        aria-label={open ? 'Close assistant' : 'Open the PearlTax assistant'}
      >
        <Icon name={open ? 'x' : 'chat'} className="h-6 w-6" />
      </button>
    </>
  )
}
