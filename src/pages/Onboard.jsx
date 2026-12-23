import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Badge, Card, Disclaimer, Field, INPUT_CLS, SectionTitle } from '../components/ui.jsx'
import { SERVICES, SECTORS, serviceById } from '../data/services.js'
import { OBLIGATIONS, occurrences, obByKey } from '../data/statutory.js'
import { onboardClient } from '../lib/store.js'
import { fmtDate, daysUntil } from '../lib/dates.js'

// Selecting a service auto-registers its implied statutory obligations.
const IMPLIED_OBLIGATIONS = {
  'corporate-tax': ['CIT-RETURN'],
  vat: ['VAT'],
  wht: ['WHT'],
  payroll: ['PAYE', 'NSSF'],
  customs: ['EXCISE'],
}

const FY_OPTIONS = [
  { value: 2, label: 'March' },
  { value: 5, label: 'June (most common)' },
  { value: 8, label: 'September' },
  { value: 11, label: 'December' },
]

const STEPS = ['Entity details', 'Services & obligations', 'Review & launch']

export default function Onboard() {
  const [params] = useSearchParams()
  const preselect = params.get('service')

  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const [form, setForm] = useState({
    name: '',
    tin: '',
    sector: SECTORS[0],
    fyEndMonth: 5,
    contact: '',
    email: '',
    phone: '',
    services: preselect && serviceById(preselect) ? [preselect] : [],
    obligations: [],
  })

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const toggleService = (id) => {
    const has = form.services.includes(id)
    const services = has ? form.services.filter((s) => s !== id) : [...form.services, id]
    let obligations = form.obligations
    if (!has) {
      const implied = IMPLIED_OBLIGATIONS[id] || []
      obligations = [...new Set([...form.obligations, ...implied])]
    }
    set({ services, obligations })
  }

  const toggleObligation = (key) => {
    const has = form.obligations.includes(key)
    set({
      obligations: has
        ? form.obligations.filter((o) => o !== key)
        : [...form.obligations, key],
    })
  }

  const next = () => {
    if (step === 0) {
      if (!form.name.trim()) return setError('Client / entity name is required.')
      if (!form.email.trim()) return setError('A contact email is required.')
      setError('')
      setStep(1)
    } else if (step === 1) {
      if (form.services.length === 0)
        return setError('Select at least one service line for this engagement.')
      setError('')
      setStep(2)
    }
  }

  const submit = () => {
    const res = onboardClient(form)
    setResult(res)
    setStep(3)
  }

  const restart = () => {
    setForm({
      name: '', tin: '', sector: SECTORS[0], fyEndMonth: 5, contact: '', email: '', phone: '',
      services: [], obligations: [],
    })
    setResult(null)
    setStep(0)
  }

  // --- success view ---------------------------------------------------------
  if (step === 3 && result) {
    const { client, engagement } = result
    const nextDeadlines = client.obligations.map((key) => {
      const ob = obByKey(key)
      const [first] = ob ? occurrences(ob, { fyEndMonth: client.fyEndMonth }) : []
      return { ob, first }
    })
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="p-8 text-center">
          <div className="mx-auto inline-flex rounded-2xl bg-emerald-100 p-4 text-emerald-700">
            <Icon name="sparkles" className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {client.name} is live.
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Engagement <span className="font-bold text-emerald-700">{engagement.code}</span> created
            · the automation engine did the following while you were reading this sentence:
          </p>

          <div className="mt-8 grid gap-4 text-left sm:grid-cols-3">
            <Card className="p-5 ring-emerald-200">
              <div className="flex items-center gap-2 text-emerald-700">
                <Icon name="check" className="h-4 w-4" />
                <p className="text-sm font-bold">{engagement.tasks.length} tasks</p>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Generated service checklists ready for the engagement team.
              </p>
            </Card>
            <Card className="p-5 ring-emerald-200">
              <div className="flex items-center gap-2 text-emerald-700">
                <Icon name="folder" className="h-4 w-4" />
                <p className="text-sm font-bold">{engagement.docs.length} documents</p>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Requested in the document vault, tracked per document.
              </p>
            </Card>
            <Card className="p-5 ring-emerald-200">
              <div className="flex items-center gap-2 text-emerald-700">
                <Icon name="calendar" className="h-4 w-4" />
                <p className="text-sm font-bold">
                  {client.obligations.length} obligations
                </p>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Scheduled on the compliance calendar with recurring deadlines.
              </p>
            </Card>
          </div>

          {nextDeadlines.length > 0 && (
            <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left ring-1 ring-inset ring-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Next statutory deadlines
              </p>
              <ul className="mt-3 space-y-2">
                {nextDeadlines.map(({ ob, first }) => (
                  <li key={ob.key} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800">{ob.label}</span>
                    {first ? (
                      <span className="flex items-center gap-2 text-slate-600">
                        {fmtDate(first.dueISO)} · {first.periodLabel}
                        {daysUntil(first.dueISO) < 0 ? (
                          <Badge tone="rose">Overdue</Badge>
                        ) : daysUntil(first.dueISO) <= 7 ? (
                          <Badge tone="amber">Due soon</Badge>
                        ) : (
                          <Badge tone="sky">{daysUntil(first.dueISO)} days</Badge>
                        )}
                      </span>
                    ) : (
                      <Badge tone="slate">Not set</Badge>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={`/dashboard/engagement/${engagement.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Icon name="arrowRight" className="h-4 w-4" />
              Open the engagement
            </Link>
            <Link
              to="/compliance"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-600"
            >
              <Icon name="calendar" className="h-4 w-4" />
              Compliance calendar
            </Link>
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-600"
            >
              <Icon name="plus" className="h-4 w-4" />
              Onboard another
            </button>
          </div>
        </Card>
      </div>
    )
  }

  // --- wizard ---------------------------------------------------------------
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Client onboarding"
        title="Three minutes to a fully-automated engagement"
        sub="The wizard captures the entity, service lines and statutory obligations · then automation takes over."
      />

      {/* stepper */}
      <div className="mt-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                i < step
                  ? 'bg-emerald-600 text-white'
                  : i === step
                    ? 'bg-emerald-700 text-white ring-4 ring-emerald-100'
                    : 'bg-slate-200 text-slate-500'
              }`}
            >
              {i < step ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span
              className={`hidden text-xs font-semibold sm:block ${
                i === step ? 'text-slate-900' : 'text-slate-400'
              }`}
            >
              {s}
            </span>
            {i < STEPS.length - 1 && (
              <span
                className={`h-0.5 flex-1 rounded ${i < step ? 'bg-emerald-500' : 'bg-slate-200'}`}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
          {error}
        </p>
      )}

      {/* step 0 · entity */}
      {step === 0 && (
        <Card className="mt-6 grid gap-5 p-6 sm:grid-cols-2">
          <Field label="Client / entity name *">
            <input
              className={INPUT_CLS}
              placeholder="e.g. Victoria Agro Exports Ltd"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </Field>
          <Field label="URA TIN" hint="If not yet registered, we handle TIN applications.">
            <input
              className={INPUT_CLS}
              placeholder="e.g. 1002345671"
              value={form.tin}
              onChange={(e) => set({ tin: e.target.value })}
            />
          </Field>
          <Field label="Sector">
            <select
              className={INPUT_CLS}
              value={form.sector}
              onChange={(e) => set({ sector: e.target.value })}
            >
              {SECTORS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Financial year-end" hint="Drives annual return deadlines (6 months after FY-end).">
            <select
              className={INPUT_CLS}
              value={form.fyEndMonth}
              onChange={(e) => set({ fyEndMonth: parseInt(e.target.value, 10) })}
            >
              {FY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Contact person">
            <input
              className={INPUT_CLS}
              placeholder="Finance lead"
              value={form.contact}
              onChange={(e) => set({ contact: e.target.value })}
            />
          </Field>
          <Field label="Email *">
            <input
              className={INPUT_CLS}
              type="email"
              placeholder="finance@client.co.ug"
              value={form.email}
              onChange={(e) => set({ email: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <input
              className={INPUT_CLS}
              placeholder="+256 …"
              value={form.phone}
              onChange={(e) => set({ phone: e.target.value })}
            />
          </Field>
        </Card>
      )}

      {/* step 1 · services & obligations */}
      {step === 1 && (
        <div className="mt-6 space-y-8">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Service lines for this engagement
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Each selected service generates its task checklist and document list automatically.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => {
                const active = form.services.includes(s.id)
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleService(s.id)}
                    className={`rounded-2xl p-4 text-left transition ${
                      active
                        ? 'bg-emerald-50 ring-2 ring-emerald-600'
                        : 'bg-white ring-1 ring-slate-200 hover:ring-emerald-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-lg p-1.5 ${
                          active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon name={s.icon} className="h-4 w-4" />
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          active
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {active && <Icon name="check" className="h-3 w-3" />}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] font-bold leading-snug text-slate-900">
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-400">{s.category}</p>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">Statutory obligations to track</h3>
            <p className="mt-1 text-xs text-slate-500">
              Pre-filled based on your service selection · adjust as needed. These register the
              client on the deadline engine.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {OBLIGATIONS.map((o) => {
                const active = form.obligations.includes(o.key)
                return (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => toggleObligation(o.key)}
                    className={`flex items-start justify-between gap-3 rounded-2xl p-4 text-left transition ${
                      active
                        ? 'bg-emerald-50 ring-2 ring-emerald-600'
                        : 'bg-white ring-1 ring-slate-200 hover:ring-emerald-400'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{o.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{o.note}</p>
                    </div>
                    <Badge tone={active ? 'emerald' : 'slate'}>{o.freq}</Badge>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* step 2 · review */}
      {step === 2 && (
        <Card className="mt-6 p-6">
          <h3 className="text-sm font-bold text-slate-900">Review & launch</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Entity</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{form.name}</p>
              <p className="text-xs text-slate-500">
                TIN {form.tin || 'Not set'} · {form.sector} · FY-end{' '}
                {FY_OPTIONS.find((o) => o.value === form.fyEndMonth)?.label}
              </p>
              <p className="text-xs text-slate-500">
                {form.contact || 'Not set'} · {form.email} · {form.phone || 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Services ({form.services.length})
              </p>
              <ul className="mt-1 space-y-1 text-xs text-slate-600">
                {form.services.map((id) => (
                  <li key={id}>• {serviceById(id).title}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Obligations ({form.obligations.length})
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {form.obligations.map((k) => (
                  <Badge key={k} tone="sky">
                    {obByKey(k)?.short || k}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={submit}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              <Icon name="sparkles" className="h-4 w-4" />
              Launch engagement
            </button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-emerald-600"
            >
              Back
            </button>
          </div>
        </Card>
      )}

      {/* nav buttons */}
      {step < 2 && (
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={next}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Continue
            <Icon name="arrowRight" className="h-4 w-4" />
          </button>
          {step === 1 && (
            <button
              type="button"
              onClick={() => setStep(0)}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-emerald-600"
            >
              Back
            </button>
          )}
        </div>
      )}

      <div className="mx-auto mt-8 max-w-3xl">
        <Disclaimer>
          In this demonstration, all data is stored locally in your browser · nothing is sent to a
          server. In production, this step would create the client record, engagement letter and
          portal account in one atomic transaction.
        </Disclaimer>
      </div>
    </div>
  )
}
