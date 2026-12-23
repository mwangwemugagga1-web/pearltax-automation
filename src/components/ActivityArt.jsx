import { useId } from 'react'

// ---------------------------------------------------------------------------
// Hand-drawn vector scenes used as the "picture" for each activity.
// They are inline SVG, so they stay sharp at any size, work offline and add
// no network requests. One scene per activity key.
// ---------------------------------------------------------------------------

const C = {
  pine950: '#072318',
  pine900: '#0f3a2a',
  pine800: '#124732',
  pine700: '#175a3d',
  pine600: '#1e704b',
  pine500: '#2f8c5e',
  pine300: '#8bc8a3',
  pine100: '#dcefe2',
  gold: '#eab42b',
  gold300: '#efc653',
  gold100: '#faefc8',
  gold700: '#955812',
  cream: '#faf7f0',
  ink: '#10231b',
  terra: '#d96c4f',
  terraDark: '#b54f36',
  sky: '#9ed4e6',
  sea: '#1f5f6b',
  red: '#c8102e',
  skin1: '#7a4a2c',
  skin2: '#5f3a22',
  skin3: '#8a5634',
  hair: '#1b1410',
}

const LABELS = {
  hero: 'Illustration of Ugandan business owners in front of the Kampala skyline',
  company: 'Illustration of a certificate of incorporation, company stamp and company building',
  businessName: 'Illustration of a registered neighbourhood shop with the shopkeeper at the door',
  efris: 'Illustration of a point of sale terminal, barcode scanner and receipt printer',
  customs: 'Illustration of a container ship being loaded by a crane at the port',
  training: 'Illustration of a tax trainer teaching a small class of finance professionals',
  taxlaw: 'Illustration of an open law book with the scales of justice',
  payroll: 'Illustration of a payslip, calculator and coins',
}

function Stars({ points, color = C.gold300 }) {
  return (
    <g fill={color}>
      {points.map(([x, y, s], i) => (
        <path
          key={i}
          d={`M${x} ${y - s}l${s * 0.28} ${s * 0.72} ${s * 0.72} ${s * 0.28}-${s * 0.72} ${s * 0.28}-${s * 0.28} ${s * 0.72}-${s * 0.28}-${s * 0.72}-${s * 0.72}-${s * 0.28} ${s * 0.72}-${s * 0.28}Z`}
          opacity={0.9}
        />
      ))}
    </g>
  )
}

// ---------------------------------------------------------------- company
function Company({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdf8ec" />
          <stop offset="1" stopColor="#f1e2c2" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <circle cx="332" cy="52" r="58" fill={C.gold100} />
      <circle cx="64" cy="214" r="72" fill={C.pine100} opacity="0.7" />

      {/* building */}
      <g>
        <path d="M266 74 L326 36 L386 74 Z" fill="#e6d2a8" />
        <rect x="270" y="76" width="112" height="6" rx="2" fill={C.gold} />
        <rect x="276" y="84" width="100" height="126" fill="#f8efd9" />
        {[286, 307, 328, 349].map((x) => (
          <g key={x}>
            <rect x={x} y="92" width="10" height="104" rx="3" fill="#e9d9b8" />
            <rect x={x - 3} y="90" width="16" height="5" rx="2" fill={C.gold} />
            <rect x={x - 3} y="193" width="16" height="5" rx="2" fill={C.gold} />
          </g>
        ))}
        <rect x="262" y="206" width="128" height="9" rx="3" fill="#dcc69c" />
        <rect x="254" y="216" width="144" height="10" rx="4" fill="#cdb487" />
        <circle cx="326" cy="66" r="5" fill={C.gold} />
      </g>

      {/* certificate */}
      <g transform="rotate(-5 134 136)">
        <rect x="74" y="46" width="122" height="172" rx="9" fill="#ffffff" stroke="#e7dcc6" strokeWidth="2" />
        <path d="M74 55a9 9 0 0 1 9-9h104a9 9 0 0 1 9 9v25H74Z" fill={C.pine700} />
        <rect x="88" y="62" width="54" height="6" rx="3" fill={C.gold300} />
        <rect x="88" y="92" width="80" height="6" rx="3" fill="#c8d3cb" />
        <rect x="88" y="105" width="62" height="6" rx="3" fill="#d8e0da" />
        <rect x="88" y="118" width="74" height="6" rx="3" fill="#d8e0da" />
        <rect x="88" y="131" width="48" height="6" rx="3" fill="#d8e0da" />
        {/* seal */}
        <path d="M128 176 l-8 28 12-6 8 12 8-24Z" fill={C.terra} />
        <circle cx="136" cy="166" r="21" fill={C.gold} />
        <circle cx="136" cy="166" r="14" fill="none" stroke="#fff7dd" strokeWidth="2.5" strokeDasharray="3 3" />
        <path d="M129 166l5 5 9-10" fill="none" stroke="#fff7dd" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="88" y="196" width="42" height="5" rx="2.5" fill="#b9c6bd" />
      </g>

      {/* stamp */}
      <g transform="rotate(8 212 150)">
        <rect x="203" y="112" width="18" height="44" rx="8" fill="#b97c2d" />
        <ellipse cx="212" cy="110" rx="13" ry="8" fill={C.gold300} />
        <rect x="196" y="152" width="32" height="14" rx="4" fill={C.pine800} />
        <rect x="184" y="164" width="56" height="14" rx="5" fill={C.ink} />
        <rect x="184" y="164" width="56" height="5" rx="2.5" fill={C.gold} />
      </g>
      <Stars points={[[58, 52, 8], [242, 42, 6], [366, 126, 5]]} color={C.gold} />
    </>
  )
}

// ------------------------------------------------------------ business name
function BusinessName({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3f2ea" />
          <stop offset="1" stopColor="#fbf4e4" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <circle cx="330" cy="48" r="34" fill={C.gold100} />
      <path d="M0 214h400v46H0Z" fill="#d7c6a3" />
      <path d="M0 228h400v32H0Z" fill="#c9b58e" />

      {/* sign */}
      <rect x="128" y="22" width="144" height="34" rx="10" fill={C.pine800} />
      <rect x="128" y="22" width="144" height="34" rx="10" fill="none" stroke={C.gold} strokeWidth="2.5" />
      <circle cx="150" cy="39" r="8" fill={C.gold} />
      <rect x="166" y="33" width="72" height="5" rx="2.5" fill="#f6edd8" />
      <rect x="166" y="42" width="46" height="4" rx="2" fill={C.pine300} />

      {/* awning */}
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const w = 52
          const x = 50 + i * w
          return (
            <g key={i}>
              <path d={`M${x} 64 h${w} l8 34 h-${w + 8}Z`} fill={i % 2 ? '#fbf1d8' : C.gold} />
              <circle cx={x + w / 2} cy="98" r={w / 2} fill={i % 2 ? '#fbf1d8' : C.gold} />
              <circle cx={x + w / 2} cy="98" r={w / 2} fill="none" stroke="#fff" strokeOpacity="0.25" />
            </g>
          )
        })}
        <rect x="46" y="60" width="320" height="8" rx="4" fill={C.pine800} />
      </g>

      {/* shop body */}
      <rect x="64" y="98" width="272" height="122" fill="#fff9ec" />
      <rect x="64" y="98" width="272" height="122" fill="none" stroke="#e8d8b8" strokeWidth="2" />
      <rect x="60" y="218" width="280" height="8" rx="3" fill="#b9a37c" />
      <rect x="64" y="108" width="272" height="10" fill={C.pine700} opacity="0.08" />

      {/* window */}
      <rect x="84" y="116" width="104" height="78" rx="7" fill="#c9e5ef" />
      <rect x="84" y="116" width="104" height="78" rx="7" fill="none" stroke={C.pine800} strokeWidth="5" />
      <line x1="136" y1="118" x2="136" y2="192" stroke={C.pine800} strokeWidth="4" />
      <rect x="92" y="166" width="88" height="5" rx="2" fill="#8fb7c4" />
      <rect x="96" y="148" width="16" height="18" rx="3" fill={C.terra} />
      <rect x="116" y="152" width="14" height="14" rx="3" fill={C.gold} />
      <circle cx="160" cy="158" r="9" fill={C.pine500} />
      <rect x="174" y="146" width="16" height="20" rx="3" fill="#f6e3b4" />
      <rect x="98" y="178" width="20" height="10" rx="2" fill="#f1d38a" />
      <rect x="150" y="180" width="24" height="8" rx="2" fill={C.pine300} />

      {/* door */}
      <rect x="242" y="112" width="58" height="108" rx="6" fill={C.pine700} />
      <rect x="251" y="122" width="40" height="44" rx="4" fill="#c9e5ef" />
      <rect x="251" y="174" width="40" height="36" rx="4" fill={C.pine800} />
      <circle cx="285" cy="172" r="4" fill={C.gold} />

      {/* shopkeeper */}
      <g>
        <path d="M196 222c0-28 10-44 26-44s26 16 26 44Z" fill={C.gold300} />
        <rect x="216" y="170" width="12" height="12" rx="4" fill={C.skin1} />
        <ellipse cx="222" cy="152" rx="17" ry="19" fill={C.skin1} />
        <path d="M203 150c0-16 9-25 19-25s19 9 19 25c-6-7-12-10-19-10s-13 3-19 10Z" fill={C.hair} />
        <path d="M204 146c4-12 12-18 18-18s14 6 18 18" fill="none" stroke={C.terra} strokeWidth="7" strokeLinecap="round" />
        <circle cx="215" cy="154" r="2" fill={C.hair} />
        <circle cx="229" cy="154" r="2" fill={C.hair} />
        <path d="M216 162c3 3 9 3 12 0" fill="none" stroke="#4a2a18" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* plant */}
      <g>
        <path d="M46 218 l6-32h22l6 32Z" fill={C.terra} />
        <path d="M63 186c-12-14-20-16-26-14 4 12 12 18 26 18Z" fill={C.pine500} />
        <path d="M63 186c10-18 20-22 28-20-4 14-14 22-28 24Z" fill={C.pine600} />
        <path d="M63 186c0-18 4-28 10-34 4 14 2 26-6 36Z" fill={C.pine300} />
      </g>
      <Stars points={[[42, 44, 7], [366, 136, 5]]} color={C.gold} />
    </>
  )
}

// ------------------------------------------------------------------- efris
function Efris({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6f3ed" />
          <stop offset="1" stopColor="#fbf4e5" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <circle cx="56" cy="48" r="46" fill={C.gold100} />
      <rect x="0" y="204" width="400" height="56" fill={C.pine800} />
      <rect x="0" y="204" width="400" height="7" fill={C.gold} />

      {/* monitor */}
      <rect x="116" y="44" width="172" height="112" rx="12" fill={C.pine950} />
      <rect x="126" y="54" width="152" height="92" rx="7" fill="#ffffff" />
      <rect x="126" y="54" width="152" height="20" rx="7" fill={C.pine700} />
      <rect x="126" y="66" width="152" height="8" fill={C.pine700} />
      <circle cx="138" cy="64" r="3" fill={C.gold} />
      <rect x="146" y="61" width="46" height="6" rx="3" fill="#cfe8d8" />
      <rect x="136" y="84" width="64" height="6" rx="3" fill="#cdd8d1" />
      <rect x="136" y="96" width="48" height="6" rx="3" fill="#dbe4de" />
      <rect x="136" y="108" width="58" height="6" rx="3" fill="#dbe4de" />
      <rect x="136" y="126" width="34" height="10" rx="3" fill={C.gold300} />
      <circle cx="252" cy="100" r="19" fill={C.pine100} />
      <path d="M243 100l6 6 11-12" fill="none" stroke={C.pine600} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <g fill={C.ink}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={218 + i * 4} y="124" width={i % 3 === 0 ? 2.5 : 1.6} height="12" />
        ))}
      </g>
      <rect x="190" y="156" width="24" height="26" fill={C.pine800} />
      <rect x="168" y="180" width="68" height="10" rx="5" fill={C.pine950} />

      {/* printer */}
      <g>
        <rect x="298" y="128" width="72" height="60" rx="10" fill="#f1ece0" stroke="#d7cdb8" strokeWidth="2" />
        <path d="M312 130V88l30-8 12 8v42Z" fill="#ffffff" stroke="#d7cdb8" strokeWidth="2" />
        <rect x="320" y="92" width="26" height="5" rx="2.5" fill="#c8d3cb" />
        <rect x="320" y="102" width="18" height="5" rx="2.5" fill="#d8e0da" />
        <rect x="320" y="112" width="22" height="5" rx="2.5" fill="#d8e0da" />
        <rect x="298" y="128" width="72" height="8" rx="4" fill={C.pine700} />
        <rect x="306" y="144" width="56" height="34" rx="6" fill={C.pine100} />
        <circle cx="360" cy="161" r="4" fill={C.gold} />
      </g>

      {/* scanner */}
      <g>
        <path d="M38 150l38-18 14 22-36 20a8 8 0 0 1-11-3l-7-12a6 6 0 0 1 2-9Z" fill={C.pine900} />
        <rect x="62" y="158" width="14" height="34" rx="7" fill={C.pine900} transform="rotate(-22 62 158)" />
        <path d="M92 152l38 26" stroke={C.red} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" opacity="0.85" />
        <path d="M96 164l42 20" stroke={C.red} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" opacity="0.55" />
      </g>

      {/* product box on the counter */}
      <g>
        <rect x="128" y="160" width="66" height="44" rx="5" fill={C.gold300} />
        <rect x="128" y="160" width="66" height="10" rx="5" fill={C.gold} />
        <rect x="156" y="160" width="10" height="44" fill="#f6e3aa" opacity="0.75" />
        <g fill={C.pine950}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={136 + i * 5} y="182" width={i % 2 ? 2 : 3.2} height="14" />
          ))}
        </g>
      </g>

      {/* coins */}
      <g>
        <ellipse cx="78" cy="200" rx="20" ry="6" fill={C.gold} />
        <ellipse cx="78" cy="193" rx="20" ry="6" fill={C.gold300} />
        <ellipse cx="78" cy="186" rx="20" ry="6" fill={C.gold} />
        <ellipse cx="78" cy="186" rx="11" ry="3" fill="none" stroke="#fff3cd" strokeWidth="1.6" />
      </g>
      <Stars points={[[356, 54, 8], [38, 100, 6]]} color={C.gold} />
    </>
  )
}

// ----------------------------------------------------------------- customs
function Customs({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9d9a6" />
          <stop offset="0.62" stopColor="#f3b97b" />
          <stop offset="1" stopColor="#e9a25f" />
        </linearGradient>
        <linearGradient id={`${uid}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a6f7c" />
          <stop offset="1" stopColor="#163f4b" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <circle cx="318" cy="72" r="62" fill="#fbe4b5" opacity="0.55" />
      <circle cx="318" cy="72" r="38" fill="#fdeccb" />
      <path d="M0 174h400v86H0Z" fill={`url(#${uid}sea)`} />
      <g fill="none" stroke="#8fc4cc" strokeWidth="2" opacity="0.5" strokeLinecap="round">
        <path d="M24 206c12-6 24-6 36 0s24 6 36 0" />
        <path d="M270 236c12-6 24-6 36 0s24 6 36 0" />
        <path d="M36 240c12-6 24-6 36 0" />
      </g>

      {/* crane */}
      <g>
        <rect x="334" y="34" width="10" height="150" fill={C.pine900} />
        <rect x="212" y="36" width="156" height="9" rx="3" fill={C.pine900} />
        <rect x="212" y="36" width="34" height="18" rx="4" fill={C.pine800} />
        <path d="M334 50 L224 40 M334 70 L288 45" stroke={C.pine900} strokeWidth="3" />
        <line x1="268" y1="45" x2="268" y2="104" stroke={C.pine900} strokeWidth="2.5" />
        <rect x="246" y="104" width="44" height="9" rx="2" fill={C.pine900} />
        <line x1="268" y1="113" x2="268" y2="124" stroke={C.pine900} strokeWidth="2.5" />
      </g>

      {/* containers */}
      <g>
        {[
          [96, '#eab42b', 0],
          [138, '#d96c4f', 0],
          [180, '#2f8c5e', 0],
          [100, '#f3ead6', 1],
          [142, '#eab42b', 1],
          [112, '#9ed4e6', 2],
        ].map(([x, fill, row], i) => (
          <g key={i}>
            <rect x={x} y={136 - row * 20} width="42" height="18" rx="2" fill={fill} />
            <g stroke={C.pine950} strokeOpacity="0.25" strokeWidth="1.4">
              {[8, 16, 24, 32].map((d) => (
                <line key={d} x1={x + d} y1={138 - row * 20} x2={x + d} y2={152 - row * 20} />
              ))}
            </g>
          </g>
        ))}
      </g>

      {/* ship */}
      <g>
        <rect x="228" y="144" width="42" height="32" rx="4" fill="#fbf4e6" />
        <rect x="236" y="152" width="11" height="9" rx="2" fill="#2a6f7c" />
        <rect x="252" y="152" width="11" height="9" rx="2" fill="#2a6f7c" />
        <rect x="246" y="128" width="8" height="18" fill={C.pine900} />
        <path d="M62 176h248l-22 34H88Z" fill={C.pine950} />
        <path d="M62 176h248l-6 9H68Z" fill="#1f4a3d" />
        <circle cx="104" cy="198" r="3" fill={C.gold} />
        <circle cx="140" cy="198" r="3" fill={C.gold} />
        <circle cx="176" cy="198" r="3" fill={C.gold} />
      </g>

      {/* reflection + birds */}
      <g fill={C.gold300} opacity="0.55">
        <rect x="292" y="198" width="46" height="4" rx="2" />
        <rect x="300" y="208" width="30" height="4" rx="2" />
        <rect x="308" y="218" width="16" height="4" rx="2" />
      </g>
      <g fill="none" stroke={C.pine800} strokeWidth="2" strokeLinecap="round">
        <path d="M40 64c6-6 12-6 18 0 6-6 12-6 18 0" />
        <path d="M96 42c4-4 9-4 13 0 4-4 9-4 13 0" />
      </g>
    </>
  )
}

// ---------------------------------------------------------------- training
function Training({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7f1e2" />
          <stop offset="1" stopColor="#efe2c9" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <rect x="0" y="214" width="400" height="46" fill="#dfcfae" />

      {/* board */}
      <rect x="228" y="34" width="144" height="104" rx="10" fill={C.pine900} />
      <rect x="228" y="34" width="144" height="104" rx="10" fill="none" stroke={C.gold} strokeWidth="5" />
      {[
        [258, 74, 16, 40, C.gold],
        [282, 58, 16, 56, C.pine400],
        [306, 84, 16, 30, C.terra],
        [330, 64, 16, 50, C.gold300],
      ].map(([x, y, w, h, fill], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill={fill} />
      ))}
      <path d="M250 108 L300 88 L342 98 L358 72" fill="none" stroke="#fdf6e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="358" cy="72" r="4.5" fill="#fdf6e6" />
      <rect x="284" y="138" width="32" height="5" rx="2.5" fill="#b9a37c" />

      {/* window */}
      <rect x="36" y="44" width="56" height="64" rx="8" fill="#cfe6ee" stroke="#e7d7b7" strokeWidth="5" />
      <line x1="64" y1="46" x2="64" y2="106" stroke="#e7d7b7" strokeWidth="4" />
      <line x1="38" y1="76" x2="90" y2="76" stroke="#e7d7b7" strokeWidth="4" />

      {/* trainer */}
      <g>
        <path d="M118 216c0-42 8-74 26-74s26 32 26 74Z" fill={C.pine700} />
        <path d="M144 146l-12 34 12 16 12-16Z" fill="#fbf4e6" />
        <rect x="138" y="98" width="12" height="16" rx="4" fill={C.skin3} />
        <ellipse cx="144" cy="84" rx="19" ry="21" fill={C.skin3} />
        <path d="M122 84c0-20 10-32 22-32s22 12 22 32c0 8-4 14-8 16 2-10-2-20-14-24-12 4-16 14-14 24-4-2-8-8-8-16Z" fill={C.hair} />
        <circle cx="137" cy="86" r="2" fill={C.hair} />
        <circle cx="151" cy="86" r="2" fill={C.hair} />
        <path d="M138 94c4 3 8 3 12 0" fill="none" stroke="#4a2a18" strokeWidth="2" strokeLinecap="round" />
        {/* pointing arm */}
        <path d="M170 154l34-30" stroke={C.pine700} strokeWidth="13" strokeLinecap="round" />
        <circle cx="208" cy="121" r="7" fill={C.skin3} />
        <line x1="208" y1="122" x2="252" y2="96" stroke={C.gold} strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* attendees */}
      {[
        [48, C.skin1, C.terra, C.hair],
        [132, C.skin2, C.gold, C.hair],
        [262, C.skin3, C.pine500, '#2b1a12'],
      ].map(([x, skin, shirt, hair], i) => (
        <g key={i}>
          <rect x={x} y="196" width="86" height="11" rx="4" fill="#b79f76" />
          <rect x={x + 6} y="207" width="8" height="30" fill="#a38b63" />
          <rect x={x + 72} y="207" width="8" height="30" fill="#a38b63" />
          <path d={`M${x + 10} 196c0-18 12-28 32-28s32 10 32 28Z`} fill={shirt} />
          <ellipse cx={x + 42} cy="156" rx="16" ry="18" fill={skin} />
          <path d={`M${x + 25} 154c0-14 8-23 17-23s17 9 17 23c-5-6-10-9-17-9s-12 3-17 9Z`} fill={hair} />
          <circle cx={x + 42} cy="164" r="2.4" fill="#2f1a10" />
          {/* laptop */}
          <path d={`M${x + 20} 190h44l8 8h-60Z`} fill={C.pine950} />
          <rect x={x + 22} y="196" width="44" height="4" rx="2" fill="#3c5a4f" />
        </g>
      ))}
      {/* speech spark */}
      <path d="M112 30c0-12 10-20 24-20h26c14 0 24 8 24 20s-10 20-24 20h-14l-12 12 2-12h-2c-14 0-24-8-24-20Z" fill="#ffffff" stroke="#e7d7b7" strokeWidth="2" />
      <path d="M150 18l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill={C.gold} />
    </>
  )
}

// ----------------------------------------------------------------- tax law
function TaxLaw({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f3a2a" />
          <stop offset="1" stopColor="#1e5a43" />
        </linearGradient>
        <radialGradient id={`${uid}glow`} cx="0.5" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#eab42b" stopOpacity="0.36" />
          <stop offset="1" stopColor="#eab42b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <rect width="400" height="260" fill={`url(#${uid}glow)`} />
      <g fill="#ffffff" opacity="0.12">
        {[...Array(24)].map((_, i) => (
          <circle key={i} cx={20 + ((i * 71) % 380)} cy={18 + ((i * 47) % 228)} r={i % 3 === 0 ? 2 : 1.2} />
        ))}
      </g>

      {/* scales */}
      <g>
        <rect x="196" y="30" width="8" height="108" rx="4" fill={C.gold} />
        <rect x="160" y="52" width="80" height="7" rx="3.5" fill={C.gold300} />
        <circle cx="200" cy="27" r="9" fill={C.gold} />
        <rect x="176" y="136" width="48" height="10" rx="5" fill={C.gold} />
        <rect x="166" y="146" width="68" height="8" rx="4" fill={C.gold} />
        <g stroke={C.gold300} strokeWidth="2" fill="none">
          <path d="M164 59l-22 34M164 59l22 34" />
          <path d="M236 59l-22 34M236 59l22 34" />
        </g>
        <path d="M132 94c0 14 9 22 20 22s20-8 20-22Z" fill={C.gold} opacity="0.95" />
        <path d="M214 94c0 14 9 22 20 22s20-8 20-22Z" fill={C.gold} opacity="0.95" />
        <ellipse cx="152" cy="94" rx="20" ry="4" fill={C.gold300} />
        <ellipse cx="234" cy="94" rx="20" ry="4" fill={C.gold300} />
      </g>

      {/* open book */}
      <g>
        <path d="M62 186c46-16 92-16 138 0v44c-46-14-92-14-138 0Z" fill="#fdf8ec" />
        <path d="M338 186c-46-16-92-16-138 0v44c46-14 92-14 138 0Z" fill="#fbf1dc" />
        <path d="M200 186v44" stroke="#d7c6a5" strokeWidth="4" />
        <path d="M62 186c46-16 92-16 138 0" fill="none" stroke={C.gold300} strokeWidth="3" opacity="0.6" />
        <path d="M338 186c-46-16-92-16-138 0" fill="none" stroke={C.gold300} strokeWidth="3" opacity="0.6" />
        <path d="M200 186V230" stroke={C.gold} strokeWidth="3" />
        <g stroke="#c3d2c8" strokeWidth="4" strokeLinecap="round">
          <path d="M84 190c28-7 56-8 88-2" />
          <path d="M84 201c28-7 56-8 88-2" />
          <path d="M84 212c22-5 44-7 64-4" />
          <path d="M228 188c32-6 60-5 88 2" />
          <path d="M228 199c32-6 60-5 88 2" />
          <path d="M228 210c26-4 50-4 74 0" />
        </g>
      </g>
      <Stars points={[[62, 52, 9], [338, 44, 7], [358, 156, 5], [44, 132, 5]]} color={C.gold300} />
    </>
  )
}

// ----------------------------------------------------------------- payroll
function Payroll({ uid }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef4ee" />
          <stop offset="1" stopColor="#f8eed9" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${uid}bg)`} />
      <circle cx="70" cy="58" r="54" fill={C.pine100} />
      <circle cx="348" cy="210" r="64" fill={C.gold100} />

      {/* payslip */}
      <g transform="rotate(-5 156 136)">
        <rect x="86" y="40" width="142" height="182" rx="10" fill="#ffffff" stroke="#e5dbc6" strokeWidth="2" />
        <path d="M86 50a10 10 0 0 1 10-10h122a10 10 0 0 1 10 10v24H86Z" fill={C.pine700} />
        <rect x="100" y="54" width="58" height="7" rx="3.5" fill={C.gold300} />
        <circle cx="208" cy="58" r="7" fill={C.gold} />
        <rect x="100" y="86" width="106" height="5" rx="2.5" fill="#d5ded8" />
        <rect x="100" y="100" width="86" height="5" rx="2.5" fill="#d5ded8" />
        <rect x="100" y="114" width="96" height="5" rx="2.5" fill="#d5ded8" />
        <rect x="100" y="128" width="62" height="5" rx="2.5" fill="#d5ded8" />
        <rect x="100" y="146" width="106" height="14" rx="4" fill={C.pine100} />
        <rect x="108" y="151" width="42" height="4" rx="2" fill={C.pine600} />
        <rect x="184" y="151" width="14" height="4" rx="2" fill={C.pine600} />
        <rect x="100" y="170" width="106" height="14" rx="4" fill={C.gold100} />
        <rect x="108" y="175" width="50" height="4" rx="2" fill={C.gold700} />
        <rect x="184" y="175" width="14" height="4" rx="2" fill={C.gold700} />
        <rect x="100" y="196" width="44" height="6" rx="3" fill="#c7d2cb" />
      </g>

      {/* calculator */}
      <g>
        <rect x="248" y="82" width="94" height="138" rx="14" fill={C.pine950} />
        <rect x="260" y="96" width="70" height="30" rx="6" fill="#d3e9db" />
        <rect x="298" y="106" width="24" height="10" rx="3" fill={C.pine700} opacity="0.55" />
        {[
          [262, 138, C.gold],
          [286, 138, '#ffffff'],
          [310, 138, '#ffffff'],
          [262, 162, '#ffffff'],
          [286, 162, '#ffffff'],
          [310, 162, '#ffffff'],
          [262, 186, '#ffffff'],
          [286, 186, C.gold],
          [310, 186, '#ffffff'],
        ].map(([x, y, fill], i) => (
          <rect key={i} x={x} y={y} width="20" height="16" rx="5" fill={fill} opacity={fill === '#ffffff' ? 0.86 : 1} />
        ))}
      </g>

      {/* coins */}
      <g>
        <ellipse cx="64" cy="220" rx="24" ry="7" fill={C.gold700} />
        <ellipse cx="64" cy="213" rx="24" ry="7" fill={C.gold} />
        <ellipse cx="64" cy="206" rx="24" ry="7" fill={C.gold300} />
        <ellipse cx="64" cy="206" rx="13" ry="3.6" fill="none" stroke="#fff3cd" strokeWidth="1.8" />
        <ellipse cx="104" cy="226" rx="22" ry="6.5" fill={C.gold700} />
        <ellipse cx="104" cy="220" rx="22" ry="6.5" fill={C.gold} />
      </g>
      <Stars points={[[44, 34, 8], [366, 48, 7]]} color={C.gold} />
    </>
  )
}

// -------------------------------------------------------------------- hero
function Hero({ uid }) {
  const buildings = [
    [42, 132, 26, 92],
    [72, 160, 22, 64],
    [98, 118, 30, 106],
    [132, 150, 20, 74],
    [158, 104, 34, 120],
    [338, 142, 24, 82],
    [366, 168, 26, 56],
  ]
  return (
    <>
      <defs>
        <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a2f22" />
          <stop offset="0.55" stopColor="#124732" />
          <stop offset="1" stopColor="#1b5f45" />
        </linearGradient>
        <radialGradient id={`${uid}sun`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f8d477" />
          <stop offset="0.55" stopColor="#eab42b" />
          <stop offset="1" stopColor="#eab42b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}hill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e6b4f" />
          <stop offset="1" stopColor="#0d3426" />
        </linearGradient>
      </defs>
      <rect width="440" height="420" fill={`url(#${uid}sky)`} />
      <g opacity="0.5" fill="#ffffff">
        {[...Array(36)].map((_, i) => (
          <circle key={i} cx={14 + ((i * 83) % 420)} cy={10 + ((i * 59) % 210)} r={i % 4 === 0 ? 1.9 : 1.1} />
        ))}
      </g>
      <circle cx="318" cy="118" r="124" fill={`url(#${uid}sun)`} opacity="0.75" />
      <circle cx="318" cy="118" r="62" fill="#f2c14e" />
      <circle cx="318" cy="118" r="62" fill="none" stroke="#fbe4b0" strokeWidth="2" opacity="0.5" />

      {/* hills */}
      <path d="M0 288c70-44 150-52 232-16s148 22 208-24v92H0Z" fill={`url(#${uid}hill)`} />
      <path d="M0 322c84-30 170-26 244 4s132 26 196-6v100H0Z" fill="#0c2f22" />

      {/* skyline */}
      <g fill="#08281d">
        {buildings.map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} rx="3" />
            {[...Array(Math.floor(h / 18))].map((_, j) => (
              <rect key={j} x={x + 6} y={y + 10 + j * 16} width={w - 12} height="5" rx="1" fill="#eab42b" opacity={j % 2 ? 0.75 : 0.4} />
            ))}
          </g>
        ))}
      </g>
      {/* dome */}
      <g fill="#0a3024">
        <rect x="196" y="170" width="72" height="46" rx="4" />
        <path d="M196 170c0-30 16-46 36-46s36 16 36 46Z" />
        <rect x="228" y="112" width="8" height="18" rx="3" />
        <circle cx="232" cy="108" r="4" fill={C.gold} />
      </g>
      <g fill="#eab42b" opacity="0.8">
        <rect x="212" y="184" width="8" height="16" rx="2" />
        <rect x="228" y="184" width="8" height="16" rx="2" />
        <rect x="244" y="184" width="8" height="16" rx="2" />
      </g>
      {/* crane */}
      <g fill="#08281d">
        <rect x="292" y="106" width="6" height="104" />
        <rect x="270" y="106" width="52" height="5" rx="2" />
        <rect x="270" y="111" width="6" height="14" />
      </g>
      {/* trees */}
      <g>
        <rect x="20" y="248" width="7" height="46" rx="3" fill="#2a1c12" />
        <circle cx="23" cy="238" r="24" fill="#1e6b4f" />
        <circle cx="40" cy="252" r="16" fill="#2f8c5e" />
        <rect x="408" y="258" width="7" height="42" rx="3" fill="#2a1c12" />
        <circle cx="411" cy="248" r="22" fill="#1e6b4f" />
      </g>

      {/* floating gold coins */}
      <g>
        <circle cx="86" cy="150" r="16" fill={C.gold} />
        <circle cx="86" cy="150" r="10" fill="none" stroke="#fff3cd" strokeWidth="2.2" />
        <circle cx="118" cy="106" r="10" fill={C.gold300} />
        <circle cx="118" cy="106" r="6" fill="none" stroke="#fff3cd" strokeWidth="1.8" />
        <circle cx="366" cy="192" r="12" fill={C.gold300} />
        <circle cx="366" cy="192" r="7" fill="none" stroke="#fff3cd" strokeWidth="1.8" />
      </g>

      {/* business owners */}
      <g>
        {/* woman */}
        <path d="M132 420c0-76 22-124 70-124s70 48 70 124Z" fill="#175a3d" />
        <path d="M186 300l16 46 16-46Z" fill="#fbf4e6" />
        <rect x="194" y="268" width="16" height="24" rx="6" fill={C.skin1} />
        <path d="M160 246c0-42 18-66 42-66s42 24 42 66c-10-12-24-18-42-18s-32 6-42 18Z" fill={C.gold} />
        <path d="M160 250c-2 26 4 46 18 58l6-40Z" fill={C.gold} />
        <ellipse cx="202" cy="250" rx="28" ry="32" fill={C.skin1} />
        <path d="M174 244c2-24 14-38 28-38s26 14 28 38c-8-10-17-14-28-14s-20 4-28 14Z" fill={C.gold} />
        <circle cx="176" cy="224" r="10" fill={C.gold300} />
        <circle cx="190" cy="252" r="3" fill={C.hair} />
        <circle cx="214" cy="252" r="3" fill={C.hair} />
        <path d="M192 266c6 5 14 5 20 0" fill="none" stroke="#4a2a18" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="172" cy="264" r="4" fill={C.gold300} />
        <circle cx="232" cy="264" r="4" fill={C.gold300} />
      </g>
      <g>
        {/* man with tablet */}
        <path d="M258 420c0-68 20-112 62-112s62 44 62 112Z" fill={C.terra} />
        <path d="M302 306l18 42 18-42Z" fill="#fbf4e6" />
        <rect x="312" y="276" width="16" height="22" rx="6" fill={C.skin2} />
        <ellipse cx="320" cy="252" rx="26" ry="30" fill={C.skin2} />
        <path d="M294 248c0-20 10-34 26-34s26 14 26 34c-6-14-14-20-26-20s-20 6-26 20Z" fill={C.hair} />
        <g fill="none" stroke={C.gold300} strokeWidth="2.6">
          <circle cx="309" cy="254" r="8" />
          <circle cx="331" cy="254" r="8" />
          <path d="M317 254h6" />
        </g>
        <path d="M311 268c5 4 13 4 18 0" fill="none" stroke="#3a2012" strokeWidth="2.4" strokeLinecap="round" />
        <g transform="rotate(-7 344 370)">
          <rect x="318" y="346" width="74" height="50" rx="7" fill="#fbf4e6" />
          <rect x="328" y="356" width="36" height="6" rx="3" fill={C.pine600} />
          <rect x="328" y="368" width="24" height="5" rx="2.5" fill="#b9c6bd" />
          <circle cx="376" cy="378" r="8" fill={C.gold} />
        </g>
        <path d="M372 348c12 4 20 12 22 24" fill="none" stroke={C.skin2} strokeWidth="16" strokeLinecap="round" />
        <path d="M342 348c-4 10-2 22 6 30" fill="none" stroke={C.skin2} strokeWidth="16" strokeLinecap="round" />
      </g>
    </>
  )
}

const SCENES = {
  hero: Hero,
  company: Company,
  businessName: BusinessName,
  efris: Efris,
  customs: Customs,
  training: Training,
  taxlaw: TaxLaw,
  payroll: Payroll,
}

export default function ActivityArt({ kind = 'company', className = 'h-full w-full', rounded = true }) {
  const uid = 'a' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const Scene = SCENES[kind] || SCENES.company
  const isHero = kind === 'hero'
  return (
    <svg
      viewBox={isHero ? '0 0 440 420' : '0 0 400 260'}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={LABELS[kind] || LABELS.company}
      className={`${rounded ? 'rounded-2xl' : ''} ${className}`}
    >
      <Scene uid={uid} />
    </svg>
  )
}
