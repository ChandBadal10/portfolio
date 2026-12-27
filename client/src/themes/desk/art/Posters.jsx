import { MODULES } from '../../../data/hospital'
import { STEPS } from '../../../data/mero-event'

const total = MODULES.reduce((sum, [, routes]) => sum + routes.length, 0)
const TINT = { GET: '#ffffff', POST: '#f2a62b', PATCH: '#7fb9c4' }

/** One square per endpoint, one column per module. */
export const ApiPoster = () => (
  <svg viewBox="0 0 480 300" className="poster" style={{ background: '#14596b' }} role="img" aria-label={`${total} endpoints in ${MODULES.length} modules`}>
    <text x="40" y="66" fill="#fff" fontSize="34" fontWeight="800" letterSpacing="-1">{total} endpoints</text>
    <text x="40" y="92" fill="#cfe3e6" fontSize="16" fontWeight="500">in {MODULES.length} modules</text>
    {MODULES.map(([name, routes], x) =>
      routes.map(([verb], y) => <rect key={name + y} className="cell" x={40 + x * 41} y={228 - y * 17} width="31" height="12" rx="3" fill={TINT[verb]} style={{ '--n': x + y }} />),
    )}
  </svg>
)

const SPOT = [[88, 56], [222, 104], [372, 56], [400, 150], [262, 206], [104, 162]]

/** The path a request takes through the data model. */
export const ModelPoster = () => (
  <svg viewBox="0 0 480 300" className="poster" style={{ background: '#f2a62b' }} role="img" aria-label={`Data model: ${STEPS.map((s) => s.model).join(', ')}`}>
    <path d={`M${SPOT.map((p) => p.join(' ')).join(' L')}`} fill="none" stroke="#2b2d33" strokeWidth="3" className="route" />
    {STEPS.map(({ model }, i) => {
      const label = model.replace(/([a-z])([A-Z])/, '$1 $2').replace('Event Request', 'Request').replace('Vendor Invitation', 'Invitation')
      const width = label.length * 9.5 + 34
      return (
        <g key={model} transform={`translate(${SPOT[i][0] - width / 2} ${SPOT[i][1] - 18})`}>
          <rect width={width} height="36" rx="8" fill={i === STEPS.length - 1 ? '#d92b4b' : '#fff'} />
          <text x={width / 2} y="24" textAnchor="middle" fontSize="17" fontWeight="700" fill={i === STEPS.length - 1 ? '#fff' : '#2b2d33'}>{label}</text>
        </g>
      )
    })}
  </svg>
)

export const posters = { hospital: ApiPoster, 'mero-event': ModelPoster }
