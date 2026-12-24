import { useEffect } from 'react'
import LanguageProvider from './i18n/LanguageProvider'
import BookingProvider from './booking/BookingProvider'
import Header from './components/Header'
import Hero from './components/Hero'
import Needs from './components/Needs'
import Cases from './components/Cases'
import Faq from './components/Faq'
import About from './components/About'
import Certificates from './components/Certificates'
import Results from './components/Results'
import Process from './components/Process'
import Portfolio from './components/Portfolio'
import Reviews from './components/Reviews'
import Contact from './components/Contact'
import Footer from './components/Footer'
import PrivacyPage from './components/PrivacyPage'
import { useRoute } from './route'
import './App.css'

function App() {
  const route = useRoute()

  /* Поява блоків із data-reveal під час прокручування (один спільний ефект на всю сторінку).
     Залежить від route: після повернення з #privacy блоки лендінгу монтуються наново */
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
  }, [route])

  /* Зміна сторінки: Privacy відкривається з верху, а на лендінгу прокручуємо до якоря з адреси
     (браузер пробує це зробити ще до того, як React намалює лендінг, і не знаходить елемента) */
  useEffect(() => {
    if (route === 'privacy') {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [route])

  return (
    <LanguageProvider>
      <BookingProvider>
        <main>
          {route === 'privacy' ? (
            <PrivacyPage />
          ) : (
            <>
              <Header />
              <Hero />
              <Needs />
              <Results />
              <Cases />
              <About />
              <Certificates />
              <Reviews />
              <Portfolio />
              <Process />
              <Faq />
              <Contact />
              <Footer />
            </>
          )}
        </main>
      </BookingProvider>
    </LanguageProvider>
  )
}

export default App
