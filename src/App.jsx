import { useEffect, useState } from 'react'
import CTAButton from './components/CTAButton.jsx'
import Loader from './components/Loader.jsx'
import Logo from './components/Logo.jsx'
import SectionRenderer from './components/SectionRenderer.jsx'
import { useContent } from './hooks/useContent.js'

function Header({ navLinks, copy }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className={`site-header ${isMenuOpen ? 'menu-open' : ''}`}>
      <Logo />
      <button
        className="menu-toggle"
        type="button"
        aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-controls="primary-navigation"
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav id="primary-navigation" aria-label="Primary navigation">
        {navLinks.map((link) => (
          <a key={link.href} href={link.href} onClick={closeMenu}>
            {link.label}
          </a>
        ))}
        <CTAButton href="#contact" variant="compact">
          {copy.cta}
        </CTAButton>
      </nav>
      <CTAButton href="#contact" variant="compact">
        {copy.cta}
      </CTAButton>
      <button
        className="menu-backdrop"
        type="button"
        aria-label="Close navigation menu"
        onClick={closeMenu}
      />
    </header>
  )
}

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const content = useContent()
  const { navLinks, copy, sections } = content

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <Loader />
  }

  return (
    <>
      <Header navLinks={navLinks} copy={copy.header} />
      <main>
        {sections
          .filter((section) => section.visible !== false)
          .map((section) => (
            <SectionRenderer key={section.id} section={section} content={content} />
          ))}
      </main>
      <footer>
        <Logo />
        <p>{copy.footer.tagline}</p>
      </footer>
    </>
  )
}

export default App
