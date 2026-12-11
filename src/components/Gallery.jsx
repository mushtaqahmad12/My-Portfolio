import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { others } from '../data/projects.js'
import { asset } from '../lib.js'

gsap.registerPlugin(ScrollTrigger)

const half = Math.ceil(others.length / 2)
const rows = [others.slice(0, half), others.slice(half)]

// Two rows that slide in opposite directions while the page scrolls.
// On phones, and with reduced motion, each row is a normal sideways scroller.
export default function Gallery({ onOpen }) {
  const root = useRef(null)
  const trigger = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      const [a, b] = gsap.utils.toArray('.row')
      const extra = (row) => Math.min(0, root.current.clientWidth - row.scrollWidth)
      const bend = gsap.quickTo('.tile', 'skewX', { duration: 0.5, ease: 'power3' })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current, start: 'top top', end: '+=150%', pin: true, scrub: 0.5, invalidateOnRefresh: true,
          onUpdate: (self) => bend(gsap.utils.clamp(-7, 7, self.getVelocity() / -260)),
          onScrubComplete: () => bend(0),
        },
      })
      tl.fromTo(a, { x: 0 }, { x: () => extra(a) }, 0)
      tl.fromTo(b, { x: () => extra(b) }, { x: 0 }, 0)
      trigger.current = tl.scrollTrigger
      root.current.classList.add('is-sliding')
      return () => {
        trigger.current = null
        root.current?.classList.remove('is-sliding')
      }
    })
    return () => mm.revert()
  }, [])

  // Keyboard users: bring the focused site into view by moving the page scroll.
  const reveal = (e, row, i) => {
    const st = trigger.current
    if (!st || !e.currentTarget.matches(':focus-visible')) return
    const along = i / (rows[row].length - 1)
    st.scroll(st.start + (st.end - st.start) * (row === 0 ? along : 1 - along))
  }

  return (
    <section className="gallery" ref={root}>
      <h2>And {others.length} more</h2>
      {rows.map((row, r) => (
        <ul className="row" key={r}>
          {row.map((p, i) => (
            <li className="tile" key={p.id}>
              <button type="button" onFocus={(e) => reveal(e, r, i)} onClick={(e) => onOpen(p, e.currentTarget.querySelector('img'))}>
                <span className="tile-shot">
                  <img src={asset(`work/${p.id}.webp`)} alt="" width="800" height="500" decoding="async" loading="lazy" />
                </span>
                <strong>{p.name}</strong>
                <span>{p.sector}</span>
              </button>
            </li>
          ))}
        </ul>
      ))}
    </section>
  )
}
