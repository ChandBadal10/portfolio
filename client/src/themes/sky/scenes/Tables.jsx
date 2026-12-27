import { useEffect, useState } from 'react'

const TABLES = [
  { x: 250, y: 235, r: 104, seats: 6 },
  { x: 560, y: 185, r: 74, seats: 4 },
  { x: 610, y: 460, r: 112, seats: 6 },
  { x: 270, y: 560, r: 78, seats: 4 },
]
let count = 0
const SEATS = TABLES.map((t) => Array.from({ length: t.seats }, (_, i) => ({ id: count++, turn: (i / t.seats) * 360 })))
const PARTIES = [2, 6, 8, 12, 16, 20] // seats taken after each new booking

// The dining room from above. Each booking takes seats away from the 7:30 slot.
export default function Tables({ active }) {
  const [step, setStep] = useState(1)

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setStep((n) => (n + 1) % PARTIES.length), 1500)
    return () => clearInterval(id)
  }, [active])

  const taken = PARTIES[step]
  const left = count - taken

  return (
    <svg viewBox="0 0 800 800" className="scene tables">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${-100 + i * 140} 900L${200 + i * 140}-100`} stroke="#b7182f" strokeWidth="58" />
      ))}
      {TABLES.map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y})`}>
          <ellipse cx="22" cy="30" rx={t.r + 34} ry={t.r + 28} fill="#8f1024" opacity=".7" />
          {SEATS[i].map((seat) => (
            <g key={seat.id} transform={`rotate(${seat.turn}) translate(0 ${-t.r - 16})`}>
              <rect x="-27" y="-24" width="54" height="50" rx="19" className={seat.id < taken ? 'chair taken' : 'chair'} />
            </g>
          ))}
          <circle r={t.r} fill="#fff7ea" />
          <circle r={t.r - 9} fill="none" stroke="#f0d9b8" strokeWidth="3" />
          {SEATS[i].map((seat) => (
            <g key={seat.id} transform={`rotate(${seat.turn}) translate(0 ${-t.r + 34})`} className={seat.id < taken ? 'plate served' : 'plate'}>
              <circle r="21" fill="#fff" stroke="#e7c89c" strokeWidth="3" />
              <circle r="11" className="food" />
            </g>
          ))}
          <circle r="14" fill="#2f8f4e" />
          <circle cx="-5" cy="-5" r="8" fill="#ff9d2e" />
        </g>
      ))}
      <g transform="translate(118 690)">
        <rect width="470" height="78" rx="39" fill="#fff7ea" />
        <text x="38" y="50" fontSize="30" fontWeight="650" fill="#4b0a18">
          {left ? `7:30 pm, ${left} seats left` : '7:30 pm, fully booked'}
        </text>
        <circle cx="426" cy="39" r="14" fill={left ? '#2f8f4e' : '#c8203a'} />
      </g>
    </svg>
  )
}
