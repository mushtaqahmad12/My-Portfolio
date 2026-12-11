import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { education, jobs, skills } from '../data/profile.js'

gsap.registerPlugin(ScrollTrigger)

const statement =
  'I build WordPress and Laravel websites for hotels, shops, clinics and trades. I take a site from design to launch, then keep it running.'

const words = skills.flatMap((s) => s.items)
const bands = [words.slice(0, 7), words.slice(7)]

export default function About() {
  const root = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.statement span', { opacity: 0.16 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 50%', scrub: true },
      })
      gsap.utils.toArray('.band').forEach((band, i) => {
        gsap.fromTo(band, { xPercent: i ? -32 : 0 }, {
          xPercent: i ? 0 : -32, ease: 'none',
          scrollTrigger: { trigger: '.bands', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })
      })
      gsap.from('.path-line', {
        scaleY: 0, ease: 'none',
        scrollTrigger: { trigger: '.path', start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
      })
      gsap.utils.toArray('.path li').forEach((li) => {
        gsap.from(li, { opacity: 0.2, x: 40, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 72%', toggleActions: 'play none none reverse' } })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="about" id="about" ref={root}>
      <h2 className="sr-only">About me</h2>
      <p className="statement">
        {statement.split(' ').map((word, i) => <span key={i}>{word} </span>)}
      </p>

      <div className="bands" aria-hidden="true">
        {bands.map((band, i) => (
          <p className="band" key={i}>
            {[...band, ...band, ...band].map((w, k) => <span key={k}>{w}</span>)}
          </p>
        ))}
      </div>

      <div className="about-grid">
        <div>
          <h3>Experience</h3>
          <div className="path">
            <span className="path-line" aria-hidden="true" />
            <ol>
              {jobs.map((j) => (
                <li key={j.company}>
                  <strong>{j.company}</strong>
                  <span>{j.role}, {j.period.toLowerCase()}</span>
                  <p>{j.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="about-side">
          <h3>Skills</h3>
          <dl>
            {skills.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
          <h3>Education</h3>
          <dl>
            {education.map((e) => (
              <div key={e.name}>
                <dt>{e.name}</dt>
                <dd>{e.place}, {e.period}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
