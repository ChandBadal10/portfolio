import { useRef, useState } from 'react'
import { alsoUsed, projects } from '../../content'
import { calm, gsap, useGSAP } from '../../lib/motion'
import { reveal } from './reveal'

const ORDER = ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Express', 'NestJS', 'MongoDB', 'PostgreSQL', 'Prisma', 'JWT', 'Swagger', 'Email']
const used = new Set(projects.flatMap((p) => p.uses))
const rows = [...ORDER.filter((s) => used.has(s)), ...[...used].filter((s) => !ORDER.includes(s))]

export default function Skills() {
  const root = useRef(null)
  const [at, setAt] = useState({ skill: null, project: null })

  useGSAP(
    () => {
      reveal()
      if (calm()) return
      gsap.from('.mark', { scale: 0, duration: 0.6, ease: 'expo.out', stagger: { amount: 0.9, from: 'start' }, scrollTrigger: { trigger: '.matrix', start: 'top 70%' } })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="skills" className="skills">
      <div className="section-head">
        <h2 data-lines>Skills</h2>
        <p data-rise>What each project uses, read from its code.</p>
      </div>
      <table className="matrix" onPointerLeave={() => setAt({ skill: null, project: null })}>
        <thead>
          <tr>
            <th scope="col"><span className="sr">Skill</span></th>
            {projects.map((p) => (
              <th key={p.id} scope="col" className={at.project === p.id ? 'on' : undefined}>
                <a href={`#${p.id}`}>{p.name}</a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((skill) => (
            <tr key={skill} className={at.skill === skill ? 'on' : undefined}>
              <th scope="row">{skill}</th>
              {projects.map((p) => {
                const yes = p.uses.includes(skill)
                return (
                  <td key={p.id} className={at.project === p.id ? 'on' : undefined} onPointerEnter={() => setAt({ skill, project: p.id })}>
                    {yes && <span className="mark" />}
                    <span className="sr">{yes ? 'Yes' : 'No'}</span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="also" data-rise>
        <b>Also used:</b> {alsoUsed.slice(0, -1).join(', ')} and {alsoUsed.at(-1)}.
      </p>
    </section>
  )
}
