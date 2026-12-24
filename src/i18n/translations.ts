/*
  Усі тексти сайту трьома мовами. Тип Dict гарантує, що жодна мова не пропустить ключ.
  Щоб змінити текст, правте його тут, у потрібній мові.
*/

import type { Topic } from '../booking/api'

export type Lang = 'uk' | 'en' | 'it'

export const LANGS: { code: Lang; label: string; name: string }[] = [
  /* Switcher order, left to right: Italian (main language) first */
  { code: 'it', label: 'IT', name: 'Italiano' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'uk', label: 'UA', name: 'Українська' },
]

type Review = { name: string; procedure?: string; text: string }
type Step = { title: string; text: string }

export interface Dict {
  meta: { title: string; description: string }
  nav: {
    services: string; about: string; process: string; reviews: string; contact: string
    book: string; home: string; menuOpen: string; menuClose: string; mainNav: string; language: string
  }
  slider: { prev: string; next: string; goTo: string; slideOf: string; carousel: string }
  /* H1 у два рядки: titleLead + title; note — пояснення під кнопками */
  hero: {
    overline: string; titleLead: string; title: string; text: string; cta: string; ctaSecondary: string; note: string
    photoAlt: string; badge: string; badgeNote: string
  }
  highlights: { title: string; titleEm: string; text: string; items: Step[] }
  /* Послуги: список у блоці «Послуги», у формі запису та у футері; motto — вислів у футері (\n = новий рядок) */
  services: {
    motto: string; book: string
    /* key: тема консультації, яку підставляє у форму ця послуга */
    items: { key: Exclude<Topic, 'general'>; title: string; text: string; time: string; alt: string }[]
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
  reviews: { title: string; titleEm: string; items: Review[] }
  contact: {
    title: string; titleEm: string; text: string; quick: string
    phone: string; instagram: string; telegram: string; whatsapp: string; address: string
    formTitle: string
    /* Consultation topic: label, the label of "general" (other topics use services.items titles), hint */
    formTopic: string; formTopicGeneral: string; formTopicHint: string
    formName: string; formPhone: string; formEmail: string; formEmailHint: string; formRequiredHint: string
    formDate: string; formDatePlaceholder: string; formDateClear: string; formDateDialog: string
    formTime: string; formTimePlaceholder: string
    /* Under the calendar while free times load, when they fail to load, and for a month with no free days */
    formSlotsLoading: string; formSlotsError: string; formSlotsNone: string; formRetry: string
    /* Submit without day/time; the chosen time was taken meanwhile (API 409) */
    formSlotRequired: string; formSlotTaken: string
    /* Messages under an invalid field */
    formNameError: string; formPhoneError: string; formEmailError: string; formConsentError: string
    /* Required checkbox: text, then a link to #privacy */
    formConsent: string; formConsentLink: string
    formMessage: string; formMessagePlaceholder: string
    /* Summary above the button: "{topic} · {date} · {time}" follows summaryLabel */
    formSummaryLabel: string; formSummaryNote: string
    formSubmit: string; formSending: string; formSuccess: string; formError: string
    /* Price of the first consultation until there is an approved price list */
    priceTitle: string; priceText: string; priceCta: string
    /* Prefilled WhatsApp messages: advice (default), times not loading, price question */
    waAdvice: string; waSlots: string; waPrice: string
    made: string
  }
  footer: { services: string; contacts: string; ctaTitle: string; ctaTitleEm: string; cta: string; privacy: string }
  /* Сторінка #privacy. Якщо сайт почне збирати нові дані (аналітика, cookies, вбудовані сервіси), оновити ці тексти */
  privacy: { title: string; titleEm: string; updated: string; paragraphs: string[]; back: string }
}

const uk: Dict = {
  meta: {
    title: 'IrenBeauty: перманентний макіяж і догляд за шкірою в Портогруаро',
    description: 'Ірина робить перманентний макіяж брів і губ, мікронідлінг, догляд за шкірою та лікування пігментації й акне у Портогруаро. Запис на консультацію через сайт або WhatsApp.',
  },
  nav: {
    services: 'Послуги', about: 'Про мене', process: 'Консультація', reviews: 'Відгуки', contact: 'Контакти',
    book: 'Запит на консультацію', home: 'IrenBeauty, на головну', menuOpen: 'Відкрити меню', menuClose: 'Закрити меню',
    mainNav: 'Головна навігація', language: 'Мова сайту',
  },
  slider: { prev: 'Попередній слайд', next: 'Наступний слайд', goTo: 'Перейти до слайду {n}', slideOf: '{n} з {total}', carousel: 'слайдшоу' },
  hero: {
    overline: 'Догляд за обличчям і перманентний макіяж у Портогруаро',
    titleLead: 'Свіжіший вигляд.',
    title: 'Це все ще Ви.',
    text: 'Я Ірина. Почнемо з того, що ви хотіли б покращити: від сяяння шкіри до форми брів. Разом вирішимо, з чого почати.',
    cta: 'Запит на консультацію',
    ctaSecondary: 'Написати у WhatsApp',
    note: 'Чи робити процедуру, ви вирішите після консультації.',
    photoAlt: 'Ірина, майстриня IrenBeauty',
    badge: 'Irina',
    badgeNote: 'IrenBeauty · Portogruaro',
  },
  highlights: {
    title: 'Як працює', titleEm: 'майстер',
    text: 'Кожна процедура починається з консультації. Ви заздалегідь знаєте, що буде зроблено, скільки це триватиме і як доглядати за шкірою після.',
    items: [
      { title: 'План згідно запиту клієнта', text: 'Індивідуальний підбір методик саме під ваше завдання. У роботі — косметологія, догляд за тілом, перманентний макіяж та ремувер. Чіткий покроковий план до бажаного результату.' },
      { title: 'Сучасні методики', text: 'Працюю з професійними засобами та апаратними технологіями, стерильними інструментами та перевіреними техніками.' },
      { title: 'Результат, який ви отримуєте', text: 'Моя мета — задовольнити Ваші запити і потреби, підкреслити вашу індивідуальність, а не змінювати вас.' },
    ],
  },
  services: {
    motto: 'Твоя краса.\nТвій ритм.',
    book: 'Обговорити на консультації',
    items: [
      { key: 'pmu', title: 'Перманентний макіяж', text: 'Виразніші брови, делікатний контур губ або яскравіший погляд. Форму й колір підбираємо разом, виходячи з ваших рис.', time: 'Тривалість процедури · від 90 хв', alt: 'Перманентний макіяж брів' },
      { key: 'skincare', title: 'Догляд за обличчям', text: 'Шкіра стягнута або обличчя здається тьмяним? Розкажіть, як ви відчуваєте її протягом дня. Разом оберемо догляд у кабінеті та простий ритуал удома.', time: 'Тривалість процедури · від 60 хв', alt: 'Апаратний догляд за шкірою обличчя' },
      { key: 'microneedling', title: 'Мікронідлінг', text: 'Якщо хочете покращити вигляд текстури шкіри чи дрібних слідів, разом з’ясуємо, чи підходить вам ця техніка.', time: 'Тривалість процедури · від 60 хв', alt: 'Шкіра обличчя до та після курсу мікронідлінгу' },
      { key: 'body', title: 'Процедури для тіла', text: 'Хочете приділити більше уваги певній зоні тіла? Почнемо з того, як ви відчуваєте шкіру і скільки маєте часу.', time: 'Тривалість процедури · від 60 хв', alt: 'Фігура до та після процедур корекції тіла' },
      { key: 'acne', title: 'Пігментація та недосконалості', text: 'Якщо помічаєте нерівний тон або сліди від висипань, разом переглянемо ваш догляд і косметику.', time: 'Тривалість процедури · від 60 хв', alt: 'Шкіра з акне до та після лікування' },
      { key: 'removal', title: 'Видалення перманентного макіяжу та тату', text: 'Форма чи колір більше вам не пасують? Спершу оцінимо зону та пігмент, а тоді поговоримо про можливі варіанти.', time: 'Тривалість процедури · від 60 хв', alt: 'Брови до та після виведення перманентного макіяжу' },
    ],
  },
  about: {
    title: 'Привіт, я', titleEm: 'Ірина', titleTail: ', фахівець з естетичної косметології',
    paragraphs: [
      'Я працюю для того, щоб створювати та делікатно підкреслювати вашу природну красу — без шаблонів і нав’язаних рішень.',
      'У моїй практиці зібраний повний комплекс необхідних послуг і навіть більше: від апаратних і доглядових процедур для обличчя та тіла, естетики тіла й мікронідлінгу до перманентного макіяжу та делікатного видалення.',
      'Мій підхід — це професіоналізм, увага до деталей і стерильність, яка є моєю ключовою перевагою. Для кожної клієнтки я вибудовую індивідуальний підхід: оцінюю стан і потреби шкіри, підбираю оптимальні методики та пояснюю кожен крок.',
      'Постійна підтримка кожного клієнта — важлива частина моєї роботи: я залишаюся на зв’язку, відповідаю на запитання та супроводжую вас на шляху до гармонійного, впевненого результату.',
    ],
    cta: 'Запит на консультацію',
    photoAlt: 'Ірина, б’юті-майстриня IrenBeauty',
    detailAlt: 'Ірина в масці та рукавичках під час процедури перманентного макіяжу',
    detailCaption: 'Під час процедури перманентного макіяжу',
    role: 'Фахівець з естетичної косметології, перманентного макіяжу, догляду та естетики тіла',
    signature: 'Ірина',
  },
  portfolio: {
    title: 'Процедури', titleEm: 'саме для вас',
    lead: 'Подивіться, що ми можемо зробити разом. Запитати про консультацію можна, навіть якщо ви ще сумніваєтеся.',
    listLabel: 'Послуги: оберіть, щоб дізнатися більше',
    reelsTitle: 'Процедури на', reelsTitleEm: 'відео',
    reelsNote: 'Короткі відео з Instagram. Натисніть ▶, щоб переглянути.',
    openInstagram: 'Відкрити в Instagram',
    reels: [
      { title: 'Мікронідлінг  це дієва процедура', category: 'Instagram' },
      { title: 'Ремувер до та після', category: 'Instagram' },
      { title: 'Догляд за чутливою шкірою', category: 'Догляд за шкірою' },
      { title: 'Лікування пігментації та АКНЕ', category: 'Лікування пігментації та АКНЕ' },
      { title: 'Перманентний макіяж: до та після', category: 'Перманентний макіяж' },
      { title: 'Мікронідлінг', category: 'Мікронідлінг' },
      { title: 'Мікронідлінг', category: 'Мікронідлінг' },
    ],
  },
  process: {
    title: 'Перша', titleEm: 'консультація',
    lead: 'Це розмова, не процедура. Ось що на ній відбувається.',
    steps: [
      { title: 'Я слухаю вас', text: 'Ви розповідаєте, що хотіли б підкреслити, а що залишити як є.' },
      { title: 'Оцінюємо варіанти', text: 'Я пояснюю, що можна зробити, скільки це коштує, які можуть бути відчуття та скільки триває відновлення.' },
      { title: 'Ви вирішуєте без поспіху', text: 'Думайте стільки, скільки потрібно. Якщо вирішите продовжити, домовимося про окрему зустріч.' },
    ],
    cta: 'Запит на консультацію',
  },
  reviews: {
    title: 'Відгуки', titleEm: 'клієнток',
    // Реальні відгуки з листування. Тексти дослівні (uk: мовою оригіналу, укр. або рос.), en/it — переклади
    items: [
      { name: 'Катя', text: 'Добрий день. У мене все добре, лущення взагалі не було. Сподіваюся, що твій візит до Польщі також пройшов дуже плідно і ти дізналася багато нового та навчилася чогось цікавого.' },
      { name: 'Наташа', text: 'Привіт. Цей раз результат суперовий, шкіра добре зволоженна, еластична та сіяє як сонечко.' },
      { name: 'Viktoriya', text: 'Добрый вечер! Пишу о результате вчерашней процедуре. Кожа гладкая, блестящая, пигментация посветлела, все хорошо.' },
      { name: 'Юля', text: 'Привіт, дякую за новини. Розкажу також моїм колегам може комусь щось потрібно. Личко поки ще лікується, але після чистки точно посвітлішало. На креми ніякої побічної реакції не сталося.' },
      { name: 'Маренко Наталія', text: 'З обличчям все добре використовую косметику яку придбала... но хотіла зробити чистку а потім у нас зустріч у грудні... Я сподіваюся я тебе не загублю на завжди.' },
      { name: 'Наталія Сергієнко', text: 'Доброе утро, Ирочка! Всё уже прошло, совсем чуть-чуть осталось на носу. Всё отлично, спасибо большое за беспокойство. Ты умничка! Хорошего дня!!!' },
      { name: 'Катя Гафтон', text: 'Доброго ранку, дякую тобі дорогесенька за все за підтримку, розуміння і витримку до моїх брів, дякую за виконану роботу. Все супер а буде ще гарніше через місяць коли проявитися пігмент.' },
    ],
  },
  contact: {
    title: 'Запит на',
    titleEm: 'консультацію',
    text: 'Оберіть тему, яка вас цікавить. Ви просите про зустріч зі мною, а не бронюєте процедуру.',
    quick: 'Не хочете заповнювати форму? Напишіть або зателефонуйте.',
    phone: 'Телефон',
    instagram: 'Instagram',
    telegram: 'Telegram-канал',
    whatsapp: 'WhatsApp',
    address: 'Адреса',
    formTitle: 'Запит на консультацію',
    formTopic: 'Що хочете обговорити?',
    formTopicGeneral: 'Хочу отримати пораду',
    formTopicHint: 'Вибір означає лише тему розмови.',
    formName: 'Ім’я',
    formPhone: 'Телефон',
    formEmail: 'Електронна пошта',
    formEmailHint: 'Сюди прийдуть новини щодо запиту.',
    formRequiredHint: 'Усі поля обов’язкові, крім повідомлення.',
    formDate: 'День консультації',
    formDatePlaceholder: 'Оберіть день',
    formDateClear: 'Прибрати дату',
    formDateDialog: 'Календар: оберіть день консультації',
    formTime: 'Час',
    formTimePlaceholder: 'Оберіть час',
    formSlotsLoading: 'Шукаю вільний час…',
    formSlotsError: 'Не вдається показати вільний час. Спробуйте ще раз або напишіть мені у WhatsApp.',
    formSlotsNone: 'У цьому місяці вільного часу немає. Подивіться наступний місяць або напишіть мені.',
    formRetry: 'Спробувати ще',
    formSlotRequired: 'Оберіть день і час.',
    formSlotTaken: 'Цей час уже зайнятий. Оберіть інший.',
    formNameError: 'Напишіть своє ім’я.',
    formPhoneError: 'Введіть правильний номер телефону.',
    formEmailError: 'Введіть правильну електронну адресу.',
    formConsentError: 'Підтвердіть згоду, щоб надіслати запит.',
    formConsent: 'Погоджуюся на обробку моїх даних для опрацювання запиту.',
    formConsentLink: 'Політика конфіденційності',
    formMessage: 'Повідомлення (необов’язково)',
    formMessagePlaceholder: 'Що б ви хотіли в мене запитати?',
    formSummaryLabel: 'Консультація',
    formSummaryNote: 'Зустріч підтвердить Ірина.',
    formSubmit: 'Надіслати запит',
    formSending: 'Надсилаємо…',
    formSuccess: 'Дякую, я отримала ваш запит на консультацію. Я зв’яжуся з вами, щоб підтвердити день і час. Жодну процедуру ви не бронювали.',
    formError: 'Запит не надіслано. Спробуйте ще раз або напишіть мені у WhatsApp.',
    priceTitle: 'Скільки коштує перша консультація?',
    priceText: 'Запитайте мене про вартість і тривалість, перш ніж обирати дату. Я також поясню, що входить у зустріч.',
    priceCta: 'Запитати ціну у WhatsApp',
    waAdvice: 'Добрий день, Ірино! Хочу попросити поради, перш ніж обирати процедуру.',
    waSlots: 'Добрий день, Ірино! Не бачу вільного часу на сайті. Коли можна домовитися про консультацію?',
    waPrice: 'Добрий день, Ірино! Скільки коштує перша консультація і скільки вона триває?',
    made: 'Зроблено з любов’ю до краси.',
  },
  footer: { services: 'Послуги', contacts: 'Контакти', ctaTitle: 'Знайдіть час', ctaTitleEm: 'для себе', cta: 'Запит на консультацію', privacy: 'Політика конфіденційності' },
  privacy: {
    title: 'Політика', titleEm: 'конфіденційності',
    updated: 'Оновлено: 24 грудня 2026',
    paragraphs: [
      'Сайт не використовує cookies, аналітику чи рекламні трекери. У вашому браузері він запам’ятовує лише вибрану мову. Шрифти завантажуються з цього ж сайту. Відео в блоці «Процедури на відео» показує плеєр Instagram, на який поширюється політика конфіденційності Meta.',
      'Ім’я, телефон, email, тема розмови, день і час консультації та повідомлення, які ви вказуєте у формі запиту, зберігаються на сервері онлайн-запису цього сайту. Майстер отримує заявку повідомленням у Telegram, а підтверджена консультація потрапляє в її Google Календар. Листи про стан заявки приходять на вказаний email через поштовий сервіс Resend. Ці дані потрібні лише для того, щоб записати вас і зв’язатися з вами щодо візиту. Нікому іншому вони не передаються, а видалити їх можна на ваше прохання через будь-який контакт на сайті. Перехід у WhatsApp, Telegram чи Instagram відбувається тільки після вашого натискання; далі діють правила відповідного сервісу.',
    ],
    back: 'На головну',
  },
}

const en: Dict = {
  meta: {
    title: 'IrenBeauty: permanent makeup and skin care in Portogruaro',
    description: 'Irina offers permanent brow and lip makeup, microneedling, skin care and pigmentation and acne treatment in Portogruaro. Book a consultation online or on WhatsApp.',
  },
  nav: {
    services: 'Treatments', about: 'About me', process: 'Consultation', reviews: 'Reviews', contact: 'Contact',
    book: 'Request a consultation', home: 'IrenBeauty, back to top', menuOpen: 'Open menu', menuClose: 'Close menu',
    mainNav: 'Main navigation', language: 'Site language',
  },
  slider: { prev: 'Previous slide', next: 'Next slide', goTo: 'Go to slide {n}', slideOf: '{n} of {total}', carousel: 'carousel' },
  hero: {
    overline: 'Facial treatments and permanent makeup in Portogruaro',
    titleLead: 'A fresher face.',
    title: 'Still you.',
    text: 'I’m Irina. We start with what you would like to improve, from the glow of your skin to the shape of your brows. Then we choose together where to begin.',
    cta: 'Request a consultation',
    ctaSecondary: 'Message on WhatsApp',
    note: 'You decide about a treatment after the consultation.',
    photoAlt: 'Irina, the IrenBeauty artist',
    badge: 'Irina',
    badgeNote: 'IrenBeauty · Portogruaro',
  },
  highlights: {
    title: 'How', titleEm: 'the artist works',
    text: 'Every treatment starts with a consultation. You know in advance what will be done, how long it takes and how to look after your skin afterwards.',
    items: [
      { title: 'A plan built around your request', text: 'Methods chosen individually for your specific goal. I work in cosmetology, body care, permanent makeup and removal. A clear step-by-step plan to the result you want.' },
      { title: 'Modern methods', text: 'I work with professional products and device-based technologies, sterile tools and proven techniques.' },
      { title: 'The result you get', text: 'My goal is to meet your requests and needs and to highlight your individuality, not to change you.' },
    ],
  },
  services: {
    motto: 'Your beauty.\nYour pace.',
    book: 'Talk it over',
    items: [
      { key: 'pmu', title: 'Permanent makeup', text: 'More defined brows, a soft lip contour or a more intense look. We choose the shape and colour together, starting from your features.', time: 'Treatment length · from 90 min', alt: 'Permanent brow makeup' },
      { key: 'skincare', title: 'Facial care', text: 'Does your skin feel tight or look dull? Tell me how it feels during the day. We choose a treatment in the studio and a simple routine for home.', time: 'Treatment length · from 60 min', alt: 'Facial skin care treatment' },
      { key: 'microneedling', title: 'Microneedling', text: 'If you would like to improve the look of your skin texture or small marks, we will find out together whether this technique suits you.', time: 'Treatment length · from 60 min', alt: 'Facial skin before and after a course of microneedling' },
      { key: 'body', title: 'Body treatments', text: 'Would you like to give an area of your body more attention? We start from how your skin feels and the time you have.', time: 'Treatment length · from 60 min', alt: 'Figure before and after body contouring treatments' },
      { key: 'acne', title: 'Dark spots and blemishes', text: 'If you notice an uneven tone or marks left by blemishes, we will go through your routine and the products you use.', time: 'Treatment length · from 60 min', alt: 'Acne-prone skin before and after treatment' },
      { key: 'removal', title: 'Removal of permanent makeup and tattoos', text: 'The shape or colour no longer feels like you? We look at the area and the pigment before talking about the options.', time: 'Treatment length · from 60 min', alt: 'Brows before and after permanent makeup removal' },
    ],
  },
  about: {
    title: 'Hi, I’m', titleEm: 'Irina', titleTail: ', a specialist in aesthetic cosmetology',
    paragraphs: [
      'I work to bring out your natural beauty gently and in a way that suits you, without templates or pressure.',
      'My practice covers all the essential treatments and more: device-based and care treatments for face and body, body aesthetics, microneedling, permanent makeup and gentle removal.',
      'I work professionally and pay close attention to detail, and sterility is my main strength. I plan each client’s treatment individually: I assess the condition and needs of the skin, choose the methods that suit it best and explain every step.',
      'Ongoing support is an important part of my work: I stay in touch, answer your questions and guide you towards a harmonious, confident result.',
    ],
    cta: 'Request a consultation',
    photoAlt: 'Irina, IrenBeauty beauty artist',
    detailAlt: 'Irina in a mask and gloves during a permanent makeup treatment',
    detailCaption: 'During a permanent makeup treatment',
    role: 'Specialist in aesthetic cosmetology, permanent makeup, skin care and body aesthetics',
    signature: 'Irina',
  },
  portfolio: {
    title: 'Treatments', titleEm: 'made for you',
    lead: 'See what we can do together. You can ask for a consultation even if you still have doubts.',
    listLabel: 'Treatments: select one to read more',
    reelsTitle: 'Treatments on', reelsTitleEm: 'video',
    reelsNote: 'Short videos from Instagram. Press ▶ to watch.',
    openInstagram: 'Open in Instagram',
    reels: [
      { title: 'A moment in the studio', category: 'Instagram' },
      { title: 'A moment in the studio', category: 'Instagram' },
      { title: 'Care for sensitive skin', category: 'Skin care' },
      { title: 'Pigmentation and acne treatment', category: 'Pigmentation and acne treatment' },
      { title: 'Permanent makeup: before and after', category: 'Permanent makeup' },
      { title: 'Microneedling', category: 'Microneedling' },
      { title: 'Microneedling', category: 'Microneedling' },
    ],
  },
  process: {
    title: 'The first', titleEm: 'consultation',
    lead: 'It is a conversation, not a treatment. This is what happens.',
    steps: [
      { title: 'I listen', text: 'You tell me what you would like to bring out and what you would rather leave as it is.' },
      { title: 'We weigh the options', text: 'I explain what we can do, what it costs, what you may feel and how long recovery takes.' },
      { title: 'You decide calmly', text: 'Take all the time you want. If you choose to go ahead, we arrange another appointment.' },
    ],
    cta: 'Request a consultation',
  },
  reviews: {
    title: 'What clients', titleEm: 'say',
    // Real client messages, translated from the originals (see the uk dictionary)
    items: [
      { name: 'Katya', text: 'Hello. I’m doing well, there was no peeling at all. I hope your visit to Poland also went very fruitfully and that you learned a lot of new things and picked up something interesting.' },
      { name: 'Natasha', text: 'Hi. This time the result is superb: my skin is well moisturised, elastic and glows like the sun.' },
      { name: 'Viktoriya', text: 'Good evening! I’m writing about the result of yesterday’s procedure. My skin is smooth and glossy, the pigmentation has lightened, everything is good.' },
      { name: 'Yulia', text: 'Hi, thank you for the news. I’ll tell my colleagues too, maybe someone needs something. My face is still healing, but after the cleansing it has definitely brightened. No side reaction to the creams.' },
      { name: 'Marenko Natalia', text: 'My face is fine, I’m using the cosmetics I bought... but I wanted to have a cleansing first, and then we meet in December... I hope I won’t lose you forever.' },
      { name: 'Natalia Sergienko', text: 'Good morning, Irochka! It has all gone, just a tiny bit left on my nose. Everything is great, thank you so much for worrying. You’re a clever girl! Have a good day!!!' },
      { name: 'Katya Gafton', text: 'Good morning, thank you, dear, for everything, for the support, understanding and patience with my brows, thank you for the work done. All is great, and it will be even better in a month when the pigment shows.' },
    ],
  },
  contact: {
    title: 'Request a',
    titleEm: 'consultation',
    text: 'Choose what you are interested in. You are asking to meet me, without booking a treatment.',
    quick: 'Rather not fill in the form? Write or call.',
    phone: 'Phone',
    instagram: 'Instagram',
    telegram: 'Telegram channel',
    whatsapp: 'WhatsApp',
    address: 'Address',
    formTitle: 'Consultation request',
    formTopic: 'What would you like to discuss?',
    formTopicGeneral: 'I’d like advice',
    formTopicHint: 'Your choice is only the topic of the conversation.',
    formName: 'Name',
    formPhone: 'Phone',
    formEmail: 'Email',
    formEmailHint: 'Updates about your request will arrive here.',
    formRequiredHint: 'All fields are required except the message.',
    formDate: 'Consultation day',
    formDatePlaceholder: 'Choose a day',
    formDateClear: 'Clear date',
    formDateDialog: 'Calendar: choose the day of your consultation',
    formTime: 'Time',
    formTimePlaceholder: 'Choose a time',
    formSlotsLoading: 'Looking for free times…',
    formSlotsError: 'I can’t show you the free times. Try again or write to me on WhatsApp.',
    formSlotsNone: 'No free times this month. Try the next one or write to me.',
    formRetry: 'Try again',
    formSlotRequired: 'Choose a day and a time.',
    formSlotTaken: 'This time is no longer available. Choose another one.',
    formNameError: 'Enter your name.',
    formPhoneError: 'Enter a valid phone number.',
    formEmailError: 'Enter a valid email address.',
    formConsentError: 'Give your consent to send the request.',
    formConsent: 'I agree to my data being used to handle the request.',
    formConsentLink: 'Privacy Policy',
    formMessage: 'Message (optional)',
    formMessagePlaceholder: 'What would you like to ask me?',
    formSummaryLabel: 'Consultation',
    formSummaryNote: 'Irina will confirm the appointment.',
    formSubmit: 'Send request',
    formSending: 'Sending…',
    formSuccess: 'Thank you, I have received your consultation request. I will get in touch to confirm the day and time. You have not booked any treatment.',
    formError: 'Your request was not sent. Try again or contact me on WhatsApp.',
    priceTitle: 'How much is the first consultation?',
    priceText: 'Ask me the price and length before choosing a date. I will also explain what the meeting includes.',
    priceCta: 'Ask the price on WhatsApp',
    waAdvice: 'Hi Irina, I would like your advice before choosing a treatment.',
    waSlots: 'Hi Irina, I can’t see the free times. When could we arrange a consultation?',
    waPrice: 'Hi Irina, how much is the first consultation and how long does it take?',
    made: 'Made with love for beauty.',
  },
  footer: { services: 'Treatments', contacts: 'Contact', ctaTitle: 'Take a moment', ctaTitleEm: 'for yourself', cta: 'Request a consultation', privacy: 'Privacy Policy' },
  privacy: {
    title: 'Privacy', titleEm: 'Policy',
    updated: 'Updated: 24 December 2026',
    paragraphs: [
      'This site uses no cookies, analytics or advertising trackers. The only thing it remembers in your browser is your chosen language. Fonts are loaded from this site itself. Videos in the “Treatments on video” section are shown in the Instagram player, which is covered by Meta’s privacy policy.',
      'The name, phone number, email, topic, day and time of the consultation and the message you enter in the request form are stored on this site’s booking server. The artist receives the request as a Telegram message, and a confirmed consultation is added to her Google Calendar. Emails about your booking reach the address you give through the Resend email service. The data is used only to book your visit and contact you about it. It is not shared with anyone else, and you can ask for it to be deleted through any contact on this site. WhatsApp, Telegram or Instagram open only when you tap them; from then on, that service’s own rules apply.',
    ],
    back: 'Back to home',
  },
}

const it: Dict = {
  meta: {
    title: 'IrenBeauty: trucco permanente e cura della pelle a Portogruaro',
    description: 'Irina esegue trucco permanente di sopracciglia e labbra, microneedling, trattamenti viso e trattamento di iperpigmentazione e acne a Portogruaro. Prenota una consulenza online o su WhatsApp.',
  },
  nav: {
    services: 'Trattamenti', about: 'Chi sono', process: 'Consulenza', reviews: 'Recensioni', contact: 'Contatti',
    book: 'Richiedi consulenza', home: 'IrenBeauty, torna all’inizio', menuOpen: 'Apri il menu', menuClose: 'Chiudi il menu',
    mainNav: 'Navigazione principale', language: 'Lingua del sito',
  },
  slider: { prev: 'Slide precedente', next: 'Slide successiva', goTo: 'Vai alla slide {n}', slideOf: '{n} di {total}', carousel: 'carosello' },
  hero: {
    overline: 'Trattamenti viso e trucco permanente a Portogruaro',
    titleLead: 'Un viso più fresco.',
    title: 'Sempre tu.',
    text: 'Sono Irina. Partiamo da ciò che vorresti migliorare, dalla luminosità della pelle alla forma delle sopracciglia. Scegliamo insieme da dove iniziare.',
    cta: 'Richiedi una consulenza',
    ctaSecondary: 'Scrivi su WhatsApp',
    note: 'Deciderai dopo la consulenza se fare un trattamento.',
    photoAlt: 'Irina, estetista di IrenBeauty',
    badge: 'Irina',
    badgeNote: 'IrenBeauty · Portogruaro',
  },
  highlights: {
    title: 'Come lavora', titleEm: 'la specialista',
    text: 'Ogni trattamento inizia con una consulenza. Sai prima cosa verrà fatto, quanto durerà e come prenderti cura della pelle dopo.',
    items: [
      { title: 'Un piano in base alla tua richiesta', text: 'Una scelta personalizzata delle metodiche in base al tuo obiettivo. Mi occupo di cosmetologia, cura del corpo, trucco permanente e rimozione. Un piano chiaro, passo dopo passo, verso il risultato desiderato.' },
      { title: 'Metodiche moderne', text: 'Lavoro con prodotti professionali e tecnologie strumentali, strumenti sterili e tecniche collaudate.' },
      { title: 'Il risultato che ottieni', text: 'Il mio obiettivo è soddisfare le tue richieste e le tue esigenze e valorizzare la tua individualità, senza cambiarti.' },
    ],
  },
  services: {
    motto: 'La tua bellezza.\nIl tuo ritmo.',
    book: 'Parliamone in consulenza',
    items: [
      { key: 'pmu', title: 'Trucco permanente', text: 'Sopracciglia più definite, labbra dal contorno delicato o uno sguardo più intenso. Scegliamo insieme forma e colore a partire dai tuoi lineamenti.', time: 'Durata del trattamento · da 90 min', alt: 'Trucco permanente delle sopracciglia' },
      { key: 'skincare', title: 'Cura del viso', text: 'La pelle tira o il viso ti sembra spento? Raccontami come lo senti durante la giornata. Scegliamo insieme un gesto di cura in studio e una routine semplice da seguire a casa.', time: 'Durata del trattamento · da 60 min', alt: 'Trattamento viso' },
      { key: 'microneedling', title: 'Microneedling', text: 'Se ti interessa migliorare l’aspetto della grana della pelle o di piccoli segni, scopriamo insieme se questa tecnica è adatta a te.', time: 'Durata del trattamento · da 60 min', alt: 'Pelle del viso prima e dopo un ciclo di microneedling' },
      { key: 'body', title: 'Trattamenti corpo', text: 'Vuoi dedicare più attenzione a una zona del corpo? Partiamo da come senti la pelle e dal tempo che hai a disposizione.', time: 'Durata del trattamento · da 60 min', alt: 'Silhouette prima e dopo i trattamenti di rimodellamento del corpo' },
      { key: 'acne', title: 'Macchie e imperfezioni', text: 'Se noti un colorito poco uniforme o segni lasciati dalle imperfezioni, rivediamo insieme la tua routine e i cosmetici che usi.', time: 'Durata del trattamento · da 60 min', alt: 'Pelle con acne prima e dopo il trattamento' },
      { key: 'removal', title: 'Rimozione di trucco permanente e tatuaggi', text: 'La forma o il colore non ti rispecchiano più? Valutiamo la zona e il pigmento prima di parlare delle opzioni possibili.', time: 'Durata del trattamento · da 60 min', alt: 'Sopracciglia prima e dopo la rimozione del trucco permanente' },
    ],
  },
  about: {
    title: 'Ciao, sono', titleEm: 'Irina', titleTail: ', specialista in cosmetologia estetica',
    paragraphs: [
      'Lavoro per valorizzare con delicatezza la tua bellezza naturale, in modo adatto a te, senza schemi fissi né scelte imposte.',
      'Nella mia pratica trovi tutti i trattamenti essenziali e anche di più: trattamenti con apparecchiature e di cura per viso e corpo, estetica del corpo, microneedling, trucco permanente e rimozione delicata.',
      'Lavoro con professionalità e attenzione ai dettagli, e la sterilità è il mio principale punto di forza. Per ogni cliente costruisco un percorso personalizzato: valuto lo stato e le esigenze della pelle, scelgo i metodi più adatti e ti spiego ogni passaggio.',
      'Il supporto costante è una parte importante del mio lavoro: resto in contatto, rispondo alle tue domande e ti accompagno verso un risultato armonioso e sicuro.',
    ],
    cta: 'Richiedi una consulenza',
    photoAlt: 'Irina, estetista di IrenBeauty',
    detailAlt: 'Irina con mascherina e guanti durante un trattamento di trucco permanente',
    detailCaption: 'Durante un trattamento di trucco permanente',
    role: 'Specialista in cosmetologia estetica, trucco permanente, cura della pelle ed estetica del corpo',
    signature: 'Irina',
  },
  portfolio: {
    title: 'Trattamenti', titleEm: 'su misura',
    lead: 'Scopri cosa possiamo fare insieme. Puoi chiedere una consulenza anche se hai ancora dei dubbi.',
    listLabel: 'Trattamenti: scegli per saperne di più',
    reelsTitle: 'Trattamenti in', reelsTitleEm: 'video',
    reelsNote: 'Brevi video da Instagram. Premi ▶ per guardarli.',
    openInstagram: 'Apri su Instagram',
    reels: [
      { title: 'Un momento in studio', category: 'Instagram' },
      { title: 'Un momento in studio', category: 'Instagram' },
      { title: 'Cura della pelle sensibile', category: 'Cura della pelle' },
      { title: 'Trattamento di iperpigmentazione e acne', category: 'Iperpigmentazione e acne' },
      { title: 'Trucco permanente: prima e dopo', category: 'Trucco permanente' },
      { title: 'Microneedling', category: 'Microneedling' },
      { title: 'Microneedling', category: 'Microneedling' },
    ],
  },
  process: {
    title: 'La prima', titleEm: 'consulenza',
    lead: 'È una conversazione, senza trattamento. Ecco cosa succede.',
    steps: [
      { title: 'Ti ascolto', text: 'Mi racconti cosa vorresti valorizzare e cosa preferisci lasciare com’è.' },
      { title: 'Valutiamo le opzioni', text: 'Ti spiego cosa possiamo fare, i costi, le possibili sensazioni e il tempo di recupero.' },
      { title: 'Decidi con calma', text: 'Puoi prenderti il tempo che vuoi. Se scegli di procedere, concordiamo un altro appuntamento.' },
    ],
    cta: 'Richiedi una consulenza',
  },
  reviews: {
    title: 'Cosa dicono', titleEm: 'le clienti',
    // Messaggi reali delle clienti, tradotti dagli originali (vedi il dizionario uk)
    items: [
      { name: 'Katya', text: 'Buongiorno. Sto bene, non c’è stata affatto desquamazione. Spero che anche la tua visita in Polonia sia andata molto bene e che tu abbia scoperto tante cose nuove e imparato qualcosa di interessante.' },
      { name: 'Natasha', text: 'Ciao. Stavolta il risultato è super: la pelle è ben idratata, elastica e splende come un piccolo sole.' },
      { name: 'Viktoriya', text: 'Buonasera! Ti scrivo per il risultato della procedura di ieri. La pelle è liscia e luminosa, la pigmentazione si è schiarita, va tutto bene.' },
      { name: 'Yulia', text: 'Ciao, grazie per le novità. Lo dirò anche ai miei colleghi, magari a qualcuno serve qualcosa. Il viso si sta ancora curando, ma dopo la pulizia è decisamente più luminoso. Nessuna reazione indesiderata alle creme.' },
      { name: 'Marenko Natalia', text: 'Con il viso va tutto bene, uso i cosmetici che ho comprato... ma volevo fare prima una pulizia, e poi ci vediamo a dicembre... Spero di non perderti per sempre.' },
      { name: 'Natalia Sergienko', text: 'Buongiorno, Irochka! È già passato tutto, è rimasto solo un pochino sul naso. Va tutto benissimo, grazie mille per l’interessamento. Sei bravissima! Buona giornata!!!' },
      { name: 'Katya Gafton', text: 'Buongiorno, grazie cara per tutto, per il sostegno, la comprensione e la pazienza con le mie sopracciglia, grazie per il lavoro svolto. Va tutto benissimo, e sarà ancora più bello tra un mese, quando il pigmento si sarà manifestato.' },
    ],
  },
  contact: {
    title: 'Richiedi una',
    titleEm: 'consulenza',
    text: 'Scegli l’argomento che ti interessa. Chiedi un incontro con me, senza prenotare il trattamento.',
    quick: 'Preferisci non compilare? Scrivimi o chiamami.',
    phone: 'Telefono',
    instagram: 'Instagram',
    telegram: 'Canale Telegram',
    whatsapp: 'WhatsApp',
    address: 'Indirizzo',
    formTitle: 'Richiesta di consulenza',
    formTopic: 'Di cosa vorresti parlare?',
    formTopicGeneral: 'Vorrei un consiglio',
    formTopicHint: 'La scelta indica solo l’argomento della conversazione.',
    formName: 'Nome',
    formPhone: 'Telefono',
    formEmail: 'Email',
    formEmailHint: 'Riceverai qui gli aggiornamenti sulla richiesta.',
    formRequiredHint: 'Tutti i campi sono obbligatori, tranne il messaggio.',
    formDate: 'Giorno della consulenza',
    formDatePlaceholder: 'Scegli il giorno',
    formDateClear: 'Cancella la data',
    formDateDialog: 'Calendario: scegli il giorno della consulenza',
    formTime: 'Orario',
    formTimePlaceholder: 'Scegli l’orario',
    formSlotsLoading: 'Cerco gli orari disponibili…',
    formSlotsError: 'Non riesco a mostrarti gli orari. Riprova o scrivimi su WhatsApp.',
    formSlotsNone: 'Non ci sono orari disponibili questo mese. Prova il mese successivo o scrivimi.',
    formRetry: 'Riprova',
    formSlotRequired: 'Scegli un giorno e un orario.',
    formSlotTaken: 'Questo orario non è più disponibile. Scegline un altro.',
    formNameError: 'Scrivi il tuo nome.',
    formPhoneError: 'Inserisci un numero di telefono valido.',
    formEmailError: 'Inserisci un indirizzo email valido.',
    formConsentError: 'Dai il consenso per inviare la richiesta.',
    formConsent: 'Acconsento al trattamento dei miei dati per gestire la richiesta.',
    formConsentLink: 'Informativa sulla privacy',
    formMessage: 'Messaggio (facoltativo)',
    formMessagePlaceholder: 'Cosa vorresti chiedermi?',
    formSummaryLabel: 'Consulenza',
    formSummaryNote: 'L’appuntamento sarà confermato da Irina.',
    formSubmit: 'Invia la richiesta',
    formSending: 'Invio in corso…',
    formSuccess: 'Grazie, ho ricevuto la tua richiesta di consulenza. Ti contatterò per confermare giorno e orario. Non hai prenotato alcun trattamento.',
    formError: 'La richiesta non è stata inviata. Riprova o contattami su WhatsApp.',
    priceTitle: 'Quanto costa la prima consulenza?',
    priceText: 'Chiedimi il costo e la durata prima di scegliere una data. Ti spiegherò anche cosa comprende l’incontro.',
    priceCta: 'Chiedi il prezzo su WhatsApp',
    waAdvice: 'Ciao Irina, vorrei chiederti un consiglio prima di scegliere un trattamento.',
    waSlots: 'Ciao Irina, non riesco a vedere gli orari. Quando possiamo fissare una consulenza?',
    waPrice: 'Ciao Irina, quanto costa la prima consulenza e quanto dura?',
    made: 'Fatto con amore per la bellezza.',
  },
  footer: { services: 'Trattamenti', contacts: 'Contatti', ctaTitle: 'Prenditi un momento', ctaTitleEm: 'per te', cta: 'Richiedi una consulenza', privacy: 'Informativa sulla privacy' },
  privacy: {
    title: 'Informativa sulla', titleEm: 'privacy',
    updated: 'Aggiornata il 24 dicembre 2026',
    paragraphs: [
      'Il sito non usa cookie, strumenti di analisi o tracker pubblicitari. Nel tuo browser ricorda solo la lingua scelta. I caratteri tipografici vengono caricati da questo stesso sito. I video della sezione «Trattamenti in video» sono mostrati tramite il player di Instagram, soggetto all’informativa sulla privacy di Meta.',
      'Il nome, il numero di telefono, l’email, l’argomento, il giorno e l’orario della consulenza e il messaggio che inserisci nel modulo di richiesta vengono conservati sul server di prenotazione del sito. La specialista riceve la richiesta come messaggio Telegram e la consulenza confermata viene aggiunta al suo Google Calendar. Le email sullo stato della prenotazione arrivano all’indirizzo indicato tramite il servizio di invio Resend. I dati servono solo a fissare l’appuntamento e a ricontattarti. Non vengono condivisi con nessun altro e puoi chiederne la cancellazione tramite uno qualsiasi dei contatti del sito. WhatsApp, Telegram o Instagram si aprono solo quando li tocchi tu; da quel momento valgono le regole del rispettivo servizio.',
    ],
    back: 'Torna alla home',
  },
}

export const translations: Record<Lang, Dict> = { uk, en, it }

/* Контакти однакові для всіх мов */
export const CONTACTS = {
  phoneDisplay: '+39 392 114 5460',
  phoneHref: 'tel:+393921145460',
  instagram: 'https://www.instagram.com/irenvalery_estetica/',
  instagramHandle: '@irenvalery_estetica',
  telegram: 'https://t.me/MikroninlingIB',
  telegramHandle: '@MikroninlingIB',
  whatsapp: 'https://wa.me/393921145460',
  address: 'Portogruaro',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Portogruaro',
}

/* A WhatsApp chat with the message already typed; the client presses send herself */
export const whatsappLink = (message: string) => `${CONTACTS.whatsapp}?text=${encodeURIComponent(message)}`
