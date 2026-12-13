/// <reference types="vite/client" />

interface ImportMetaEnv {
  /* Booking API address without a trailing slash, e.g. http://localhost:3000 (see src/booking/api.ts) */
  readonly VITE_BOOKING_API?: string
}
