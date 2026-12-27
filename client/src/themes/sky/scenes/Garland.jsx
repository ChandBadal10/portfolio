const STRINGS = [
  { x: 60, n: 15 }, { x: 170, n: 9 }, { x: 280, n: 6 }, { x: 400, n: 4 }, { x: 520, n: 6 }, { x: 630, n: 9 }, { x: 740, n: 15 },
]
const BIDS = [
  { vendor: 'Vendor A', price: 'Rs 85,000', x: 160, y: 420, tilt: -6 },
  { vendor: 'Vendor B', price: 'Rs 78,500', x: 318, y: 330, tilt: 2, won: true },
  { vendor: 'Vendor C', price: 'Rs 91,000', x: 476, y: 420, tilt: 7 },
]
const petals = Array.from({ length: 11 }, (_, i) => {
  const a = (i / 11) * Math.PI * 2
  return [Math.cos(a) * 21, Math.sin(a) * 21]
})

// Marigold strings, the way every Nepali celebration starts, with three bids to compare.
export default function Garland() {
  return (
    <svg viewBox="0 0 800 800" className="scene garland">
      <defs>
        <g id="marigold">
          {petals.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" />)}
          <circle r="22" />
          <circle r="15" fill="#fff" opacity=".22" />
          <circle r="7" fill="#7a1022" opacity=".35" />
        </g>
      </defs>
      {STRINGS.map(({ x, n }, s) => (
        <g key={x} className="string" style={{ animationDelay: `${-s * 0.6}s` }}>
          {Array.from({ length: n + 5 }, (_, i) => (
            <use key={i} href="#marigold" x={x} y={14 + (i - 5) * 46} fill={(i + s) % 4 === 3 ? '#c3122f' : (i + s) % 2 ? '#f76b00' : '#ff8a00'} />
          ))}
          <path d={`M${x} ${n * 46 - 6}q-26 34 0 66 26-32 0-66z`} fill="#1d7a45" />
        </g>
      ))}
      {BIDS.map((b, i) => (
        <g key={b.vendor} transform={`translate(${b.x} ${b.y})`}>
          <g className={b.won ? 'bid won' : 'bid'} style={{ '--tilt': `${b.tilt}deg`, '--i': i }}>
            <path d="M10 36l72-36 72 36v214a14 14 0 0 1-14 14h-116a14 14 0 0 1-14-14z" transform="translate(8 11)" fill="#a35200" opacity=".5" />
            <path d="M10 36l72-36 72 36v214a14 14 0 0 1-14 14h-116a14 14 0 0 1-14-14z" fill={b.won ? '#c3122f' : '#fffaf0'} />
            <circle cx="82" cy="36" r="10" fill="#ffb400" />
            <g fill={b.won ? '#fff' : '#3b0a14'} textAnchor="middle">
              <text x="82" y="96" fontSize="25">{b.vendor}</text>
              <text x="82" y="142" fontSize="27" fontWeight="750">{b.price}</text>
              {b.won && <text x="82" y="214" fontSize="27" fontWeight="700" className="stamp">Booked</text>}
            </g>
          </g>
        </g>
      ))}
    </svg>
  )
}
