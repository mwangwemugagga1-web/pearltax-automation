import { useCallback, useState } from 'react'
import { serviceById } from '../data/services.js'
import { isoDate } from '../data/statutory.js'
import { monthLabel } from './dates.js'
import { periodOptions } from './payroll.js'

// ---------------------------------------------------------------------------
// localStorage-backed "database" for the demo. All data lives in the
// browser; "Reset demo" on the admin / dashboard restores the seed below.
//
// This is the persistence layer behind the admin backend and the client
// portal: clients, engagements, filings (incl. filed returns), payroll runs,
// client uploads and an audit/activity trail.
// ---------------------------------------------------------------------------

const KEY = 'pearltax-db-v2'
export const uid = () => Math.random().toString(36).slice(2, 10)

const LEADS = ['A. Nakato', 'D. Okello', 'S. Kirabo', 'M. Mugisha']

// Seeded client contact emails · also used to link the seeded client logins
// (defined in src/lib/auth.js) to their client record.
const SEED_CLIENT_EMAILS = {
  'Victoria Agro Exports Ltd': 'client@victoriaagro.ug',
  'Nile Microfinance Ltd': 'finance@nilemicro.ug',
  'Hands of Hope Foundation': 'admin@handsofhope.ug',
  'Sahara Logistics Ltd': 'finance@saharalogistics.ug',
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

function buildEngagement(db, client, serviceIds, status, createdAt, lead) {
  const tasks = []
  const docs = []
  for (const sid of serviceIds) {
    const s = serviceById(sid)
    if (!s) continue
    for (const t of s.tasks) tasks.push({ id: uid(), label: t, service: sid, done: false })
    for (const d of s.docs) docs.push({ id: uid(), name: d, service: sid, status: 'requested' })
  }
  const doneCount =
    status === 'Filed' || status === 'Closed'
      ? tasks.length
      : status === 'Under Review'
        ? Math.min(4, tasks.length)
        : status === 'In Progress'
          ? Math.min(2, tasks.length)
          : 0
  tasks.slice(0, doneCount).forEach((t) => (t.done = true))
  if (status === 'Filed' || status === 'Closed') docs.forEach((d) => (d.status = 'received'))

  db.seq += 1
  return {
    id: uid(),
    code: 'ENG-' + String(db.seq).padStart(3, '0'),
    clientId: client.id,
    services: serviceIds,
    status,
    tasks,
    docs,
    notes: '',
    lead: lead || LEADS[db.seq % LEADS.length],
    createdAt,
  }
}

function seed() {
  const db = { seq: 0, clients: [], engagements: [], filings: [], payrollRuns: [], uploads: [], activity: [] }

  const now = new Date()
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevLabel = monthLabel(prev.getFullYear(), prev.getMonth())
  const prevDueISO = isoDate(now.getFullYear(), now.getMonth(), 15)

  const mk = (name, tin, sector, fyEndMonth, obligations) => ({
    id: uid(),
    name,
    tin,
    sector,
    fyEndMonth,
    obligations,
    contact: '',
    email: SEED_CLIENT_EMAILS[name] || '',
    phone: '',
    createdAt: null,
  })

  const c1 = mk('Victoria Agro Exports Ltd', '1002345671', 'Agribusiness', 5, ['PAYE', 'VAT', 'WHT', 'CIT-RETURN'])
  const c2 = mk('Nile Microfinance Ltd', '1003456712', 'Financial services', 5, ['PAYE', 'VAT', 'WHT', 'NSSF', 'CIT-RETURN'])
  const c3 = mk('Hands of Hope Foundation', '1004567813', 'NGO / Not-for-profit', 5, ['PAYE', 'CIT-RETURN'])
  const c4 = mk('Sahara Logistics Ltd', '1005678914', 'Transport & logistics', 5, ['PAYE', 'VAT', 'WHT'])
  c1.contact = 'Grace Namusoke'
  c1.phone = '0771 000 001'
  c2.contact = 'Peter Ochieng'
  c2.phone = '0771 000 002'

  db.clients = [c1, c2, c3, c4]

  db.engagements = [
    buildEngagement(db, c1, ['corporate-tax', 'vat', 'customs'], 'In Progress', daysAgo(40)),
    buildEngagement(db, c2, ['corporate-tax', 'payroll', 'health'], 'Under Review', daysAgo(25)),
    buildEngagement(db, c3, ['sectors', 'payroll', 'training'], 'Intake', daysAgo(10)),
    buildEngagement(db, c4, ['dispute', 'tp'], 'Filed', daysAgo(60)),
  ]

  // Victoria & Nile are up to date on last month's monthly filings;
  // Sahara and Hands of Hope have lapsed -> the overdue engine flags them.
  db.filings = []
  for (const c of [c1, c2]) {
    for (const key of ['PAYE', 'VAT']) {
      if (!(c.obligations || []).includes(key)) continue
      db.filings.push({
        id: uid(),
        clientId: c.id,
        obKey: key,
        periodLabel: prevLabel,
        dueISO: prevDueISO,
        filedAt: daysAgo(20),
      })
    }
  }

  // Payroll processing cycle: one completed run (Victoria, last month)
  // and one mid-cycle run (Nile, current month).
  const [curPeriod, prevPeriod] = periodOptions(2)
  db.payrollRuns = [
    {
      id: uid(),
      clientId: c1.id,
      periodLabel: prevPeriod,
      stage: 'Filed',
      createdAt: daysAgo(20),
      autoFiled: ['PAYE', 'NSSF'],
      employees: [
        { id: uid(), name: 'Nakato Sarah', gross: 1800000 },
        { id: uid(), name: 'Okello David', gross: 2500000 },
        { id: uid(), name: 'Namutebi Aisha', gross: 1200000 },
      ],
    },
    {
      id: uid(),
      clientId: c2.id,
      periodLabel: curPeriod,
      stage: 'Computation',
      createdAt: daysAgo(3),
      autoFiled: [],
      employees: [
        { id: uid(), name: 'Kigozi Brian', gross: 3200000 },
        { id: uid(), name: 'Atim Prisca', gross: 1500000 },
        { id: uid(), name: 'Mwesigwa John', gross: 950000 },
      ],
    },
  ]

  // Client-portal uploads (the document inbox the admin team reviews).
  db.uploads = [
    {
      id: uid(),
      clientId: c1.id,
      name: 'EFRIS sales report - November 2026.xlsx',
      category: 'Sales & EFRIS reports',
      note: 'November EFRIS sales export for the VAT return.',
      size: 184320,
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dataUrl: null,
      uploadedBy: 'Grace Namusoke',
      uploadedByEmail: 'client@victoriaagro.ug',
      uploadedAt: daysAgo(2),
      status: 'Pending review',
      reviewNote: '',
      reviewedBy: '',
      reviewedAt: '',
    },
    {
      id: uid(),
      clientId: c1.id,
      name: 'Bank statement - November 2026.pdf',
      category: 'Bank statements',
      note: '',
      size: 402100,
      mime: 'application/pdf',
      dataUrl: null,
      uploadedBy: 'Grace Namusoke',
      uploadedByEmail: 'client@victoriaagro.ug',
      uploadedAt: daysAgo(9),
      status: 'Accepted',
      reviewNote: 'Received · reconciled to the VAT return.',
      reviewedBy: 'Demo Account',
      reviewedAt: daysAgo(8),
    },
    {
      id: uid(),
      clientId: c2.id,
      name: 'Payroll register - November 2026.xlsx',
      category: 'Payroll records',
      note: 'November payroll register for PAYE and NSSF.',
      size: 262144,
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dataUrl: null,
      uploadedBy: 'Peter Ochieng',
      uploadedByEmail: 'finance@nilemicro.ug',
      uploadedAt: daysAgo(4),
      status: 'Pending review',
      reviewNote: '',
      reviewedBy: '',
      reviewedAt: '',
    },
  ]

  db.activity = [
    {
      id: uid(),
      at: daysAgo(2),
      actor: 'Grace Namusoke',
      role: 'client',
      action: 'Document uploaded',
      detail: 'EFRIS sales report - November 2026.xlsx · Victoria Agro Exports Ltd',
      clientId: c1.id,
    },
    {
      id: uid(),
      at: daysAgo(4),
      actor: 'Peter Ochieng',
      role: 'client',
      action: 'Document uploaded',
      detail: 'Payroll register - November 2026.xlsx · Nile Microfinance Ltd',
      clientId: c2.id,
    },
    {
      id: uid(),
      at: daysAgo(20),
      actor: 'Staff',
      role: 'admin',
      action: 'Filing marked filed',
      detail: 'Victoria Agro Exports Ltd · PAYE · ' + prevLabel,
      clientId: c1.id,
    },
    {
      id: uid(),
      at: daysAgo(40),
      actor: 'Staff',
      role: 'admin',
      action: 'Client onboarded',
      detail: 'Victoria Agro Exports Ltd · engagement ENG-001',
      clientId: c1.id,
    },
  ]

  for (const c of db.clients)
    c.createdAt = daysAgo(
      db.clients.indexOf(c) === 0 ? 40 : db.clients.indexOf(c) === 1 ? 25 : db.clients.indexOf(c) === 2 ? 10 : 60,
    )
  return db
}

let cache = null

// Bring databases created by earlier versions of the demo up to shape.
function migrate(db) {
  if (!Array.isArray(db.payrollRuns)) db.payrollRuns = []
  if (!Array.isArray(db.uploads)) db.uploads = []
  if (!Array.isArray(db.activity)) db.activity = []
  if (!Array.isArray(db.filings)) db.filings = []
  if (!Array.isArray(db.clients)) db.clients = []
  if (!Array.isArray(db.engagements)) db.engagements = []
  for (const c of db.clients) {
    if (!c.email && SEED_CLIENT_EMAILS[c.name]) c.email = SEED_CLIENT_EMAILS[c.name]
  }
  return db
}

export function load() {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? migrate(JSON.parse(raw)) : seed()
  } catch {
    cache = seed()
  }
  persist(cache)
  return cache
}

function persist(db) {
  cache = db
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
    return true
  } catch {
    /* storage unavailable / full · demo keeps running in memory */
    return false
  }
}

export function resetDemo() {
  cache = null
  try {
    localStorage.removeItem(KEY)
  } catch {}
  return load()
}

// --- helpers ---------------------------------------------------------------

export function clientById(id) {
  return load().clients.find((c) => c.id === id)
}

export function engagementById(id) {
  return load().engagements.find((e) => e.id === id)
}

function clientNameOf(db, id) {
  const c = db.clients.find((x) => x.id === id)
  return c ? c.name : 'Client'
}

// Resolve the client record for a signed-in user (admin-created client logins
// carry clientId; seeded demo logins are matched by clientEmail / email).
export function clientForUser(user) {
  if (!user) return null
  const db = load()
  if (user.clientId) {
    const byId = db.clients.find((c) => c.id === user.clientId)
    if (byId) return byId
  }
  const email = (user.clientEmail || user.email || '').toLowerCase()
  if (email) {
    const byEmail = db.clients.find((c) => (c.email || '').toLowerCase() === email)
    if (byEmail) return byEmail
  }
  if (user.companyName) {
    const byName = db.clients.find((c) => c.name.toLowerCase() === user.companyName.toLowerCase())
    if (byName) return byName
  }
  return null
}

// --- audit / activity trail ------------------------------------------------

function logActivity(db, entry) {
  db.activity = [
    {
      id: uid(),
      at: new Date().toISOString(),
      actor: entry.actor || 'System',
      role: entry.role || 'admin',
      action: entry.action || 'Update',
      detail: entry.detail || '',
      clientId: entry.clientId || null,
    },
    ...(db.activity || []),
  ].slice(0, 200)
}

// --- mutations -------------------------------------------------------------

export function onboardClient(payload) {
  const db = load()
  const client = {
    id: uid(),
    name: payload.name,
    tin: payload.tin || '',
    sector: payload.sector || 'Other',
    fyEndMonth: payload.fyEndMonth ?? 5,
    obligations: payload.obligations || [],
    contact: payload.contact || '',
    email: payload.email || '',
    phone: payload.phone || '',
    createdAt: new Date().toISOString(),
  }
  const engagement = buildEngagement(
    db,
    client,
    payload.services || [],
    'Intake',
    new Date().toISOString(),
  )
  db.clients.push(client)
  db.engagements.push(engagement)
  logActivity(db, {
    actor: payload.actor || 'Staff',
    role: 'admin',
    action: 'Client onboarded',
    detail: `${client.name} · engagement ${engagement.code}`,
    clientId: client.id,
  })
  persist(db)
  return { client, engagement }
}

// Lightweight client record without an engagement · used when an admin adds a
// client (with optional portal login) or when a client signs up from the
// public login screen. The admin can add an engagement later via /onboard.
export function registerClientEntity(payload) {
  const db = load()
  const client = {
    id: uid(),
    name: String(payload.name || '').trim(),
    tin: payload.tin || '',
    sector: payload.sector || 'Other',
    fyEndMonth: payload.fyEndMonth ?? 5,
    obligations: payload.obligations || [],
    contact: payload.contact || '',
    email: payload.email || '',
    phone: payload.phone || '',
    createdAt: new Date().toISOString(),
  }
  db.clients.push(client)
  logActivity(db, {
    actor: payload.actor || 'System',
    role: payload.role || 'client',
    action: payload.source === 'signup' ? 'Client signed up' : 'Client added',
    detail: client.name,
    clientId: client.id,
  })
  persist(db)
  return client
}

export function updateClient(id, patch, actor = 'Admin') {
  const db = load()
  const c = db.clients.find((x) => x.id === id)
  if (!c) return null
  Object.assign(c, patch)
  logActivity(db, {
    actor,
    role: 'admin',
    action: 'Client updated',
    detail: `${c.name} · profile updated`,
    clientId: c.id,
  })
  persist(db)
  return c
}

// Remove a client and everything that belongs to them (engagements, filings,
// payroll runs, portal uploads). Linked portal logins are left in place but
// become "unlinked" until an admin links them to another client.
export function deleteClient(id, actor = 'Admin') {
  const db = load()
  const c = db.clients.find((x) => x.id === id)
  if (!c) return false
  db.clients = db.clients.filter((x) => x.id !== id)
  db.engagements = db.engagements.filter((e) => e.clientId !== id)
  db.filings = (db.filings || []).filter((f) => f.clientId !== id)
  db.payrollRuns = (db.payrollRuns || []).filter((r) => r.clientId !== id)
  db.uploads = (db.uploads || []).filter((u) => u.clientId !== id)
  logActivity(db, {
    actor,
    role: 'admin',
    action: 'Client removed',
    detail: `${c.name} · profile, engagements, filings and uploads removed`,
    clientId: null,
  })
  persist(db)
  return true
}

export function updateEngagement(id, patch) {
  const db = load()
  const e = db.engagements.find((x) => x.id === id)
  if (!e) return null
  Object.assign(e, patch, { updatedAt: new Date().toISOString() })
  persist(db)
  return e
}

export function toggleTask(engId, taskId) {
  const db = load()
  const e = db.engagements.find((x) => x.id === engId)
  if (!e) return
  const t = e.tasks.find((x) => x.id === taskId)
  if (t) t.done = !t.done
  persist(db)
}

export function setDocStatus(engId, docId, patch) {
  const db = load()
  const e = db.engagements.find((x) => x.id === engId)
  if (!e) return
  const d = e.docs.find((x) => x.id === docId)
  if (d) Object.assign(d, patch)
  persist(db)
}

// Mark a compliance-calendar item as filed (simple evidence record).
export function markFiled(clientId, obKey, periodLabel, dueISO, actor) {
  const db = load()
  const exists = db.filings.find(
    (f) => f.clientId === clientId && f.obKey === obKey && f.periodLabel === periodLabel,
  )
  if (exists) return
  db.filings.push({
    id: uid(),
    clientId,
    obKey,
    periodLabel,
    dueISO,
    filedAt: new Date().toISOString(),
  })
  logActivity(db, {
    actor: actor || 'Staff',
    role: 'admin',
    action: 'Filing marked filed',
    detail: `${clientNameOf(db, clientId)} · ${obKey} · ${periodLabel}`,
    clientId,
  })
  persist(db)
}

// Submit a full return from the filing desk. The record is written with the
// same clientId + obKey + periodLabel keys the compliance calendar reads, so
// the deadline engine marks that period filed automatically.
export function fileReturn(payload) {
  const db = load()
  const duplicate = db.filings.find(
    (f) =>
      f.clientId === payload.clientId &&
      f.obKey === payload.obKey &&
      f.periodLabel === payload.periodLabel,
  )
  if (duplicate) {
    return {
      ok: false,
      error: 'A return for this client, tax and period is already on record.',
      existing: duplicate,
    }
  }
  const prefix =
    payload.taxKey === 'NSSF' ? 'NSSF' : payload.taxKey === 'CUSTOMS' ? 'CUS' : payload.taxKey === 'STAMP' ? 'SD' : 'URA'
  const reference = `${prefix}-ACK-${new Date().getFullYear()}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`
  const rec = {
    id: uid(),
    kind: 'return',
    clientId: payload.clientId,
    obKey: payload.obKey,
    taxKey: payload.taxKey,
    taxName: payload.taxName,
    periodLabel: payload.periodLabel,
    dueISO: payload.dueISO || '',
    filedAt: new Date().toISOString(),
    amount: Math.round(Number(payload.amount) || 0),
    lines: payload.lines || [],
    note: payload.note || '',
    reference,
    filedBy: payload.filedBy || '',
    filedByRole: payload.filedByRole || '',
    status: 'Acknowledged',
  }
  db.filings.push(rec)
  logActivity(db, {
    actor: payload.filedBy || 'Staff',
    role: payload.filedByRole || 'admin',
    action: 'Return filed',
    detail: `${clientNameOf(db, rec.clientId)} · ${rec.taxName || rec.taxKey} · ${rec.periodLabel} · ${reference}`,
    clientId: rec.clientId,
  })
  persist(db)
  return { ok: true, filing: rec }
}

// --- client uploads --------------------------------------------------------

export const UPLOAD_CATEGORIES = [
  'Sales & EFRIS reports',
  'Purchase invoices',
  'Bank statements',
  'Payroll records',
  'Financial statements',
  'Tax returns & URA notices',
  'TIN / registration documents',
  'Contracts & agreements',
  'Other',
]

export const UPLOAD_LIMIT_BYTES = 1.5 * 1024 * 1024

export function addUpload(payload) {
  const db = load()
  const rec = {
    id: uid(),
    clientId: payload.clientId,
    name: payload.name,
    category: payload.category || 'Other',
    note: payload.note || '',
    size: Math.round(Number(payload.size) || 0),
    mime: payload.mime || '',
    dataUrl: payload.dataUrl || null,
    uploadedBy: payload.uploadedBy || '',
    uploadedByEmail: payload.uploadedByEmail || '',
    uploadedAt: new Date().toISOString(),
    status: 'Pending review',
    reviewNote: '',
    reviewedBy: '',
    reviewedAt: '',
  }
  db.uploads.unshift(rec)
  let saved = persist(db)
  let stripped = false
  if (!saved && rec.dataUrl) {
    // Browser storage is full · keep the record but drop the embedded file.
    rec.dataUrl = null
    rec.stripped = true
    stripped = true
    saved = persist(db)
  }
  if (!saved) {
    db.uploads = db.uploads.filter((u) => u.id !== rec.id)
    persist(db)
    return { ok: false, error: 'Browser storage is full. Remove older uploads or add the client via WhatsApp.' }
  }
  logActivity(db, {
    actor: rec.uploadedBy || 'Client',
    role: 'client',
    action: 'Document uploaded',
    detail: `${rec.name} · ${clientNameOf(db, rec.clientId)}`,
    clientId: rec.clientId,
  })
  persist(db)
  return { ok: true, upload: rec, stripped }
}

export function reviewUpload(id, { status, note, reviewer }) {
  const db = load()
  const rec = db.uploads.find((u) => u.id === id)
  if (!rec) return null
  rec.status = status
  if (note !== undefined) rec.reviewNote = note
  rec.reviewedBy = reviewer || 'Admin'
  rec.reviewedAt = new Date().toISOString()
  logActivity(db, {
    actor: rec.reviewedBy,
    role: 'admin',
    action: status === 'Accepted' ? 'Document accepted' : status === 'Needs attention' ? 'Document queried' : 'Document review updated',
    detail: `${rec.name} · ${clientNameOf(db, rec.clientId)}`,
    clientId: rec.clientId,
  })
  persist(db)
  return rec
}

export function deleteUpload(id, actor = 'Client') {
  const db = load()
  const rec = db.uploads.find((u) => u.id === id)
  if (!rec) return false
  db.uploads = db.uploads.filter((u) => u.id !== id)
  logActivity(db, {
    actor,
    role: 'client',
    action: 'Upload removed',
    detail: `${rec.name} · ${clientNameOf(db, rec.clientId)}`,
    clientId: rec.clientId,
  })
  persist(db)
  return true
}

// --- payroll runs ----------------------------------------------------------

export function upsertPayrollRun(run) {
  const db = load()
  const i = db.payrollRuns.findIndex((r) => r.id === run.id)
  if (i >= 0) db.payrollRuns[i] = run
  else db.payrollRuns.push(run)
  persist(db)
}

export function latestRunFor(clientId) {
  const db = load()
  return (
    db.payrollRuns
      .filter((r) => r.clientId === clientId)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))[0] || null
  )
}

// Lightweight reactive hook: read the db, refresh after any mutation.
// `load()` returns one shared, mutated-in-place object graph, so hand
// components fresh top-level arrays · otherwise useMemo([db.filings]) and
// friends keep stale references after a mutation (e.g. "Mark filed").
export function useDb() {
  const [, force] = useState(0)
  const refresh = useCallback(() => force((n) => n + 1), [])
  const act = useCallback(
    (fn) => {
      fn()
      refresh()
    },
    [refresh],
  )
  const raw = load()
  const db = {
    ...raw,
    clients: [...raw.clients],
    engagements: [...raw.engagements],
    filings: [...raw.filings],
    payrollRuns: [...raw.payrollRuns],
    uploads: [...raw.uploads],
    activity: [...raw.activity],
  }
  return { db, refresh, act }
}
