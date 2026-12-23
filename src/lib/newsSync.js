import { useSyncExternalStore } from 'react'
import { NEWS_FEED } from '../data/bigFourNews.js'

// ---------------------------------------------------------------------------
// Big Four newsroom state + automatic update engine (demo).
//
//  * Released items live in localStorage under `pearltax-bigfour-news-v1`.
//  * An automatic loop checks the bundled demo feed on a schedule, and once
//    shortly after boot. Items marked releaseAfterBoot are held back in the
//    seed so a first-time visitor sees the "new item applied" flow.
//  * This is a self-contained demo newsroom. It does not scrape or republish
//    the firms' websites; every bundled item is clearly labelled illustrative
//    and links to the firm's official site. In production a server-side job
//    would ingest licensed feeds or official publications instead.
// ---------------------------------------------------------------------------

const KEY = 'pearltax-bigfour-news-v1'
const MIN = 60000
const HOUR = 3600000
const DAY = 86400000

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

function newLog(trigger, status, applied, message, extra = {}) {
  return {
    id: 'nlog_' + Math.random().toString(36).slice(2, 10),
    at: new Date().toISOString(),
    trigger,
    status,
    applied,
    message,
    ...extra,
  }
}

function sortItems(list) {
  return [...list].sort((a, b) => String(b.dateISO || '').localeCompare(String(a.dateISO || '')))
}

function seedState() {
  const now = Date.now()
  const released = NEWS_FEED.filter((i) => !i.releaseAfterBoot)
  const items = released.map((i, idx) => ({
    ...i,
    appliedAt: new Date(now - (idx + 1) * 5 * HOUR).toISOString(),
    source: 'bundled demo feed',
  }))
  const checkedAt = new Date(now - 2 * HOUR).toISOString()
  return {
    autoSync: true,
    intervalMin: 30,
    lastCheckedAt: checkedAt,
    lastSyncAt: checkedAt,
    lastSource: 'bundled demo feed',
    appliedIds: released.map((i) => i.id),
    items: sortItems(items),
    syncLog: [
      newLog(
        'auto',
        'up-to-date',
        0,
        'Checked the bundled Big Four demo feed. No new items at the last check.',
        { at: checkedAt },
      ),
    ],
  }
}

function readState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.appliedIds)) return null
    return {
      autoSync: parsed.autoSync !== false,
      intervalMin: Number(parsed.intervalMin) || 30,
      lastCheckedAt: parsed.lastCheckedAt || new Date().toISOString(),
      lastSyncAt: parsed.lastSyncAt || parsed.lastCheckedAt || new Date().toISOString(),
      lastSource: parsed.lastSource || 'bundled demo feed',
      appliedIds: parsed.appliedIds,
      items: sortItems(parsed.items),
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
    // storage unavailable: keep working in memory for this session
  }
}

export function loadNewsState() {
  if (cache) return cache
  const existing = readState()
  cache = existing || seedState()
  if (!existing) writeState(cache)
  return cache
}

export function resetNewsFeed() {
  cache = null
  inflight = null
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
  bump()
}

async function runSync(trigger) {
  // A short pause makes the check feel real and lets the UI show "checking".
  if (trigger === 'manual') await new Promise((resolve) => setTimeout(resolve, 450))

  const state = loadNewsState()
  const now = Date.now()
  const appliedNow = []
  const appliedAt = new Date().toISOString()

  for (const u of NEWS_FEED) {
    if (state.appliedIds.includes(u.id)) continue
    if (!u.releaseAfterBoot) {
      const published = u.dateISO ? new Date(u.dateISO).getTime() : 0
      if (Number.isFinite(published) && published > now + 60000) continue
    }
    state.appliedIds.push(u.id)
    appliedNow.push({
      ...u,
      ...(trigger === 'manual' ? { source: 'manual refresh' } : { source: 'auto check' }),
      appliedAt,
    })
  }

  if (appliedNow.length > 0) {
    state.items = sortItems([...appliedNow, ...state.items])
    state.lastSyncAt = appliedAt
  }
  state.lastCheckedAt = appliedAt
  state.lastSource = 'bundled demo feed'

  const message =
    appliedNow.length > 0
      ? `Applied ${appliedNow.length} new Big Four demo item${appliedNow.length === 1 ? '' : 's'} from the bundled feed.`
      : 'Checked the Big Four demo feed. You are up to date.'

  state.syncLog = [
    newLog(trigger, appliedNow.length > 0 ? 'updated' : 'up-to-date', appliedNow.length, message, {
      source: 'bundled demo feed',
    }),
    ...state.syncLog,
  ].slice(0, 24)

  writeState(state)
  bump()
  return {
    ok: true,
    at: appliedAt,
    applied: appliedNow.length,
    items: appliedNow,
    message,
  }
}

export function syncNews(trigger = 'manual') {
  if (inflight) return inflight
  inflight = runSync(trigger).finally(() => {
    inflight = null
  })
  return inflight
}

export function isNewsDueForCheck(state = loadNewsState()) {
  if (!state.autoSync) return false
  const last = new Date(state.lastCheckedAt).getTime() || 0
  return Date.now() - last >= state.intervalMin * MIN
}

export function maybeAutoSyncNews() {
  const state = loadNewsState()
  if (!isNewsDueForCheck(state)) return null
  return syncNews('auto')
}

export function startNewsAutoSync() {
  if (started || typeof window === 'undefined') return
  started = true
  // First check shortly after boot: releases any items waiting in the feed and
  // shows the auto-update status change on the home page and /news.
  setTimeout(() => {
    const state = loadNewsState()
    if (state.autoSync) syncNews('auto')
  }, 1700)
  setInterval(() => {
    maybeAutoSyncNews()
  }, 20000)
}

export function setNewsPrefs(patch) {
  const state = loadNewsState()
  const next = {
    ...state,
    ...(patch.autoSync !== undefined ? { autoSync: !!patch.autoSync } : {}),
    ...(patch.intervalMin !== undefined
      ? { intervalMin: Math.max(5, Number(patch.intervalMin) || 30) }
      : {}),
  }
  writeState(next)
  bump()
  return next
}

export function newsNextCheckAt(state = loadNewsState()) {
  return new Date(new Date(state.lastCheckedAt).getTime() + state.intervalMin * MIN)
}

export function newsTimeAgo(iso) {
  if (!iso) return 'just now'
  const diff = Date.now() - new Date(iso).getTime()
  if (!Number.isFinite(diff)) return 'just now'
  if (diff < 45000) return 'just now'
  const mins = Math.round(diff / MIN)
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`
  const hrs = Math.round(diff / HOUR)
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`
  const days = Math.round(diff / DAY)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

export function newsTimeUntil(date) {
  const diff = new Date(date).getTime() - Date.now()
  if (!Number.isFinite(diff)) return 'soon'
  if (diff <= 0) return 'due now'
  const mins = Math.ceil(diff / MIN)
  if (mins < 60) return `in ${mins} min${mins === 1 ? '' : 's'}`
  const hrs = Math.round(mins / 60)
  return `in ${hrs} hr${hrs === 1 ? '' : 's'}`
}

export function newsIntervalLabel(min) {
  if (min < 60) return `every ${min} min`
  if (min === 60) return 'every hour'
  const hrs = Math.round(min / 60)
  return `every ${hrs} hours`
}

export function useNewsState() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  )
  return loadNewsState()
}
