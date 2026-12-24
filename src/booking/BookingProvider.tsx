import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { BookingContext, type ServiceKey } from './context'
import type { Topic } from './api'

export default function BookingProvider({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<Topic>('general')
  const [openService, showService] = useState<ServiceKey>('skincare')

  /* The list must already have its final height when we scroll, so this change skips the row animation */
  const goToService = (key: ServiceKey) => {
    const heading = document.getElementById(`service-${key}`)
    const list = heading?.closest('.results-list')
    list?.classList.add('is-instant')
    flushSync(() => showService(key))
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start' })
    requestAnimationFrame(() => list?.classList.remove('is-instant'))
  }

  return <BookingContext.Provider value={{ topic, setTopic, openService, showService, goToService }}>{children}</BookingContext.Provider>
}
