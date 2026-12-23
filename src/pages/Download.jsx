import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import PhoneMockup from '../components/PhoneMockup.jsx'
import ShareWhatsApp from '../components/ShareWhatsApp.jsx'
import { Disclaimer } from '../components/ui.jsx'
import { APK } from '../data/downloads.js'
import { GUIDE_TOPICS } from '../data/guide.js'

const INSIDE = [
  ['compass', 'Home and app guide', 'Every activity, the simplified tax box, training and step-by-step journeys in your pocket.'],
  ['book', 'Tax law, simplified', 'All 13 tax heads in plain English, plus the auto-updating law library.'],
  ['docCheck', 'Filing desk', 'Compute and submit PAYE, VAT, NRT, WHT and all the other Uganda tax heads.'],
  ['graduation', 'Training bookings', 'Browse sessions, read the notes and book a seat from your phone.'],
  ['user', 'Client portal', 'Upload documents, read review notes and follow deadlines.'],
  ['calculator', 'Calculators', 'PAYE, VAT, withholding, corporate and rental tax estimates.'],
]

const INSTALL_STEPS = [
  {
    title: 'Download the APK',
    note: `Tap Download APK (${APK.sizeLabel}) on this page. The file ${APK.fileName} is saved to your phone’s Downloads folder.`,
  },
  {
    title: 'Open the downloaded file',
    note: 'Open Downloads or the notification that appears, then tap the PearlTax file.',
  },
  {
    title: 'Allow installs from this source',
    note: 'If Android asks, open Settings and allow installs from your browser or file manager for this one time, then go back and tap Install.',
  },
  {
    title: 'Open PearlTax',
    note: 'Find the PearlTax icon on your home screen. The app works offline and saves your data on the device.',
  },
]

const TROUBLESHOOTING = [
  ['Play Protect says the app is not recognised', 'Tap More details, then Install anyway. The APK is a demonstration build signed with a self-generated key, not distributed through Google Play.'],
  ['The install button is greyed out', 'Android may block installs from unknown sources. In Settings, allow installs from the app you opened the file with (Chrome, Files or your browser), then try again.'],
  ['A link opens outside the app', 'WhatsApp, phone and official regulator links open in the phone’s own apps. Use the back gesture to return to PearlTax.'],
  ['My data disappeared after reinstalling', 'Demo data is stored on the device inside the app. Uninstalling clears it. There is no cloud account in this demo.'],
]

export default function Download() {
  return (
    <div className="bg-cream">
      {/* Hero */}
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-gold-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="wrap relative grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
              <Icon name="smartphone" className="h-3.5 w-3.5 text-gold-300" />
              Android app · APK download
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              PearlTax in your <span className="text-gold-300">pocket.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-pine-100/85">
              Install the PearlTax Android package and carry the filing desk, tax law guide, training
              bookings, client portal and calculators with you. The app bundles the full web app
              inside a native Android shell and works offline.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={APK.href}
                download={APK.fileName}
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-pine-950 shadow-lg shadow-gold-400/25 transition hover:bg-gold-300"
              >
                <Icon name="download" className="h-4 w-4" />
                Download APK ({APK.sizeLabel})
              </a>
              <Link
                to="/guide?topic=app"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Icon name="compass" className="h-4 w-4 text-gold-300" />
                Install steps in the guide
              </Link>
              <ShareWhatsApp
                label="Share via WhatsApp"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              />
            </div>
            <p className="mt-3 text-xs font-medium text-pine-100/65">
              Version {APK.version} · {APK.minAndroid} · {APK.sizeLabel} · built {APK.builtLabel}
            </p>
            <dl className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                ['Offline', 'works without internet'],
                [APK.sizeLabel, 'APK download size'],
                ['Android 6+', 'minimum version'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-lg font-extrabold text-gold-300 sm:text-xl">{v}</dd>
                  <dd className="mt-0.5 text-xs font-medium text-pine-100/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="pb-2">
            <PhoneMockup className="rotate-2 transition duration-500 hover:rotate-0" />
          </div>
        </div>
      </section>

      {/* Inside the app */}
      <section className="wrap py-14 sm:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow text-pine-700">What is inside</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            The whole platform, on your phone
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            The APK wraps the same single-file PearlTax app in an Android WebView, so nothing is left
            out and no internet connection is needed after installing.
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {INSIDE.map(([icon, title, body]) => (
            <div key={title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80">
              <span className="inline-flex rounded-2xl bg-pine-50 p-3 text-pine-700">
                <Icon name={icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-extrabold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Install steps + details */}
      <section className="border-y border-stone-200 bg-white py-14 sm:py-16">
        <div className="wrap grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="eyebrow text-pine-700">Install in four steps</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              How to install the APK
            </h2>
            <ol className="mt-7 space-y-0">
              {INSTALL_STEPS.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < INSTALL_STEPS.length - 1 && (
                    <span
                      className="absolute left-[17px] top-9 h-[calc(100%-32px)] w-0.5 rounded-full bg-pine-100"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine-800 text-sm font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div className="pt-1">
                    <p className="text-base font-bold text-ink">{s.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.note}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 rounded-2xl bg-gold-50 p-4 text-sm leading-relaxed text-gold-900 ring-1 ring-inset ring-gold-300/50">
              <span className="font-bold">Note on signing: </span>
              This is a demonstration build signed with a self-generated key. A store release would
              be signed with a protected release key and published on Google Play.
            </div>
          </div>

          <div>
            <div className="rounded-3xl bg-cream p-6 ring-1 ring-stone-200/80 sm:p-7">
              <p className="eyebrow text-pine-700">File details</p>
              <h3 className="mt-1 text-xl font-extrabold text-ink">About this build</h3>
              <dl className="mt-4 divide-y divide-stone-200 text-sm">
                {[
                  ['File name', APK.fileName],
                  ['App name', APK.appName],
                  ['Version', APK.version],
                  ['Package ID', APK.packageId],
                  ['Size', APK.sizeLabel],
                  ['Minimum Android', APK.minAndroid],
                  ['Built', APK.builtLabel],
                  ['APK signature', 'Self-signed demo key (v1 + v2)'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="text-right font-semibold text-ink break-all">{v}</dd>
                  </div>
                ))}
                {APK.sha256 && (
                  <div className="py-2.5">
                    <dt className="text-slate-500">SHA-256</dt>
                    <dd className="mt-1 break-all font-mono text-[11px] leading-relaxed text-ink">
                      {APK.sha256}
                    </dd>
                  </div>
                )}
              </dl>
              <a
                href={APK.href}
                download={APK.fileName}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pine-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-pine-900"
              >
                <Icon name="download" className="h-4 w-4" />
                Download {APK.fileName}
              </a>
            </div>

            <div className="mt-5 rounded-3xl bg-cream p-6 ring-1 ring-stone-200/80">
              <p className="eyebrow text-pine-700">Accounts</p>
              <h3 className="mt-1 text-lg font-extrabold text-ink">Demo and live accounts</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Demo accounts are preloaded for trying the app. Live accounts are the ones you create
                yourself with your own email or phone number. Both work in the app and on the web,
                and PearlTax staff see live accounts separately in the admin backend.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-pine-800 transition hover:border-pine-500"
                >
                  <Icon name="user" className="h-3.5 w-3.5" />
                  Create a live account
                </Link>
                <Link
                  to="/guide"
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-pine-800 transition hover:border-pine-500"
                >
                  <Icon name="compass" className="h-3.5 w-3.5" />
                  {GUIDE_TOPICS.length} app journeys
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="wrap py-14 sm:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow text-pine-700">If something stops you</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Common install questions
          </h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {TROUBLESHOOTING.map(([q, a]) => (
            <div key={q} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80">
              <p className="flex items-start gap-2.5 text-sm font-bold text-ink">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                {q}
              </p>
              <p className="mt-2 pl-6 text-sm leading-relaxed text-slate-600">{a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="wrap pb-14 sm:pb-16">
        <Disclaimer>
          The Android package is a demonstration build that wraps this single-file web app. Data is
          stored on the device, payments are not collected and the demo accounts are public. Rates,
          deadlines and news items are indicative and must be verified against current law and
          official guidance.
        </Disclaimer>
      </div>
    </div>
  )
}
