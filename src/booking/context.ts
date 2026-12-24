import { createContext, useContext } from 'react'
import type { Topic } from './api'

/*
  What the client wants to talk about at the consultation. A click on a treatment (services list,
  footer) sets it and the form shows it; without a choice it stays "general" (I would like advice).
*/
export type Booking = { topic: Topic; setTopic: (topic: Topic) => void }

export const BookingContext = createContext<Booking>({ topic: 'general', setTopic: () => {} })

export const useBooking = () => useContext(BookingContext)
