import { useSyncExternalStore } from 'react'
import { LAW_FEED, SEED_APPLIED_IDS, TAX_LAWS } from '../data/taxLaws.js'

// ---------------------------------------------------------------------------
// Law library state + "automatic update" engine (demo).
//
//  • The library lives in localStorage (`pearltax-laws-v1`).
//  • An auto-sync loop wakes up periodically. When the interval has elapsed it
//    checks the feed: an optional remote JSON feed (feedUrl) if configured by
//    an admin, plus the bundled PearlTax law feed (LAW_FEED). New items are
//    merged into the library · Acts get a new version/revision note and the
//    update appears in the changelog and the sync log.
//  • Everything here is client-side demonstration logic. In production the
//    sync would call a server-side ingestion job that watches the Uganda
//    Gazette / URA publications and signs the updates.
// ---------------------------------------------------------------------------

const KEY = 'pearltax-laws-v1'
const DAY = 86400000
const HOUR = 3600000

let cache = null
let version = 0
let started = false
let inflight = null
const listeners = new Set()

function bump() {
  version += 1
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function mkLog(trigger, status, applied, message, extra = {}) {
  return {
    id: 'log_' + Math.random().toString(36).slice(2, 10),
    at: new Date().toISOString(),
    trigger,
    status,
    applied,
    message,
    ...extra,
  }
}

function seedState() {
  const now = Date.now()
  const first = LAW_FEED[0]
  const firstAppliedAt = new Date(now - 6 * DAY).toISOString()
  return {
    autoSync: true,
    intervalMin: 60,
    feedUrl: '',
    lastCheckedAt: new Date(now - 2 * DAY).toISOString(),
    lastSyncAt: new Date(now - 2 * DAY).toISOString(),
    lastSource: 'bundled feed',
    appliedIds: [...SEED_APPLIED_IDS],
    acts: TAX_LAWS.map((a) => ({ ...a })),
    updates: [{ ...first, appliedAt: firstAppliedAt, source: 'bundled feed' }],
    syncLog: [
      mkLog(
        'auto',
        'up-to-date',
        0,
        'Checked the PearlTax law feed · library already current at the last release.',
        { at: new Date(now - 2 * DAY).toISOString() },
      ),
    ],
  }
}

function readState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.acts) || parsed.acts.length === 0) return null
    return {
      autoSync: parsed.autoSync !== false,
      intervalMin: Number(parsed.intervalMin) || 60,
      feedUrl: typeof parsed.feedUrl === 'string' ? parsed.feedUrl : '',
      lastCheckedAt: parsed.lastCheckedAt || new Date().toISOString(),
      lastSyncAt: parsed.lastSyncAt || parsed.lastCheckedAt || new Date().toISOString(),
      lastSource: parsed.lastSource || 'bundled feed',
      appliedIds: Array.isArray(parsed.appliedIds) ? parsed.appliedIds : [],
      acts: parsed.acts,
      updates: Array.isArray(parsed.updates) ? parsed.updates : [],
      syncLog: Array.isArray(parsed.syncLog) ? parsed.syncLog : [],
    }
  } catch {
    return null
  }
}

function writeState(state) {
  cache = state
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable · the library keeps working in memory */
  }
}

export function loadLawState() {
  if (cache) return cache
  cache = readState() || seedState()
  if (!readState()) writeState(cache)
  return cache
}

export function resetLawLibrary() {
  cache = null
  inflight = null
  try {
    localStorage.removeItem(KEY)
  } catch {}
  bump()
}

// --- sync -------------------------------------------------------------------

function isValidFeedUpdate(u) {
  return (
    u &&
    typeof u.id === 'string' &&
    typeof u.title === 'string' &&
    Array.isArray(u.changes)
  )
}

async function fetchRemoteFeed(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 3000)
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const json = await res.json()
    if (!json || !Array.isArray(json.updates)) throw new Error('unexpected feed format')
    return json.updates.filter(isValidFeedUpdate).map((u) => ({ ...u, source: 'remote feed' }))
  } finally {
    clearTimeout(timer)
  }
}

async function runSync(trigger) {
  const state = loadLawState()
  const now = Date.now()
  let remoteUpdates = []
  let remoteError = ''
  let source = 'bundled feed'

  if (/^https?:\/\//i.test(state.feedUrl || '')) {
    try {
      remoteUpdates = await fetchRemoteFeed(state.feedUrl)
      source = 'remote feed + bundled feed'
    } catch (e) {
      remoteError = e && e.message ? e.message : 'unreachable'
    }
  }

  // Merge candidates, de-duplicated by id (remote wins on conflicting ids).
  const byId = new Map()
  for (const u of LAW_FEED) byId.set(u.id, { ...u, source: 'bundled feed' })
  for (const u of remoteUpdates) byId.set(u.id, u)

  const fresh = [...byId.values()].filter((u) => {
    if (state.appliedIds.includes(u.id)) return false
    const pub = u.publishedAt ? new Date(u.publishedAt).getTime() : 0
    return !Number.isFinite(pub) || pub <= now + 60000
  })

  // Re-read in case prefs changed while the remote fetch was running.
  const latest = loadLawState()
  const acts = latest.acts.map((a) => ({ ...a }))
  const appliedNow = []
  const appliedAt = new Date().toISOString()

  for (const u of fresh) {
    if (latest.appliedIds.includes(u.id)) continue
    latest.appliedIds.push(u.id)
    appliedNow.push({ ...u, appliedAt })
    for (const c of u.changes || []) {
      const act = acts.find((a) => a.id === c.actId)
      if (!act) continue
      if (c.version) act.version = c.version
      act.lastRevisionNote = c.note || ''
      act.revisedAt = appliedAt
    }
  }

  latest.acts = acts
  if (appliedNow.length > 0) {
    latest.updates = [...appliedNow.slice().reverse(), ...latest.updates].slice(0, 50)
  }
  latest.lastCheckedAt = new Date().toISOString()
  latest.lastSource = source
  if (appliedNow.length > 0) latest.lastSyncAt = latest.lastCheckedAt

  const message =
    appliedNow.length > 0
      ? `Applied ${appliedNow.length} update${appliedNow.length === 1 ? '' : 's'} from the ${source}.`
      : 'Checked the law feed · library is up to date.'
  const warning = remoteError
    ? `Remote feed unavailable (${remoteError}) · used the bundled PearlTax feed.`
    : ''

  latest.syncLog = [
    mkLog(trigger, appliedNow.length > 0 ? 'updated' : 'up-to-date', appliedNow.length, message, {
      source,
      warning,
    }),
    ...latest.syncLog,
  ].slice(0, 30)

  writeState(latest)
  bump()
  return {
    ok: true,
    at: latest.lastCheckedAt,
    applied: appliedNow.length,
    updates: appliedNow,
    source,
    remoteError,
    message: warning ? `${message} ${warning}` : message,
  }
}

export function syncLaws(trigger = 'manual') {
  if (inflight) return inflight
  inflight = runSync(trigger).finally(() => {
    inflight = null
  })
  return inflight
}

export function maybeAutoSync() {
  const state = loadLawState()
  if (!state.autoSync) return null
  const last = new Date(state.lastCheckedAt).getTime() || 0
  if (Date.now() - last < state.intervalMin * 60000) return null
  return syncLaws('auto')
}

export function startLawAutoSync() {
  if (started || typeof window === 'undefined') return
  started = true
  // First check shortly after boot so the UI can show the "checking → updated" flow.
  setTimeout(() => {
    maybeAutoSync()
  }, 1100)
  setInterval(() => {
    maybeAutoSync()
  }, 15000)
}

export function setLawPrefs(patch) {
  const state = loadLawState()
  const next = {
    ...state,
    ...(patch.autoSync !== undefined ? { autoSync: !!patch.autoSync } : {}),
    ...(patch.intervalMin !== undefined ? { intervalMin: Number(patch.intervalMin) || 60 } : {}),
    ...(patch.feedUrl !== undefined ? { feedUrl: String(patch.feedUrl || '').trim() } : {}),
  }
  writeState(next)
  bump()
  return next
}

function monthYearNow() {
  return new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
}

export function publishLawUpdate({ title, summary, actIds = [], note = '', version, severity = 'major' }) {
  const cleanTitle = String(title || '').trim()
  const cleanSummary = String(summary || '').trim()
  if (cleanTitle.length < 5) return { ok: false, error: 'Give the update a clear title (at least 5 characters).' }
  if (!Array.isArray(actIds) || actIds.length === 0) return { ok: false, error: 'Select at least one Act affected.' }
  if (!cleanSummary) return { ok: false, error: 'Add a short summary of what changed.' }

  const state = loadLawState()
  const nowISO = new Date().toISOString()
  const id = 'adm-' + Math.random().toString(36).slice(2, 10)
  const ver = String(version || '').trim() || `Rev. ${monthYearNow()}`
  const update = {
    id,
    publishedAt: nowISO,
    appliedAt: nowISO,
    severity,
    title: cleanTitle,
    summary: cleanSummary,
    actIds,
    source: 'admin',
    changes: actIds.map((actId) => ({ actId, version: ver, note: note || cleanSummary })),
  }
  state.appliedIds.push(id)
  state.updates = [update, ...state.updates].slice(0, 50)
  state.acts = state.acts.map((a) =>
    actIds.includes(a.id) ? { ...a, version: ver, lastRevisionNote: note || cleanSummary, revisedAt: nowISO } : a,
  )
  state.lastCheckedAt = nowISO
  state.lastSyncAt = nowISO
  state.syncLog = [
    mkLog('admin', 'published', 1, `Published: ${cleanTitle}`, { source: 'admin console' }),
    ...state.syncLog,
  ].slice(0, 30)
  writeState(state)
  bump()
  return { ok: true, update }
}

// --- hooks & helpers ---------------------------------------------------------

export function useLawState() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return loadLawState()
}

export function nextCheckAt(state) {
  return new Date(new Date(state.lastCheckedAt).getTime() + state.intervalMin * 60000)
}

export function isDueForCheck(state) {
  return state.autoSync && Date.now() >= nextCheckAt(state).getTime()
}

export function timeAgo(iso) {
  if (!iso) return 'just now'
  const diff = Date.now() - new Date(iso).getTime()
  if (!Number.isFinite(diff)) return 'just now'
  if (diff < 45000) return 'just now'
  const mins = Math.round(diff / 60000)
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`
  const hrs = Math.round(diff / HOUR)
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`
  const days = Math.round(diff / DAY)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

export function timeUntil(date) {
  const diff = new Date(date).getTime() - Date.now()
  if (!Number.isFinite(diff)) return 'soon'
  if (diff <= 0) return 'due now'
  const mins = Math.ceil(diff / 60000)
  if (mins < 60) return `in ${mins} min${mins === 1 ? '' : 's'}`
  const hrs = Math.round(diff / 60000 / 60)
  return `in ${hrs} hr${hrs === 1 ? '' : 's'}`
}

export function intervalLabel(min) {
  if (min < 60) return `every ${min} min`
  if (min === 60) return 'every hour'
  if (min % 60 === 0) return `every ${min / 60} hours`
  return `every ${min} min`
}
