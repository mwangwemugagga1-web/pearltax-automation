import { useSyncExternalStore } from 'react'
import { clientById, registerClientEntity } from './store.js'

// ---------------------------------------------------------------------------
// Demo authentication layer · 100% client-side, persisted in localStorage.
//
//  • Accounts live in `pearltax-auth-users-v1`. Each account has a role:
//       - `admin`  → PearlTax staff: admin backend, payroll, filings, onboarding
//       - `client` → client portal: uploads, own filings, own deadlines
//  • The active session lives in `pearltax-auth-session-v1`.
//  • One-time codes (OTP) are required:
//       - while creating an account (verifies email & phone), and
//       - on a user's FIRST sign-in, and on any unrecognised browser/device.
//  • Staff sign-up requires an invite code (STAFF_INVITE_CODE).
//  • There is no SMS/email backend in this demo: the 6-digit code is shown
//    in a "Demo mode" callout on screen.
//
//  ⚠️ This is NOT production security. Passwords use a fast demo digest and
//  everything lives in the browser. Use a real auth provider before shipping.
// ---------------------------------------------------------------------------

const USERS_KEY = 'pearltax-auth-users-v1'
const LIVE_USERS_KEY = 'pearltax-auth-live-users-v1'
const SESSION_KEY = 'pearltax-auth-session-v1'
const DEVICE_KEY = 'pearltax-auth-device-v1'

export const OTP_TTL_MS = 5 * 60 * 1000
export const OTP_MAX_ATTEMPTS = 5
export const STAFF_INVITE_CODE = 'PEARL-STAFF-2026'
export const DEMO_PASSWORD = 'Demo@2026'
export const DEMO_CLIENT_PASSWORD = 'Client@2026'

// Staff demo account (admin backend).
export const DEMO_ACCOUNT = {
  name: 'Demo Account',
  role: 'admin',
  email: 'demo@pearltax.ug',
  phone: '0700000000',
  password: DEMO_PASSWORD,
}

// Client demo accounts (client portal). Linked to the seeded client records
// through clientEmail (matched against clients.email in the database).
export const CLIENT_DEMOS = [
  {
    name: 'Grace Namusoke',
    role: 'client',
    email: 'client@victoriaagro.ug',
    phone: '0771000001',
    password: DEMO_CLIENT_PASSWORD,
    companyName: 'Victoria Agro Exports Ltd',
    clientEmail: 'client@victoriaagro.ug',
  },
  {
    name: 'Peter Ochieng',
    role: 'client',
    email: 'finance@nilemicro.ug',
    phone: '0771000002',
    password: DEMO_CLIENT_PASSWORD,
    companyName: 'Nile Microfinance Ltd',
    clientEmail: 'finance@nilemicro.ug',
  },
]

// --- storage helpers -------------------------------------------------------

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable · demo keeps running in memory */
  }
}

// --- reactive plumbing -----------------------------------------------------

let version = 0
const listeners = new Set()

function bump() {
  version += 1
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// --- device id -------------------------------------------------------------

let cachedDevice = null
export function deviceId() {
  if (cachedDevice) return cachedDevice
  let id = ''
  try {
    id = localStorage.getItem(DEVICE_KEY) || ''
  } catch {}
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
    try {
      localStorage.setItem(DEVICE_KEY, id)
    } catch {}
  }
  cachedDevice = id
  return id
}

// --- demo password digest (NOT secure) -------------------------------------

export function digest(text) {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  const s = String(text)
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

// --- phone & mask helpers --------------------------------------------------

export function normalizePhone(raw) {
  const digits = String(raw || '')
    .replace(/[^\d+]/g, '')
    .replace(/^\+/, '')
    .replace(/^256/, '0')
  const d = /^7\d{8}$/.test(digits) ? '0' + digits : digits
  return d
}

export function isValidUgPhone(raw) {
  return /^07\d{8}$/.test(normalizePhone(raw))
}

export function formatPhone(local) {
  const d = normalizePhone(local)
  return /^07\d{8}$/.test(d) ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : d
}

export function maskEmail(email) {
  const [local = '', domain = ''] = String(email || '').split('@')
  if (!domain) return email || ''
  const shown = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2)
  return shown + '•'.repeat(Math.max(3, local.length - shown.length)) + '@' + domain
}

export function maskPhone(phone) {
  const d = normalizePhone(phone)
  if (d.length < 7) return phone || ''
  return `${d.slice(0, 4)} ••• ${d.slice(-3)}`
}

export function roleHome(user) {
  return user && user.role === 'client' ? '/portal' : '/admin'
}

// --- users -----------------------------------------------------------------

function makeAdminDemo() {
  return {
    id: 'usr_demo',
    name: DEMO_ACCOUNT.name,
    role: 'admin',
    email: DEMO_ACCOUNT.email,
    phone: DEMO_ACCOUNT.phone,
    password: digest(DEMO_ACCOUNT.password),
    createdAt: new Date().toISOString(),
    firstLoginDone: false,
    trustedDevices: [],
    demo: true,
  }
}

function makeClientDemos() {
  return CLIENT_DEMOS.map((c, i) => ({
    id: 'usr_client_demo_' + (i + 1),
    name: c.name,
    role: 'client',
    email: c.email,
    phone: c.phone,
    clientEmail: c.clientEmail,
    companyName: c.companyName,
    password: digest(c.password),
    createdAt: new Date().toISOString(),
    firstLoginDone: false,
    trustedDevices: [],
    demo: true,
  }))
}

// The three seeded demo accounts always live in USERS_KEY. Every account a
// person creates (self sign up or an admin-created client login) is a LIVE
// account and lives in its own store, LIVE_USERS_KEY. Both stores are read
// together for sign-in, but the admin backend lists and manages them
// separately so live accounts are never mixed up with demo data.
const SEED_DEMO_IDS = new Set(['usr_demo', 'usr_client_demo_1', 'usr_client_demo_2'])

function isSeedDemoUser(user) {
  if (!user) return false
  if (user.demo === true || user.accountType === 'demo') return true
  return SEED_DEMO_IDS.has(user.id)
}

// Upgrade the demo store and make sure the demo admin and demo clients exist.
function migrateDemoUsers(users) {
  let changed = false
  const out = []
  const seen = new Set()
  for (const u of users) {
    if (!isSeedDemoUser(u)) continue
    if (seen.has(u.id)) {
      changed = true
      continue
    }
    seen.add(u.id)
    const next = {
      ...u,
      role: u.id === 'usr_demo' ? 'admin' : u.role || 'client',
      demo: true,
    }
    if (next.demo !== u.demo || next.role !== u.role) changed = true
    out.push(next)
  }
  if (!out.some((u) => u.id === 'usr_demo')) {
    out.unshift(makeAdminDemo())
    changed = true
  }
  for (const cu of makeClientDemos()) {
    if (!out.some((u) => u.email === cu.email)) {
      out.push(cu)
      changed = true
    }
  }
  return { users: out, changed }
}

function loadUsers() {
  const rawDemo = readJson(USERS_KEY, null)
  const rawLive = readJson(LIVE_USERS_KEY, null)
  const demoSource = Array.isArray(rawDemo) ? rawDemo : []
  const liveSource = Array.isArray(rawLive) ? rawLive : []

  let demoChanged = !Array.isArray(rawDemo)
  let liveChanged = !Array.isArray(rawLive)

  // Any legacy non-demo accounts that were saved in the old shared store are
  // moved across to the separate live accounts store.
  const legacyLive = []
  for (const u of demoSource) {
    if (!isSeedDemoUser(u)) {
      legacyLive.push({ ...u, role: u.role === 'admin' ? 'admin' : 'client', demo: false })
      demoChanged = true
      liveChanged = true
    }
  }

  const demoMigrated = migrateDemoUsers(demoSource)
  if (demoMigrated.changed) demoChanged = true

  const liveList = liveSource.map((u) => ({ ...u, demo: false }))
  for (const l of legacyLive) {
    if (!liveList.some((x) => x.id === l.id || x.email === l.email || x.phone === l.phone)) {
      liveList.push(l)
    }
  }

  if (demoChanged) writeJson(USERS_KEY, demoMigrated.users)
  if (liveChanged) writeJson(LIVE_USERS_KEY, liveList)
  return [...demoMigrated.users, ...liveList]
}

function saveUsers(users) {
  const demo = []
  const live = []
  for (const u of users) {
    if (isSeedDemoUser(u)) demo.push({ ...u, demo: true })
    else live.push({ ...u, demo: false })
  }
  writeJson(USERS_KEY, demo)
  writeJson(LIVE_USERS_KEY, live)
}

function publicUser(user) {
  if (!user) return null
  const demo = isSeedDemoUser(user)
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role === 'client' ? 'client' : 'admin',
    clientId: user.clientId || null,
    clientEmail: user.clientEmail || '',
    companyName: user.companyName || '',
    firstLoginDone: !!user.firstLoginDone,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
    demo,
    accountType: demo ? 'demo' : 'live',
    source: demo ? 'demo' : user.source || (user.createdBy ? 'admin' : 'signup'),
    createdBy: user.createdBy || '',
  }
}

export function listUsers() {
  return loadUsers().map(publicUser)
}

export function listLiveUsers() {
  return loadUsers().filter((u) => !isSeedDemoUser(u)).map(publicUser)
}

export function listDemoUsers() {
  return loadUsers().filter(isSeedDemoUser).map(publicUser)
}

export function useUsers() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return loadUsers().map(publicUser)
}

export function useLiveUsers() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return loadUsers().filter((u) => !isSeedDemoUser(u)).map(publicUser)
}

export function useDemoUsers() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return loadUsers().filter(isSeedDemoUser).map(publicUser)
}

export function findUserByEmail(email) {
  const target = String(email || '').trim().toLowerCase()
  if (!target) return null
  const u = loadUsers().find((x) => x.email === target)
  return u ? publicUser(u) : null
}

// --- session ---------------------------------------------------------------

export function currentUser() {
  const session = readJson(SESSION_KEY, null)
  if (!session || !session.userId) return null
  const user = loadUsers().find((u) => u.id === session.userId)
  return user ? publicUser(user) : null
}

function setSession(userId) {
  writeJson(SESSION_KEY, { userId, device: deviceId(), signedInAt: new Date().toISOString() })
}

export function logout() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {}
  bump()
}

export function useAuth() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return currentUser()
}

// --- OTP challenges (kept in memory) ---------------------------------------

const challenges = new Map()

function newCode() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

function newChallengeId() {
  return 'otp_' + Math.random().toString(36).slice(2, 10)
}

function publicChallenge(c) {
  if (!c) return null
  if (c.purpose === 'signup') {
    return {
      id: c.id,
      purpose: 'signup',
      code: c.code,
      expiresAt: c.expiresAt,
      firstTime: false,
      role: c.pending.role,
      company: c.pending.company || '',
      name: c.pending.name,
      emailMask: maskEmail(c.pending.email),
      phoneMask: maskPhone(c.pending.phone),
    }
  }
  const user = loadUsers().find((u) => u.id === c.userId)
  return {
    id: c.id,
    purpose: 'login',
    code: c.code,
    expiresAt: c.expiresAt,
    firstTime: !!c.firstTime,
    role: user ? (user.role === 'client' ? 'client' : 'admin') : 'admin',
    name: user ? user.name : '',
    emailMask: maskEmail(user ? user.email : ''),
    phoneMask: maskPhone(user ? user.phone : ''),
  }
}

function issueChallenge(fields) {
  const c = {
    id: newChallengeId(),
    code: newCode(),
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    ...fields,
  }
  // Drop stale challenges so the in-memory map never grows unbounded.
  const now = Date.now()
  for (const [key, old] of challenges) {
    if (old.expiresAt < now) challenges.delete(key)
  }
  challenges.set(c.id, c)
  return c
}

function checkCode(c, entered) {
  if (!c) return 'Your verification session has expired. Please start again.'
  if (Date.now() > c.expiresAt) {
    challenges.delete(c.id)
    return 'That code has expired. Request a new one.'
  }
  if (c.attempts >= OTP_MAX_ATTEMPTS) {
    challenges.delete(c.id)
    return 'Too many incorrect attempts. Please start again.'
  }
  if (String(entered) !== c.code) {
    c.attempts += 1
    const left = OTP_MAX_ATTEMPTS - c.attempts
    return `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} remaining.`
  }
  return null
}

// --- sign up ---------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function passwordProblem(password) {
  if (!password) return 'Choose a password.'
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    return 'Include at least one letter and one number.'
  return ''
}

export function validateSignup({ name, email, phone, password, confirm, role, company, staffCode }) {
  const errors = {}
  const cleanName = String(name || '').trim()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanPhone = normalizePhone(phone)
  const cleanRole = role === 'admin' ? 'admin' : 'client'
  const cleanCompany = String(company || '').trim()

  if (cleanName.length < 2) errors.name = 'Enter your full name.'
  if (!cleanEmail) errors.email = 'Enter your email address.'
  else if (!EMAIL_RE.test(cleanEmail)) errors.email = 'Enter a valid email address.'
  if (!cleanPhone) errors.phone = 'Enter your phone number.'
  else if (!isValidUgPhone(cleanPhone)) errors.phone = 'Enter a valid Ugandan mobile number, e.g. 0708 531 725.'

  if (cleanRole === 'client') {
    if (cleanCompany.length < 2) errors.company = 'Enter your business or organisation name.'
  } else if (!String(staffCode || '').trim()) {
    errors.staffCode = 'Enter the PearlTax staff invite code.'
  } else if (String(staffCode || '').trim().toUpperCase() !== STAFF_INVITE_CODE) {
    errors.staffCode = 'That staff invite code is not valid · check it and try again.'
  }

  const pwErr = passwordProblem(password)
  if (pwErr) errors.password = pwErr
  if (!confirm) errors.confirm = 'Re-enter your password.'
  else if (confirm !== password) errors.confirm = 'Passwords do not match.'

  if (!errors.email || !errors.phone) {
    const users = loadUsers()
    if (cleanEmail && !errors.email && users.some((u) => u.email === cleanEmail))
      errors.email = 'An account with this email already exists. Sign in instead.'
    if (cleanPhone && !errors.phone && users.some((u) => u.phone === cleanPhone))
      errors.phone = 'An account with this phone number already exists. Sign in instead.'
  }

  return {
    errors,
    clean: {
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: cleanRole,
      company: cleanRole === 'client' ? cleanCompany : '',
    },
  }
}

export function startSignup(form) {
  const { errors, clean } = validateSignup(form)
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  // Any stale signup challenge for the same email/phone is discarded.
  for (const [key, c] of challenges) {
    if (c.purpose === 'signup' && (c.pending.email === clean.email || c.pending.phone === clean.phone))
      challenges.delete(key)
  }

  const c = issueChallenge({
    purpose: 'signup',
    pending: { ...clean, passwordHash: digest(form.password) },
  })
  return { ok: true, challenge: publicChallenge(c) }
}

export function verifySignup(challengeId, entered) {
  const c = challenges.get(challengeId)
  const err = checkCode(c, entered)
  if (err) return { ok: false, error: err }

  const users = loadUsers()
  if (users.some((u) => u.email === c.pending.email || u.phone === c.pending.phone)) {
    challenges.delete(c.id)
    return { ok: false, error: 'An account with these details already exists. Please sign in.' }
  }

  const isClient = c.pending.role === 'client'
  let client = null
  if (isClient) {
    // A client sign-up creates the client entity immediately, so the admin
    // backend and the client portal share the same record.
    client = registerClientEntity({
      name: c.pending.company,
      email: c.pending.email,
      phone: c.pending.phone,
      contact: c.pending.name,
      source: 'signup',
      role: 'client',
      actor: c.pending.name,
    })
  }

  const user = {
    id: 'usr_' + Math.random().toString(36).slice(2, 10),
    name: c.pending.name,
    role: c.pending.role,
    email: c.pending.email,
    phone: c.pending.phone,
    password: c.pending.passwordHash,
    ...(isClient
      ? {
          clientId: client.id,
          clientEmail: c.pending.email,
          companyName: client.name,
        }
      : {}),
    createdAt: new Date().toISOString(),
    firstLoginDone: false,
    trustedDevices: [],
    demo: false,
    source: 'signup',
  }
  users.push(user)
  saveUsers(users)
  challenges.delete(c.id)
  bump()

  // Note: the account is created but NOT signed in · the user signs in next,
  // and that first sign-in is protected by a fresh one-time code.
  return { ok: true, user: publicUser(user) }
}

// --- admin: create a client portal login -----------------------------------

export function createClientUser({ clientId, name, email, phone, password, actor }) {
  const errors = {}
  const cleanName = String(name || '').trim()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanPhone = normalizePhone(phone)

  if (!clientId || !clientById(clientId)) errors.clientId = 'Choose an existing client.'
  if (cleanName.length < 2) errors.name = 'Enter the contact’s full name.'
  if (!cleanEmail) errors.email = 'Enter an email address.'
  else if (!EMAIL_RE.test(cleanEmail)) errors.email = 'Enter a valid email address.'
  if (!cleanPhone) errors.phone = 'Enter a phone number.'
  else if (!isValidUgPhone(cleanPhone)) errors.phone = 'Enter a valid Ugandan mobile number.'
  const pwErr = passwordProblem(password)
  if (pwErr) errors.password = pwErr

  const users = loadUsers()
  if (cleanEmail && !errors.email && users.some((u) => u.email === cleanEmail))
    errors.email = 'An account with this email already exists.'
  if (cleanPhone && !errors.phone && users.some((u) => u.phone === cleanPhone))
    errors.phone = 'An account with this phone already exists.'

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  const client = clientById(clientId)
  const user = {
    id: 'usr_' + Math.random().toString(36).slice(2, 10),
    name: cleanName,
    role: 'client',
    email: cleanEmail,
    phone: cleanPhone,
    password: digest(password),
    clientId,
    clientEmail: cleanEmail,
    companyName: client ? client.name : '',
    createdAt: new Date().toISOString(),
    firstLoginDone: false,
    trustedDevices: [],
    createdBy: actor || 'Admin',
    demo: false,
    source: 'admin',
  }
  users.push(user)
  saveUsers(users)
  bump()
  return { ok: true, user: publicUser(user) }
}

// --- sign in ---------------------------------------------------------------

export function startLogin(identifier, password) {
  const raw = String(identifier || '').trim()
  if (!raw) return { ok: false, error: 'Enter your email address or phone number.' }
  if (!password) return { ok: false, error: 'Enter your password.' }

  const users = loadUsers()
  const isEmail = raw.includes('@')
  const user = isEmail
    ? users.find((u) => u.email === raw.toLowerCase())
    : users.find((u) => u.phone === normalizePhone(raw))

  if (!user) {
    return {
      ok: false,
      error: isEmail
        ? 'No account found for this email. Create an account first.'
        : 'No account found for this phone number. Create an account first.',
    }
  }
  if (user.password !== digest(password)) {
    return { ok: false, error: 'Incorrect password. Please try again.' }
  }

  const trusted = (user.trustedDevices || []).includes(deviceId())
  if (user.firstLoginDone && trusted) {
    setSession(user.id)
    bump()
    return { ok: true, otpRequired: false, user: publicUser(user) }
  }

  // First sign-in, or an unrecognised device → one-time code required.
  const c = issueChallenge({
    purpose: 'login',
    userId: user.id,
    firstTime: !user.firstLoginDone,
  })
  return { ok: true, otpRequired: true, user: publicUser(user), challenge: publicChallenge(c) }
}

export function verifyLoginOtp(challengeId, entered) {
  const c = challenges.get(challengeId)
  const err = checkCode(c, entered)
  if (err) return { ok: false, error: err }

  const users = loadUsers()
  const user = users.find((u) => u.id === c.userId)
  if (!user) {
    challenges.delete(c.id)
    return { ok: false, error: 'Account not found. Please sign in again.' }
  }

  user.firstLoginDone = true
  user.trustedDevices = [...new Set([...(user.trustedDevices || []), deviceId()])]
  user.lastLoginAt = new Date().toISOString()
  saveUsers(users)
  challenges.delete(c.id)
  setSession(user.id)
  bump()
  return { ok: true, user: publicUser(user) }
}

export function resendOtp(challengeId) {
  const c = challenges.get(challengeId)
  if (!c) return { ok: false, error: 'This verification session has expired. Please start again.' }
  c.code = newCode()
  c.expiresAt = Date.now() + OTP_TTL_MS
  c.attempts = 0
  return { ok: true, challenge: publicChallenge(c) }
}
