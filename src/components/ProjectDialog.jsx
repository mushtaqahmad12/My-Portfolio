import Icon from './Icon.jsx'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { asset, calm, domain } from '../lib.js'

export default function ProjectDialog({ opened, onClose }) {
  const dialog = useRef(null)
  const project = opened?.project

  useEffect(() => {
    const el = dialog.current
    if (!opened) return
    el.showModal()
    document.documentElement.classList.add('locked')
    const ctx = gsap.context(() => {
      if (calm()) return
      const picture = el.querySelector('img')
      if (!opened.from) {
        gsap.from(el, { y: 60, scale: 0.94, opacity: 0, duration: 0.5, ease: 'power3.out' })
        return
      }
      const a = opened.from.getBoundingClientRect()
      const b = picture.getBoundingClientRect()
      gsap.set(el, { overflow: 'visible' })
      gsap.from(picture, {
        x: a.left - b.left, y: a.top - b.top, scaleX: a.width / b.width, scaleY: a.height / b.height,
        transformOrigin: '0 0', duration: 0.65, ease: 'expo.inOut',
        onComplete: () => gsap.set(el, { clearProps: 'overflow' }),
      })
      gsap.from('.project-info', { opacity: 0, x: 40, duration: 0.5, delay: 0.3, ease: 'power3.out' })
      gsap.from(el, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.5, delay: 0.1 })
    }, el)
    return () => {
      ctx.revert()
      document.documentElement.classList.remove('locked')
      el.close()
    }
  }, [opened])

  // Esc fires `cancel`. Handling it here keeps React in step with the dialog.
  return (
    <dialog
      ref={dialog}
      className="project"
      aria-labelledby="project-name"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === dialog.current) onClose() }}
    >
      {project && (
        <div className="project-body">
          <img src={asset(`work/${project.id}.webp`)} alt={`${project.name} home page`} width="800" height="500" />
          <div className="project-info">
            <h2 id="project-name">{project.name}</h2>
            <p className="project-sector">{project.sector}</p>
            <p>{project.text}</p>
            <dl>
              <div><dt>Built with</dt><dd>{project.tech.join(', ')}</dd></div>
              {project.team && <div><dt>My part</dt><dd>Team project with colleagues</dd></div>}
            </dl>
            <div className="actions">
              <a className="button" href={project.url} target="_blank" rel="noreferrer"><Icon name="external" /><span>Visit {domain(project.url)}</span></a>
              <button type="button" className="button button-line" onClick={onClose}><Icon name="close" /><span>Close</span></button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
