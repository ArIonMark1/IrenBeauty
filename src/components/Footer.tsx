import type { ReactNode } from 'react'
import { useI18n } from '../i18n/context'
import { CONTACTS, whatsappLink } from '../i18n/translations'
import { useBooking } from '../booking/context'
import { Brand } from './Header'
import Accent from './Accent'

const Icon = {
  phone: <svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" /></svg>,
  instagram: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" /></svg>,
  telegram: <svg viewBox="0 0 24 24"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z" /><path d="m9 13 12-9" /></svg>,
  whatsapp: <svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" /><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2z" /></svg>,
  pin: <svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
}

const YEAR = new Date().getFullYear()

type Item = { href: string; label: string; value: string; icon: ReactNode; external: boolean }

/*
  Футер: ліворуч логотип і вислів «Твоя краса. Твій ритм.», посередині послуги
  (клік відкриває її опис у списку), праворуч контакти.
*/
export default function Footer() {
  const { t } = useI18n()
  const c = t.contact
  const { showService } = useBooking()
  const contacts: Item[] = [
    { href: whatsappLink(c.waDirections), label: t.footer.place, value: t.footer.directions, icon: Icon.pin, external: true },
    { href: CONTACTS.phoneHref, label: c.phone, value: CONTACTS.phoneDisplay, icon: Icon.phone, external: false },
    { href: CONTACTS.instagram, label: c.instagram, value: CONTACTS.instagramHandle, icon: Icon.instagram, external: true },
    { href: CONTACTS.telegram, label: c.telegram, value: CONTACTS.telegramHandle, icon: Icon.telegram, external: true },
    { href: whatsappLink(c.waAdvice), label: c.whatsapp, value: CONTACTS.phoneDisplay, icon: Icon.whatsapp, external: true },
  ]

  return (
    <footer className="site-footer">
      <div className="footer-cta">
        <h2><Accent lead={t.footer.ctaTitle} em={t.footer.ctaTitleEm} /></h2>
        <a className="pill pill-primary" href="#booking">{t.footer.cta}<span className="pill-arrow" aria-hidden="true">→</span></a>
      </div>
      <div className="footer-main">
        <div className="footer-brand">
          <Brand className="brand-footer" />
          <p className="footer-motto">{t.services.motto}</p>
        </div>

        <nav className="footer-col" aria-labelledby="footer-services">
          <h3 id="footer-services" className="footer-heading">{t.footer.services}</h3>
          <ul className="footer-services">
            {t.services.items.map((item, i) => (
              <li key={i}>
                <a href="#services" onClick={() => showService(item.key)}>
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-col">
          <h3 className="footer-heading">{t.footer.contacts}</h3>
          <ul className="contact-list">
            {contacts.map((item) => (
              <li key={item.label}>
                <a
                  className="contact-item"
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                >
                  <span className="contact-icon" aria-hidden="true">{item.icon}</span>
                  <span className="contact-item-text">
                    <small>{item.label}</small>
                    <span className="contact-value">{item.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-bar">
        <p className="copyright">© {YEAR} IrenBeauty · {c.made}</p>
        <a className="footer-legal" href="#privacy">{t.footer.privacy}</a>
      </div>
    </footer>
  )
}
