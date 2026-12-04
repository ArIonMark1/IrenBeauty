/*
  Усі тексти сайту трьома мовами. Тип Dict гарантує, що жодна мова не пропустить ключ.
  Щоб змінити текст, правте його тут, у потрібній мові.
*/

export type Lang = 'uk' | 'en' | 'it'

export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: 'uk', label: 'UA', name: 'Українська' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'it', label: 'IT', name: 'Italiano' },
]

type Review = { name: string; procedure: string; text: string }
type Step = { title: string; text: string }

export interface Dict {
  meta: { title: string; description: string }
  nav: {
    services: string; about: string; process: string; reviews: string; contact: string
    book: string; home: string; menuOpen: string; menuClose: string; mainNav: string; language: string
  }
  slider: { prev: string; next: string; goTo: string; slideOf: string; carousel: string }
  /* H1 у два рядки: titleLead + title */
  hero: {
    titleLead: string; title: string; text: string; cta: string; ctaSecondary: string
    directionsLabel: string; caption: string; photoAlt: string; badge: string; badgeNote: string
  }
  /* Цифри довіри під кнопками hero; порожній масив = блок не показується */
  stats: { value: string; label: string }[]
  highlights: { title: string; titleEm: string; text: string; items: Step[] }
  /* Послуги: список у блоці «Послуги», у формі запису та у футері; motto — вислів у футері (\n = новий рядок) */
  services: {
    motto: string; book: string
    items: { title: string; text: string; time: string; alt: string }[]
  }
  about: {
    title: string; titleEm: string; titleTail: string; paragraphs: string[]; cta: string
    photoAlt: string; detailAlt: string; detailCaption: string; role: string; signature: string
  }
  portfolio: {
    title: string; titleEm: string; lead: string; listLabel: string
    reelsTitle: string; reelsTitleEm: string; reelsNote: string
    reels: { title: string; category: string }[]; openInstagram: string
  }
  process: { title: string; titleEm: string; lead: string; steps: Step[]; cta: string }
  reviews: { title: string; titleEm: string; rating: string; items: Review[] }
  contact: {
    title: string; titleEm: string; text: string; quick: string
    phone: string; instagram: string; telegram: string; whatsapp: string; address: string
    formTitle: string; formName: string; formPhone: string; formService: string; formServicePlaceholder: string
    formMessage: string; formMessagePlaceholder: string; formSubmit: string; formSending: string
    formSuccess: string; formError: string; made: string
  }
  footer: { services: string; contacts: string; ctaTitle: string; ctaTitleEm: string; cta: string; privacy: string }
  sticky: { label: string; book: string; whatsapp: string }
  /* Сторінка #privacy. Якщо сайт почне збирати нові дані (аналітика, cookies, вбудовані сервіси), оновити ці тексти */
  privacy: { title: string; titleEm: string; updated: string; paragraphs: string[]; back: string }
}

const uk: Dict = {
  meta: {
    title: 'IrenBeauty: перманентний макіяж і догляд за шкірою в Портогруаро',
    description: 'Ірина робить перманентний макіяж брів і губ, мікронідлінг, догляд за шкірою та візаж у Портогруаро. Запис на консультацію через сайт або WhatsApp.',
  },
  nav: {
    services: 'Послуги', about: 'Про майстра', process: 'Як проходить візит', reviews: 'Відгуки', contact: 'Контакти',
    book: 'Записатися', home: 'IrenBeauty, на головну', menuOpen: 'Відкрити меню', menuClose: 'Закрити меню',
    mainNav: 'Головна навігація', language: 'Мова сайту',
  },
  slider: { prev: 'Попередній слайд', next: 'Наступний слайд', goTo: 'Перейти до слайду {n}', slideOf: '{n} з {total}', carousel: 'слайдшоу' },
  hero: {
    titleLead: 'Природна краса, яку помічають.',
    title: 'Упевненість, яку відчуваєте ви.',
    text: 'Перманентний макіяж, мікронідлінг і турботливий догляд за шкірою.\nНіяких шаблонів та поспіху.\n\nЛише продуманий план, впевнена майстерність і тепла атмосфера, у якій легко відчути справжню турботу.\nВаша природна краса, комфорт і спокій завжди на першому місці.',
    cta: 'Записатися на консультацію',
    ctaSecondary: 'Написати у WhatsApp',
    directionsLabel: 'Послуги',
    caption: 'Ірина, майстриня IrenBeauty',
    photoAlt: 'Ірина, майстриня IrenBeauty',
    badge: 'beauty with soul',
    badgeNote: 'Індивідуальний підхід',
  },
  stats: [],
  highlights: {
    title: 'Як працює', titleEm: 'майстер',
    text: 'Кожна процедура починається з розмови. Ви заздалегідь знаєте, що буде зроблено, скільки це триватиме і як доглядати за шкірою після.',
    items: [
      { title: 'План під вашу шкіру', text: 'Тип шкіри, форма обличчя й ваш ритм життя визначають, яку процедуру обрати і з якою інтенсивністю її робити.' },
      { title: 'Перевірені методики', text: 'Професійні засоби, стерильні інструменти та техніки, які майстер регулярно вдосконалює на навчаннях.' },
      { title: 'Природний результат', text: 'Після процедури ви виглядаєте свіжішою і відпочилою, а обличчя лишається вашим.' },
    ],
  },
  services: {
    motto: 'Твоя краса.\nТвій ритм.',
    book: 'Записатися',
    items: [
      { title: 'Перманентний макіяж', text: 'Брови, губи та міжвійкова лінія. Форму й відтінок підбираємо разом, щоб уранці не витрачати час на макіяж.', time: 'від 90 хв', alt: 'Перманентний макіяж брів' },
      { title: 'Догляд за шкірою', text: 'Очищення, зволоження та процедури для тонусу. Програму майстер складає за станом шкіри й порою року.', time: 'від 60 хв', alt: 'Апаратний догляд за шкірою обличчя' },
      { title: 'Мікронідлінг', text: 'Вирівнює текстуру, звужує пори й робить сліди постакне менш помітними. Зазвичай потрібен курс із кількох сеансів.', time: 'від 60 хв', alt: 'Процедура мікронідлінгу' },
      { title: 'Візаж', text: 'Макіяж на весілля, фотосесію чи свято. Тримається цілий день і добре виглядає на фото.', time: 'від 60 хв', alt: 'Брови до та після процедури' },
    ],
  },
  about: {
    title: 'Привіт, я', titleEm: 'Ірина', titleTail: ', косметолог-естетист',
    paragraphs: [
      'Я працюю у сфері естетичної косметології та перманентного макіяжу: створюю природну форму брів, підкреслюю губи, працюю з мікронідлінгом і доглядом за шкірою обличчя. Моє завдання — не змінити вас, а делікатно розкрити вашу природну красу.',
      'Кожна процедура починається з розмови. Я уважно слухаю ваші побажання, враховую особливості шкіри, риси обличчя та ваш стиль, щоб підібрати форму, відтінок і техніку, які виглядатимуть гармонійно саме на вас.',
      'Без шаблонів, поспіху й нав’язаних рішень. Я пояснюю кожен етап, відповідаю на запитання та після процедури надаю рекомендації з домашнього догляду, щоб ви почувалися спокійно, впевнено й по-справжньому собою.',
    ],
    cta: 'Записатися до майстра',
    photoAlt: 'Ірина, б’юті-майстриня IrenBeauty',
    detailAlt: 'Деталь процедури перманентного макіяжу',
    detailCaption: 'Процедура перманентного макіяжу брів',
    role: 'майстриня перманентного макіяжу',
    signature: 'Ірина',
  },
  portfolio: {
    title: 'Послуги та', titleEm: 'результати',
    lead: 'Кожна шкіра різна, тому план і кількість сеансів майстер визначає на консультації. Оберіть послугу, і вона одразу з’явиться у формі запису.',
    listLabel: 'Послуги: наведіть, щоб побачити фото, або оберіть для запису',
    reelsTitle: 'Процедури на', reelsTitleEm: 'відео',
    reelsNote: 'Короткі відео з Instagram. Натисніть ▶, щоб переглянути.',
    openInstagram: 'Відкрити в Instagram',
    reels: [
      { title: 'Робочий момент у студії', category: 'Instagram' },
      { title: 'Робочий момент у студії', category: 'Instagram' },
      { title: 'Догляд за чутливою шкірою', category: 'Догляд за шкірою' },
      { title: 'Мікронідлінг', category: 'Мікронідлінг' },
      { title: 'Перманентний макіяж: до та після', category: 'Перманентний макіяж' },
      { title: 'Мікронідлінг', category: 'Мікронідлінг' },
      { title: 'Мікронідлінг', category: 'Мікронідлінг' },
    ],
  },
  process: {
    title: 'Як проходить', titleEm: 'перший візит',
    lead: 'Від першого повідомлення до догляду вдома ви знаєте, що відбувається і навіщо.',
    steps: [
      { title: 'Консультація', text: 'Ви розповідаєте, що хочете змінити. Майстер показує варіанти форми й відтінку або пояснює, яка процедура вам підійде.' },
      { title: 'Діагностика шкіри', text: 'Майстер перевіряє тип і стан шкіри та можливі протипоказання, щоб процедура була безпечною.' },
      { title: 'Процедура', text: 'Майстер працює спокійно, у вашому темпі, з перервами, якщо вони потрібні.' },
      { title: 'Догляд після', text: 'Ви отримуєте рекомендації з догляду вдома. Після перманентного макіяжу домовляємося про корекцію.' },
    ],
    cta: 'Записатися на консультацію',
  },
  reviews: {
    title: 'Відгуки', titleEm: 'клієнток',
    rating: 'Оцінка 5 з 5',
    // TODO: замінити на реальні відгуки (зараз тестові дані)
    items: [
      { name: 'Олена', procedure: 'Мікронідлінг', text: 'Після курсу мікронідлінгу шкіра стала рівною і сяє. Дякую за турботу та за результат, якого я сама не чекала!' },
      { name: 'Марія', procedure: 'Перманентний макіяж брів', text: 'Брови виглядають так природно, що всі думають, ніби вони мої власні. Спокійна атмосфера, усе стерильно й дуже професійно.' },
      { name: 'Анна', procedure: 'Догляд за шкірою', text: 'Ірина підібрала догляд саме під мою чутливу шкіру. Почервоніння зникли, і шкіра нарешті виглядає свіжою.' },
      { name: 'Катерина', procedure: 'Візаж', text: 'Образ на весілля протримався весь день і чудово вийшов на фото. Я почувалася найкрасивішою!' },
      { name: 'Софія', procedure: 'LEVA Medica', text: 'Пори стали помітно меншими вже після першої процедури. Було комфортно, і Ірина детально все пояснила.' },
    ],
  },
  contact: {
    title: 'Запис на', titleEm: 'консультацію',
    text: 'Залиште ім’я та телефон, і майстер зв’яжеться з вами, щоб підібрати процедуру та зручний час.',
    quick: 'Якщо зручніше, напишіть одразу:',
    phone: 'Телефон',
    instagram: 'Instagram',
    telegram: 'Telegram-канал',
    whatsapp: 'WhatsApp',
    address: 'Адреса',
    formTitle: 'Заявка на запис',
    formName: 'Ім’я',
    formPhone: 'Телефон',
    formService: 'Послуга',
    formServicePlaceholder: 'Оберіть послугу',
    formMessage: 'Повідомлення',
    formMessagePlaceholder: 'Зручний час, побажання або запитання',
    formSubmit: 'Надіслати заявку',
    formSending: 'Надсилаємо…',
    formSuccess: 'Дякуємо! Майстер зв’яжеться з вами найближчим часом.',
    formError: 'Заявка не надіслалася. Спробуйте ще раз або зателефонуйте.',
    made: 'Зроблено з любов’ю до краси.',
  },
  footer: { services: 'Послуги', contacts: 'Контакти', ctaTitle: 'Знайдіть час', ctaTitleEm: 'для себе', cta: 'Записатися на консультацію', privacy: 'Політика конфіденційності' },
  sticky: { label: 'Швидкий запис', book: 'Записатися', whatsapp: 'WhatsApp' },
  privacy: {
    title: 'Політика', titleEm: 'конфіденційності',
    updated: 'Оновлено: 4 грудня 2026',
    paragraphs: [
      'Сайт не використовує cookies, аналітику чи рекламні трекери й нічого про вас не зберігає. Єдиний виняток — вибрана мова сайту: вона запам’ятовується лише у вашому браузері. Шрифти завантажуються з цього ж сайту. Відео в блоці «Процедури на відео» показує плеєр Instagram, на який поширюється політика конфіденційності Meta.',
      'Ім’я й телефон, які ви вказуєте у формі запису, надходять лише майстру (повідомленням у Telegram), і лише для того, щоб зв’язатися з вами щодо запису. Нікому іншому вони не передаються, а видалити їх можна на ваше прохання через будь-який контакт на сайті. Перехід у WhatsApp, Telegram чи Instagram відбувається тільки після вашого натискання; далі діють правила відповідного сервісу.',
    ],
    back: 'На головну',
  },
}

const en: Dict = {
  meta: {
    title: 'IrenBeauty: permanent makeup and skin care in Portogruaro',
    description: 'Irina offers permanent brow and lip makeup, microneedling, skin care and makeup in Portogruaro. Book a consultation online or on WhatsApp.',
  },
  nav: {
    services: 'Treatments', about: 'About the artist', process: 'Your visit', reviews: 'Reviews', contact: 'Contact',
    book: 'Book now', home: 'IrenBeauty, back to top', menuOpen: 'Open menu', menuClose: 'Close menu',
    mainNav: 'Main navigation', language: 'Site language',
  },
  slider: { prev: 'Previous slide', next: 'Next slide', goTo: 'Go to slide {n}', slideOf: '{n} of {total}', carousel: 'carousel' },
  hero: {
    titleLead: 'Natural beauty that gets noticed.',
    title: 'Confidence you can feel.',
    text: 'Permanent makeup, microneedling and caring skin treatments.\nNo templates, no rush.\n\nJust a thoughtful plan, confident skill and a warm atmosphere where it’s easy to feel genuinely cared for.\nYour natural beauty, comfort and peace of mind always come first.',
    cta: 'Book a consultation',
    ctaSecondary: 'Message on WhatsApp',
    directionsLabel: 'Treatments',
    caption: 'Irina, IrenBeauty artist',
    photoAlt: 'Irina, the IrenBeauty artist',
    badge: 'beauty with soul',
    badgeNote: 'A personal approach',
  },
  stats: [],
  highlights: {
    title: 'How', titleEm: 'the artist works',
    text: 'Every treatment starts with a conversation. You know in advance what will be done, how long it takes and how to look after your skin afterwards.',
    items: [
      { title: 'A plan for your skin', text: 'Your skin type, face shape and daily routine decide which treatment to choose and how intense it should be.' },
      { title: 'Proven methods', text: 'Professional products, sterile tools and techniques the artist keeps refining through regular training.' },
      { title: 'A natural result', text: 'You leave looking fresher and more rested, and your face still looks like your own.' },
    ],
  },
  services: {
    motto: 'Your beauty.\nYour pace.',
    book: 'Book this',
    items: [
      { title: 'Permanent makeup', text: 'Brows, lips and lash line. We choose the shape and shade together, so you can skip makeup in the morning.', time: 'from 90 min', alt: 'Permanent brow makeup' },
      { title: 'Skin care', text: 'Cleansing, hydration and toning treatments. The artist builds the programme around your skin and the season.', time: 'from 60 min', alt: 'Facial skin care treatment' },
      { title: 'Microneedling', text: 'Smooths texture, tightens pores and softens acne marks. Most clients need a short course of sessions.', time: 'from 60 min', alt: 'Microneedling treatment' },
      { title: 'Makeup', text: 'Makeup for a wedding, photo shoot or special day. It lasts all day and photographs well.', time: 'from 60 min', alt: 'Brows before and after the treatment' },
    ],
  },
  about: {
    title: 'Hi, I’m', titleEm: 'Irina', titleTail: ', aesthetic cosmetologist',
    paragraphs: [
      'I work in aesthetic cosmetology and permanent makeup: I create natural-looking brows, define lips, and do microneedling and facial skin care. My aim is not to change you but to gently bring out your natural beauty.',
      'Every treatment starts with a conversation. I listen carefully to what you want and take into account your skin, your features and your style, so the shape, shade and technique I choose look harmonious on you.',
      'No templates, no rush and no decisions pushed on you. I explain every step, answer your questions and give you aftercare advice for home, so you feel calm, confident and truly yourself.',
    ],
    cta: 'Book with the artist',
    photoAlt: 'Irina, IrenBeauty beauty artist',
    detailAlt: 'Close-up of a permanent makeup treatment',
    detailCaption: 'Permanent brow makeup treatment',
    role: 'permanent makeup artist',
    signature: 'Irina',
  },
  portfolio: {
    title: 'Treatments and', titleEm: 'results',
    lead: 'Every skin is different, so the artist sets the plan and number of sessions at the consultation. Pick a treatment and it is added to the booking form.',
    listLabel: 'Treatments: hover to see a photo or select one to book',
    reelsTitle: 'Treatments on', reelsTitleEm: 'video',
    reelsNote: 'Short videos from Instagram. Press ▶ to watch.',
    openInstagram: 'Open in Instagram',
    reels: [
      { title: 'A moment in the studio', category: 'Instagram' },
      { title: 'A moment in the studio', category: 'Instagram' },
      { title: 'Care for sensitive skin', category: 'Skin care' },
      { title: 'Microneedling', category: 'Microneedling' },
      { title: 'Permanent makeup: before and after', category: 'Permanent makeup' },
      { title: 'Microneedling', category: 'Microneedling' },
      { title: 'Microneedling', category: 'Microneedling' },
    ],
  },
  process: {
    title: 'Your first', titleEm: 'visit',
    lead: 'From your first message to aftercare at home, you know what happens and why.',
    steps: [
      { title: 'Consultation', text: 'You tell the artist what you would like to change. They show shape and shade options or explains which treatment suits you.' },
      { title: 'Skin check', text: 'The artist checks your skin type, its condition and any contraindications so the treatment is safe.' },
      { title: 'Treatment', text: 'The artist works calmly at your pace, with breaks whenever you need them.' },
      { title: 'Aftercare', text: 'You get aftercare advice for home. After permanent makeup we book a touch-up session.' },
    ],
    cta: 'Book a consultation',
  },
  reviews: {
    title: 'What clients', titleEm: 'say',
    rating: 'Rated 5 out of 5',
    // TODO: replace with real reviews (test data for now)
    items: [
      { name: 'Olena', procedure: 'Microneedling', text: 'After a course of microneedling my skin is smooth and glowing. Thank you for the care and for a result I didn’t expect!' },
      { name: 'Maria', procedure: 'Permanent brow makeup', text: 'My brows look so natural that everyone thinks they’re my own. A calm atmosphere, everything sterile and very professional.' },
      { name: 'Anna', procedure: 'Skin care', text: 'Irina chose a routine for my sensitive skin. The redness is gone and my skin finally looks fresh.' },
      { name: 'Kateryna', procedure: 'Makeup', text: 'My wedding look lasted all day and looked great in photos. I felt beautiful!' },
      { name: 'Sofia', procedure: 'LEVA Medica', text: 'My pores looked smaller after the first session. It was comfortable and Irina explained everything in detail.' },
    ],
  },
  contact: {
    title: 'Book a', titleEm: 'consultation',
    text: 'Leave your name and phone number and the artist will get back to you to choose a treatment and a time that suits you.',
    quick: 'Prefer to message right away?',
    phone: 'Phone',
    instagram: 'Instagram',
    telegram: 'Telegram channel',
    whatsapp: 'WhatsApp',
    address: 'Address',
    formTitle: 'Booking request',
    formName: 'Name',
    formPhone: 'Phone',
    formService: 'Treatment',
    formServicePlaceholder: 'Choose a treatment',
    formMessage: 'Message',
    formMessagePlaceholder: 'Preferred time, wishes or questions',
    formSubmit: 'Send request',
    formSending: 'Sending…',
    formSuccess: 'Thank you! The artist will contact you soon.',
    formError: 'The request didn’t go through. Please try again or call.',
    made: 'Made with love for beauty.',
  },
  footer: { services: 'Treatments', contacts: 'Contact', ctaTitle: 'Take a moment', ctaTitleEm: 'for yourself', cta: 'Book a consultation', privacy: 'Privacy Policy' },
  sticky: { label: 'Quick booking', book: 'Book now', whatsapp: 'WhatsApp' },
  privacy: {
    title: 'Privacy', titleEm: 'Policy',
    updated: 'Updated: 4 December 2026',
    paragraphs: [
      'This site uses no cookies, analytics or advertising trackers and stores nothing about you. The only exception is your chosen site language, which is remembered in your own browser. Fonts are loaded from this site itself. Videos in the “Treatments on video” section are shown in the Instagram player, which is covered by Meta’s privacy policy.',
      'The name and phone number you enter in the booking form go only to the artist (as a Telegram message), and only so she can contact you about your appointment. They are not shared with anyone else, and you can ask for them to be deleted through any contact on this site. WhatsApp, Telegram or Instagram open only when you tap them; from then on, that service’s own rules apply.',
    ],
    back: 'Back to home',
  },
}

const it: Dict = {
  meta: {
    title: 'IrenBeauty: trucco permanente e cura della pelle a Portogruaro',
    description: 'Irina esegue trucco permanente di sopracciglia e labbra, microneedling, trattamenti viso e make-up a Portogruaro. Prenota una consulenza online o su WhatsApp.',
  },
  nav: {
    services: 'Trattamenti', about: 'Chi è la specialista', process: 'La tua visita', reviews: 'Recensioni', contact: 'Contatti',
    book: 'Prenota', home: 'IrenBeauty, torna all’inizio', menuOpen: 'Apri il menu', menuClose: 'Chiudi il menu',
    mainNav: 'Navigazione principale', language: 'Lingua del sito',
  },
  slider: { prev: 'Slide precedente', next: 'Slide successiva', goTo: 'Vai alla slide {n}', slideOf: '{n} di {total}', carousel: 'carosello' },
  hero: {
    titleLead: 'Una bellezza naturale che si nota.',
    title: 'Una sicurezza che senti tu.',
    text: 'Trucco permanente, microneedling e cura attenta della pelle.\nNiente schemi, niente fretta.\n\nSolo un piano pensato per te, una mano esperta e un’atmosfera calda in cui è facile sentirsi davvero accolta.\nLa tua bellezza naturale, il tuo comfort e la tua serenità vengono sempre al primo posto.',
    cta: 'Prenota una consulenza',
    ctaSecondary: 'Scrivi su WhatsApp',
    directionsLabel: 'Trattamenti',
    caption: 'Irina, estetista di IrenBeauty',
    photoAlt: 'Irina, estetista di IrenBeauty',
    badge: 'beauty with soul',
    badgeNote: 'Approccio personale',
  },
  stats: [],
  highlights: {
    title: 'Come lavora', titleEm: 'la specialista',
    text: 'Ogni trattamento inizia con una chiacchierata. Sai prima cosa verrà fatto, quanto durerà e come prenderti cura della pelle dopo.',
    items: [
      { title: 'Un piano per la tua pelle', text: 'Tipo di pelle, forma del viso e ritmo di vita decidono quale trattamento scegliere e con quale intensità.' },
      { title: 'Metodi collaudati', text: 'Prodotti professionali, strumenti sterili e tecniche che la specialista aggiorna con una formazione costante.' },
      { title: 'Un risultato naturale', text: 'Esci più fresca e riposata, e il tuo viso resta il tuo.' },
    ],
  },
  services: {
    motto: 'La tua bellezza.\nIl tuo ritmo.',
    book: 'Prenota',
    items: [
      { title: 'Trucco permanente', text: 'Sopracciglia, labbra e linea delle ciglia. Forma e tonalità le scegliamo insieme, così la mattina il trucco non serve.', time: 'da 90 min', alt: 'Trucco permanente delle sopracciglia' },
      { title: 'Cura della pelle', text: 'Pulizia, idratazione e trattamenti tonificanti. La specialista costruisce il programma in base alla pelle e alla stagione.', time: 'da 60 min', alt: 'Trattamento viso' },
      { title: 'Microneedling', text: 'Leviga la texture, restringe i pori e attenua i segni dell’acne. Di solito serve un breve ciclo di sedute.', time: 'da 60 min', alt: 'Trattamento di microneedling' },
      { title: 'Make-up', text: 'Trucco per matrimonio, servizio fotografico o un giorno speciale. Dura tutto il giorno e rende bene in foto.', time: 'da 60 min', alt: 'Sopracciglia prima e dopo il trattamento' },
    ],
  },
  about: {
    title: 'Ciao, sono', titleEm: 'Irina', titleTail: ', estetista',
    paragraphs: [
      'Lavoro nella cosmetologia estetica e nel trucco permanente: creo sopracciglia dalla forma naturale, valorizzo le labbra, eseguo microneedling e trattamenti per la pelle del viso. Il mio obiettivo non è cambiarti, ma far emergere con delicatezza la tua bellezza naturale.',
      'Ogni trattamento inizia con una chiacchierata. Ascolto con attenzione i tuoi desideri e tengo conto della tua pelle, dei tuoi lineamenti e del tuo stile, per scegliere forma, tonalità e tecnica che stiano in armonia proprio su di te.',
      'Niente schemi fissi, fretta o scelte imposte. Ti spiego ogni passaggio, rispondo alle tue domande e dopo il trattamento ti do indicazioni per la cura a casa, perché tu ti senta serena, sicura e davvero te stessa.',
    ],
    cta: 'Prenota con la specialista',
    photoAlt: 'Irina, estetista di IrenBeauty',
    detailAlt: 'Dettaglio di un trattamento di trucco permanente',
    detailCaption: 'Trucco permanente delle sopracciglia',
    role: 'specialista in trucco permanente',
    signature: 'Irina',
  },
  portfolio: {
    title: 'Trattamenti e', titleEm: 'risultati',
    lead: 'Ogni pelle è diversa, perciò la specialista definisce piano e numero di sedute durante la consulenza. Scegli un trattamento e lo trovi già nel modulo di prenotazione.',
    listLabel: 'Trattamenti: passa sopra per vedere la foto o seleziona per prenotare',
    reelsTitle: 'Trattamenti in', reelsTitleEm: 'video',
    reelsNote: 'Brevi video da Instagram. Premi ▶ per guardarli.',
    openInstagram: 'Apri su Instagram',
    reels: [
      { title: 'Un momento in studio', category: 'Instagram' },
      { title: 'Un momento in studio', category: 'Instagram' },
      { title: 'Cura della pelle sensibile', category: 'Cura della pelle' },
      { title: 'Microneedling', category: 'Microneedling' },
      { title: 'Trucco permanente: prima e dopo', category: 'Trucco permanente' },
      { title: 'Microneedling', category: 'Microneedling' },
      { title: 'Microneedling', category: 'Microneedling' },
    ],
  },
  process: {
    title: 'La tua prima', titleEm: 'visita',
    lead: 'Dal primo messaggio alla cura a casa sai sempre cosa succede e perché.',
    steps: [
      { title: 'Consulenza', text: 'Racconti alla specialista cosa vorresti cambiare. Ti mostra forme e tonalità possibili o ti spiega quale trattamento fa per te.' },
      { title: 'Analisi della pelle', text: 'La specialista controlla tipo e condizione della pelle ed eventuali controindicazioni, perché il trattamento sia sicuro.' },
      { title: 'Trattamento', text: 'La specialista lavora con calma, al tuo ritmo, con pause quando ne hai bisogno.' },
      { title: 'Dopo il trattamento', text: 'Ricevi le indicazioni per la cura a casa. Dopo il trucco permanente fissiamo il ritocco.' },
    ],
    cta: 'Prenota una consulenza',
  },
  reviews: {
    title: 'Cosa dicono', titleEm: 'le clienti',
    rating: 'Valutazione 5 su 5',
    // TODO: sostituire con recensioni reali (per ora dati di prova)
    items: [
      { name: 'Olena', procedure: 'Microneedling', text: 'Dopo il ciclo di microneedling la mia pelle è liscia e luminosa. Grazie per la cura e per un risultato che non mi aspettavo!' },
      { name: 'Maria', procedure: 'Trucco permanente sopracciglia', text: 'Le sopracciglia sono così naturali che tutti pensano siano le mie. Ambiente tranquillo, tutto sterile e molto professionale.' },
      { name: 'Anna', procedure: 'Cura della pelle', text: 'Irina ha scelto una routine per la mia pelle sensibile. Il rossore è sparito e la pelle finalmente sembra fresca.' },
      { name: 'Kateryna', procedure: 'Make-up', text: 'Il trucco per il matrimonio è durato tutto il giorno e in foto era perfetto. Mi sono sentita bellissima!' },
      { name: 'Sofia', procedure: 'LEVA Medica', text: 'I pori si sono ridotti già dopo la prima seduta. Tutto molto confortevole e Irina mi ha spiegato ogni dettaglio.' },
    ],
  },
  contact: {
    title: 'Prenota una', titleEm: 'consulenza',
    text: 'Lascia nome e telefono e la specialista ti ricontatterà per scegliere insieme il trattamento e l’orario.',
    quick: 'Preferisci scrivere subito?',
    phone: 'Telefono',
    instagram: 'Instagram',
    telegram: 'Canale Telegram',
    whatsapp: 'WhatsApp',
    address: 'Indirizzo',
    formTitle: 'Richiesta di prenotazione',
    formName: 'Nome',
    formPhone: 'Telefono',
    formService: 'Trattamento',
    formServicePlaceholder: 'Scegli un trattamento',
    formMessage: 'Messaggio',
    formMessagePlaceholder: 'Orario preferito, desideri o domande',
    formSubmit: 'Invia richiesta',
    formSending: 'Invio in corso…',
    formSuccess: 'Grazie! La specialista ti contatterà al più presto.',
    formError: 'La richiesta non è stata inviata. Riprova o chiama.',
    made: 'Fatto con amore per la bellezza.',
  },
  footer: { services: 'Trattamenti', contacts: 'Contatti', ctaTitle: 'Prenditi un momento', ctaTitleEm: 'per te', cta: 'Prenota una consulenza', privacy: 'Informativa sulla privacy' },
  sticky: { label: 'Prenotazione rapida', book: 'Prenota', whatsapp: 'WhatsApp' },
  privacy: {
    title: 'Informativa sulla', titleEm: 'privacy',
    updated: 'Aggiornata il 4 dicembre 2026',
    paragraphs: [
      'Il sito non usa cookie, strumenti di analisi o tracker pubblicitari e non conserva alcun dato su di te. L’unica eccezione è la lingua scelta, che viene ricordata solo nel tuo browser. I caratteri tipografici vengono caricati da questo stesso sito. I video della sezione «Trattamenti in video» sono mostrati tramite il player di Instagram, soggetto all’informativa sulla privacy di Meta.',
      'Il nome e il numero di telefono che inserisci nel modulo di prenotazione arrivano solo alla specialista (come messaggio Telegram), e solo per ricontattarti riguardo all’appuntamento. Non vengono condivisi con nessun altro e puoi chiederne la cancellazione tramite uno qualsiasi dei contatti del sito. WhatsApp, Telegram o Instagram si aprono solo quando li tocchi tu; da quel momento valgono le regole del rispettivo servizio.',
    ],
    back: 'Torna alla home',
  },
}

export const translations: Record<Lang, Dict> = { uk, en, it }

/* Контакти однакові для всіх мов */
export const CONTACTS = {
  phoneDisplay: '+39 392 114 5460',
  phoneHref: 'tel: +39 392 114 5460',
  instagram: 'https://www.instagram.com/irenvalery_estetica/',
  instagramHandle: '@irenvalery_estetica',
  telegram: 'https://t.me/MikroninlingIB',
  telegramHandle: '@MikroninlingIB',
  whatsapp: 'https://wa.me/393921145460',
  address: 'Portogruaro',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Portogruaro',
}
