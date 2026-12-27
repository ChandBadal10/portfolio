// The desk builds itself in three steps: the screen, the server, the database.
// Every moving part has a class that Skills.jsx animates.
const CABLE_A = 'M196 410 V452 Q196 474 218 474 H446 Q468 474 468 452 V410'
const CABLE_B = 'M500 410 V452 Q500 474 522 474 H606 Q628 474 628 452 V410'
const TRIP = 'M196 410 V452 Q196 474 218 474 H446 Q468 474 468 452 V396 H500 V452 Q500 474 522 474 H606 Q628 474 628 452 V410'

export default function DeskScene({ live }) {
  return (
    <svg className="scene" viewBox="0 0 740 540" role="img" aria-label="A desk with a screen, a server and a database, joined by cables">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky-top)" /><stop offset="1" stopColor="var(--sky-low)" /></linearGradient>
        <clipPath id="pane"><rect x="440" y="44" width="256" height="176" rx="4" /></clipPath>
      </defs>

      <g className="s-window">
        <rect x="428" y="32" width="280" height="200" rx="8" fill="var(--frame)" />
        <g clipPath="url(#pane)">
          <rect x="440" y="44" width="256" height="176" fill="url(#sky)" />
          <circle className="s-sun" cx="640" cy="86" r="19" />
          <path className="s-moon" d="M642 62A24 24 0 1 0 664 96 20 20 0 0 1 642 62Z" />
          <g className="s-cloud"><path d="M504 112a17 17 0 0 1 2-34 25 25 0 0 1 47 5 15 15 0 0 1 3 29Z" /></g>
          <path d="M440 176 L482 140 L506 158 L552 112 L590 150 L618 130 L696 184 V220 H440 Z" fill="var(--hill-far)" />
          <path d="M552 112 L566 126 L556 132 L546 126 L538 126 Z M482 140 L492 148 L484 153 L472 149 Z M618 130 L632 140 L620 145 L608 138 Z" fill="var(--snow)" />
          <path d="M440 200 C490 168 540 176 590 190 C630 200 664 178 696 184 V220 H440 Z" fill="var(--hill-near)" />
        </g>
        <path d="M568 44 V220" stroke="var(--frame)" strokeWidth="8" />
        <rect x="418" y="226" width="300" height="12" rx="4" fill="var(--sill)" />
      </g>

      <path className="s-cable-a s-cable" pathLength="1" d={CABLE_A} />
      <path className="s-cable-b s-cable" pathLength="1" d={CABLE_B} />
      {live && (
        <circle className="s-packet" r="9">
          <animateMotion dur="4.4s" repeatCount="indefinite" keyPoints="0;1;1;0;0" keyTimes="0;0.42;0.5;0.92;1" calcMode="linear" path={TRIP} />
        </circle>
      )}

      <g className="s-desk">
        <path d="M92 412 L76 528 H92 L112 412 Z M676 412 L692 528 H676 L656 412 Z" fill="var(--desk-deep)" />
        <rect x="24" y="396" width="692" height="18" rx="5" fill="var(--desk)" />
        <rect x="24" y="406" width="692" height="8" rx="4" fill="var(--desk-deep)" opacity=".45" />
      </g>

      <g className="s-monitor">
        <path d="M178 338 H236 L244 388 H170 Z" fill="var(--metal-deep)" />
        <rect x="146" y="384" width="122" height="13" rx="6" fill="var(--metal)" />
        <rect x="44" y="132" width="326" height="212" rx="14" fill="var(--metal)" />
        <rect x="56" y="144" width="302" height="176" rx="5" fill="var(--glass)" />
        <circle cx="207" cy="332" r="4" fill="var(--metal-deep)" />
      </g>
      <g className="s-ui"><rect x="56" y="144" width="302" height="24" rx="5" fill="var(--c1)" /><circle cx="72" cy="156" r="5" fill="#fff" /><rect x="262" y="152" width="34" height="8" rx="4" fill="#fff" opacity=".7" /><rect x="304" y="152" width="40" height="8" rx="4" fill="#fff" /></g>
      <g className="s-ui"><rect x="72" y="182" width="124" height="12" rx="4" fill="var(--glass-ink)" /><rect x="72" y="202" width="92" height="8" rx="4" fill="var(--glass-line)" /></g>
      <g className="s-ui"><rect x="222" y="180" width="120" height="34" rx="6" fill="var(--glass-line)" /><rect x="286" y="185" width="51" height="24" rx="5" fill="var(--c4)" /></g>
      {[0, 1, 2].map((i) => (
        <g key={i} className="s-ui">
          <rect x={72 + i * 92} y="228" width="80" height="78" rx="6" fill="var(--glass-card)" />
          <rect x={72 + i * 92} y="228" width="80" height="40" rx="6" fill={['var(--c2)', 'var(--c4)', 'var(--c1)'][i]} />
          <path d={[`M84 268 V246 H112 V268 M98 246 V268`, `M176 262 a14 9 0 1 1 28 0 a14 9 0 1 1 -28 0`, `M268 262 L282 240 L296 262 Z`][i]} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" transform={i === 0 ? 'translate(14 -8)' : i === 1 ? 'translate(14 -12)' : 'translate(14 -2)'} />
          <rect x={80 + i * 92} y="277" width="50" height="6" rx="3" fill="var(--glass-ink)" />
          <rect x={80 + i * 92} y="290" width="32" height="6" rx="3" fill="var(--glass-line)" />
        </g>
      ))}

      {[0, 1, 2].map((i) => (
        <g key={i} className="s-rack">
          <rect x="424" y={260 + i * 46} width="120" height="42" rx="6" fill="var(--rack)" />
          <rect x="424" y={290 + i * 46} width="120" height="12" rx="6" fill="#000" opacity=".16" />
          <circle className="s-light" cx="442" cy={281 + i * 46} r="5" fill="var(--c2)" style={{ animationDelay: `${i * -0.7}s` }} />
          <circle className="s-light" cx="458" cy={281 + i * 46} r="5" fill="var(--led)" style={{ animationDelay: `${i * -0.4 - 0.3}s` }} />
          <path d={`M482 ${276 + i * 46} H530 M482 ${286 + i * 46} H530`} stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}

      {[2, 1, 0].map((i) => (
        <g key={i} className="s-disc">
          <path d={`M588 ${276 + i * 38} V${304 + i * 38} A58 17 0 0 0 704 ${304 + i * 38} V${276 + i * 38} Z`} fill={i === 0 ? 'var(--c1)' : i === 1 ? 'var(--c1-mid)' : 'var(--c1-deep)'} />
          <path d={`M676 ${288 + i * 38} V${316 + i * 38} A58 17 0 0 0 704 ${304 + i * 38} V${276 + i * 38} Z`} fill="#000" opacity=".14" />
          <ellipse cx="646" cy={276 + i * 38} rx="58" ry="17" fill={i === 0 ? 'var(--c1-top)' : 'var(--c1-deep)'} />
          <circle cx="608" cy={304 + i * 38} r="4.500" fill="#fff" opacity=".85" />
        </g>
      ))}

      <g className="s-tea">
        <path className="s-steam" d="M386 344 C380 334 392 328 386 318" />
        <path className="s-steam" d="M399 344 C393 332 405 326 399 312" style={{ animationDelay: '-1.2s' }} />
        <path d="M373 352 H412 L407 397 H378 Z" fill="var(--tea-glass)" />
        <path d="M375 362 H410 L406 394 H379 Z" fill="#c98548" />
        <path d="M375 362 H410 L409.500 368 H375.500 Z" fill="#e2ab70" />
      </g>

      <g className="s-done" transform="translate(0 -30)">
        <rect x="236" y="106" width="150" height="50" rx="10" fill="var(--c3-ink)" />
        <path d="M268 154 L276 168 L288 154 Z" fill="var(--c3-ink)" />
        <circle cx="262" cy="131" r="13" fill="var(--ok)" />
        <path d="M256 131 l5 5 9 -10" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
        <text x="284" y="138">Booked</text>
      </g>
    </svg>
  )
}
