import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import { logout, roleHome, useAuth } from '../lib/auth.js'
import { EXPERT } from '../data/contact.js'
import { APK } from '../data/downloads.js'

export function Logo({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="pt-logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#124732" />
          <stop offset="1" stopColor="#072318" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#pt-logo-bg)" />
      <circle cx="20" cy="18" r="8.5" fill="#eab42b" />
      <circle cx="16.6" cy="14.6" r="2.7" fill="#ffffff" opacity="0.55" />
      <circle cx="20" cy="18" r="8.5" fill="none" stroke="#faf7f0" strokeWidth="1.2" opacity="0.55" />
      <rect x="8" y="30.5" width="11" height="2.6" rx="1.3" fill="#eab42b" />
      <rect x="20.5" y="30.5" width="4" height="2.6" rx="1.3" fill="#c8102e" />
      <rect x="26" y="30.5" width="6" height="2.6" rx="1.3" fill="#eab42b" />
    </svg>
  )
}

const LINKS = [
  { to: '/services', label: 'Services' },
  { to: '/training', label: 'Training' },
  { to: '/tax-guide', label: 'Tax law guide' },
  { to: '/tax-laws', label: 'Law library' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/compliance', label: 'Compliance' },
  { to: '/news', label: 'Tax news' },
  { to: '/guide', label: 'App guide' },
]

const EXTRA_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/portals', label: 'Portals directory' },
  { to: '/filings', label: 'Filing desk' },
  { to: '/download', label: 'Get the Android app' },
]

function roleLinksFor(user) {
  if (!user) return []
  if (user.role === 'admin') {
    return [
      { to: '/admin', label: 'Admin backend', icon: 'server' },
      { to: '/payroll', label: 'Payroll cycle', icon: 'wallet' },
      { to: '/dashboard', label: 'Staff dashboard', icon: 'briefcase' },
    ]
  }
  return [{ to: '/portal', label: 'Client portal', icon: 'user' }]
}

function initialsOf(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U'
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const user = useAuth()
  const navigate = useNavigate()
  const close = () => setOpen(false)

  const signOut = () => {
    logout()
    close()
    navigate('/')
  }

  const isAdmin = user && user.role === 'admin'
  const home = user ? roleHome(user) : '/login'
  const roleLabel = user ? (user.role === 'client' ? 'Client' : 'Staff') : ''
  const extraLinks = roleLinksFor(user)
  const showCta = !user || isAdmin

  const linkCls = ({ isActive }) =>
    `rounded-full px-3 py-2 text-[13px] font-semibold transition xl:px-3.5 xl:text-sm ${
      isActive
        ? 'bg-pine-800 text-white shadow-sm'
        : 'text-slate-600 hover:bg-pine-50 hover:text-pine-900'
    }`

  const mobileLinkCls = ({ isActive }) =>
    `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive ? 'bg-pine-50 text-pine-900' : 'text-slate-600 hover:bg-cream'
    }`

  return (
    <header className="sticky top-0 z-40">
      {/* Utility bar */}
      <div className="hidden bg-pine-950 text-pine-100 lg:block">
        <div className="wrap flex h-9 items-center justify-between gap-4 text-[12px]">
          <p className="flex items-center gap-2.5 font-medium text-pine-100/80">
            <span className="flex gap-0.5" aria-hidden="true">
              <span className="h-2.5 w-1 rounded-sm bg-[#1b1b1b]" />
              <span className="h-2.5 w-1 rounded-sm bg-gold-400" />
              <span className="h-2.5 w-1 rounded-sm bg-[#c8102e]" />
            </span>
            Automated tax agency · Kampala, Uganda
          </p>
          <div className="flex items-center gap-4">
            <a
              href={EXPERT.phoneHref}
              className="inline-flex items-center gap-1.5 font-semibold text-pine-50 transition hover:text-gold-300"
            >
              <Icon name="phone" className="h-3.5 w-3.5 text-gold-300" />
              {EXPERT.phoneDisplay}
            </a>
            <a
              href={EXPERT.whatsapp[0].href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-pine-50 transition hover:text-gold-300"
            >
              <Icon name="whatsapp" className="h-3.5 w-3.5 text-gold-300" />
              WhatsApp {EXPERT.whatsapp[0].display}
            </a>
            <Link
              to="/download"
              className="inline-flex items-center gap-1.5 font-bold text-gold-300 transition hover:text-gold-200"
            >
              <Icon name="download" className="h-3.5 w-3.5" />
              Download APK
            </Link>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-stone-200/80 bg-cream/95 backdrop-blur">
        <nav className="wrap flex h-[68px] items-center justify-between gap-3" aria-label="Main">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={close}>
            <Logo />
            <span className="leading-tight">
              <span className="block text-[16px] font-extrabold tracking-tight text-pine-950">
                PearlTax
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-gold-700">
                Automated Tax Agency
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-0.5 lg:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to={home}
                  title={`Signed in as ${user.name} (${roleLabel}) - open ${isAdmin ? 'the admin backend' : 'your client portal'}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-2 text-sm font-semibold text-pine-950 ring-1 ring-inset ring-stone-200 transition hover:ring-pine-400 sm:pr-3"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                      isAdmin ? 'bg-pine-800' : 'bg-pine-600'
                    }`}
                  >
                    {initialsOf(user.name)}
                  </span>
                  <span className="hidden max-w-[9rem] truncate items-center gap-1.5 xl:inline-flex">
                    <span className="truncate">{user.name.split(' ')[0]}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                        isAdmin ? 'bg-gold-100 text-gold-800' : 'bg-pine-100 text-pine-800'
                      }`}
                    >
                      {roleLabel}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-full border border-stone-300 bg-white p-2 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <Icon name="logout" className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-pine-700 bg-white px-3.5 py-2 text-sm font-bold text-pine-800 transition hover:bg-pine-50"
              >
                <Icon name="user" className="h-4 w-4" />
                Sign in
              </Link>
            )}
            <Link
              to="/download"
              className="hidden items-center gap-1.5 rounded-full bg-gold-400 px-3.5 py-2 text-sm font-bold text-pine-950 shadow-sm transition hover:bg-gold-300 xl:inline-flex"
              title={`Download the Android app (${APK.sizeLabel})`}
            >
              <Icon name="download" className="h-4 w-4" />
              Get the app
            </Link>
            {showCta && (
              <Link
                to="/onboard"
                className="hidden items-center gap-1.5 rounded-full bg-pine-800 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-pine-900 2xl:inline-flex"
              >
                <Icon name="plus" className="h-4 w-4" />
                Onboard a client
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="rounded-full p-2 text-pine-900 ring-1 ring-inset ring-stone-300 transition hover:bg-pine-50 lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              <Icon name={open ? 'x' : 'menu'} className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-68px)] overflow-y-auto border-b border-stone-200 bg-cream px-4 pb-5 pt-3 shadow-xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {[...LINKS, ...EXTRA_LINKS].map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={mobileLinkCls} onClick={close}>
                {l.label}
                <Icon name="arrowRight" className="h-3.5 w-3.5 text-pine-500" />
              </NavLink>
            ))}

            {user && (
              <div className="mt-2 rounded-2xl bg-white p-2 ring-1 ring-inset ring-stone-200">
                <p className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold-700">
                  {isAdmin ? 'Staff tools' : 'Your workspace'}
                </p>
                <div className="flex flex-col gap-1">
                  {extraLinks.map((l) => (
                    <NavLink key={l.to} to={l.to} className={mobileLinkCls} onClick={close}>
                      <span className="inline-flex items-center gap-2">
                        <Icon name={l.icon} className="h-4 w-4 text-pine-700" />
                        {l.label}
                      </span>
                    </NavLink>
                  ))}
                </div>
              </div>
            )}

            {user ? (
              <div className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-inset ring-stone-200">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                      isAdmin ? 'bg-pine-800' : 'bg-pine-600'
                    }`}
                  >
                    {initialsOf(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-pine-950">
                      {user.name}
                      <span className="ml-1.5 rounded-full bg-cream px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500 ring-1 ring-inset ring-stone-200">
                        {roleLabel}
                      </span>
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-700"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={close}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-pine-800 px-4 py-2.5 text-sm font-bold text-white"
              >
                <Icon name="user" className="h-4 w-4" />
                Sign in / Create account
              </Link>
            )}

            {showCta && (
              <Link
                to="/onboard"
                onClick={close}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full border border-pine-700 px-4 py-2.5 text-sm font-bold text-pine-800"
              >
                <Icon name="plus" className="h-4 w-4" />
                Onboard a client
              </Link>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-200 px-1 pt-4 text-xs font-semibold text-slate-600">
              <a href={EXPERT.phoneHref} className="inline-flex items-center gap-1.5 hover:text-pine-800">
                <Icon name="phone" className="h-3.5 w-3.5 text-pine-700" />
                {EXPERT.phoneDisplay}
              </a>
              <a
                href={EXPERT.whatsapp[0].href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-pine-800"
              >
                <Icon name="whatsapp" className="h-3.5 w-3.5 text-pine-700" />
                WhatsApp {EXPERT.whatsapp[0].display}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
