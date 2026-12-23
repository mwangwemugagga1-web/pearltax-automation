import Icon from './Icon.jsx'
import { appShareUrl, whatsappShareHref } from '../lib/share.js'

// Opens WhatsApp with a ready message containing the PearlTax Automation
// link. Hidden when the app is opened from a local file (double-clicked
// dist/index.html or inside the APK) because a file path cannot be shared.
export default function ShareWhatsApp({ className = '', label = 'Share on WhatsApp' }) {
  const url = appShareUrl()
  if (!url) return null
  return (
    <a
      href={whatsappShareHref(url)}
      target="_blank"
      rel="noreferrer"
      className={className}
      title={`Share ${url} on WhatsApp`}
    >
      <Icon name="whatsapp" className="h-4 w-4" />
      {label}
    </a>
  )
}
