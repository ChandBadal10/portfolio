// The account is the lock. The access token expires and the refresh token brings a new one.
const Token = ({ label, r, fill, ink }) => (
  <>
    <circle cx="6" cy="9" r={r} fill="#1a1d96" />
    <circle r={r} fill={fill} />
    <circle r={r - 9} fill="none" stroke={ink} strokeWidth="3" strokeDasharray="3 9" strokeLinecap="round" />
    <text textAnchor="middle" y="8" fontSize="24" fontWeight="700" fill={ink}>{label}</text>
  </>
)

export default function Tokens() {
  return (
    <svg viewBox="0 0 800 800" className="scene tokens">
      <circle cx="400" cy="400" r="372" fill="#3a3fe6" />
      <circle cx="400" cy="400" r="252" fill="#5258f5" />
      <g fill="none" stroke="#c4c8ff" strokeWidth="4" strokeDasharray="2 18" strokeLinecap="round">
        <circle cx="400" cy="400" r="252" className="spin back" />
        <circle cx="400" cy="400" r="372" className="spin" />
      </g>
      <g className="lock">
        <path d="M322 372v-62a78 78 0 0 1 156 0v62" className="shackle" fill="none" stroke="#e9ecff" strokeWidth="34" />
        <rect x="282" y="372" width="252" height="196" rx="36" fill="#1a1d96" />
        <rect x="274" y="360" width="252" height="196" rx="36" fill="#ffc21a" />
        <path d="M490 360a36 36 0 0 1 36 36v124a36 36 0 0 1-36 36h-56q40-96 0-196z" fill="#eda300" />
        <path d="M400 420a28 28 0 0 1 14 52l8 44h-44l8-44a28 28 0 0 1 14-52z" fill="#14153f" />
      </g>
      <g className="orbit inner">
        <g transform="translate(400 148)">
          <g className="upright"><g className="expires"><Token label="access" r={56} fill="#fff" ink="#2b2fd0" /></g></g>
        </g>
      </g>
      <g className="orbit outer">
        <g transform="translate(400 28)">
          <g className="upright"><Token label="refresh" r={64} fill="#ff5b6e" ink="#fff" /></g>
        </g>
      </g>
    </svg>
  )
}
