const ROWS = ['Appointment', 'Lab order', 'Prescription', 'Medical record']

// A patient's clipboard. Every department adds its line to the same page.
export default function Record() {
  return (
    <svg viewBox="0 0 800 800" className="scene record">
      <path d="M690-60c70 260-10 420-150 430S330 560 420 700s300 90 330-60" fill="none" stroke="#0d4f63" strokeWidth="26" strokeLinecap="round" />
      <g transform="rotate(7 400 400)">
        <rect x="172" y="122" width="480" height="640" rx="34" fill="#0a3c4d" opacity=".28" />
        <rect x="150" y="96" width="480" height="640" rx="34" fill="#e0633f" />
        <rect x="178" y="138" width="424" height="572" rx="8" fill="#fffdf6" />
        <rect x="298" y="66" width="184" height="66" rx="18" fill="#14153f" />
        <circle cx="390" cy="78" r="26" fill="#14153f" />
        <circle cx="390" cy="78" r="10" fill="#bfe9e4" />
        <path d="M200 262h380M200 222h380M200 302h380" stroke="#d7ece8" strokeWidth="3" />
        <path
          className="pulse"
          pathLength="100"
          d="M200 262h70l14-22 16 22h22l14-78 26 146 20-86 14 18h44l14-24 16 24h110"
          fill="none"
          stroke="#d3163a"
          strokeWidth="8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {ROWS.map((row, i) => (
          <g key={row} transform={`translate(206 ${360 + i * 82})`} className="entry" style={{ '--i': i }}>
            <rect width="46" height="46" rx="11" fill="#e4f3f0" />
            <path pathLength="1" d="M11 24l9 10 17-22" fill="none" stroke="#0b7a75" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <text x="68" y="33" fontSize="31" fontWeight="600" fill="#14153f">{row}</text>
          </g>
        ))}
      </g>
      <g transform="translate(704 700)">
        <circle cx="8" cy="12" r="70" fill="#0a3c4d" opacity=".28" />
        <circle r="70" fill="#14153f" />
        <circle r="50" fill="#e8eef7" />
        <path d="M-50 0a50 50 0 0 0 86 35 60 60 0 0 1-86-35z" fill="#b7c4de" />
      </g>
    </svg>
  )
}
