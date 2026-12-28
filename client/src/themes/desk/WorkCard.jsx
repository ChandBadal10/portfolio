import { posters } from './art/Posters'
import { Link } from '../../lib/route'

export default function WorkCard({ project, wide }) {
  const Poster = posters[project.id]
  return (
    <Link className={wide ? 'card wide' : 'card'} to={`/works#${project.id}`}>
      <span className="card-pic">
        {Poster ? <Poster /> : <img src={project.screens[0].src} alt="" width="1800" height="1125" loading="lazy" />}
      </span>
      <span className="card-bar">
        <b>{project.name}</b>
        <span className="card-more">
          <span>
            {project.line}
            <i>{project.stack.join(', ')}</i>
          </span>
        </span>
      </span>
    </Link>
  )
}
