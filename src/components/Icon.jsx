// Minimal inline stroke-icon set (no external icon library needed).
const P = {
  building: (
    <>
      <rect x="4.5" y="3" width="15" height="18" rx="1.5" />
      <path d="M8.5 7h2M13.5 7h2M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2" />
      <path d="M10 21v-3h4v3" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 2h12v20l-3-2-3 2-3-2-3 2Z" />
      <path d="M9 7h6M9 11h6M9 15h4" />
    </>
  ),
  wallet: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h13v4" />
      <path d="M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z" />
      <circle cx="16.5" cy="13.5" r="1.2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20c0-3 2.4-5 5.5-5s5.5 2 5.5 5" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16.5 14.6c2.4.4 4.5 2.1 4.5 4.4" />
    </>
  ),
  exchange: (
    <>
      <path d="M4 7h13M14 4l3 3-3 3" />
      <path d="M20 17H7M10 14l-3 3 3 3" />
    </>
  ),
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  scale: (
    <>
      <path d="M12 4v16M8 20h8" />
      <path d="M5 7h14" />
      <path d="M7 7l-2.6 6a3.2 3.2 0 0 0 5.2 0Z" />
      <path d="M17 7l-2.6 6a3.2 3.2 0 0 0 5.2 0Z" />
    </>
  ),
  merge: (
    <>
      <circle cx="7" cy="7" r="3" />
      <circle cx="7" cy="17" r="3" />
      <circle cx="17" cy="12" r="3" />
      <path d="M9.7 8.5 14.4 11M9.7 15.5 14.4 13" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.8 3.6 2.8 14.4 0 18M12 3c-2.8 3.6-2.8 14.4 0 18" />
    </>
  ),
  boxes: (
    <>
      <path d="M3 8l9-4.5L21 8l-9 4.5Z" />
      <path d="M3 8v8l9 4.5 9-4.5V8" />
      <path d="M12 12.5V20" />
    </>
  ),
  heart: (
    <path d="M12 20s-7.2-4.6-9.2-9.3A5.2 5.2 0 0 1 12 6.5a5.2 5.2 0 0 1 9.2 4.2C19.2 15.4 12 20 12 20Z" />
  ),
  graduation: (
    <>
      <path d="M3 9.5 12 5l9 4.5L12 14Z" />
      <path d="M7 12v4.2c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8V12" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.5 7h7" />
      <path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </>
  ),
  file: (
    <>
      <path d="M6 2h8l5 5v15H6Z" />
      <path d="M14 2v5h5" />
    </>
  ),
  docCheck: (
    <>
      <path d="M6 2h8l5 5v15H6Z" />
      <path d="M14 2v5h5" />
      <path d="M9 15l2 2 4-4" />
    </>
  ),
  check: <path d="M4 12.5 9.5 18 20 6.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3 2 21h20Z" />
      <path d="M12 10v5M12 18.2h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrowRight: <path d="M4 12h16M13 5l7 7-7 7" />,
  sparkles: (
    <>
      <path d="M11 3l1.6 4.6L17 9.2l-4.4 1.6L11 15.4l-1.6-4.6L5 9.2l4.4-1.6Z" />
      <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" />
    </>
  ),
  shield: <path d="M12 3l8 3v6c0 5-3.5 8.6-8 9.7C7.5 20.6 4 17 4 12V6Z" />,
  folder: (
    <path d="M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  ),
  chevronDown: <path d="M6 9l6 6 6-6" />,
  refresh: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.7" />
      <path d="M20 3v5h-5" />
    </>
  ),
  trash: <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 14h9l1-14" />,
  phone: (
    <path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7.5l9 6 9-6" />
    </>
  ),
  mapPin: (
    <>
      <path d="M12 21c4-4.4 7-8 7-11a7 7 0 1 0-14 0c0 3 3 6.6 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  landmark: (
    <>
      <path d="M3 9.5 12 4l9 5.5" />
      <path d="M5 11v7M9.7 11v7M14.3 11v7M19 11v7" />
      <path d="M3 18.5h18M3 21h18" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M3 12.5h18" />
    </>
  ),
  chat: (
    <path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
  ),
  whatsapp: (
    <>
      <path d="M12 3a9 9 0 0 0-7.9 13.3L3 21l4.7-1.1A9 9 0 1 0 12 3Z" />
      <path d="M8.8 7.5c.9-.4 1.5.4 1.8 1.3.2.7-.1 1-.5 1.4.8 1.6 1.7 2.4 3.2 3 .4-.5.7-.8 1.4-.6 1 .3 1.7.9 1.3 1.8-1.8 3.5-8.9-3.8-7.2-6.9Z" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2.5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-2.4 3.2M6.3 7.8A17 17 0 0 0 2.5 12S6 18 12 18c1.3 0 2.5-.25 3.6-.65" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 8l4 4-4 4" />
      <path d="M19 12H9" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
      <path d="M8 7.5h8M8 11h5" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11" />
      <path d="M7.5 11 12 15.5 16.5 11" />
      <path d="M5 20h14" />
    </>
  ),
  server: (
    <>
      <rect x="3.5" y="4" width="17" height="7" rx="2" />
      <rect x="3.5" y="13" width="17" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01M11 7.5h5M11 16.5h5" />
    </>
  ),
  history: (
    <>
      <path d="M4 12a8 8 0 1 0 2.5-5.8" />
      <path d="M4 4v4.5h4.5" />
      <path d="M12 8v4.5l3 1.5" />
    </>
  ),
  inbox: (
    <>
      <path d="M4 13 6.5 5h11L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5Z" />
      <path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="M13.5 7.5 16.5 10.5" />
    </>
  ),
  stamp: (
    <>
      <path d="M8.5 4h7l-1 5.5c-.3 1.5.4 2.7 1.7 3.5 1.2.8 1.8 1.8 1.8 3v1H6v-1c0-1.2.6-2.2 1.8-3 1.3-.8 2-2 1.7-3.5Z" />
      <path d="M5 20h14" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  ship: (
    <>
      <path d="M3 15l2.2-3.4a1 1 0 0 1 .9-.5H18a1 1 0 0 1 .9.5L21 15l-3 4H6Z" />
      <path d="M7 11.5V6h7v5.5M14 8.5h3.5V12" />
      <path d="M2.5 21c1.6-1 3.2-1 4.8 0s3.2 1 4.8 0 3.2-1 4.8 0 3.2 1 4.8 0" />
    </>
  ),
  store: (
    <>
      <path d="M4 10v10h16V10" />
      <path d="M3 10l1.6-5a1 1 0 0 1 .9-.7h13a1 1 0 0 1 .9.7L21 10a3 3 0 0 1-5 1.7A3 3 0 0 1 12 13.7 3 3 0 0 1 8 11.7 3 3 0 0 1 3 10Z" />
      <path d="M9.5 20v-5h5v5" />
    </>
  ),
  package: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9M8 5.2l8 4.6" />
    </>
  ),
  gamepad: (
    <>
      <path d="M7 8h10a4.5 4.5 0 0 1 4.4 3.6l.7 3.6a2.6 2.6 0 0 1-4.6 2.1L15.8 16H8.2l-1.7 1.3a2.6 2.6 0 0 1-4.6-2.1l.7-3.6A4.5 4.5 0 0 1 7 8Z" />
      <path d="M8 11v3M6.5 12.5h3M15.5 11.5h.01M17.5 13.5h.01" />
    </>
  ),
  smartphone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 5.5h3M11 18.5h2" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5Z" />
    </>
  ),
  play: <path d="M8 5.5v13l10.5-6.5Z" />,
  list: (
    <>
      <path d="M8 6h12M8 12h12M8 18h12" />
      <path d="M4 6h.01M4 12h.01M4 18h.01" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5Z" />
      <path d="M14 6v2M14 11v2M14 16v2" />
    </>
  ),
}

export default function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {P[name] || P.file}
    </svg>
  )
}
