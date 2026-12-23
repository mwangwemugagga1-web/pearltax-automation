import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Logo } from '../components/Navbar.jsx'
import { EXPERT } from '../data/contact.js'
import {
  CLIENT_DEMOS,
  DEMO_ACCOUNT,
  logout,
  resendOtp,
  roleHome,
  startLogin,
  startSignup,
  useAuth,
  useUsers,
  verifyLoginOtp,
  verifySignup,
} from '../lib/auth.js'

const EMPTY_OTP = ['', '', '', '', '', '']
const NEXT_LABELS = {
  '/dashboard': 'the staff dashboard',
  '/payroll': 'the payroll cycle',
  '/filings': 'the filing desk',
  '/portal': 'the client portal',
  '/admin': 'the admin backend',
}

function initialsOf(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'PT'
  )
}

function AuthInput({ label, icon, error, hint, trailing, className = '', ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
      <div className="relative">
        <Icon
          name={icon}
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
        <input
          {...props}
          className={`w-full rounded-xl bg-slate-50 py-2.5 pl-10 text-sm text-slate-900 shadow-sm ring-1 ring-inset outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-600 ${
            trailing ? 'pr-11' : 'pr-3'
          } ${error ? 'ring-rose-400' : 'ring-slate-300'} ${className}`}
        />
        {trailing && (
          <span className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</span>
        )}
      </div>
      {error ? (
        <span className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>
      ) : null}
    </label>
  )
}

function OtpBoxes({ digits, onChange, disabled }) {
  const refs = useRef([])

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])

  const handleChange = (i, raw) => {
    const clean = String(raw || '').replace(/\D/g, '')
    const next = [...digits]
    if (!clean) {
      next[i] = ''
      onChange(next)
      return
    }
    for (let k = 0; k < clean.length && i + k < 6; k++) next[i + k] = clean[k]
    onChange(next)
    const target = Math.min(5, i + clean.length)
    refs.current[target]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault()
      const next = [...digits]
      next[i - 1] = ''
      onChange(next)
      refs.current[i - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && i > 0) {
      e.preventDefault()
      refs.current[i - 1]?.focus()
    } else if (e.key === 'ArrowRight' && i < 5) {
      e.preventDefault()
      refs.current[i + 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const next = Array.from({ length: 6 }, (_, k) => text[k] || '')
    onChange(next)
    refs.current[Math.min(5, text.length)]?.focus()
  }

  return (
    <div className="flex gap-2 sm:gap-2.5" onPaste={handlePaste}>
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={digits[i] || ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          aria-label={`Code digit ${i + 1}`}
          className="h-12 w-full min-w-0 rounded-xl border-0 bg-slate-50 text-center text-xl font-extrabold tabular-nums text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 outline-none transition focus:bg-white focus:ring-2 focus:ring-emerald-600 disabled:opacity-50 sm:h-14"
        />
      ))}
    </div>
  )
}

export default function Login() {
  const user = useAuth()
  const allUsers = useUsers()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const liveCount = allUsers.filter((u) => u.accountType === 'live').length
  const demoCount = allUsers.filter((u) => u.accountType === 'demo').length

  const rawNext = params.get('next') || ''
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : ''
  const nextLabel = NEXT_LABELS[safeNext] || 'the workspace'
  // Where to land after signing in: the page that asked for a sign-in, or the
  // account's own home (admin backend for staff, client portal for clients).
  const targetFor = (u) => safeNext || roleHome(u)

  const [tab, setTab] = useState('signin')
  // Live accounts and demo accounts are kept visually separate. The sign-in
  // lookup still accepts either type, so demo credentials keep working.
  const [accountMode, setAccountMode] = useState('live')
  const [method, setMethod] = useState('email')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showReset, setShowReset] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    role: 'client',
    company: '',
    staffCode: '',
  })
  const [errors, setErrors] = useState({})

  const [otp, setOtp] = useState(null)
  const [digits, setDigits] = useState(EMPTY_OTP)
  const [now, setNow] = useState(() => Date.now())

  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const otpId = otp ? otp.id : null
  useEffect(() => {
    if (!otpId) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [otpId])

  const secsLeft = otp ? Math.max(0, Math.floor((otp.expiresAt - now) / 1000)) : 0
  const expired = !!otp && secsLeft <= 0
  const countdown = `${Math.floor(secsLeft / 60)}:${String(secsLeft % 60).padStart(2, '0')}`

  const switchTab = (t) => {
    setTab(t)
    setError('')
    setInfo('')
    setErrors({})
    setOtp(null)
  }

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  // --- sign in -------------------------------------------------------------
  const handleSignIn = (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    const res = startLogin(identifier, password)
    if (!res.ok) {
      setError(res.error)
      return
    }
    if (res.otpRequired) {
      setOtp(res.challenge)
      setDigits(EMPTY_OTP)
      setNow(Date.now())
      return
    }
    navigate(targetFor(res.user), { replace: true })
  }

  const fillDemo = (m = 'email') => {
    setAccountMode('demo')
    setMethod(m)
    setIdentifier(m === 'email' ? DEMO_ACCOUNT.email : DEMO_ACCOUNT.phone)
    setPassword(DEMO_ACCOUNT.password)
    setError('')
    setInfo('')
  }

  const fillClientDemo = () => {
    const c = CLIENT_DEMOS[0]
    setAccountMode('demo')
    setMethod('email')
    setIdentifier(c.email)
    setPassword(c.password)
    setError('')
    setInfo('')
  }

  const setRole = (role) => {
    setForm((f) => ({ ...f, role }))
    setErrors((e) => ({ ...e, company: undefined, staffCode: undefined }))
  }

  // --- sign up -------------------------------------------------------------
  const handleSignup = (e) => {
    e.preventDefault()
    setError('')
    const res = startSignup(form)
    if (!res.ok) {
      setErrors(res.errors || {})
      return
    }
    setErrors({})
    setOtp(res.challenge)
    setDigits(EMPTY_OTP)
    setNow(Date.now())
  }

  // --- OTP -----------------------------------------------------------------
  const handleResend = () => {
    const res = resendOtp(otp.id)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setOtp({ ...otp, ...res.challenge })
    setDigits(EMPTY_OTP)
    setNow(Date.now())
    setError('')
  }

  const handleVerify = (e) => {
    e.preventDefault()
    const code = digits.join('')
    if (code.length !== 6) {
      setError('Enter all six digits of the one-time code.')
      return
    }
    setError('')
    if (otp.purpose === 'signup') {
      const res = verifySignup(otp.id, code)
      if (!res.ok) {
        setError(res.error)
        return
      }
      setOtp(null)
      setDigits(EMPTY_OTP)
      setTab('signin')
      setAccountMode('live')
      setMethod('email')
      setIdentifier(res.user.email)
      setPassword('')
      setInfo(
        res.user.role === 'client'
          ? `Live client account created for ${res.user.companyName || res.user.name}. Sign in with your email or phone number. Your first sign-in is protected by a fresh one-time code and opens your client portal.`
          : `Live staff account created, ${res.user.name.split(' ')[0]}. Sign in with your email or phone number. Your first sign-in is protected by a fresh one-time code.`,
      )
    } else {
      const res = verifyLoginOtp(otp.id, code)
      if (!res.ok) {
        setError(res.error)
        return
      }
      navigate(targetFor(res.user), { replace: true })
    }
  }

  const exitOtp = () => {
    setOtp(null)
    setDigits(EMPTY_OTP)
    setError('')
  }

  const pwToggle = (
    <button
      type="button"
      onClick={() => setShowPw((v) => !v)}
      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      aria-label={showPw ? 'Hide password' : 'Show password'}
      tabIndex={-1}
    >
      <Icon name={showPw ? 'eyeOff' : 'eye'} className="h-4 w-4" />
    </button>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/80 lg:grid-cols-[1fr_1.08fr]">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-emerald-950 p-10 text-white lg:flex lg:flex-col">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex items-center gap-3">
            <Logo className="h-11 w-11" />
            <span className="leading-tight">
              <span className="block text-lg font-bold tracking-tight">PearlTax</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                Automated Tax Agency
              </span>
            </span>
          </div>

          <div className="relative mt-14">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
              Client &amp; staff portal
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight">
              Your tax practice,{' '}
              <span className="bg-gradient-to-r from-emerald-300 to-amber-300 bg-clip-text text-transparent">
                signed in.
              </span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-emerald-100/80">
              One sign-in, two doors: clients upload documents and follow their deadlines, while
              PearlTax staff run the backend · clients, filings, the law library and payroll.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-emerald-50/90">
              {[
                'Client portal · upload documents, track deadlines and file returns',
                'Admin backend · manage clients, portal logins and every filing',
                'Uganda tax law library that keeps itself up to date',
                'One-time code protection on first sign-in and new devices',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-auto pt-10">
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                Book an expert
              </p>
              <p className="mt-1.5 text-sm font-semibold">Call {EXPERT.phoneDisplay}</p>
              <p className="text-xs text-emerald-100/80">
                WhatsApp {EXPERT.whatsapp.map((w) => w.display).join(' · ')}
              </p>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-emerald-200/60">
              Demo environment · accounts and sessions are stored only in this browser. PearlTax
              is a demonstration product and is not affiliated with URA.
            </p>
          </div>
        </aside>

        {/* Form panel */}
        <div className="p-6 sm:p-10">
          {/* Logo on smaller screens */}
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <Logo className="h-10 w-10" />
            <span className="leading-tight">
              <span className="block text-[15px] font-bold tracking-tight text-slate-900">
                PearlTax
              </span>
              <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Automated Tax Agency
              </span>
            </span>
          </div>

          {user ? (
            /* ------------------------------------------------ already signed in */
            <div className="py-6 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-700 text-xl font-extrabold text-white">
                {initialsOf(user.name)}
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
                You&apos;re already signed in
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {user.name} · {user.email}
              </p>
              <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-pine-50 px-3 py-1 text-xs font-semibold text-pine-800 ring-1 ring-inset ring-pine-600/20">
                  <Icon name={user.role === 'client' ? 'user' : 'shield'} className="h-3.5 w-3.5" />
                  {user.role === 'client' ? 'Client portal account' : 'PearlTax staff account'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
                    user.accountType === 'demo'
                      ? 'bg-gold-50 text-gold-800 ring-gold-600/25'
                      : 'bg-pine-800 text-white ring-pine-900'
                  }`}
                >
                  {user.accountType === 'demo' ? 'Demo account' : 'Live account'}
                </span>
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Signed in on a trusted device · no one-time code needed.
              </p>
              <div className="mx-auto mt-6 max-w-xs space-y-2.5">
                <button
                  type="button"
                  onClick={() => navigate(targetFor(user))}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  Continue to {NEXT_LABELS[targetFor(user)] || (user.role === 'client' ? 'your client portal' : 'the admin backend')}
                  <Icon name="arrowRight" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Sign out
                </button>
              </div>
              <p className="mx-auto mt-4 max-w-xs text-xs text-slate-400">
                Sign out to create a different account or to test the first-time one-time code
                flow again.
              </p>
            </div>
          ) : otp ? (
            /* ------------------------------------------------ OTP step */
            <div>
              <button
                type="button"
                onClick={exitOtp}
                className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-700"
              >
                <Icon name="arrowRight" className="h-3.5 w-3.5 rotate-180" />
                {otp.purpose === 'signup' ? 'Edit account details' : 'Use a different account'}
              </button>

              <div className="flex items-center gap-3">
                <span className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                  <Icon name="lock" className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                      {otp.purpose === 'signup'
                        ? 'Verify your email & phone'
                        : 'Enter your one-time code'}
                    </h1>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {otp.purpose === 'signup' ? 'Account verification' : 'Two-step sign-in'}
                    {otp.purpose === 'login' && otp.firstTime
                      ? ' · first-time sign-in'
                      : otp.purpose === 'login'
                        ? ' · new device'
                        : ''}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {otp.purpose === 'signup' ? (
                  <>
                    Almost there, <span className="font-semibold">{otp.name}</span>. We sent a
                    6-digit code to <span className="font-semibold">{otp.emailMask}</span> and{' '}
                    <span className="font-semibold">{otp.phoneMask}</span>. Enter it to create your
                    account.
                  </>
                ) : otp.firstTime ? (
                  <>
                    Welcome, <span className="font-semibold">{otp.name}</span>. Because this is your
                    first time signing in, we sent a 6-digit code to{' '}
                    <span className="font-semibold">{otp.emailMask}</span> and{' '}
                    <span className="font-semibold">{otp.phoneMask}</span>.
                  </>
                ) : (
                  <>
                    We don&apos;t recognise this device, so we sent a 6-digit code to{' '}
                    <span className="font-semibold">{otp.emailMask}</span> and{' '}
                    <span className="font-semibold">{otp.phoneMask}</span>. Enter it to continue.
                  </>
                )}
              </p>

              {/* Demo-mode code callout */}
              <div className="mt-4 rounded-2xl border border-dashed border-amber-400 bg-amber-50/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800">
                      <Icon name="alert" className="h-3.5 w-3.5" />
                      Demo mode · no SMS or email is sent
                    </p>
                    <p className="mt-1.5 text-xs text-amber-900/80">Your one-time code is</p>
                    <p className="mt-0.5 font-mono text-2xl font-extrabold tracking-[0.3em] text-amber-950">
                      {otp.code}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDigits(otp.code.split(''))
                      setError('')
                    }}
                    className="shrink-0 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-amber-950 transition hover:bg-amber-300"
                  >
                    Use this code
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-amber-800/80">
                  In production this code is sent by SMS and email and never shown on screen.
                </p>
              </div>

              <form onSubmit={handleVerify} className="mt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">6-digit code</span>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      expired ? 'text-rose-600' : 'text-slate-400'
                    }`}
                  >
                    {expired ? 'Code expired' : `Expires in ${countdown}`}
                  </span>
                </div>
                <div className="mt-2">
                  <OtpBoxes digits={digits} onChange={setDigits} disabled={expired} />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15"
                  >
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={expired || digits.join('').length !== 6}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {otp.purpose === 'signup' ? 'Verify & create account' : 'Verify & sign in'}
                  <Icon name="arrowRight" className="h-4 w-4" />
                </button>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Didn&apos;t get the code?</span>
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-bold text-emerald-700 transition hover:text-emerald-900"
                  >
                    Resend code
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              {rawNext && (
                <p className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
                  <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Sign in or create an account to open {nextLabel}.
                </p>
              )}

              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {tab === 'signin' ? 'Welcome back' : 'Create your live account'}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {tab === 'signin'
                  ? 'Sign in to a live account or explore with a demo account. Live accounts are kept separate from demo accounts.'
                  : 'Create a client account for your business, or a staff account with an invite code. New accounts are live accounts.'}
              </p>

              {/* Tabs */}
              <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => switchTab('signin')}
                  className={`rounded-full px-3 py-2 text-sm font-bold transition ${
                    tab === 'signin'
                      ? 'bg-white text-emerald-800 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('signup')}
                  className={`rounded-full px-3 py-2 text-sm font-bold transition ${
                    tab === 'signup'
                      ? 'bg-white text-emerald-800 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Create account
                </button>
              </div>

              {info && (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{info}</span>
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/15"
                >
                  <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              {tab === 'signin' ? (
                /* ------------------------------------------------ sign in */
                <form onSubmit={handleSignIn} className="mt-5 space-y-4" noValidate>
                  {/* Account type: live accounts and demo accounts are separate */}
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Account type
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={accountMode === 'live'}
                        onClick={() => {
                          setAccountMode('live')
                          setError('')
                          setInfo('')
                        }}
                        className={`rounded-xl px-3 py-2.5 text-left ring-1 ring-inset transition ${
                          accountMode === 'live'
                            ? 'bg-pine-50 ring-2 ring-pine-700'
                            : 'bg-white ring-slate-300 hover:ring-pine-400'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 text-sm font-bold text-pine-900">
                          <Icon name="user" className="h-4 w-4" />
                          Live account
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">
                          Yours or created by PearlTax staff
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={accountMode === 'demo'}
                        onClick={() => {
                          setAccountMode('demo')
                          setError('')
                          setInfo('')
                        }}
                        className={`rounded-xl px-3 py-2.5 text-left ring-1 ring-inset transition ${
                          accountMode === 'demo'
                            ? 'bg-gold-50 ring-2 ring-gold-500'
                            : 'bg-white ring-slate-300 hover:ring-gold-400'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 text-sm font-bold text-gold-900">
                          <Icon name="sparkles" className="h-4 w-4" />
                          Demo account
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">
                          Seeded logins for exploring
                        </span>
                      </button>
                    </div>
                  </div>

                  {accountMode === 'live' ? (
                    <div className="rounded-2xl bg-pine-50 px-4 py-3 text-xs leading-relaxed text-pine-900 ring-1 ring-inset ring-pine-600/15">
                      <p className="flex items-center gap-1.5 font-bold">
                        <Icon name="shield" className="h-3.5 w-3.5 text-pine-700" />
                        Live accounts ({liveCount})
                      </p>
                      <p className="mt-1 text-pine-900/80">
                        Live accounts are the accounts people create on the Create account tab, or
                        that PearlTax staff set up for a client. They are stored separately from the
                        {` ${demoCount} `}demo accounts and never appear in the demo list.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 rounded-2xl border border-dashed border-gold-500/60 bg-gold-50/70 p-4">
                      <p className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-900">
                        <span>Demo accounts ({demoCount})</span>
                        <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-gold-800 ring-1 ring-inset ring-gold-600/20">
                          Separate from live accounts
                        </span>
                      </p>
                      <p className="text-xs leading-relaxed text-gold-900/80">
                        Demo accounts are seeded for exploring PearlTax. They are never mixed with
                        live accounts in the admin backend.
                      </p>
                      <div className="rounded-xl bg-white/70 p-3">
                        <p className="text-xs font-bold text-slate-800">Staff / admin backend</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Email <span className="font-mono font-semibold">{DEMO_ACCOUNT.email}</span> or
                          phone{' '}
                          <span className="font-mono font-semibold">
                            {DEMO_ACCOUNT.phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}
                          </span>
                          <br />
                          Password <span className="font-mono font-semibold">{DEMO_ACCOUNT.password}</span>
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => fillDemo('email')}
                            className="rounded-full bg-pine-800 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-pine-900"
                          >
                            Fill email sign-in
                          </button>
                          <button
                            type="button"
                            onClick={() => fillDemo('phone')}
                            className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-pine-800 ring-1 ring-inset ring-pine-600/20 transition hover:bg-pine-50"
                          >
                            Fill phone sign-in
                          </button>
                        </div>
                      </div>
                      <div className="rounded-xl bg-white/70 p-3">
                        <p className="text-xs font-bold text-slate-800">Client portal</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Email{' '}
                          <span className="font-mono font-semibold">{CLIENT_DEMOS[0].email}</span>
                          <br />
                          Password{' '}
                          <span className="font-mono font-semibold">{CLIENT_DEMOS[0].password}</span>
                        </p>
                        <button
                          type="button"
                          onClick={fillClientDemo}
                          className="mt-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-pine-800 ring-1 ring-inset ring-pine-600/20 transition hover:bg-pine-50"
                        >
                          Fill client sign-in
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Sign in with
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                      {[
                        ['email', 'Email', 'mail'],
                        ['phone', 'Phone', 'phone'],
                      ].map(([m, label, icon]) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={method === m}
                          onClick={() => {
                            setMethod(m)
                            setIdentifier('')
                            setError('')
                          }}
                          className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            method === m
                              ? 'bg-white text-emerald-800 shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Icon name={icon} className="h-4 w-4" />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {method === 'email' ? (
                    <AuthInput
                      label="Email address"
                      icon="mail"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.ug"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                  ) : (
                    <AuthInput
                      label="Phone number"
                      icon="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="0708 531 725"
                      hint="Any Ugandan mobile number registered on your account."
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                  )}

                  <div>
                    <AuthInput
                      label="Password"
                      icon="lock"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      trailing={pwToggle}
                    />
                    <div className="mt-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => setShowReset((v) => !v)}
                        className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-900"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </div>

                  {showReset && (
                    <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 ring-1 ring-inset ring-slate-200">
                      Password resets are handled by the PearlTax team. Call{' '}
                      <a
                        href={EXPERT.phoneHref}
                        className="font-bold text-emerald-700 hover:underline"
                      >
                        {EXPERT.phoneDisplay}
                      </a>{' '}
                      or WhatsApp{' '}
                      {EXPERT.whatsapp.map((w, i) => (
                        <span key={w.href}>
                          {i > 0 ? ' / ' : ''}
                          <a
                            href={w.href}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-emerald-700 hover:underline"
                          >
                            {w.display}
                          </a>
                        </span>
                      ))}
                      .
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    Sign in {accountMode === 'demo' ? 'to demo account' : 'to live account'}
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </button>

                  <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                    <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      Signing in for the first time (or from a new device)? We&apos;ll send a
                      6-digit one-time code to your email and phone.
                    </span>
                  </p>

                  <p className="text-center text-xs text-slate-500">
                    New to PearlTax?{' '}
                    <button
                      type="button"
                      onClick={() => switchTab('signup')}
                      className="font-bold text-emerald-700 transition hover:text-emerald-900"
                    >
                      Create an account
                    </button>
                  </p>
                </form>
              ) : (
                /* ------------------------------------------------ sign up */
                <form onSubmit={handleSignup} className="mt-5 space-y-4" noValidate>
                  <p className="flex items-start gap-2 rounded-xl bg-pine-50 px-3.5 py-2.5 text-xs leading-relaxed text-pine-900 ring-1 ring-inset ring-pine-600/15">
                    <Icon name="sparkles" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine-700" />
                    <span>
                      <span className="font-bold">This creates a live account.</span> Sign ups are
                      stored separately from the seeded demo accounts and appear under Live accounts
                      in the admin backend once you sign in.
                    </span>
                  </p>
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Account type
                    </span>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        aria-pressed={form.role === 'client'}
                        onClick={() => setRole('client')}
                        className={`flex items-start gap-2.5 rounded-xl p-3 text-left ring-1 ring-inset transition ${
                          form.role === 'client'
                            ? 'bg-emerald-50 text-emerald-900 ring-emerald-600'
                            : 'bg-white text-slate-600 ring-slate-300 hover:ring-emerald-400'
                        }`}
                      >
                        <Icon name="building" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        <span>
                          <span className="block text-sm font-bold">Client portal</span>
                          <span className="block text-[11px] leading-snug opacity-80">
                            My business · uploads, deadlines &amp; filings
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={form.role === 'admin'}
                        onClick={() => setRole('admin')}
                        className={`flex items-start gap-2.5 rounded-xl p-3 text-left ring-1 ring-inset transition ${
                          form.role === 'admin'
                            ? 'bg-emerald-50 text-emerald-900 ring-emerald-600'
                            : 'bg-white text-slate-600 ring-slate-300 hover:ring-emerald-400'
                        }`}
                      >
                        <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        <span>
                          <span className="block text-sm font-bold">PearlTax staff</span>
                          <span className="block text-[11px] leading-snug opacity-80">
                            Admin backend · needs an invite code
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>

                  <AuthInput
                    label="Full name"
                    icon="user"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Sarah Nakato"
                    value={form.name}
                    onChange={setField('name')}
                    error={errors.name}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <AuthInput
                      label="Email address"
                      icon="mail"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.ug"
                      value={form.email}
                      onChange={setField('email')}
                      error={errors.email}
                    />
                    <AuthInput
                      label="Phone number"
                      icon="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="0708 531 725"
                      value={form.phone}
                      onChange={setField('phone')}
                      error={errors.phone}
                    />
                  </div>

                  {form.role === 'client' ? (
                    <AuthInput
                      label="Business / organisation name"
                      icon="building"
                      type="text"
                      autoComplete="organization"
                      placeholder="e.g. Kigezi Coffee Processors Ltd"
                      hint="A client record is created for this business straight away, and your portal is linked to it."
                      value={form.company}
                      onChange={setField('company')}
                      error={errors.company}
                    />
                  ) : (
                    <AuthInput
                      label="Staff invite code"
                      icon="shield"
                      type="text"
                      placeholder="PEARL-STAFF-2026"
                      hint="Demo invite code: PEARL-STAFF-2026 · staff accounts open the admin backend and payroll."
                      value={form.staffCode}
                      onChange={setField('staffCode')}
                      error={errors.staffCode}
                    />
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <AuthInput
                      label="Password"
                      icon="lock"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                      value={form.password}
                      onChange={setField('password')}
                      error={errors.password}
                      trailing={pwToggle}
                    />
                    <AuthInput
                      label="Confirm password"
                      icon="lock"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Repeat password"
                      value={form.confirm}
                      onChange={setField('confirm')}
                      error={errors.confirm}
                    />
                  </div>

                  <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                    <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      We&apos;ll send a 6-digit one-time code to verify your email and phone. Your
                      first sign-in will ask for another one-time code.
                    </span>
                  </p>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    Create account
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </button>

                  <p className="text-center text-xs text-slate-500">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchTab('signin')}
                      className="font-bold text-emerald-700 transition hover:text-emerald-900"
                    >
                      Sign in
                    </button>
                  </p>
                </form>
              )}

              <p className="mt-6 flex items-start gap-2 border-t border-slate-100 pt-4 text-[11px] leading-relaxed text-slate-400">
                <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Demo authentication · accounts, passwords and sessions are stored only in this
                  browser. Do not use a real password.
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
