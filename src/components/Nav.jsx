import { useEffect, useState } from 'react'
import { profile } from '../data/profile.js'
import Icon from './Icon.jsx'

const sections = [
  { id: 'work', label: 'Work', icon: 'work' },
  { id: 'code', label: 'Code', icon: 'code' },
  { id: 'about', label: 'About', icon: 'about' },
  { id: 'contact', label: 'Contact', icon: 'email' },
]

export default function Nav() {
  const [active, setActive] = useState(null)

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id))
    const sync = () => {
      const line = window.innerHeight * 0.36
      const section = targets.findLast((target) => target.getBoundingClientRect().top <= line)
      setActive(section?.id ?? null)
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  return (
    <header className="nav">
      <a className="nav-name" href="#top"><span aria-hidden="true">MA</span>{profile.name}</a>
      <nav aria-label="Sections">
        {sections.map(({ id, label, icon }) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
            <Icon name={icon} />
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
