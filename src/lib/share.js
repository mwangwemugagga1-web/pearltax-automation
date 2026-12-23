// Share helpers for the branded PearlTax Automation address.
// The shared link keeps the agency name in its path:
//   http://localhost:4173/pearltax-automation/
// A copy of the built index.html also sits in dist/pearltax-automation/,
// so the branded path works on any static host that serves the dist folder.
export const SHARE_BRAND = 'PearlTax Automation'
export const BRAND_SLUG = 'pearltax-automation'

// Build the link people should receive: origin + path ending in
// /pearltax-automation/ (index.html, hash routes and query strings dropped).
export function appShareUrl(rawHref) {
  const href =
    rawHref || (typeof window !== 'undefined' ? window.location.href : '')
  if (!href) return ''
  let u
  try {
    u = new URL(href)
  } catch {
    return ''
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return ''
  const clean = u.pathname.replace(/index\.html?$/i, '').replace(/\/{2,}/g, '/')
  const branded = new RegExp(`(^|/)${BRAND_SLUG}/?$`, 'i')
  if (branded.test(clean)) {
    return `${u.origin}/${clean.replace(/^\/+/, '').replace(/\/?$/, '/')}`
  }
  const dir = clean.endsWith('/') ? clean : clean.replace(/[^/]*$/, '')
  const base = dir.endsWith('/') ? dir : `${dir}/`
  return `${u.origin}${base}${BRAND_SLUG}/`
}

export function shareMessage(url) {
  return `${SHARE_BRAND} · Uganda's Automated Tax Agency. Company registration, EFRIS setup, customs clearing, tax filing and training in one place. ${url}`
}

// Official WhatsApp click-to-chat share link. On phones it opens the WhatsApp
// chooser; on desktops it opens WhatsApp Web or the desktop app.
export function whatsappShareHref(url = appShareUrl()) {
  if (!url) return ''
  return `https://wa.me/?text=${encodeURIComponent(shareMessage(url))}`
}
