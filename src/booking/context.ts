import { createContext, useContext } from 'react'

/*
  Вибрана послуга для форми запису (індекс у services.items або null).
  Клік по послузі в блоці «Результати» чи у футері ставить її тут — і форма підставляє її автоматично.
*/
export type Booking = { service: number | null; setService: (index: number | null) => void }

export const BookingContext = createContext<Booking>({ service: null, setService: () => {} })

export const useBooking = () => useContext(BookingContext)
