import { useState } from 'react'
import { MODULES } from '../../data/hospital'

const VERBS = [['GET', 'reads'], ['POST', 'creates'], ['PATCH', 'changes']]

export default function ApiMap() {
  const [open, setOpen] = useState('patients')
  const routes = MODULES.find(([name]) => name === open)[1]

  return (
    <figure className="api">
      <div className="api-modules" role="group" aria-label="API modules">
        {MODULES.map(([name, list]) => (
          <button key={name} type="button" aria-pressed={name === open} onClick={() => setOpen(name)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(name)}>
            <span>{name.replace('-', ' ')}</span>
            <span className="api-cells" aria-label={`${list.length} endpoints`}>
              {list.map(([verb, path]) => <i key={verb + path} className={verb.toLowerCase()} />)}
            </span>
          </button>
        ))}
      </div>
      <div className="api-routes">
        <ul key={open}>
          {routes.map(([verb, path], i) => (
            <li key={verb + path} style={{ '--i': i }}>
              <span className={`verb ${verb.toLowerCase()}`}>{verb}</span>
              <code>/{open}{path}</code>
            </li>
          ))}
        </ul>
        <figcaption>
          {VERBS.map(([verb, does]) => (
            <span key={verb}><i className={verb.toLowerCase()} />{verb} {does}</span>
          ))}
        </figcaption>
      </div>
    </figure>
  )
}
