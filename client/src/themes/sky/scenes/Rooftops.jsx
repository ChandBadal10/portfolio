// Kathmandu roofs at night: water tanks, unfinished pillars, a pagoda, and someone still coding.
const Windows = ({ x, y, cols, rows, lit = [] }) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect
      key={i}
      x={x + (i % cols) * 24}
      y={y + Math.floor(i / cols) * 34}
      width="13"
      height="19"
      rx="1.5"
      className={lit.includes(i) ? 'win lit' : 'win'}
      style={lit.includes(i) ? { animationDelay: `${(i * 1.7 + x * 0.01) % 9}s` } : undefined}
    />
  ))

const Tank = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M4 0v-12M30 0v-12" className="line" />
    <path d="M0-12v-24q0-5 5-6l5-4h14l5 4q5 1 5 6v24z" className="tank" />
    <path d="M0-20h34M0-29h34" className="tank-line" />
  </g>
)

const Pagoda = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-58 0h116v-16h-116zM-46-16h92v-12h-92z" className="b2" />
    <path d="M-30-28h60v-40h-60z" className="b2" />
    <path d="M-7-28v-26q7-9 14 0v26z" className="glow" />
    <path d="M-76-58q28-6 42-30h68q14 24 42 30l-3 7h-146z" className="roof" />
    <path d="M-21-88h42v-22h-42z" className="b2" />
    <path d="M-54-104q20-5 31-25h46q11 20 31 25l-3 6h-102z" className="roof" />
    <path d="M-13-129h26v-17h-26z" className="b2" />
    <path d="M-35-141q15-4 22-23l13-13 13 13q7 19 22 23l-2 5h-66z" className="roof" />
    <path d="M-3-176l3-26 3 26z" className="gold" />
  </g>
)

const Coder = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} className="coder">
    <circle cx="34" cy="-26" r="74" fill="url(#screen-light)" className="screen-light" />
    <path d="M-15 0q-3-32 7-41 9-6 16 2 7 12 6 39z" className="hoodie" />
    <circle cx="4" cy="-53" r="11.500" className="skin" />
    <path d="M-9-52q-2-16 13-16 11 1 11 9-8 1-13-1-1 9-6 12-4 0-5-4z" className="hair" />
    <path d="M2-31q10 11 23 13" className="arm" />
    <path d="M-12 0q14-13 34-9 8 2 8 9z" className="jeans" />
    <path d="M24-11h22l9-23h-3l-8 20h-20z" className="laptop" />
    <path d="M44-14l8-20" className="screen" />
  </g>
)

export default function Rooftops({ children }) {
  return (
    <svg className="roofs" viewBox="0 0 1600 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <radialGradient id="screen-light">
        <stop stopColor="#aee4ff" stopOpacity=".55" />
        <stop offset="1" stopColor="#aee4ff" stopOpacity="0" />
      </radialGradient>
      <g className="b1">
        <path d="M0 150h120v-26h90v44h110v-34h80v60h150v-40h130v52h140v-30h110v44h150v-60h90v30h130v-50h100v64h170v-44h130V300H0z" />
        <path d="M1330 140v-24M1356 140v-24M1382 140v-24" className="line" />
      </g>
      <Pagoda x={1040} y={224} />
      <Tank x={150} y={124} />
      <Tank x={740} y={206} />
      <g className="b2">
        <path d="M0 214h180v-20h170v44h230v-26h160v36h200v-26h230v-32h390v24h240V300H0z" />
        <path d="M204 194v-24M236 194v-24M268 194v-24M300 194v-24" className="line" />
        <path d="M1450 190v-26M1476 190v-26M1530 190v-26" className="line" />
      </g>
      <Tank x={1310} y={190} />
      <Windows x={24} y={232} cols={6} rows={2} lit={[1, 4, 9]} />
      <Windows x={206} y={222} cols={5} rows={2} lit={[2, 5]} />
      <Windows x={770} y={262} cols={7} rows={1} lit={[1, 2, 5]} />
      <Windows x={1208} y={216} cols={7} rows={2} lit={[0, 3, 5, 9, 12]} />
      <Windows x={1424} y={234} cols={6} rows={1} lit={[1, 4]} />
      <Coder x={1236} y={190} />
      {children}
    </svg>
  )
}
