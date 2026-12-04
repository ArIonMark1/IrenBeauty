/* Заявка з форми запису — у форматі, який отримає майстриня */
export type BookingRequest = {
  name: string
  phone: string
  /* Назва послуги українською (однаково незалежно від мови сайту) або порожньо */
  service: string
  message: string
}

/*
  TODO: підключити базу даних / бота.
  Тут заявка має зберігатися в БД і пересилатися майстрині в Telegram або WhatsApp
  у форматі «ім'я, телефон, послуга, повідомлення», наприклад:
    await fetch('/api/booking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
  Поки сервера немає, функція лише імітує успішне надсилання — заявки НІКУДИ не надходять.
*/
export async function submitBooking(data: BookingRequest): Promise<void> {
  void data
  await new Promise((resolve) => setTimeout(resolve, 600))
}
