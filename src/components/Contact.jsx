import Icon from './Icon.jsx'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { profile } from '../data/profile.js'

gsap.registerPlugin(ScrollTrigger)

const socialIcons = {
  LinkedIn: 'M6 9H3v12h3V9ZM4.5 3a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5ZM11 9H8v12h3v-6.5a2.5 2.5 0 0 1 5 0V21h3v-7a5 5 0 0 0-8-4V9Z',
  GitHub: 'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.58 9.58 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z',
  Instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z',
  Facebook: 'M14 22v-9h3l.5-4H14V7c0-1 .3-2 2-2h2V2.3a21 21 0 0 0-3-.3c-3 0-5 1.8-5 5v2H7v4h3v9h4Z',
}

export default function Contact() {
  const root = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.contact-title span', {
        yPercent: 110, ease: 'power3.out', duration: 1, stagger: 0.12,
        scrollTrigger: { trigger: '.contact-title', start: 'top 85%' },
      })
      gsap.from('.contact-sheet', {
        clipPath: 'inset(12% 8% 0% 8% round 60px)', ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 15%', scrub: true },
      })
    })
    return () => mm.revert()
  }, [])

  const send = (e) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = `Hi Mushtaq, this is ${data.get('name').trim()}.\n\n${data.get('message').trim()}`
    if (e.nativeEvent.submitter?.value === 'email') {
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Website project')}&body=${encodeURIComponent(text)}`
    } else {
      window.open(`https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    }
  }

  return (
    <footer className="contact" id="contact" ref={root}>
      <div className="contact-sheet">
      <h2 className="contact-title"><b><span>Tell me what</span></b> <b><span>you need built</span></b></h2>
      <div className="contact-main">
        <div>
          <p>Write your message here. It opens in WhatsApp or your email app, ready to send.</p>
          <ul className="contact-direct">
            <li>
              <a href={`tel:${profile.phoneLink}`}>
                <span className="contact-icon contact-icon-phone">
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                    <path d="M5 3h4l2 5-3 2a13 13 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z" />
                  </svg>
                </span>
                <span>{profile.phone}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`}>
                <span className="contact-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="3" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                </span>
                <span>{profile.email}</span>
              </a>
            </li>
          </ul>
        </div>
        <form onSubmit={send}>
          <label>
            Your name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            What do you need?
            <textarea name="message" rows="5" required />
          </label>
          <div className="actions">
            <button className="button" type="submit" value="whatsapp"><Icon name="whatsapp" /><span>Continue in WhatsApp</span></button>
            <button className="button button-line" type="submit" value="email"><Icon name="email" /><span>Continue by email</span></button>
          </div>
        </form>
      </div>
      <div className="contact-end">
        <p>{profile.name}, Karachi, {new Date().getFullYear()}</p>
        <ul>
          {profile.links.map((l) => (
            <li key={l.label}>
              <a className="contact-icon" href={l.href} target="_blank" rel="noreferrer" aria-label={l.label} title={l.label}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <path d={socialIcons[l.label]} />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </footer>
  )
}
