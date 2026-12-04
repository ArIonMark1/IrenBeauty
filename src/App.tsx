import { useEffect } from 'react'
import LanguageProvider from './i18n/LanguageProvider'
import BookingProvider from './booking/BookingProvider'
import Header from './components/Header'
import Hero from './components/Hero'
import Highlights from './components/Highlights'
import About from './components/About'
import Results from './components/Results'
import Process from './components/Process'
import Portfolio from './components/Portfolio'
import Reviews from './components/Reviews'
import Contact from './components/Contact'
import Footer from './components/Footer'
import StickyCta from './components/StickyCta'
import './App.css'

function App() {
  /* Поява блоків із data-reveal під час прокручування (один спільний ефект на всю сторінку) */
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <LanguageProvider>
      <BookingProvider>
        <main>
          <Header />
          <Hero />
          <Highlights />
          <Results />
          <About />
          <Process />
          <Portfolio />
          <Reviews />
          <Contact />
          <Footer />
          <StickyCta />
        </main>
      </BookingProvider>
    </LanguageProvider>
  )
}

export default App
