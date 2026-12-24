/*
  Approved price of the first consultation. null = not approved yet: the site asks to get the price on
  WhatsApp instead. Never use 0 for "unknown": 0 is shown as free. Keep the FAQ answer in
  translations.ts in step when these are filled in.
*/
export const CONSULTATION: { fee: number | null; minutes: number | null } = { fee: null, minutes: null }
