/*
  Approved price of the first consultation. null = not approved yet: the site asks to get the price on
  WhatsApp instead. Never use 0 for "unknown". When these are filled in, also add one sentence about what
  the price includes to contact.priceApproved in translations.ts.
*/
export const CONSULTATION: { fee: number | null; minutes: number | null } = { fee: null, minutes: null }

export const PRICE_APPROVED = CONSULTATION.fee !== null && CONSULTATION.minutes !== null
