import { EXPERT } from './contact.js'

// ---------------------------------------------------------------------------
// "How to navigate PearlTax" guide.
// Shown as a short section on the home page and in full on /guide.
// Each topic is one journey through the app with numbered, step-by-step notes
// and the exact links to use.
// ---------------------------------------------------------------------------

export const GUIDE_TOPICS = [
  {
    id: 'start',
    title: 'Create an account and sign in',
    short: 'Sign in or sign up',
    icon: 'user',
    time: '2 min',
    to: '/login',
    linkLabel: 'Open sign in',
    intro:
      'PearlTax has two doors: the client portal for businesses and the admin backend for PearlTax staff. Create the right account and the app takes you to the right place.',
    steps: [
      {
        title: 'Open the sign in page',
        note: 'Click Sign in at the top of any page. Existing users sign in with an email address or Ugandan phone number and password.',
      },
      {
        title: 'Create an account',
        note: 'Choose the Create account tab, then select Client portal or PearlTax staff. Clients enter their business name. Staff enter the demo invite code PEARL-STAFF-2026.',
      },
      {
        title: 'Verify your sign up',
        note: 'A 6-digit one-time code appears in a dashed box (demo mode). Click Use this code, then Verify and create account.',
      },
      {
        title: 'Sign in and verify again',
        note: 'Sign in with your new details. Your first sign-in asks for a fresh one-time code. After that, trusted devices go straight in.',
      },
      {
        title: 'Land in your workspace',
        note: 'Clients land on the client portal. Staff land on the admin backend. If a link sent you to sign in, you return to that page after signing in.',
      },
    ],
    tip: 'Trying the demo? Use the demo card on the sign in page: staff demo@pearltax.ug / Demo@2026 and client client@victoriaagro.ug / Client@2026.',
    extraLinks: [{ to: '/portal', label: 'Client portal' }],
  },
  {
    id: 'training',
    title: 'Book a tax training session',
    short: 'Training sessions',
    icon: 'graduation',
    time: '3 min',
    to: '/training',
    linkLabel: 'Open training sessions',
    intro:
      'Training sessions are open short courses in Kampala and on Zoom. Every session card carries step-by-step notes for the agenda and for how the day runs.',
    steps: [
      {
        title: 'Open the Training page',
        note: 'Click Training in the menu, or the Training sessions card on the home page. Filter by category such as EFRIS & digital, Payroll, VAT or Customs.',
      },
      {
        title: 'Read the session notes',
        note: 'Click Session notes on any card to see the step-by-step agenda, what you will learn, what to bring and how to attend.',
      },
      {
        title: 'Click Book a seat',
        note: 'The booking form opens on the page. Fill in your name, email and phone number. If you are signed in, your details are filled in for you.',
      },
      {
        title: 'Submit and save your reference',
        note: 'After you submit, a PTR booking reference appears on screen. Your booking is added to My bookings on the same page.',
      },
      {
        title: 'Add it to your calendar',
        note: 'Click Add to calendar on your booking to download a calendar file, so the date and time sit in your diary.',
      },
      {
        title: 'Confirm, attend and get the notes',
        note: 'Free sessions are confirmed at once. For paid sessions we send payment details on WhatsApp or email. Joining details arrive the day before. Workbooks and templates follow after the session.',
      },
    ],
    tip: 'Staff can see every training booking in the admin backend under the Training tab.',
    extraLinks: [
      { to: '/training?session=efris-lab', label: 'Book the EFRIS lab' },
      { to: '/training?session=tax-basics', label: 'Book tax basics' },
    ],
  },
  {
    id: 'services',
    title: 'Request a registration, EFRIS setup or customs clearing',
    short: 'Registration & EFRIS',
    icon: 'briefcase',
    time: '4 min',
    to: '/services',
    linkLabel: 'Browse all services',
    intro:
      'Company registration, business name registration, EFRIS planning and setup, and customs clearing and forwarding live in the service catalogue with tax compliance services.',
    steps: [
      {
        title: 'Find your activity',
        note: 'Open Services and use the category chips: Registration, Digital, Customs, Training, Compliance and more. Each card shows what is included.',
      },
      {
        title: 'Read the deliverables and workflow',
        note: 'Click Show workflow on a card to see the step-by-step engagement tasks and the documents we will ask for.',
      },
      {
        title: 'Start an engagement',
        note: 'Click Start an engagement. The onboarding page opens with that service already selected.',
      },
      {
        title: 'Complete the onboarding form',
        note: 'Enter the entity details, confirm the services and obligations, then launch the engagement. The checklist and document list are created automatically.',
      },
      {
        title: 'Upload your documents',
        note: 'Sign in to the client portal to upload the requested documents or notes. PearlTax staff review them in the admin backend and update you.',
      },
    ],
    tip: 'Not sure whether you need a company or a business name? Book the free Register your company or business name session on the Training page.',
    extraLinks: [
      { to: '/services#svc-company-registration', label: 'Company registration' },
      { to: '/services#svc-business-name-registration', label: 'Business name registration' },
      { to: '/services#svc-efris-setup', label: 'EFRIS planning & setup' },
      { to: '/services#svc-customs-clearing', label: 'Customs clearing & forwarding' },
    ],
  },
  {
    id: 'portal',
    title: 'Upload documents in the client portal',
    short: 'Client portal',
    icon: 'upload',
    time: '3 min',
    to: '/portal',
    linkLabel: 'Open the client portal',
    intro:
      'Every client business gets a secure workspace for documents, deadlines and returns. Sign in with a client account to see it.',
    steps: [
      {
        title: 'Sign in as a client',
        note: 'Use a client login, or the demo account client@victoriaagro.ug with password Client@2026. Staff accounts are redirected to the admin backend instead.',
      },
      {
        title: 'Pick an upload category',
        note: 'In Upload information and documents, choose the category that matches what you are sending: sales reports, purchase invoices, bank statements, payroll records and more.',
      },
      {
        title: 'Attach a file or write a note',
        note: 'Attach a PDF, Excel, CSV, Word, image or text file up to 1.5 MB, or write a short note on its own. Add an optional note explaining the upload.',
      },
      {
        title: 'Click Upload to PearlTax',
        note: 'Your upload appears under Your uploads with a Pending review badge. Written notes are saved as notes so nothing is lost.',
      },
      {
        title: 'Read the review note',
        note: 'PearlTax staff accept the upload or mark it as needing attention. Their note appears on the upload card, and you can download accepted files again.',
      },
    ],
    tip: 'You can remove an upload while it is still pending. Once PearlTax has reviewed it, it stays in your records.',
    extraLinks: [{ to: '/login', label: 'Sign in' }],
  },
  {
    id: 'filings',
    title: 'File a return for any Uganda tax',
    short: 'Filing desk',
    icon: 'docCheck',
    time: '4 min',
    to: '/filings',
    linkLabel: 'Open the filing desk',
    intro:
      'The filing desk covers all 12 major tax heads, from PAYE and VAT to customs duty and gaming tax. Clients file for their own business; staff can file for any client.',
    steps: [
      {
        title: 'Sign in and open Filings',
        note: 'Any signed-in account can open the filing desk. Clients see their own business name in the Filing for box. Staff choose a client from the dropdown.',
      },
      {
        title: 'Choose the tax',
        note: 'Pick a tax card such as PAYE, VAT, Corporate tax or Customs duty. The form, period choices and computation preview change to match that tax.',
      },
      {
        title: 'Choose the period and enter figures',
        note: 'Select the return period, then type the amounts in the fields. The computation preview updates as you type.',
      },
      {
        title: 'Validate and submit',
        note: 'Click Validate and submit return. If a field is missing or a return already exists for that period, a clear message tells you what to fix.',
      },
      {
        title: 'Save the acknowledgement',
        note: 'A filing acknowledgement appears with a demo reference, the lines of the computation and the tax payable. The period is marked filed on the compliance calendar.',
      },
      {
        title: 'Pay through the official portal',
        note: 'The acknowledgement is a demonstration, not a URA receipt. Pay and confirm on URA e-services or the relevant official portal. Your returns history stays on the filing desk.',
      },
    ],
    tip: 'Click View on any row in Filed returns to reopen its acknowledgement receipt.',
    extraLinks: [{ to: '/compliance', label: 'Compliance calendar' }],
  },
  {
    id: 'taxlaw',
    title: 'Simplify a tax, then read the law',
    short: 'Tax law guide',
    icon: 'book',
    time: '3 min',
    to: '/tax-guide',
    linkLabel: 'Open the tax law guide',
    intro:
      'The Tax law, simplified box turns each tax into one clear sentence, a rate, a deadline and what to do. The law library goes deeper into all 13 Acts and regulations.',
    steps: [
      {
        title: 'Use the simplified box',
        note: 'On the home page or the Tax law guide page, click a tax chip such as PAYE, VAT, NSSF or Customs duty.',
      },
      {
        title: 'Read the one-line summary',
        note: 'Each tax shows what it is in plain English, who pays it, the indicative rate and the deadline.',
      },
      {
        title: 'Follow the What to do steps',
        note: 'Every tax lists three or four practical steps, from computing the tax to keeping the acknowledgement.',
      },
      {
        title: 'Go deeper in the law library',
        note: 'Open the law library to read the key points, versions and sources for each Act, and see the automatic update feed.',
      },
      {
        title: 'Check the update log',
        note: 'The library checks its feed on a schedule. New versions and revision notes appear in the changelog and on each Act.',
      },
    ],
    tip: 'Rates and deadlines in this demo are indicative FY 2025/26 defaults. Always confirm the current Act and URA guidance.',
    extraLinks: [{ to: '/tax-laws', label: 'Tax law library' }],
  },
  {
    id: 'news',
    title: 'Follow Big Four tax news and auto-updates',
    short: 'Big Four news',
    icon: 'bell',
    time: '2 min',
    to: '/news',
    linkLabel: 'Open the newsroom',
    intro:
      'The Big Four newsroom collects illustrative tax updates from PwC, Deloitte, EY and KPMG, with a plain English comment on each one. The feed checks itself automatically and tells you when new items land.',
    steps: [
      {
        title: 'Open the newsroom',
        note: 'Click Tax news in the menu, or Open the full newsroom on the home page. The newest item appears first and is shown larger.',
      },
      {
        title: 'Filter by firm',
        note: 'Use the firm chips to see only PwC, Deloitte, EY or KPMG items. Each card shows the firm, topic, date and an Illustrative demo item label.',
      },
      {
        title: 'Read the summary and the comment',
        note: 'Every card lists the key points, an illustrative comment in the firm’s style and a What it means for you box. The comment is never presented as a verbatim quote.',
      },
      {
        title: 'Watch the feed update',
        note: 'New items waiting in the feed are released automatically shortly after the app opens. Check the status bar at the top of the news list for the last check and the next check time.',
      },
      {
        title: 'Refresh or pause auto-update',
        note: 'Click Refresh news to check the feed immediately. Use Pause auto-update if you want to stop the background checks. The Auto-update log records every check.',
      },
      {
        title: 'Go to the official source',
        note: 'Click a firm’s official site link on any card to read its real publications. PearlTax is independent and is not affiliated with any Big Four firm.',
      },
    ],
    tip: 'All Big Four items and comments are illustrative demonstration content. Always confirm a firm’s position on its official website before relying on it.',
    extraLinks: [
      { to: '/news?firm=pwc', label: 'PwC items' },
      { to: '/news?firm=deloitte', label: 'Deloitte items' },
      { to: '/news?firm=ey', label: 'EY items' },
      { to: '/news?firm=kpmg', label: 'KPMG items' },
    ],
  },
  {
    id: 'calculators',
    title: 'Estimate tax and track deadlines',
    short: 'Calculators & calendar',
    icon: 'calculator',
    time: '2 min',
    to: '/calculators',
    linkLabel: 'Open calculators',
    intro:
      'Five calculators run on the same rate engine as payroll and the filing desk, and the compliance calendar shows what is due next.',
    steps: [
      {
        title: 'Pick a calculator',
        note: 'Choose PAYE, VAT, withholding tax, corporate income tax or rental income tax. Enter your figures and read the breakdown.',
      },
      {
        title: 'Check the rate notes',
        note: 'Each calculator explains the bands or rates it uses, so you can see how the answer was reached.',
      },
      {
        title: 'Open the compliance calendar',
        note: 'The calendar schedules registered obligations by client and flags anything overdue or due soon.',
      },
      {
        title: 'Jump to the official portal',
        note: 'The Portals page collects URA, NSSF, ASYCUDA World and Bank of Uganda links in one place.',
      },
    ],
    tip: 'Calculators are estimates. Use the filing desk for a full working and an acknowledgement.',
    extraLinks: [
      { to: '/compliance', label: 'Compliance calendar' },
      { to: '/portals', label: 'Portals directory' },
    ],
  },
  {
    id: 'app',
    title: 'Download and install the Android app',
    short: 'Get the APK',
    icon: 'download',
    time: '2 min',
    to: '/download',
    linkLabel: 'Get the Android app',
    intro:
      'PearlTax is available as an Android package (APK). The app bundles the same single-file web app inside a native WebView shell, so it works offline on your phone.',
    steps: [
      {
        title: 'Open the download page',
        note: 'Click Get the app at the top of the page, or the Download APK button on the home page.',
      },
      {
        title: 'Download the APK file',
        note: 'Tap Download PearlTax APK. The file PearlTax-Automation.apk is saved to your phone’s Downloads folder.',
      },
      {
        title: 'Allow the install',
        note: 'Android may ask you to allow installs from your browser or file manager. Open Settings, allow this source once, then continue.',
      },
      {
        title: 'Open PearlTax',
        note: 'Find the PearlTax icon on your home screen and open it. Data is saved on the device, so the demo accounts work offline.',
      },
    ],
    tip: 'The APK is a demonstration build. For production distribution it would be signed with a release key and published on Google Play.',
    extraLinks: [{ to: '/download', label: 'Download page' }],
  },
  {
    id: 'staff',
    title: 'Run the backend as PearlTax staff',
    short: 'Admin backend',
    icon: 'server',
    time: '4 min',
    to: '/admin',
    linkLabel: 'Open the admin backend',
    intro:
      'Staff accounts open the admin control room, where clients, portal logins, uploads, returns, training bookings and law updates are managed.',
    steps: [
      {
        title: 'Sign in as staff',
        note: 'Use a staff account. For the demo, use demo@pearltax.ug with password Demo@2026, or sign up with the invite code PEARL-STAFF-2026.',
      },
      {
        title: 'Check the Overview',
        note: 'See clients, client logins, pending uploads, overdue obligations, returns filed and training bookings at a glance.',
      },
      {
        title: 'Add clients and portal logins',
        note: 'In Clients, add or edit a business and its registered obligations. Use Add login to create a client portal account linked to that business.',
      },
      {
        title: 'Clear the Uploads inbox',
        note: 'Download what clients send, add a review note, then Accept or mark Needs attention. The client sees your note in their portal.',
      },
      {
        title: 'Manage filings, training and law updates',
        note: 'Mark obligations filed in Filings, review session bookings in Training, and control the automatic law-library sync in Law library.',
      },
    ],
    tip: 'The Activity log keeps a running audit trail of every change made in the backend.',
    extraLinks: [
      { to: '/dashboard', label: 'Staff dashboard' },
      { to: '/payroll', label: 'Payroll cycle' },
    ],
  },
  {
    id: 'support',
    title: 'Talk to a human',
    short: 'Talk to an expert',
    icon: 'whatsapp',
    time: 'Anytime',
    to: EXPERT.whatsapp[0].href,
    external: true,
    linkLabel: `WhatsApp ${EXPERT.whatsapp[0].display}`,
    intro:
      'If a guide step does not fit your situation, call or WhatsApp the PearlTax team and speak to a Ugandan tax professional.',
    steps: [
      {
        title: 'Call the office',
        note: `Dial ${EXPERT.phoneDisplay} during working hours, Monday to Saturday, 8:00 AM to 6:00 PM EAT.`,
      },
      {
        title: 'WhatsApp us',
        note: `Message ${EXPERT.whatsapp[0].display} or ${EXPERT.whatsapp[1].display}. Send your question, a photo of the URA notice and your preferred call-back time.`,
      },
      {
        title: 'Tell us what you need',
        note: 'Mention the service or tax head involved, for example company registration, an EFRIS setup, a VAT query or a training session for your team.',
      },
    ],
    tip: 'Never share your URA e-services password by phone or chat. We only need the documents and reference numbers for your case.',
    extraLinks: [
      { to: EXPERT.phoneHref, label: `Call ${EXPERT.phoneDisplay}`, external: true },
      { to: EXPERT.whatsapp[1].href, label: `WhatsApp ${EXPERT.whatsapp[1].display}`, external: true },
    ],
  },
]

export function guideTopicById(id) {
  return GUIDE_TOPICS.find((g) => g.id === id)
}
