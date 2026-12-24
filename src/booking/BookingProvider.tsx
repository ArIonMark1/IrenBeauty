import { useState, type ReactNode } from 'react'
import { BookingContext } from './context'
import type { Topic } from './api'

export default function BookingProvider({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<Topic>('general')
  return <BookingContext.Provider value={{ topic, setTopic }}>{children}</BookingContext.Provider>
}
