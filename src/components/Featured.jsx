import Icon from './Icon.jsx'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { featured } from '../data/projects.js'
import { asset, domain } from '../lib.js'

gsap.registerPlugin(ScrollTrigger)

// Large cards that stack on top of each other. CSS `sticky` holds them, GSAP pushes the covered ones back.
export default function Featured() {
  const root = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.card')
      cards.forEach((card, i) => {
        gsap.from(card.querySelector('.card-shot'), {
          yPercent: 28, rotateX: 24, rotateZ: 3, scale: 0.86, ease: 'none',
          scrollTrigger: { trigger: card.parentElement, start: 'top bottom', end: 'top 12%', scrub: 0.4 },
        })
        const next = cards[i + 1]
        if (!next) return
        gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, {
          scale: 0.9, filter: 'brightness(0.4)', ease: 'none',
          scrollTrigger: { trigger: next.parentElement, start: 'top bottom', end: 'top 12%', scrub: true },
        })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="featured" id="work" ref={root}>
      <h2 className="sr-only">Selected client websites</h2>
      {featured.map((p) => (
        <div className="card-slot" key={p.id}>
          <article className="card" style={{ '--card': p.color }}>
            <div className="card-info">
              <h3>{p.name}</h3>
              <p className="card-sector">{p.sector}</p>
              <p>{p.text}</p>
              <p className="card-tech">
                Built with {p.tech.join(', ')}.{p.team && ' Team project with colleagues.'}
              </p>
              <a className="button button-white" href={p.url} target="_blank" rel="noreferrer"><Icon name="external" /><span>Visit {domain(p.url)}</span></a>
            </div>
            <div className="card-stage">
              <img className="card-shot" src={asset(`work/${p.id}.webp`)} alt={`${p.name} home page`} width="800" height="500" loading="lazy" decoding="async" />
            </div>
          </article>
        </div>
      ))}
    </section>
  )
}
