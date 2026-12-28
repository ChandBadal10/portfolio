// One small landmark for each stop on the path, in the same order as `trail` in content.js.
const Shadow = ({ rx = 120 }) => <ellipse cx="150" cy="246" rx={rx} ry="13" fill="#14153f" opacity=".16" />

const School = () => (
  <>
    <Shadow rx={138} />
    <path d="M26 244V130h230v114z" fill="#fff4d6" />
    <path d="M176 244V130h80v114z" fill="#ead9ab" />
    <path d="M10 134l36-50h190l36 50z" fill="#c8323a" />
    <path d="M190 134l-14-50h60l36 50z" fill="#9e2130" />
    <path d="M118 244v-58q23-22 46 0v58z" fill="#7a3b1d" />
    <path d="M48 154h46v40H48zM192 154h46v40h-46z" fill="#3a7fc4" />
    <path d="M71 154v40M215 154v40M48 174h46M192 174h46" stroke="#fff4d6" strokeWidth="4" />
    <path d="M141 84V16" stroke="#14153f" strokeWidth="5" />
    <g className="wave"><path d="M143 18l44 22h-26l26 26h-44z" fill="#d3163a" stroke="#1c2a9c" strokeWidth="4" strokeLinejoin="round" /></g>
  </>
)

const College = () => (
  <>
    <Shadow rx={128} />
    <path d="M44 244V60h212v184z" fill="#c4633c" />
    <path d="M190 244V60h66v184z" fill="#9c4627" />
    <path d="M34 62h232V44H34z" fill="#7c3218" />
    <path d="M44 106h212M44 152h212M44 198h212" stroke="#e08a5e" strokeWidth="5" />
    {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
      (r < 3 || c !== 2) && <rect key={`${r}${c}`} x={62 + c * 39} y={70 + r * 46} width="23" height="26" rx="2" fill={(r * 3 + c) % 4 === 1 ? '#ffe08a' : '#2b3f8f'} />
    )))}
    <path d="M134 244v-36q16-14 33 0v36z" fill="#3a1a10" />
    <path d="M150 0l52 20-52 20-52-20z" fill="#14153f" />
    <path d="M122 30v14q28 14 56 0V30l-28 11z" fill="#2b2f6e" />
  </>
)

const Signpost = () => (
  <>
    <Shadow rx={52} />
    <path d="M143 246V20h15v226z" fill="#7a3b1d" />
    <g fontSize="25" fontWeight="650" fill="#4a2010">
      <g className="plank"><path d="M38 34h182l26 22-26 22H38z" fill="#fff0c9" /><text x="60" y="65">Movie search</text></g>
      <g className="plank"><path d="M262 92H108l-26 22 26 22h154z" fill="#ffd77a" /><text x="118" y="123">Weather</text></g>
      <g className="plank"><path d="M38 150h178l26 22-26 22H38z" fill="#fff0c9" /><text x="60" y="181">Tic-tac-toe</text></g>
    </g>
  </>
)

const Goal = () => (
  <>
    <Shadow rx={140} />
    <path d="M58 80L22 240M242 80l36 160M22 240h256" stroke="#dfe9df" strokeWidth="6" fill="none" />
    <path d="M58 104h184M50 134h200M43 164h214M36 194h228M90 80v160M122 80v160M150 80v160M178 80v160M210 80v160" stroke="#fff" strokeWidth="2" opacity=".75" />
    <path d="M40 244V72h220v172" stroke="#fff" strokeWidth="14" fill="none" strokeLinejoin="round" />
    <g className="shot">
      <circle cx="150" cy="222" r="23" fill="#fff" />
      <path d="M150 211l11 8-4 13h-14l-4-13z" fill="#14153f" />
      <path d="M130 212l8 4M170 212l-8 4M143 243l2-8M157 243l-2-8" stroke="#14153f" strokeWidth="4" />
    </g>
  </>
)

const Desk = () => (
  <>
    <Shadow rx={142} />
    <path d="M40 244v-64M260 244v-64" stroke="#5b2c15" strokeWidth="13" />
    <path d="M14 168h272v18H14z" fill="#a8562b" />
    <path d="M100 168v-24h24v24" fill="#14153f" />
    <rect x="34" y="40" width="156" height="108" rx="10" fill="#14153f" />
    <rect x="43" y="49" width="138" height="90" rx="4" fill="#26349c" />
    <g className="code" strokeWidth="7" strokeLinecap="round">
      <path d="M56 66h44" stroke="#ffc21a" /><path d="M70 82h70" stroke="#fff" /><path d="M70 98h48" stroke="#ff8b98" /><path d="M56 114h84" stroke="#9fdcff" />
    </g>
    <path d="M204 168l9-58h62l-9 58z" fill="#c6cff2" />
    <path d="M196 168h72v6h-72z" fill="#8e9ad0" />
    <path d="M148 168l-3-26h30l-3 26z" fill="#fff" />
    <path d="M147 147h26l-1 8h-24z" fill="#b8733d" />
    <path className="steam" d="M155 136q-7-9 0-18M166 136q-7-9 0-18" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
  </>
)

const Summit = () => (
  <>
    <Shadow rx={110} />
    <path d="M44 246q4-42 48-40 6-30 44-30 10-32 40-24 34 4 30 40 48 4 50 54z" fill="#93a5bd" />
    <path d="M150 246q34-46 56-54 48 4 50 54zM92 206q22 6 24 40H78zM136 176q26 0 30 24-28 4-30-24z" fill="#6f83a1" />
    <path d="M158 156V30" stroke="#ffc21a" strokeWidth="6" />
    <path d="M158 22l80 30-80 30-80-30z" fill="#14153f" />
    <path d="M112 66v28q46 24 92 0V66l-46 17z" fill="#2f3590" />
    <g className="tassel"><path d="M236 52v44" stroke="#ffc21a" strokeWidth="5" /><path d="M228 94h16l3 26h-22z" fill="#ffc21a" /></g>
  </>
)

const ALL = [School, College, Goal, Desk, Signpost, Summit]

export default function Landmark({ index }) {
  const Drawing = ALL[index]
  if (!Drawing) return null
  return (
    <svg className="landmark" viewBox="0 0 300 262" aria-hidden="true">
      <Drawing />
    </svg>
  )
}
