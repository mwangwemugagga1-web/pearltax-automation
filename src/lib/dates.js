export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export function ugx(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n)) || !Number.isFinite(Number(n))) {
    return 'Not set'
  }
  return 'UGX ' + Math.round(Number(n)).toLocaleString('en-US')
}

export function num(n) {
  if (!Number.isFinite(Number(n))) return 'Not set'
  return Math.round(Number(n)).toLocaleString('en-US')
}

export function fmtDate(iso) {
  if (!iso) return 'Not set'
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function monthLabel(year, monthIndex) {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  })
}

export function daysUntil(iso) {
  const t = new Date(iso + 'T00:00:00')
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.round((t - now) / 86400000)
}

export function filingStatus(dueISO, filed) {
  if (filed) return 'filed'
  const d = daysUntil(dueISO)
  if (d < 0) return 'overdue'
  if (d <= 7) return 'due-soon'
  return 'upcoming'
}

export const FILING_TONES = { filed: 'emerald', overdue: 'rose', 'due-soon': 'amber', upcoming: 'sky' }
export const FILING_LABELS = { filed: 'Filed', overdue: 'Overdue', 'due-soon': 'Due soon', upcoming: 'Upcoming' }

export const ENG_STATUSES = ['Intake', 'In Progress', 'Under Review', 'Filed', 'Closed']
export const ENG_TONES = {
  Intake: 'sky',
  'In Progress': 'amber',
  'Under Review': 'violet',
  Filed: 'emerald',
  Closed: 'slate',
}
