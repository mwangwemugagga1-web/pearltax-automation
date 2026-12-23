import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import ActivityArt from '../components/ActivityArt.jsx'
import { Disclaimer } from '../components/ui.jsx'
import {
  TRAINING_SESSIONS,
  TRAINING_CATEGORIES,
  BOOKING_STEPS,
  sessionById,
  longDate,
  shortDate,
  feeLabel,
} from '../data/training.js'
import { bookSession, cancelBooking, useBookings } from '../lib/training.js'
import { useAuth } from '../lib/auth.js'
import { EXPERT } from '../data/contact.js'

function pad(n) {
  return String(n).padStart(2, '0')
}

// "9:00 AM to 4:00 PM EAT" -> { startMin, endMin } in minutes from midnight.
function parseTimeRange(label) {
  const m = String(label || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*to\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (!m) return { startMin: 9 * 60, endMin: 12 * 60 }
  const to24 = (h, mm, ap) => {
    let hh = Number(h) % 12
    if (/pm/i.test(ap)) hh += 12
    return hh * 60 + Number(mm)
  }
  return {
    startMin: to24(m[1], m[2], m[3]),
    endMin: to24(m[4], m[5], m[6]),
  }
}

function icsDate(dateISO, minutes) {
  // Session times are East Africa Time (UTC+3, no daylight saving).
  const [y, mo, d] = String(dateISO).split('-').map(Number)
  const utcMinutes = minutes - 3 * 60
  const dt = new Date(Date.UTC(y, (mo || 1) - 1, d || 1, 0, utcMinutes, 0))
  return (
    dt.getUTCFullYear() +
    pad(dt.getUTCMonth() + 1) +
    pad(dt.getUTCDate()) +
    'T' +
    pad(dt.getUTCHours()) +
    pad(dt.getUTCMinutes()) +
    '00Z'
  )
}

function icsEscape(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
}

export function downloadIcs({ sessionId, title, dateISO, time, venue, mode, ref }) {
  const session = sessionById(sessionId)
  const range = parseTimeRange(time || session?.time)
  const start = icsDate(dateISO, range.startMin)
  const end = icsDate(dateISO, range.endMin)
  const summary = title || session?.title || 'PearlTax training session'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PearlTax Automation//Training//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ref || sessionId || 'pearltax'}-${dateISO}@pearltax.ug`,
    `DTSTAMP:${icsDate(dateISO, range.startMin)}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${icsEscape(summary)}`,
    `LOCATION:${icsEscape(mode === 'Online' ? 'Online (Zoom link sent the day before)' : venue || 'Kampala')}`,
    `DESCRIPTION:${icsEscape(
      `PearlTax training session${ref ? ` (booking ${ref})` : ''}. Arrive 15 minutes early. Bring the item listed under What to bring. WhatsApp ${EXPERT.whatsapp[0].display} for help. PearlTax Automation demo calendar entry.`,
    )}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pearltax-${sessionId || 'session'}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function SessionNotes({ session, onBook }) {
  return (
    <div id="session-notes" className="scroll-mt-28 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl ring-1 ring-stone-200">
            <ActivityArt kind={session.art} rounded={false} className="aspect-[16/10] h-auto w-full" />
          </div>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-pine-700">
            Session notes
          </p>
          <h3 className="mt-1 text-2xl font-extrabold leading-snug text-ink">{session.title}</h3>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-start gap-2.5">
              <dt className="sr-only">Date</dt>
              <Icon name="calendar" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              <dd className="font-semibold text-slate-800">{longDate(session.dateISO)}</dd>
            </div>
            <div className="flex items-start gap-2.5">
              <dt className="sr-only">Time</dt>
              <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              <dd className="text-slate-600">{session.time}</dd>
            </div>
            <div className="flex items-start gap-2.5">
              <dt className="sr-only">Venue</dt>
              <Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              <dd className="text-slate-600">
                {session.venue} <span className="text-slate-400">({session.mode})</span>
              </dd>
            </div>
            <div className="flex items-start gap-2.5">
              <dt className="sr-only">Facilitator</dt>
              <Icon name="user" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              <dd className="text-slate-600">{session.facilitator}</dd>
            </div>
            <div className="flex items-start gap-2.5">
              <dt className="sr-only">Fee</dt>
              <Icon name="ticket" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
              <dd className="font-bold text-pine-900">
                {feeLabel(session.feeUGX)}
                <span className="font-medium text-slate-500"> · {session.seats} seats</span>
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => onBook(session.id)}
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-pine-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-pine-900"
          >
            <Icon name="ticket" className="h-4 w-4" />
            Book this session
          </button>
        </div>

        <div>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">{session.summary}</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">
                Who it is for
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{session.audience}</p>
            </div>
            <div className="rounded-2xl bg-cream p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700">
                What to bring
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{session.bring}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <p className="eyebrow text-pine-700">What you will learn</p>
              <ul className="mt-3 space-y-2">
                {session.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow text-pine-700">Agenda, step by step</p>
              <ol className="mt-3 space-y-0">
                {session.agenda.map((a, i) => (
                  <li key={a.title} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < session.agenda.length - 1 && (
                      <span
                        className="absolute left-[13px] top-7 h-[calc(100%-24px)] w-0.5 rounded-full bg-pine-100"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pine-800 text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-snug text-ink">{a.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-slate-500">{a.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BookingForm({ sessions, initialSessionId, onBooked }) {
  const user = useAuth()
  const [form, setForm] = useState({
    sessionId: initialSessionId || sessions[0]?.id || '',
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [confirmed, setConfirmed] = useState(null)
  const topRef = useRef(null)

  useEffect(() => {
    if (!initialSessionId) return
    setForm((f) => (f.sessionId === initialSessionId ? f : { ...f, sessionId: initialSessionId }))
    setErrors({})
  }, [initialSessionId])

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }))
    setErrors((e) => {
      const next = { ...e }
      Object.keys(patch).forEach((k) => delete next[k])
      delete next.form
      return next
    })
  }

  const session = sessionById(form.sessionId)

  const submit = (e) => {
    e.preventDefault()
    const res = bookSession(form)
    if (!res.ok) {
      setErrors(res.errors)
      return
    }
    setConfirmed(res.booking)
    setForm((f) => ({ ...f, notes: '' }))
    onBooked && onBooked(res.booking)
  }

  if (confirmed) {
    return (
      <div ref={topRef} className="rounded-3xl bg-pine-950 p-6 text-white shadow-xl sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-3.5 py-1.5 text-xs font-bold text-pine-950">
          <Icon name="check" className="h-3.5 w-3.5" />
          {confirmed.status === 'Confirmed' ? 'Seat confirmed' : 'Seat reserved'}
        </span>
        <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
          You are on the list, {confirmed.name.split(' ')[0]}.
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-pine-100/85">
          {confirmed.status === 'Confirmed'
            ? 'This is a free session, so your seat is confirmed right away. Save the date and we will send the joining details the day before.'
            : 'Your seat is reserved. Our team will send payment details on WhatsApp or email within one working day, and your seat is confirmed once payment is received.'}
        </p>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
            <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-300">
              Booking reference
            </dt>
            <dd className="mt-1 text-xl font-extrabold tabular-nums" data-testid="booking-ref">
              {confirmed.ref}
            </dd>
          </div>
          <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
            <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-300">
              Session
            </dt>
            <dd className="mt-1 text-sm font-bold leading-snug">{confirmed.sessionTitle}</dd>
            <dd className="mt-0.5 text-xs text-pine-100/70">
              {longDate(confirmed.dateISO)} · {confirmed.time}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => downloadIcs(confirmed)}
            className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-pine-950 transition hover:bg-gold-300"
          >
            <Icon name="calendar" className="h-4 w-4" />
            Add to calendar
          </button>
          <a
            href={EXPERT.whatsapp[0].href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Icon name="whatsapp" className="h-4 w-4 text-gold-300" />
            WhatsApp us about this booking
          </a>
          <button
            type="button"
            onClick={() => setConfirmed(null)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-pine-100/80 transition hover:text-white"
          >
            Book another seat
          </button>
        </div>
        <p className="mt-4 text-xs text-pine-100/60">
          Your booking is saved on this device and appears under My bookings below.
        </p>
      </div>
    )
  }

  const inputCls = (bad) =>
    `w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm ring-1 ring-inset outline-none placeholder:text-slate-400 focus:ring-2 ${
      bad ? 'ring-rose-400 focus:ring-rose-500' : 'ring-stone-300 focus:ring-pine-600'
    }`

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8"
    >
      <p className="eyebrow text-pine-700">Reserve your seat</p>
      <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">Book a training session</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Fill in the short form below. You get a PTR booking reference on screen straight away.
      </p>

      {errors.form && (
        <div
          role="alert"
          className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200"
        >
          {errors.form}
        </div>
      )}

      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-700">Choose a session</span>
          <select
            value={form.sessionId}
            onChange={(e) => set({ sessionId: e.target.value })}
            className={inputCls(errors.sessionId)}
            aria-label="Choose a session"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {longDate(s.dateISO)} · {s.title} · {feeLabel(s.feeUGX)}
              </option>
            ))}
          </select>
          {errors.sessionId && <span className="mt-1 block text-xs text-rose-600">{errors.sessionId}</span>}
        </label>

        {session && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-cream px-4 py-3 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" className="h-3.5 w-3.5 text-pine-600" />
              {longDate(session.dateISO)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="clock" className="h-3.5 w-3.5 text-pine-600" />
              {session.time}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="mapPin" className="h-3.5 w-3.5 text-pine-600" />
              {session.mode}
            </span>
            <span className="ml-auto font-extrabold text-pine-900">{feeLabel(session.feeUGX)}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Full name</span>
            <input
              type="text"
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="e.g. Sarah Nakato"
              className={inputCls(errors.name)}
            />
            {errors.name && <span className="mt-1 block text-xs text-rose-600">{errors.name}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Work email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => set({ email: e.target.value })}
              placeholder="you@company.ug"
              className={inputCls(errors.email)}
            />
            {errors.email && <span className="mt-1 block text-xs text-rose-600">{errors.email}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Phone or WhatsApp</span>
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => set({ phone: e.target.value })}
              placeholder="0708 531 725"
              className={inputCls(errors.phone)}
            />
            {errors.phone && <span className="mt-1 block text-xs text-rose-600">{errors.phone}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">
              Company <span className="font-medium text-slate-400">(optional)</span>
            </span>
            <input
              type="text"
              name="company"
              autoComplete="organization"
              value={form.company}
              onChange={(e) => set({ company: e.target.value })}
              placeholder="Business or organisation"
              className={inputCls(false)}
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-700">
            Anything we should know? <span className="font-medium text-slate-400">(optional)</span>
          </span>
          <textarea
            name="notes"
            rows={3}
            value={form.notes}
            onChange={(e) => set({ notes: e.target.value })}
            placeholder="Dietary needs, accessibility, invoicing details or the question you want answered"
            className={inputCls(false)}
          />
        </label>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pine-800 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-pine-900 sm:w-auto"
        >
          <Icon name="ticket" className="h-4 w-4" />
          Confirm booking
        </button>
        <p className="text-xs leading-relaxed text-slate-500">
          Bookings are stored in this browser for the demo. Paid sessions are not charged online: our
          team sends payment details after you book. Free sessions are confirmed instantly.
        </p>
      </div>
    </form>
  )
}

function MyBookings({ bookings, onCancel, highlightId }) {
  if (!bookings.length) return null
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="eyebrow text-pine-700">Saved on this device</p>
          <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">My bookings</h3>
        </div>
        <span className="rounded-full bg-pine-50 px-3 py-1 text-xs font-bold text-pine-800">
          {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
        </span>
      </div>
      <ul className="mt-5 space-y-3">
        {bookings.map((b) => {
          const s = sessionById(b.sessionId)
          const hot = highlightId && b.id === highlightId
          return (
            <li
              key={b.id}
              className={`flex flex-col gap-3 rounded-2xl p-4 ring-1 ring-inset sm:flex-row sm:items-center sm:justify-between ${
                hot ? 'bg-gold-50 ring-gold-300' : 'bg-cream ring-stone-200'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-ink">{b.sessionTitle}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      b.status === 'Confirmed'
                        ? 'bg-pine-100 text-pine-800'
                        : 'bg-gold-100 text-gold-800'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {longDate(b.dateISO)} · {b.time} · {b.mode}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  <span className="font-semibold text-pine-800">{b.ref}</span> · {b.name} · {b.email}
                  {b.feeUGX > 0 ? ` · ${feeLabel(b.feeUGX)}` : ' · Free'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadIcs(b)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-pine-800 transition hover:border-pine-500"
                >
                  <Icon name="calendar" className="h-3.5 w-3.5" />
                  Add to calendar
                </button>
                {s && (
                  <Link
                    to={`/training?session=${s.id}&notes=1`}
                    className="rounded-full px-3 py-2 text-xs font-bold text-pine-800 transition hover:bg-pine-50"
                  >
                    Notes
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => onCancel(b.id)}
                  className="rounded-full border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Cancel booking ${b.ref}`}
                >
                  Cancel
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function Training() {
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState('All')
  const [mode, setMode] = useState('All')
  const [latestId, setLatestId] = useState(null)
  const { bookings, refresh } = useBookings()
  const bookingRef = useRef(null)

  const sessionParam = params.get('session')
  const notesParam = params.get('notes')
  const selected = sessionParam ? sessionById(sessionParam) : null

  const filtered = useMemo(() => {
    return [...TRAINING_SESSIONS]
      .filter((s) => (category === 'All' ? true : s.category === category))
      .filter((s) => (mode === 'All' ? true : s.mode === mode))
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
  }, [category, mode])

  const notesSession = selected || filtered[0] || TRAINING_SESSIONS[0]

  // Bring the notes panel or booking form into view when a deep link asks for it.
  useEffect(() => {
    if (!sessionParam) return
    const target = notesParam === '1' ? 'session-notes' : 'booking'
    const t = setTimeout(() => {
      const el = document.getElementById(target)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => clearTimeout(t)
  }, [sessionParam, notesParam])

  const openNotes = (id) => {
    setParams({ session: id, notes: '1' }, { replace: false })
  }
  const openBooking = (id) => {
    setParams({ session: id }, { replace: false })
  }
  const clearSession = () => {
    setParams({}, { replace: false })
  }

  const freeCount = TRAINING_SESSIONS.filter((s) => !s.feeUGX).length
  const modes = ['All', 'Online', 'In person', 'Hybrid']

  return (
    <div className="bg-cream">
      {/* Header */}
      <section className="relative overflow-hidden bg-pine-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="wrap relative grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-100 ring-1 ring-inset ring-white/15">
              <Icon name="graduation" className="h-3.5 w-3.5 text-gold-300" />
              Tax training sessions · 2027 calendar
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              Learn Uganda tax with <span className="text-gold-300">step-by-step notes.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-pine-100/85">
              Practical short courses for finance teams and business owners, online and in Kampala. Every
              session comes with a step-by-step agenda, a workbook, templates and two weeks of follow-up
              support. Pick a session, read the notes, book a seat.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#sessions"
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-pine-950 shadow-lg shadow-gold-400/20 transition hover:bg-gold-300"
              >
                <Icon name="ticket" className="h-4 w-4" />
                See sessions and book
              </a>
              <button
                type="button"
                onClick={() => openNotes(notesSession.id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Icon name="book" className="h-4 w-4 text-gold-300" />
                Read the session notes
              </button>
            </div>
            <dl className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                [TRAINING_SESSIONS.length, 'sessions open'],
                [freeCount, 'free to attend'],
                ['14 days', 'follow-up support'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-extrabold text-gold-300">{v}</dd>
                  <dd className="mt-0.5 text-xs font-medium text-pine-100/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* How booking works */}
          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-inset ring-white/10 backdrop-blur sm:p-6">
            <p className="eyebrow text-gold-300">How booking works</p>
            <ol className="mt-4 space-y-0">
              {BOOKING_STEPS.map((s, i) => (
                <li key={s.title} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {i < BOOKING_STEPS.length - 1 && (
                    <span
                      className="absolute left-[14px] top-8 h-[calc(100%-28px)] w-0.5 rounded-full bg-white/15"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400 text-xs font-extrabold text-pine-950">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{s.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-pine-100/75">{s.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Filters + sessions */}
      <section id="sessions" className="wrap scroll-mt-24 py-14 sm:py-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-pine-700">Open sessions</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Choose a session
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
              Filter by topic or how you want to attend. Every card opens the step-by-step session notes
              and the booking form.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {modes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  mode === m
                    ? 'bg-pine-950 text-gold-300'
                    : 'bg-white text-slate-600 ring-1 ring-inset ring-stone-200 hover:text-pine-800'
                }`}
              >
                {m === 'All' ? 'All modes' : m}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {['All', ...TRAINING_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                category === c
                  ? 'bg-pine-800 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-stone-200 hover:text-pine-800 hover:ring-pine-400'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white p-10 text-center ring-1 ring-stone-200">
            <p className="text-base font-bold text-ink">No sessions match those filters yet.</p>
            <p className="mt-1 text-sm text-slate-500">Try another topic or switch the mode back to All modes.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All')
                setMode('All')
              }}
              className="mt-4 rounded-full bg-pine-800 px-4 py-2 text-sm font-bold text-white"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((s) => {
              const d = shortDate(s.dateISO)
              const isSel = selected && selected.id === s.id
              return (
                <article
                  key={s.id}
                  id={`session-${s.id}`}
                  className={`flex scroll-mt-24 flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 transition hover:shadow-xl ${
                    isSel ? 'ring-2 ring-gold-400' : 'ring-stone-200/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openNotes(s.id)}
                    className="relative block aspect-[16/9] w-full overflow-hidden text-left"
                    aria-label={`Open session notes for ${s.title}`}
                  >
                    <ActivityArt kind={s.art} rounded={false} className="h-full w-full transition duration-500 hover:scale-[1.03]" />
                    <span className="absolute left-4 top-4 flex flex-col items-center rounded-2xl bg-white/95 px-3 py-1.5 text-center shadow-sm">
                      <span className="text-xl font-extrabold leading-none text-pine-950">{d.day}</span>
                      <span className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-gold-700">{d.month}</span>
                    </span>
                    <span className="absolute right-4 top-4 rounded-full bg-pine-950/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                      {s.mode}
                    </span>
                    <span className="absolute bottom-4 left-4 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-extrabold text-pine-950">
                      {feeLabel(s.feeUGX)}
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-pine-700">
                      {s.category} · {s.level}
                    </p>
                    <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-ink">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{s.summary}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="calendar" className="h-3.5 w-3.5 text-pine-600" />
                        {longDate(s.dateISO).replace(/^\w+, /, '')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="clock" className="h-3.5 w-3.5 text-pine-600" />
                        {s.time}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {s.seats} seats · {s.agenda.length} agenda steps · {s.facilitator}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-4">
                      <button
                        type="button"
                        onClick={() => openNotes(s.id)}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-pine-800 transition hover:bg-pine-50"
                      >
                        <Icon name="book" className="h-3.5 w-3.5" />
                        Session notes
                      </button>
                      <button
                        type="button"
                        onClick={() => openBooking(s.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-pine-900"
                      >
                        Book a seat
                        <Icon name="arrowRight" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Session notes */}
      <section className="wrap pb-14 sm:pb-16">
        {selected ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gold-50 px-4 py-3 ring-1 ring-inset ring-gold-300/60">
            <p className="text-sm font-semibold text-gold-900">
              Showing notes for <span className="font-extrabold">{selected.title}</span>
            </p>
            <button
              type="button"
              onClick={clearSession}
              className="text-xs font-bold text-pine-800 underline decoration-pine-300 underline-offset-2 hover:text-pine-950"
            >
              Show all sessions instead
            </button>
          </div>
        ) : (
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-bold uppercase tracking-[0.12em] text-slate-400">Session notes for</span>
            {TRAINING_SESSIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => openNotes(s.id)}
                className="rounded-full bg-white px-3 py-1.5 font-semibold text-pine-800 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-400"
              >
                {s.title.split(':')[0]}
              </button>
            ))}
          </div>
        )}
        <SessionNotes session={notesSession} onBook={openBooking} />
      </section>

      {/* Booking form + my bookings */}
      <section id="booking" className="scroll-mt-24 border-y border-stone-200 bg-gradient-to-b from-pine-50/80 via-cream to-cream py-14 sm:py-16">
        <div className="wrap grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <BookingForm
            key={selected?.id || 'any'}
            sessions={TRAINING_SESSIONS}
            initialSessionId={selected?.id}
            onBooked={(b) => {
              setLatestId(b.id)
              refresh()
              const t = setTimeout(() => {
                const el = document.getElementById('my-bookings')
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }, 60)
              return () => clearTimeout(t)
            }}
          />
          <div className="space-y-6">
            {bookings.length > 0 ? (
              <div id="my-bookings" className="scroll-mt-24">
                <MyBookings
                  bookings={bookings}
                  highlightId={latestId}
                  onCancel={(id) => {
                    cancelBooking(id)
                    refresh()
                    if (latestId === id) setLatestId(null)
                  }}
                />
              </div>
            ) : (
              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8">
                <p className="eyebrow text-pine-700">After you book</p>
                <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                  What happens next
                </h3>
                <ul className="mt-4 space-y-3.5">
                  {[
                    ['Immediately', 'Your booking appears under My bookings on this device, with a PTR reference and an Add to calendar button.'],
                    ['Within one working day', 'For paid sessions, our team sends payment details on WhatsApp or email. Free sessions are already confirmed.'],
                    ['The day before', 'Joining details arrive by email: the Zoom link for online sessions, or directions to our Kampala training room.'],
                    ['After the session', 'You get the workbook, templates, a certificate of attendance and 14 days of follow-up support by email.'],
                  ].map(([when, what]) => (
                    <li key={when} className="flex gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                        <Icon name="check" className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">{when}</p>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">{what}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-3xl bg-pine-950 p-6 text-white shadow-sm sm:p-8">
              <p className="eyebrow text-gold-300">Need a private class?</p>
              <h3 className="mt-1 text-xl font-extrabold tracking-tight">
                In-house training for your team
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-pine-100/80">
                We run tailored workshops at your office or online, built around your sector, your
                payroll and your last set of accounts. Tell us the team size and the topics you want
                covered.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={EXPERT.whatsapp[0].href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-4 py-2.5 text-sm font-bold text-pine-950 transition hover:bg-gold-300"
                >
                  <Icon name="whatsapp" className="h-4 w-4" />
                  WhatsApp {EXPERT.whatsapp[0].display}
                </a>
                <Link
                  to="/guide"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <Icon name="compass" className="h-4 w-4 text-gold-300" />
                  How to use the app
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap space-y-3 pb-14 sm:pb-16">
        <Disclaimer>
          Training dates, fees and agendas are illustrative for this demonstration. Sessions are
          booked in this browser (demo backend) and no payment is taken online. PearlTax Automation is
          not affiliated with URA, NSSF, URSB, URA Customs or the Bank of Uganda.
        </Disclaimer>
      </div>
    </div>
  )
}
