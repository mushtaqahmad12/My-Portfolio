import Icon from './Icon.jsx'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from '../data/projects.js'
import { profile } from '../data/profile.js'
import { asset, calm } from '../lib.js'

gsap.registerPlugin(ScrollTrigger)

export default function Hero({ onOpen }) {
  const root = useRef(null)
  const canvas = useRef(null)
  const ring = useRef(null)
  const [front, setFront] = useState(0)
  const [playing, setPlaying] = useState(() => !calm())
  const [flat, setFlat] = useState(false) // true when the browser has no WebGL

  useEffect(() => {
    let alive = true
    let ctx
    const still = calm()

    // Three.js loads after the text is on screen, so the headline never waits for it.
    import('../three/ring.js')
      .then(({ createRing }) => {
        if (!alive) return
        const r = createRing({
          canvas: canvas.current,
          images: projects.map((p) => asset(`work/ring/${p.id}.webp`)),
          characterPath: asset('character/'),
          still,
          onFront: setFront,
          onSelect: (i) => onOpen(projects[i]),
          onPlayChange: setPlaying,
        })
        ring.current = r
        if (still) return

        ctx = gsap.context(() => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
          })
          // Name parts, character sinks, ring opens, and the count appears inside it.
          tl.to('.hero-text', { y: 60, autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 0)
          tl.to('.hero-name .word:first-child', { xPercent: -130, duration: 0.6, ease: 'power1.in' }, 0)
          tl.to('.hero-name .word:last-child', { xPercent: 130, duration: 0.6, ease: 'power1.in' }, 0)
          tl.to(r.view, { leave: 1, duration: 0.65, ease: 'power1.inOut' }, 0.05)
          tl.to(r.view, { tilt: 0.36, dolly: 1, duration: 0.85, ease: 'power1.inOut' }, 0)
          tl.to(r.view, { scrollSpin: -2.6, duration: 1, ease: 'none' }, 0)
          tl.fromTo('.hero-count', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out' }, 0.5)
        }, root)
      })
      .catch((error) => {
        console.warn('3D ring unavailable, showing the image strip instead.', error)
        if (alive) setFlat(true)
      })

    return () => {
      alive = false
      ctx?.revert()
      ring.current?.destroy()
      ring.current = null
    }
  }, [onOpen])

  // Opening: the letters of the name rise one after another.
  useEffect(() => {
    if (calm()) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-name i', { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.045, delay: 0.1 })
      gsap.from('.hero-text > *', { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.7 })
    }, root)
    return () => ctx.revert()
  }, [])

  const current = projects[front]

  return (
    <section className={flat ? 'hero hero-flat' : 'hero'} id="top" ref={root}>
      <div className="hero-stage">
        <h1 className="hero-name" aria-label={profile.name}>
          {profile.name.split(' ').map((word) => (
            <span className="word" key={word} aria-hidden="true">
              {[...word].map((letter, i) => <i key={i}>{letter}</i>)}
            </span>
          ))}
        </h1>
        {flat
          ? <img className="hero-person" src={asset('mushtaq-ahmed.webp')} alt="" width="760" height="1083" />
          : <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />}
        {!flat && !calm() && (
          <p className="hero-count" aria-hidden="true"><strong>{projects.length}</strong> client websites</p>
        )}

        <div className="hero-text">
          <p className="hero-role">WordPress and Laravel developer in Karachi</p>
          <p>I have worked on {projects.length} client sites. {flat ? 'Scroll sideways' : 'Drag the ring'} to look through them.</p>
          <div className="actions">
            <a className="button" href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" /><span>WhatsApp me</span></a>
            <a className="button button-line" href={asset(profile.resume)} download><Icon name="download" /><span>Download CV</span></a>
          </div>
        </div>

        {flat ? (
          <ul className="hero-strip">
            {projects.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onOpen(p)}>
                  <img src={asset(`work/ring/${p.id}.webp`)} alt={p.name} width="512" height="320" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="hero-bar">
            <button type="button" className="hero-current" onClick={() => onOpen(current)}>
              <strong>{current.name}</strong>
              <span>{current.sector}</span>
            </button>
            <div className="hero-controls">
              <button type="button" onClick={() => ring.current?.step(-1)} aria-label="Previous site">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <button type="button" onClick={() => ring.current?.setPlaying(!playing)} aria-label={playing ? 'Stop the ring' : 'Turn the ring'}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5l11 7-11 7z" />}</svg>
              </button>
              <button type="button" onClick={() => ring.current?.step(1)} aria-label="Next site">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
