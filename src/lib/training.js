import { useCallback, useEffect, useState } from 'react'
import { sessionById } from '../data/training.js'
import { isValidUgPhone, normalizePhone } from './auth.js'

// ---------------------------------------------------------------------------
// Training bookings, persisted in this browser (demo backend).
// Key: pearltax-training-v1
// ---------------------------------------------------------------------------

const KEY = 'pearltax-training-v1'
const EVT = 'pearltax-training-changed'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function readAll() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // storage unavailable: the demo keeps working in memory for this session
  }
  try {
    window.dispatchEvent(new Event(EVT))
  } catch {
    // ignore
  }
}

export function listBookings() {
  return readAll().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
}

function newRef() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const arr = new Uint32Array(6)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr)
  else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 1e9)
  let code = ''
  for (let i = 0; i < 6; i++) code += alphabet[arr[i] % alphabet.length]
  return 'PTR-' + new Date().getFullYear() + '-' + code
}

export function validateBooking({ name, email, phone, sessionId }) {
  const errors = {}
  if (String(name || '').trim().length < 2) errors.name = 'Enter your full name.'
  if (!EMAIL_RE.test(String(email || '').trim().toLowerCase())) {
    errors.email = 'Enter a valid email address.'
  }
  const cleanPhone = normalizePhone(phone)
  if (!cleanPhone) errors.phone = 'Enter your phone number.'
  else if (!isValidUgPhone(cleanPhone)) errors.phone = 'Enter a valid Ugandan mobile number, e.g. 0708 531 725.'
  if (!sessionId || !sessionById(sessionId)) errors.sessionId = 'Choose a training session first.'
  return errors
}

export function bookSession(payload) {
  const session = sessionById(payload.sessionId)
  const errors = validateBooking(payload)
  if (!session) errors.sessionId = 'That training session no longer exists.'
  const email = String(payload.email || '').trim().toLowerCase()
  if (!errors.email && session) {
    const existing = readAll().find(
      (b) => b.sessionId === session.id && String(b.email || '').toLowerCase() === email,
    )
    if (existing) {
      errors.form = `You already have a seat booked for this session (reference ${existing.ref}). Scroll down to My bookings to see it.`
    }
  }
  if (Object.keys(errors).length) return { ok: false, errors }

  const fee = Number(session.feeUGX) || 0
  const booking = {
    id: Math.random().toString(36).slice(2, 10),
    ref: newRef(),
    sessionId: session.id,
    sessionTitle: session.title,
    dateISO: session.dateISO,
    time: session.time,
    mode: session.mode,
    venue: session.venue,
    feeUGX: fee,
    name: String(payload.name || '').trim(),
    email,
    phone: normalizePhone(payload.phone),
    company: String(payload.company || '').trim(),
    notes: String(payload.notes || '').trim(),
    status: fee > 0 ? 'Seat reserved' : 'Confirmed',
    source: payload.source || 'website',
    createdAt: new Date().toISOString(),
  }
  writeAll([booking, ...readAll()])
  return { ok: true, booking }
}

export function cancelBooking(id) {
  const before = readAll()
  const next = before.filter((b) => b.id !== id)
  if (next.length === before.length) return false
  writeAll(next)
  return true
}

export function useBookings() {
  const [bookings, setBookings] = useState(listBookings)
  useEffect(() => {
    const onChange = () => setBookings(listBookings())
    window.addEventListener(EVT, onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener(EVT, onChange)
      window.removeEventListener('storage', onChange)
    }
  }, [])
  const refresh = useCallback(() => setBookings(listBookings()), [])
  return { bookings, refresh }
}

export function bookingsForEmail(email) {
  const clean = String(email || '').trim().toLowerCase()
  if (!clean) return []
  return listBookings().filter((b) => String(b.email || '').toLowerCase() === clean)
}
