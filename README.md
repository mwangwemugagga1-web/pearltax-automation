# PearlTax Automation: Uganda's Automated Tax Agency

PearlTax Automation is a working demonstration of an automated tax agency for the Ugandan
market. It combines a full service catalogue with software that chases deadlines, collects
documents, computes taxes, prepares filings and keeps the tax library current. It is built
as a single self-contained web app you can open by double-clicking one file, plus a real
Android APK built from the same bundle.

Built with **React 18 + Vite + Tailwind CSS v4**, bundled with `vite-plugin-singlefile`.

- **Live app (GitHub Pages, canonical):** <https://mwangwemugagga1-web.github.io/pearltax-automation/>
- **Vercel deployment:** <https://pearltax-automation.vercel.app/pearltax-automation/>
- **Source on GitHub:** <https://github.com/mwangwemugagga1-web/pearltax-automation>

### Access note

Some networks (including the network this project was built on) cannot route to the
Vercel `*.vercel.app` anycast IPs `64.29.17.x` and `216.198.79.x` on port 443, while
Vercel's custom-domain IPs `76.76.21.x` and GitHub Pages (`185.199.108.x`) are
reachable. The GitHub Pages copy, built from the same `dist` folder, is therefore the
canonical public link. The in-app Share on WhatsApp button shares that address even
when the page is opened from the Vercel deployment.

> **Demonstration only.** PearlTax Automation is a fictional brand. It is not affiliated
> with URA, NSSF, Bank of Uganda, URSB, ASYCUDA World, PwC, Deloitte, EY or KPMG. All
> rates, thresholds, deadlines and law summaries are indicative FY 2025/26 defaults.
> Always confirm current law, rates and deadlines with the relevant authority or a
> qualified tax adviser.

## Quick start

### Just view it (no tools needed)

Open **`dist/index.html`** by double-clicking it. The production build is a single
self-contained file with fonts, scripts, styles and illustrations inlined. It runs from
the file system in any modern browser and stores everything in `localStorage`.

The Android package is **`dist/PearlTax-Automation.apk`** (also in `public/`).

### Run the dev server (to edit the code)

1. Install Node.js LTS from <https://nodejs.org>.
2. In this folder run `npm install`.
3. Run `npm run dev` and open `http://localhost:5173/pearltax-automation/`.
4. Run `npm run build` to regenerate `dist/index.html`.

### Shareable link

The app is served under a branded address that carries the agency name:

- Preview: `http://localhost:4173/pearltax-automation/` (run `npm run preview`)
- Dev server: `http://localhost:5173/pearltax-automation/`

Requests to the bare root (`/` or `/index.html`) redirect to
`/pearltax-automation/`, so every link shared from the browser shows the PearlTax
Automation name in its path. In-app routes stay in the fragment, for example
`http://localhost:4173/pearltax-automation/#/training?session=efris-lab&notes=1`.
The link preview metadata also carries the PearlTax Automation site name and title.
The APK sits next to the app in both `public/` and `public/pearltax-automation/`, so
the relative download link works from the root file and from the branded path.

The build also copies `dist/index.html` into `dist/pearltax-automation/index.html`, so
the branded path resolves on any static host that serves the `dist` folder (the
relative APK link there resolves to `dist/pearltax-automation/PearlTax-Automation.apk`).

#### Share on WhatsApp

The Home hero, the Download page and the Footer each have a **Share on WhatsApp**
button. It opens `https://wa.me/?text=...` with a ready message that names PearlTax
Automation and carries the branded link (`src/lib/share.js`):

- On GitHub Pages or Vercel it shares
  `https://mwangwemugagga1-web.github.io/pearltax-automation/` (the canonical public
  address that opens on networks where `*.vercel.app` is unreachable).
- On any other host or the dev server it shares `https://<host>/pearltax-automation/`.
- On the preview server it shares `http://localhost:4173/pearltax-automation/`
  (that address only opens on the computer running the preview).
- When opened from a local file (double-clicked `dist/index.html` or inside the
  APK) the button is hidden, because a file path is not shareable.

To share right now, use the live deployment:
`https://mwangwemugagga1-web.github.io/pearltax-automation/`. The page carries Open Graph
and Twitter metadata plus a 1200x630 preview image (`public/og-image.png`, also copied
to `public/pearltax-automation/og-image.png`), so WhatsApp shows the PearlTax Automation
name, description and branded card.

### Vercel deployment

The app is live on Vercel at `https://pearltax-automation.vercel.app/pearltax-automation/`
(Vercel project `pearltax-automation`, project ID `prj_JO75wmDZRLQiMya2BphXjftSqhAs`,
owner Pearl, scope `pearl-c639`). Deployment Protection
(Vercel Authentication) is switched off so the link opens publicly from WhatsApp.

`vercel.json` in this folder configures a Vite deployment from a connected repository
(`framework: vite`, `npm run build`, output `dist`), with:

- Redirects: `/` and `/index.html` to `/pearltax-automation/`, and the path without a
  trailing slash to `/pearltax-automation/`.
- Headers: APK downloads forced to `application/vnd.android.package-archive` as an
  attachment, plus `nosniff` and a strict referrer policy.

The current live deployment was uploaded from a staged copy of the built `dist` folder
(the same files plus `vercel.json` with the build fields removed) using the Vercel CLI:

```powershell
npx vercel deploy <staged-folder> --prod --yes --project pearltax-automation --create-if-missing
```

The GitHub repository `mwangwemugagga1-web/pearltax-automation` is public and holds the
full source plus the prebuilt `dist/` and APK. It is connected to this Vercel project
with `main` as the Production Branch, so every push to `main` triggers a Vercel build
and production deployment. Vercel reads `vercel.json` (Vite framework, `npm run build`,
output `dist`), so a Git deployment builds from source.

If a Git build ever ignores `vercel.json`, set the Framework Preset to Vite, the Build
Command to `npm run build` and the Output Directory to `dist` in Vercel project settings.

After rebuilding (`npm run build`, and the APK if needed), stage a folder containing
`dist/index.html`, `dist/PearlTax-Automation.apk`, the `dist/pearltax-automation/`
files (including `index.html`, the APK and `og-image.png`) and a static `vercel.json`,
then run the command above from that folder. Include `og-image.png` in both the staged
root and the staged `pearltax-automation/` folder, plus `robots.txt`, `sitemap.xml` and
the IndexNow key file at the staged root.

### GitHub Pages mirror

GitHub Pages serves the mirrored build at
`https://mwangwemugagga1-web.github.io/pearltax-automation/` from the `gh-pages` branch
(branch root holds the contents of `dist/` plus an empty `.nojekyll` file). Pages is
configured with `build_type: legacy` and source `gh-pages` at `/`. This is the
canonical public link: `index.html` metadata, `sitemap.xml`, `robots.txt` and the
Share on WhatsApp message all point here.

To refresh the mirror after rebuilding, copy `dist` contents into a temporary folder,
add `.nojekyll`, commit on an orphan `gh-pages` branch and force push it to
`https://github.com/mwangwemugagga1-web/pearltax-automation.git`.

### Search engines and IndexNow

The build includes SEO files copied to the deployment root:

- `robots.txt` and `sitemap.xml` live at the deployment root and point crawlers at the
  GitHub Pages branded URL. GitHub Pages project sites do not serve a site level
  `robots.txt`; submit `https://mwangwemugagga1-web.github.io/pearltax-automation/sitemap.xml`
  in Search Console and use the canonical link in the page to identify the preferred URL.
- IndexNow key file `db27c560c1cc463cbb5b309b3465e29e.txt` (also served at the root).
- `index.html`: `robots` meta `index, follow`, sitemap link, canonical, Open Graph and
  Twitter tags, and `WebSite` JSON-LD naming PearlTax Automation.

Bing and other IndexNow participants are notified with a POST to
`https://api.indexnow.org/indexnow` containing the host, key, key location and the
canonical URL. Google does not use IndexNow: submit the sitemap and request indexing
through Google Search Console (the owner must sign in and verify the property).

The app uses hash routes (`/#/services` etc.), so search engines normally index the
single branded page rather than each route as a separate page.

## Live accounts and demo accounts

PearlTax keeps **live accounts** and **demo accounts** in separate browser stores so they
are never mixed in the app or in the admin backend.

| | Live accounts | Demo accounts |
| --- | --- | --- |
| What they are | Accounts people create, or that staff set up | Three seeded logins for exploring |
| Storage key | `pearltax-auth-live-users-v1` | `pearltax-auth-users-v1` |
| Where they appear | Sign in page under **Live account**, admin backend **Live accounts** tab | Sign in page under **Demo account**, admin backend **Demo accounts** tab |
| Can be deleted or mixed | No, listed and managed on their own | No, read only and kept apart |

Demo accounts (always available from the sign in page under **Demo account**):

| Role | Email | Phone | Password |
| --- | --- | --- | --- |
| Staff / admin backend | `demo@pearltax.ug` | `0700000000` | `Demo@2026` |
| Client portal | `client@victoriaagro.ug` | `0771000001` | `Client@2026` |
| Client portal | `finance@nilemicro.ug` | `0771000002` | `Client@2026` |

Staff invite code for live staff sign up: `PEARL-STAFF-2026`.

Creating an account and your first sign in on a new device both ask for a 6-digit
one-time code. In this demonstration the code is shown on screen.

## What is inside

### Home and navigation

- Premium pine green, gold and cream palette with locally bundled Plus Jakarta Sans and
  Inter fonts.
- Six activity cards (company registration, business name registration, EFRIS planning
  and setup, customs clearing and forwarding, tax training, tax compliance) each with its
  own illustration.
- A plain language **Tax law, simplified** box turning 13 taxes into one clear card each.
- A Big Four tax news section that updates itself.
- A **How to navigate the app** section with step by step notes and direct links for every
  journey, mirrored in full on `/guide` with a complete link directory.

### Services

- Company registration, business name registration, EFRIS planning and setup, and customs
  clearing and forwarding, alongside the tax compliance and advisory catalogue.
- Category filters, per service illustration, deliverables, workflow steps and a direct
  **Start an engagement** button that pre-selects the service in onboarding.

### Training sessions

- Six scheduled sessions from January to March 2027 (online, in person in Kampala and
  hybrid), each with step by step session notes.
- Seat booking form with validation, duplicate booking guard, instant `PTR-YYYY-XXXXXX`
  reference, **My bookings**, calendar file download and cancellation.
- Deep links such as `/training?session=efris-lab&notes=1` open a session with its notes.
- Staff review and cancel bookings in the admin backend under **Training bookings**.

### Big Four tax news

- A dedicated newsroom at `/news` with firm filters for PwC, Deloitte, EY and KPMG.
- Each card shows the firm, topic, date, summary, key points, an **illustrative comment
  in the firm's style** and a **What it means for you** box, plus a link to the firm's
  official site.
- **Automatic updates:** items waiting in the bundled feed are applied shortly after the
  app opens, and the news engine checks the feed on a schedule. You can pause or resume
  auto updates, refresh manually and read the auto update log. State is stored in
  `pearltax-bigfour-news-v1`.
- Important: every item and comment is illustrative demonstration content written for
  this prototype. Nothing is scraped from the firms and no comment is a verbatim quote or
  official statement. In production a server side job would ingest licensed feeds or
  official publications and attribute everything.

### Tax law guide and law library

- `/tax-guide`: the full **Tax law, simplified** box for 13 taxes.
- `/tax-laws`: the law library with 13 Acts and regulations, key points, versions,
  sources and an automatic update feed that publishes new versions and a changelog
  (stored in `pearltax-laws-v1`).

### Filing desk, client portal and compliance

- 12 tax heads on the filing desk (PAYE, NSSF, VAT, WHT, corporate and individual income
  tax, rental, turnover, excise, customs duty, stamp duty, gaming and betting tax) with
  transparent computations, validation, demo acknowledgement references and automatic
  filing marks on the compliance calendar.
- Client portal for uploads, review notes, deadlines, returns and the tax profile.
- Compliance calendar with due soon and overdue flags that rolls to the next period when
  an obligation is filed.
- Five calculators (PAYE, VAT, withholding, corporate and rental) on the same rate engine.

### Payroll with allowances and categories

The payroll cycle (`/payroll`) includes dedicated allowance and category tools:

- **Worker categories** for every employee (for example permanent, contract, probation,
  intern, casual, director, part time) with guidance on what each means for PAYE and NSSF.
- **Allowances** added per employee from a catalogue or as a custom line. Each allowance
  has an amount, an allowance category and two switches: whether it is taxable for PAYE
  and whether it is included in NSSF pay.
- Live recalculation of gross pay, PAYE, NSSF (employee 5% and employer 10%) and net pay.
- A payslip for the selected employee that lists basic pay, each allowance, PAYE, NSSF
  and net pay.
- Two practical checklists: **what to include in payroll** and **what not to include**
  (for example genuine reimbursements and employer paid costs), with notes on why.
- Finishing a payroll run marks PAYE and NSSF filed for the period automatically.

### Admin backend

- **Overview** with clients, live accounts, demo accounts, training bookings, pending
  uploads, overdue obligations, returns filed and law feed updates.
- **Clients** registry with obligations, profile editing and add login.
- **Live accounts** and **Demo accounts** in separate tabs.
- **Training bookings** with expected fees and cancellation.
- **Uploads inbox**, **Filings**, **Law library** with auto sync controls, and
  **Activity log**.

### Assistant

The floating PearlTax Assistant answers navigation questions with short notes and quick
links for Big Four news, training booking and notes, company and business name
registration, EFRIS setup, customs clearing, payroll allowances and categories, the
simplified tax law box, APK download, app guide, filing, calculators, portals and expert
contacts.

## Expert contacts

- Phone: `0788 008 635` (tap to call on mobile)
- WhatsApp: `0708 531 725` and `0752 104 910`
- Portals directory: URA <https://www.ura.go.ug>, NSSF <https://www.nssfug.org>,
  ASYCUDA World <https://asycura.ura.go.ug>, Bank of Uganda <https://www.bou.or.ug>

## Downloadable Android APK

`PearlTax-Automation.apk` is a real, installable Android package (`ug.co.pearltax.app`,
version 1.0.0, minSdk 23, targetSdk 34, about 0.5 MB).

- The APK wraps the same single-file web app in a small Java WebView shell. The web
  bundle sits inside the APK as `assets/index.html` and runs offline, with DOM storage
  and hash navigation kept inside the app. External links open in the phone browser.
- The download page explains the four install steps: download the APK, allow installs
  from the browser or file manager, open PearlTax, and explore. The launcher icon uses
  the pine green, gold and kente design.
- The package is signed with a self-signed demonstration key. For production it would be
  signed with a release key and distributed through Google Play.

To rebuild the APK after changing the web app, run `npm run build` first, then build the
WebView shell with the Android build tools (aapt2, javac, d8, zipalign, apksigner) and
copy the signed APK to both `public/` and `dist/`.

## Disclaimers

- PearlTax Automation is a fictional product and a demonstration prototype. It is not a
  registered tax agent and is not affiliated with URA, NSSF, Bank of Uganda, URSB,
  ASYCUDA World, PwC, Deloitte, EY or KPMG.
- Nothing in the app is tax, legal or accounting advice. Rates, thresholds, deadlines and
  law summaries are indicative FY 2025/26 defaults and may be out of date.
- Filing acknowledgements, OTP codes, payment statuses, the law feed and the Big Four
  newsroom are demonstrations. No data leaves the browser.
- Big Four news items and comments are illustrative demo content, never verbatim quotes
  or official firm statements. Always check the firm's official website.

## Project structure

```
tax-agency/
  dist/
    index.html                    single-file production build
    PearlTax-Automation.apk       signed Android package
    og-image.png                  WhatsApp and social link preview card (1200x630)
    pearltax-automation/
      index.html                  branded path copy for /pearltax-automation/
      PearlTax-Automation.apk     APK for the branded path download link
      og-image.png                preview card for the branded path
  public/
    PearlTax-Automation.apk       APK served next to the build
    og-image.png                  link preview card source
    robots.txt, sitemap.xml       crawler rules and canonical URL list
    db27c560c1cc463cbb5b309b3465e29e.txt  IndexNow key file
    pearltax-automation/          branded path copies for /pearltax-automation/
  vercel.json                     Vercel build, redirects and APK headers
  src/
    App.jsx                       routes and startup of the law and news auto sync
    main.jsx
    index.css                     Tailwind v4 theme tokens and fonts
    components/
      ActivityArt.jsx             inline SVG illustrations per activity
      BigFourNews.jsx             news cards, firm filters, auto update toolbar
      ChatBot.jsx                 local navigation assistant
      Footer.jsx, Navbar.jsx
      GuideExplorer.jsx           step by step guide with links
      Icon.jsx
      PhoneMockup.jsx
      ShareWhatsApp.jsx           Share on WhatsApp button with branded link
      TaxLawSimplifier.jsx        plain language tax law box
      ui.jsx
    data/
      bigFourNews.js              illustrative PwC, Deloitte, EY and KPMG feed
      contact.js                  expert phone and WhatsApp details
      downloads.js                APK metadata
      guide.js                    guide topics with step by step notes and links
      payrollOptions.js           employee categories, allowance types and checklists
      services.js, statutory.js, taxes.js, taxLaws.js, taxSimplified.js, training.js
    lib/
      auth.js                     live and demo account stores, OTP, sessions
      dates.js, payroll.js, store.js, taxRates.js
      lawSync.js                  auto updating law library engine
      newsSync.js                 auto updating Big Four newsroom engine
      share.js                    branded share link and WhatsApp message helpers
      training.js                 training booking store
    pages/
      Home.jsx, Services.jsx, Training.jsx, News.jsx, Guide.jsx, Download.jsx
      TaxGuide.jsx, TaxLaws.jsx, Filings.jsx, Calculators.jsx, Compliance.jsx
      ClientPortal.jsx, Payroll.jsx, Login.jsx, Admin.jsx
      Dashboard.jsx, Onboard.jsx, Engagement.jsx, Portals.jsx
  index.html
  vite.config.js
  package.json
```

## Browser storage keys

| Key | Contents |
| --- | --- |
| `pearltax-auth-users-v1` | Seeded demo accounts |
| `pearltax-auth-live-users-v1` | Live accounts created by sign up or staff |
| `pearltax-auth-session-v1`, `pearltax-auth-device-v1` | Current session and trusted devices |
| `pearltax-db-v2` | Clients, engagements, filings, uploads and activity log |
| `pearltax-training-v1` | Training bookings |
| `pearltax-bigfour-news-v1` | Big Four news items, prefs and auto update log |
| `pearltax-laws-v1` | Law library versions and sync log |

Clear these keys in the browser console to reset the demonstration.
