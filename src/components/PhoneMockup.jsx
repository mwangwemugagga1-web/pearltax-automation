import Icon from './Icon.jsx'

// A small CSS phone mock-up showing the PearlTax app, used on the home page
// and the download page. It is pure HTML/CSS so it stays sharp everywhere.
export default function PhoneMockup({ className = '' }) {
  return (
    <div className={`relative mx-auto w-[232px] ${className}`} aria-hidden="true">
      <div className="rounded-[2.6rem] bg-pine-950 p-2.5 shadow-2xl ring-1 ring-white/20">
        <div className="relative overflow-hidden rounded-[2.1rem] bg-cream">
          {/* notch */}
          <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-pine-950" />
          {/* status bar */}
          <div className="flex items-center justify-between px-5 pb-1 pt-2.5 text-[9px] font-bold text-pine-950">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-pine-600" />
              <span className="h-1.5 w-3 rounded-sm bg-pine-600" />
            </span>
          </div>
          {/* app header */}
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-pine-800">
                <span className="h-2 w-2 rounded-full bg-gold-400" />
              </span>
              <span className="text-[11px] font-extrabold tracking-tight text-pine-950">
                PearlTax
              </span>
            </div>
            <span className="rounded-full bg-pine-100 px-2 py-0.5 text-[8px] font-bold text-pine-800">
              UG
            </span>
          </div>
          {/* hero card */}
          <div className="mx-3 rounded-2xl bg-pine-950 p-3.5 text-white">
            <div className="kente-bar mb-2.5 h-1 w-10 rounded-full" />
            <p className="text-[13px] font-extrabold leading-tight">
              Every Uganda tax, in one place.
            </p>
            <p className="mt-1 text-[8px] leading-relaxed text-pine-100/75">
              Register, file, upload and learn from your phone.
            </p>
            <div className="mt-2.5 flex gap-1.5">
              <span className="rounded-full bg-gold-400 px-2.5 py-1 text-[8px] font-bold text-pine-950">
                File a return
              </span>
              <span className="rounded-full border border-white/25 px-2.5 py-1 text-[8px] font-semibold text-white">
                Book training
              </span>
            </div>
          </div>
          {/* quick tiles */}
          <div className="mx-3 mt-3 grid grid-cols-2 gap-2">
            {[
              { icon: 'building', label: 'Register a company', tone: 'bg-gold-100 text-gold-700' },
              { icon: 'monitor', label: 'EFRIS setup', tone: 'bg-pine-100 text-pine-800' },
              { icon: 'ship', label: 'Customs clearing', tone: 'bg-sky-100 text-sky-700' },
              { icon: 'graduation', label: 'Training sessions', tone: 'bg-rose-100 text-rose-700' },
            ].map((t) => (
              <div key={t.label} className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-stone-200/70">
                <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${t.tone}`}>
                  <Icon name={t.icon} className="h-3.5 w-3.5" />
                </span>
                <p className="mt-1.5 text-[8.5px] font-bold leading-tight text-pine-950">{t.label}</p>
              </div>
            ))}
          </div>
          {/* law box */}
          <div className="mx-3 mt-2.5 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-stone-200/70">
            <div className="flex items-center justify-between">
              <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-pine-700">
                Tax law, simplified
              </span>
              <span className="rounded-full bg-gold-100 px-1.5 py-0.5 text-[7px] font-bold text-gold-700">
                PAYE
              </span>
            </div>
            <p className="mt-1.5 text-[8px] leading-relaxed text-slate-600">
              Deduct tax from each employee’s pay and send it to URA by the 15th.
            </p>
            <div className="mt-2 flex gap-1">
              {['PAYE', 'VAT', 'NSSF', 'WHT', 'CIT'].map((c, i) => (
                <span
                  key={c}
                  className={`rounded-full px-1.5 py-0.5 text-[7px] font-bold ${
                    i === 0 ? 'bg-pine-800 text-white' : 'bg-cream text-slate-500'
                  }`}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
          {/* bottom nav */}
          <div className="mt-3 flex items-center justify-around border-t border-stone-200 bg-white px-2 py-2">
            {['compass', 'book', 'docCheck', 'graduation', 'user'].map((n, i) => (
              <span
                key={n}
                className={`flex h-6 w-6 items-center justify-center rounded-lg ${
                  i === 0 ? 'bg-pine-800 text-gold-300' : 'text-slate-400'
                }`}
              >
                <Icon name={n} className="h-3.5 w-3.5" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
