import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { codeProjects } from '../data/projects.js'
import { asset } from '../lib.js'

gsap.registerPlugin(ScrollTrigger)

// Each app tips towards the pointer, with a light that follows it.
const tip = (e) => {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - box.left) / box.width
  const y = (e.clientY - box.top) / box.height
  e.currentTarget.style.setProperty('--x', `${x * 100}%`)
  e.currentTarget.style.setProperty('--y', `${y * 100}%`)
  gsap.to(e.currentTarget, { rotateY: (x - 0.5) * 9, rotateX: (0.5 - y) * 9, duration: 0.5, ease: 'power2.out', overwrite: 'auto' })
}
const rest = (e) => gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'power3.out', overwrite: 'auto' })

export default function Code() {
  const root = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.app-slot').forEach((slot, i) => {
        gsap.from(slot, {
          y: i % 2 ? 190 : 80, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: 0.6 },
        })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="code" id="code" ref={root}>
      <div className="code-head">
        <h2>Apps you can read</h2>
        <p>These are my own projects. All of the code is on GitHub.</p>
      </div>
      <ul className="apps">
        {codeProjects.map((p) => (
          <li className="app-slot" key={p.id}>
            <a className="app" href={p.url} target="_blank" rel="noreferrer" onPointerMove={tip} onPointerLeave={rest}>
              <img src={asset(`code/${p.id}.webp`)} alt="" width="800" height="500" loading="lazy" decoding="async" />
              <h3>{p.name}</h3>
              <p>{p.text}</p>
              <p className="app-tech">{p.tech}</p>
              <span className="app-link">Read the code on GitHub</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
