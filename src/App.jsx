import { useCallback, useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Featured from './components/Featured.jsx'
import Gallery from './components/Gallery.jsx'
import Code from './components/Code.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import ProjectDialog from './components/ProjectDialog.jsx'

export default function App() {
  // `from` is the picture that was clicked. The window grows out of it.
  const [opened, setOpened] = useState(null)
  const open = useCallback((project, from = null) => setOpened({ project, from }), [])
  const close = useCallback(() => setOpened(null), [])

  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <Nav />
      <main>
        <Hero onOpen={open} />
        <Featured />
        <Gallery onOpen={open} />
        <Code />
        <About />
        <Contact />
      </main>
      <ProjectDialog opened={opened} onClose={close} />
    </>
  )
}
