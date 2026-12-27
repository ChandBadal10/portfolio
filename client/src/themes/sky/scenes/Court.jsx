import { useEffect, useState } from 'react'

const SLOTS = ['5 pm', '6 pm', '7 pm', '8 pm']
const ORDER = [1, 3, 0, 2]
const PLAYERS = [[250, 250, 'a'], [520, 190, 'b'], [330, 470, 'b'], [560, 520, 'a'], [240, 690, 'a'], [520, 740, 'b']]

// A floodlit futsal court from above, filling up hour by hour.
export default function Court({ active }) {
  const [booked, setBooked] = useState(2)

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setBooked((n) => (n + 1) % (SLOTS.length + 1)), 1500)
    return () => clearInterval(id)
  }, [active])

  return (
    <svg viewBox="0 0 800 800" className="scene court">
      <g transform="rotate(-13 400 400)">
        <rect x="70" y="-120" width="660" height="1080" rx="10" fill="#14985f" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="70" y={-120 + i * 216} width="660" height="108" fill="#1aa86b" />
        ))}
        <g fill="none" stroke="#f4fff6" strokeWidth="8">
          <rect x="110" y="-60" width="580" height="960" />
          <path d="M110 420h580M260-60v70a140 140 0 0 0 280 0v-70M260 900v-70a140 140 0 0 1 280 0v70" />
          <circle cx="400" cy="420" r="96" />
        </g>
        <circle cx="400" cy="420" r="9" fill="#f4fff6" />
        {PLAYERS.map(([x, y, team], i) => (
          <g key={i} className="player" style={{ animationDelay: `${-i * 0.7}s` }}>
            <ellipse cx={x + 16} cy={y + 20} rx="30" ry="24" fill="#0b6f48" />
            <path d={`M${x - 33} ${y}q0-19 33-19t33 19-33 19-33-19z`} fill={team === 'a' ? '#ffd23c' : '#d3163a'} />
            <circle cx={x} cy={y} r="15" fill="#2a1a2b" />
          </g>
        ))}
        <g className="ball">
          <circle cx="9" cy="12" r="17" fill="#0b6f48" />
          <circle r="17" fill="#fff" />
          <path d="M0-7l7 5-3 8h-8l-3-8z" fill="#14153f" />
        </g>
      </g>
      <g transform="translate(150 610)">
        {SLOTS.map((slot, i) => {
          const taken = ORDER.indexOf(i) < booked
          return (
            <g key={slot} transform={`translate(${i * 132} 0)`} className={taken ? 'slot taken' : 'slot'}>
              <rect width="120" height="92" rx="16" />
              <text x="60" y="42" textAnchor="middle" fontSize="27" fontWeight="700">{slot}</text>
              <text x="60" y="70" textAnchor="middle" fontSize="19">{taken ? 'Booked' : 'Open'}</text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}
