import Icon from './Icon.jsx'

export const INPUT_CLS =
  'w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm ring-1 ring-inset ring-stone-300 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-pine-600'

const TONES = {
  emerald: 'bg-pine-50 text-pine-800 ring-pine-600/20',
  amber: 'bg-gold-50 text-gold-800 ring-gold-600/25',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  slate: 'bg-stone-100 text-slate-600 ring-stone-500/20',
}

export function Badge({ tone = 'slate', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone] || TONES.slate}`}
    >
      {children}
    </span>
  )
}

export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/80 ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function SectionTitle({ eyebrow, title, sub, center = false }) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pine-700">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h2>
      {sub && <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{sub}</p>}
    </div>
  )
}

export function Stat({ icon, value, label, tone = 'emerald' }) {
  const ring = {
    emerald: 'bg-pine-50 text-pine-700',
    amber: 'bg-gold-50 text-gold-700',
    rose: 'bg-rose-50 text-rose-700',
    sky: 'bg-sky-50 text-sky-700',
  }
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <div className={`rounded-xl p-2.5 ${ring[tone] || ring.emerald}`}>
          <Icon name={icon} className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-extrabold tracking-tight text-ink">{value}</p>
          <p className="text-xs font-medium text-slate-500">{label}</p>
        </div>
      </div>
    </Card>
  )
}

export function EmptyState({ icon = 'folder', title, sub, children }) {
  return (
    <Card className="flex flex-col items-center gap-3 p-12 text-center">
      <div className="rounded-2xl bg-cream p-3 text-pine-700">
        <Icon name={icon} className="h-7 w-7" />
      </div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      {sub && <p className="max-w-md text-sm text-slate-500">{sub}</p>}
      {children}
    </Card>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

export function Disclaimer({ children }) {
  return (
    <p className="rounded-2xl bg-stone-100 px-4 py-3 text-xs leading-relaxed text-slate-500 ring-1 ring-inset ring-stone-200">
      {children}
    </p>
  )
}
