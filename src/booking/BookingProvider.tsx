import { useState, type ReactNode } from 'react'
import { BookingContext } from './context'

export default function BookingProvider({ children }: { children: ReactNode }) {
  const [service, setService] = useState<number | null>(null)
  return <BookingContext.Provider value={{ service, setService }}>{children}</BookingContext.Provider>
}
