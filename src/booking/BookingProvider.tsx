import { useState, type ReactNode } from 'react'
import { BookingContext, type ServiceKey } from './context'
import type { Topic } from './api'

export default function BookingProvider({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<Topic>('general')
  const [openService, showService] = useState<ServiceKey>('skincare')
  return <BookingContext.Provider value={{ topic, setTopic, openService, showService }}>{children}</BookingContext.Provider>
}
