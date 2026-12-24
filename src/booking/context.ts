import { createContext, useContext } from 'react'
import type { Topic } from './api'

export type ServiceKey = Exclude<Topic, 'general'>

/*
  topic: what the client wants to talk about at the consultation; a click on "talk about it" sets it and
  the form shows it; without a choice it stays "general" (I would like advice).
  openService: the open row of the treatments list. showService opens a row in place; goToService is for
  links from other blocks: it opens the row, moves focus to its heading and scrolls there.
*/
export type Booking = {
  topic: Topic
  setTopic: (topic: Topic) => void
  openService: ServiceKey
  showService: (key: ServiceKey) => void
  goToService: (key: ServiceKey) => void
}

export const BookingContext = createContext<Booking>({
  topic: 'general', setTopic: () => {}, openService: 'skincare', showService: () => {}, goToService: () => {},
})

export const useBooking = () => useContext(BookingContext)
