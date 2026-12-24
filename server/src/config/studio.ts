import type { Locale, Topic } from '../models/Booking.js'

/*
  The artist's public contacts for client emails and the .ics file.
  Keep in step with CONTACTS in src/i18n/translations.ts (the site).
*/
export const STUDIO = {
  name: 'IrenBeauty',
  phoneDisplay: '+39 392 114 5460',
  phoneHref: 'tel:+393921145460',
  whatsapp: 'https://wa.me/393921145460',
  instagram: 'https://www.instagram.com/irenvalery_estetica/',
  instagramHandle: '@irenvalery_estetica',
  address: 'Portogruaro',
} as const

/*
  Service titles in the client's language, by Service.key.
  Keep in step with services.items titles in src/i18n/translations.ts.
*/
export const SERVICE_TITLES: Record<string, Record<Locale, string>> = {
  consultation: { uk: 'Консультація', en: 'Consultation', it: 'Consulenza' },
  pmu: { uk: 'Перманентний макіяж', en: 'Permanent makeup', it: 'Trucco permanente' },
  skincare: { uk: 'Догляд за шкірою', en: 'Skin care', it: 'Cura della pelle' },
  microneedling: { uk: 'Мікронідлінг', en: 'Microneedling', it: 'Microneedling' },
  body: { uk: 'Естетика та корекція тіла', en: 'Body aesthetics and contouring', it: 'Estetica e rimodellamento del corpo' },
  acne: { uk: 'Лікування пігментації та АКНЕ', en: 'Pigmentation and acne treatment', it: 'Trattamento di iperpigmentazione e acne' },
  removal: { uk: 'Виведення перманентного макіяжу та тату', en: 'Removal of permanent makeup and tattoos', it: 'Rimozione di trucco permanente e tatuaggi' },
}

/* Consultation topics in the client's language. Keep in step with booking topics in translations.ts. */
export const TOPIC_TITLES: Record<Topic, Record<Locale, string>> = {
  general: { uk: 'Хочу отримати пораду', en: 'I’d like advice', it: 'Vorrei un consiglio' },
  skincare: { uk: 'Догляд за обличчям', en: 'Facial care', it: 'Cura del viso' },
  pmu: { uk: 'Перманентний макіяж', en: 'Permanent makeup', it: 'Trucco permanente' },
  microneedling: { uk: 'Мікронідлінг', en: 'Microneedling', it: 'Microneedling' },
  acne: { uk: 'Пігментація та недосконалості', en: 'Dark spots and blemishes', it: 'Macchie e imperfezioni' },
  body: { uk: 'Процедури для тіла', en: 'Body treatments', it: 'Trattamenti corpo' },
  removal: { uk: 'Видалення перманентного макіяжу та тату', en: 'Removal of permanent makeup and tattoos', it: 'Rimozione di trucco permanente e tatuaggi' },
}
