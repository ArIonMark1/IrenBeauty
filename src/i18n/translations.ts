/*
  Усі тексти сайту трьома мовами. Тип Dict гарантує, що жодна мова не пропустить ключ.
  Щоб змінити текст, правте його тут, у потрібній мові.
*/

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
    formTitle: string; formName: string; formPhone: string; formEmail: string; formService: string; formServicePlaceholder: string
    formDate: string; formDatePlaceholder: string; formDateNeedService: string; formDateClear: string; formDateDialog: string
    formTime: string; formTimePlaceholder: string
    /* Under the calendar while free times load, when they fail to load, and for a month with no free days */
    formSlotsLoading: string; formSlotsError: string; formSlotsNone: string
    /* Submit without day/time; the chosen time was taken meanwhile (API 409) */
    formSlotRequired: string; formSlotTaken: string
    /* Required checkbox: text, then a link to #privacy */
    formConsent: string; formConsentLink: string
    formMessage: string; formMessagePlaceholder: string; formSubmit: string; formSending: string
    formSuccess: string; formError: string; made: string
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
    services: 'Послуги', about: 'Про майстра', process: 'Як проходить візит', reviews: 'Відгуки', contact: 'Контакти',
    book: 'Записатися', home: 'IrenBeauty, на головну', menuOpen: 'Відкрити меню', menuClose: 'Закрити меню',
    mainNav: 'Головна навігація', language: 'Мова сайту',
  },
  slider: { prev: 'Попередній слайд', next: 'Наступний слайд', goTo: 'Перейти до слайду {n}', slideOf: '{n} з {total}', carousel: 'слайдшоу' },
  hero: {
    titleLead: 'Природна краса, яку помічають.',
    title: 'Впевненість, яку відчуваєте Ви.',
    text: 'Перманентний макіяж, мікронідлінг і турботливий догляд за шкірою.\nНіяких шаблонів та поспіху.\n\nПрофесійний підхід до потреб кожної клієнтки, впевнена майстерність і тепла атмосфера, у якій легко відчути справжню турботу.\nВаша природна краса, комфорт і спокій завжди на першому місці.',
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
    text: 'Кожна процедура починається з консультації. Ви заздалегідь знаєте, що буде зроблено, скільки це триватиме і як доглядати за шкірою після.',
    items: [
      { title: 'План згідно запиту клієнта', text: 'Індивідуальний підбір методик саме під ваше завдання. У роботі — косметологія, догляд за тілом, перманентний макіяж та ремувер. Чіткий покроковий план до бажаного результату.' },
      { title: 'Сучасні методики', text: 'Працюю з професійними засобами та апаратними технологіями, стерильними інструментами та перевіреними техніками.' },
      { title: 'Результат, який ви отримуєте', text: 'Моя мета — задовольнити Ваші запити і потреби, підкреслити вашу індивідуальність, а не змінювати вас. Гарантована якість або ж повернення коштів.' },
    ],
  },
  services: {
    motto: 'Твоя краса.\nТвій ритм.',
    book: 'Записатися',
    items: [
      { title: 'Перманентний макіяж', text: 'Брови, губи та міжвійкова лінія. Форму й відтінок підбираємо разом, щоб уранці не витрачати час на макіяж.', time: 'від 90 хв', alt: 'Перманентний макіяж брів' },
      { title: 'Догляд за шкірою', text: 'Апаратні методики, гідропілінг, фонофорез, ультразвук, кріотерапія, мікроструми, пілінги, доглядові процедури космецевтикою.', time: 'від 60 хв', alt: 'Апаратний догляд за шкірою обличчя' },
      { title: 'Мікронідлінг', text: 'Мікронідлінг обличчя, шиї та декольте відповідними сироватками відповідно до потреб шкіри. Мікронідлінг шкіри голови для відновлення густини волосся. Мікронідлінг проблемних зон (робота зі шрамами, розтяжками, рубцями).', time: 'від 60 хв', alt: 'Шкіра обличчя до та після курсу мікронідлінгу' },
      { title: 'Естетика та корекція тіла', text: 'Антицелюлітні програми, обгортання, апаратні методики боротьби із зайвою вагою.', time: 'від 60 хв', alt: 'Фігура до та після процедур корекції тіла' },
      { title: 'Лікування пігментації та АКНЕ', text: 'Визначення типу пігментації та АКНЕ, програма лікування космецевтикою, лікування апаратом TESLAMED.', time: 'від 60 хв', alt: 'Шкіра з акне до та після лікування' },
      { title: 'Виведення перманентного макіяжу та тату', text: 'Видалення застарілого перманентного макіяжу та татуювань.', time: 'від 60 хв', alt: 'Брови до та після виведення перманентного макіяжу' },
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
    cta: 'Записатися до майстра',
    photoAlt: 'Ірина, б’юті-майстриня IrenBeauty',
    detailAlt: 'Ірина в масці та рукавичках під час процедури перманентного макіяжу',
    detailCaption: 'Під час процедури перманентного макіяжу',
    role: 'Фахівець з естетичної косметології, перманентного макіяжу, догляду та естетики тіла',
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
    title: 'Запис на', titleEm: 'консультацію',
    text: 'Оберіть послугу, день і вільний час, залиште ім’я, телефон і email. Майстер отримає заявку й зв’яжеться з вами, щоб підтвердити запис.',
    quick: 'Якщо зручніше, напишіть одразу:',
    phone: 'Телефон',
    instagram: 'Instagram',
    telegram: 'Telegram-канал',
    whatsapp: 'WhatsApp',
    address: 'Адреса',
    formTitle: 'Заявка на запис',
    formName: 'Ім’я',
    formPhone: 'Телефон',
    formEmail: 'Електронна пошта',
    formService: 'Послуга',
    formServicePlaceholder: 'Оберіть послугу',
    formMessage: 'Повідомлення',
    formDate: 'Дата',
    formDatePlaceholder: 'Оберіть день',
    formDateNeedService: 'Спершу оберіть послугу',
    formDateClear: 'Прибрати дату',
    formDateDialog: 'Календар: оберіть день візиту',
    formTime: 'Час',
    formTimePlaceholder: 'Оберіть час',
    formSlotsLoading: 'Завантажуємо вільний час…',
    formSlotsError: 'Не вдалося завантажити вільний час. Спробуйте пізніше або зателефонуйте.',
    formSlotsNone: 'У цьому місяці вільних днів немає. Перегляньте наступний.',
    formSlotRequired: 'Оберіть день і час візиту.',
    formSlotTaken: 'Цей час щойно зайняли. Оберіть, будь ласка, інший.',
    formConsent: 'Погоджуюся на обробку моїх даних для запису.',
    formConsentLink: 'Політика конфіденційності',
    formMessagePlaceholder: 'Побажання або запитання',
    formSubmit: 'Надіслати заявку',
    formSending: 'Надсилаємо…',
    formSuccess: 'Дякуємо! Заявку отримано. Майстер зв’яжеться з вами, щоб підтвердити запис.',
    formError: 'Заявка не надіслалася. Спробуйте ще раз або зателефонуйте.',
    made: 'Зроблено з любов’ю до краси.',
  },
  footer: { services: 'Послуги', contacts: 'Контакти', ctaTitle: 'Знайдіть час', ctaTitleEm: 'для себе', cta: 'Записатися на консультацію', privacy: 'Політика конфіденційності' },
  privacy: {
    title: 'Політика', titleEm: 'конфіденційності',
    updated: 'Оновлено: 13 грудня 2026',
    paragraphs: [
      'Сайт не використовує cookies, аналітику чи рекламні трекери. У вашому браузері він запам’ятовує лише вибрану мову. Шрифти завантажуються з цього ж сайту. Відео в блоці «Процедури на відео» показує плеєр Instagram, на який поширюється політика конфіденційності Meta.',
      'Ім’я, телефон, email, послуга, дата й час візиту та коментар, які ви вказуєте у формі запису, зберігаються на сервері онлайн-запису цього сайту. Майстер отримує заявку повідомленням у Telegram, а підтверджений візит потрапляє в її Google Календар. Листи про стан заявки приходять на вказаний email через поштовий сервіс Resend. Ці дані потрібні лише для того, щоб записати вас і зв’язатися з вами щодо візиту. Нікому іншому вони не передаються, а видалити їх можна на ваше прохання через будь-який контакт на сайті. Перехід у WhatsApp, Telegram чи Instagram відбувається тільки після вашого натискання; далі діють правила відповідного сервісу.',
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
    services: 'Treatments', about: 'About the artist', process: 'Your visit', reviews: 'Reviews', contact: 'Contact',
    book: 'Book now', home: 'IrenBeauty, back to top', menuOpen: 'Open menu', menuClose: 'Close menu',
    mainNav: 'Main navigation', language: 'Site language',
  },
  slider: { prev: 'Previous slide', next: 'Next slide', goTo: 'Go to slide {n}', slideOf: '{n} of {total}', carousel: 'carousel' },
  hero: {
    titleLead: 'Natural beauty that gets noticed.',
    title: 'Confidence you can feel.',
    text: 'Permanent makeup, microneedling and caring skin treatments.\nNo templates, no rush.\n\nA professional approach to meeting each client’s needs, confident skill and a warm atmosphere where it’s easy to feel genuinely cared for.\nYour natural beauty, comfort and peace of mind always come first.',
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
    text: 'Every treatment starts with a consultation. You know in advance what will be done, how long it takes and how to look after your skin afterwards.',
    items: [
      { title: 'A plan built around your request', text: 'Methods chosen individually for your specific goal. I work in cosmetology, body care, permanent makeup and removal. A clear step-by-step plan to the result you want.' },
      { title: 'Modern methods', text: 'I work with professional products and device-based technologies, sterile tools and proven techniques.' },
      { title: 'The result you get', text: 'My goal is to meet your requests and needs and to highlight your individuality, not to change you. Guaranteed quality or your money back.' },
    ],
  },
  services: {
    motto: 'Your beauty.\nYour pace.',
    book: 'Book this',
    items: [
      { title: 'Permanent makeup', text: 'Brows, lips and lash line. We choose the shape and shade together, so you can skip makeup in the morning.', time: 'from 90 min', alt: 'Permanent brow makeup' },
      { title: 'Skin care', text: 'Device-based treatments, hydro-peeling, phonophoresis, ultrasound, cryotherapy, microcurrents, peels and care treatments with cosmeceuticals.', time: 'from 60 min', alt: 'Facial skin care treatment' },
      { title: 'Microneedling', text: 'Facial, neck and décolleté microneedling with serums chosen for your skin’s needs. Scalp microneedling to restore hair density. Microneedling for problem areas (work on scars, stretch marks and scarring).', time: 'from 60 min', alt: 'Facial skin before and after a course of microneedling' },
      { title: 'Body aesthetics and contouring', text: 'Anti-cellulite programmes, body wraps and device-based methods for tackling excess weight.', time: 'from 60 min', alt: 'Figure before and after body contouring treatments' },
      { title: 'Pigmentation and acne treatment', text: 'Identifying the type of pigmentation and acne, a treatment programme with cosmeceuticals, and treatment with the TESLAMED device.', time: 'from 60 min', alt: 'Acne-prone skin before and after treatment' },
      { title: 'Removal of permanent makeup and tattoos', text: 'Removal of faded or unwanted permanent makeup and tattoos.', time: 'from 60 min', alt: 'Brows before and after permanent makeup removal' },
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
    cta: 'Book with the artist',
    photoAlt: 'Irina, IrenBeauty beauty artist',
    detailAlt: 'Irina in a mask and gloves during a permanent makeup treatment',
    detailCaption: 'During a permanent makeup treatment',
    role: 'Specialist in aesthetic cosmetology, permanent makeup, skin care and body aesthetics',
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
      { title: 'Pigmentation and acne treatment', category: 'Pigmentation and acne treatment' },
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
    title: 'Book a', titleEm: 'consultation',
    text: 'Choose a treatment, a day and a free time, then leave your name, phone number and email. The artist gets your request and will contact you to confirm the booking.',
    quick: 'Prefer to message right away?',
    phone: 'Phone',
    instagram: 'Instagram',
    telegram: 'Telegram channel',
    whatsapp: 'WhatsApp',
    address: 'Address',
    formTitle: 'Booking request',
    formName: 'Name',
    formPhone: 'Phone',
    formEmail: 'Email',
    formService: 'Treatment',
    formServicePlaceholder: 'Choose a treatment',
    formMessage: 'Message',
    formDate: 'Date',
    formDatePlaceholder: 'Choose a day',
    formDateNeedService: 'Choose a treatment first',
    formDateClear: 'Clear date',
    formDateDialog: 'Calendar: choose the day of your visit',
    formTime: 'Time',
    formTimePlaceholder: 'Choose a time',
    formSlotsLoading: 'Loading free times…',
    formSlotsError: 'Couldn’t load free times. Please try later or call.',
    formSlotsNone: 'No free days this month. Try the next one.',
    formSlotRequired: 'Choose the day and time of your visit.',
    formSlotTaken: 'Someone has just booked that time. Please choose another.',
    formConsent: 'I agree to my data being used for this booking.',
    formConsentLink: 'Privacy Policy',
    formMessagePlaceholder: 'Wishes or questions',
    formSubmit: 'Send request',
    formSending: 'Sending…',
    formSuccess: 'Thank you! Your request is in. The artist will contact you to confirm the booking.',
    formError: 'The request didn’t go through. Please try again or call.',
    made: 'Made with love for beauty.',
  },
  footer: { services: 'Treatments', contacts: 'Contact', ctaTitle: 'Take a moment', ctaTitleEm: 'for yourself', cta: 'Book a consultation', privacy: 'Privacy Policy' },
  privacy: {
    title: 'Privacy', titleEm: 'Policy',
    updated: 'Updated: 13 December 2026',
    paragraphs: [
      'This site uses no cookies, analytics or advertising trackers. The only thing it remembers in your browser is your chosen language. Fonts are loaded from this site itself. Videos in the “Treatments on video” section are shown in the Instagram player, which is covered by Meta’s privacy policy.',
      'The name, phone number, email, treatment, date and time of the visit and the comment you enter in the booking form are stored on this site’s booking server. The artist receives the request as a Telegram message, and a confirmed visit is added to her Google Calendar. Emails about your booking reach the address you give through the Resend email service. The data is used only to book your visit and contact you about it. It is not shared with anyone else, and you can ask for it to be deleted through any contact on this site. WhatsApp, Telegram or Instagram open only when you tap them; from then on, that service’s own rules apply.',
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
    services: 'Trattamenti', about: 'Chi è la specialista', process: 'La tua visita', reviews: 'Recensioni', contact: 'Contatti',
    book: 'Prenota', home: 'IrenBeauty, torna all’inizio', menuOpen: 'Apri il menu', menuClose: 'Chiudi il menu',
    mainNav: 'Navigazione principale', language: 'Lingua del sito',
  },
  slider: { prev: 'Slide precedente', next: 'Slide successiva', goTo: 'Vai alla slide {n}', slideOf: '{n} di {total}', carousel: 'carosello' },
  hero: {
    titleLead: 'Una bellezza naturale che si nota.',
    title: 'Una sicurezza che senti Lei.',
    text: 'Trucco permanente, microneedling e cura attenta della pelle.\nNiente schemi, niente fretta.\n\nUn approccio professionale alle esigenze di ogni cliente, una mano esperta e un’atmosfera calda in cui è facile sentirsi davvero accolta.\nLa tua bellezza naturale, il tuo comfort e la tua serenità vengono sempre al primo posto.',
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
    text: 'Ogni trattamento inizia con una consulenza. Sai prima cosa verrà fatto, quanto durerà e come prenderti cura della pelle dopo.',
    items: [
      { title: 'Un piano in base alla tua richiesta', text: 'Una scelta personalizzata delle metodiche in base al tuo obiettivo. Mi occupo di cosmetologia, cura del corpo, trucco permanente e rimozione. Un piano chiaro, passo dopo passo, verso il risultato desiderato.' },
      { title: 'Metodiche moderne', text: 'Lavoro con prodotti professionali e tecnologie strumentali, strumenti sterili e tecniche collaudate.' },
      { title: 'Il risultato che ottieni', text: 'Il mio obiettivo è soddisfare le tue richieste e le tue esigenze e valorizzare la tua individualità, senza cambiarti. Qualità garantita o rimborso.' },
    ],
  },
  services: {
    motto: 'La tua bellezza.\nIl tuo ritmo.',
    book: 'Prenota',
    items: [
      { title: 'Trucco permanente', text: 'Sopracciglia, labbra e linea delle ciglia. Forma e tonalità le scegliamo insieme, così la mattina il trucco non serve.', time: 'da 90 min', alt: 'Trucco permanente delle sopracciglia' },
      { title: 'Cura della pelle', text: 'Metodiche strumentali, idropeeling, fonoforesi, ultrasuoni, crioterapia, microcorrenti, peeling e trattamenti di cura con cosmeceutici.', time: 'da 60 min', alt: 'Trattamento viso' },
      { title: 'Microneedling', text: 'Microneedling di viso, collo e décolleté con sieri adatti alle esigenze della pelle. Microneedling del cuoio capelluto per ripristinare la densità dei capelli. Microneedling delle zone problematiche (trattamento di cicatrici, smagliature ed esiti cicatriziali).', time: 'da 60 min', alt: 'Pelle del viso prima e dopo un ciclo di microneedling' },
      { title: 'Estetica e rimodellamento del corpo', text: 'Programmi anticellulite, bendaggi e metodiche strumentali per contrastare il peso in eccesso.', time: 'da 60 min', alt: 'Silhouette prima e dopo i trattamenti di rimodellamento del corpo' },
      { title: 'Trattamento di iperpigmentazione e acne', text: 'Individuazione del tipo di iperpigmentazione e di acne, programma di trattamento con cosmeceutici e trattamento con il dispositivo TESLAMED.', time: 'da 60 min', alt: 'Pelle con acne prima e dopo il trattamento' },
      { title: 'Rimozione di trucco permanente e tatuaggi', text: 'Rimozione di trucco permanente e tatuaggi sbiaditi o indesiderati.', time: 'da 60 min', alt: 'Sopracciglia prima e dopo la rimozione del trucco permanente' },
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
    cta: 'Prenota con la specialista',
    photoAlt: 'Irina, estetista di IrenBeauty',
    detailAlt: 'Irina con mascherina e guanti durante un trattamento di trucco permanente',
    detailCaption: 'Durante un trattamento di trucco permanente',
    role: 'Specialista in cosmetologia estetica, trucco permanente, cura della pelle ed estetica del corpo',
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
      { title: 'Trattamento di iperpigmentazione e acne', category: 'Iperpigmentazione e acne' },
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
    title: 'Prenota una', titleEm: 'consulenza',
    text: 'Scegli il trattamento, il giorno e un orario libero, poi lascia nome, telefono ed email. La specialista riceve la richiesta e ti ricontatterà per confermare la prenotazione.',
    quick: 'Preferisci scrivere subito?',
    phone: 'Telefono',
    instagram: 'Instagram',
    telegram: 'Canale Telegram',
    whatsapp: 'WhatsApp',
    address: 'Indirizzo',
    formTitle: 'Richiesta di prenotazione',
    formName: 'Nome',
    formPhone: 'Telefono',
    formEmail: 'Email',
    formService: 'Trattamento',
    formServicePlaceholder: 'Scegli un trattamento',
    formMessage: 'Messaggio',
    formDate: 'Data',
    formDatePlaceholder: 'Scegli il giorno',
    formDateNeedService: 'Prima scegli il trattamento',
    formDateClear: 'Cancella la data',
    formDateDialog: 'Calendario: scegli il giorno della visita',
    formTime: 'Orario',
    formTimePlaceholder: 'Scegli l’orario',
    formSlotsLoading: 'Carico gli orari liberi…',
    formSlotsError: 'Non è stato possibile caricare gli orari liberi. Riprova più tardi o chiama.',
    formSlotsNone: 'Nessun giorno libero in questo mese. Prova il successivo.',
    formSlotRequired: 'Scegli il giorno e l’orario della visita.',
    formSlotTaken: 'Questo orario è appena stato prenotato. Scegline un altro.',
    formConsent: 'Acconsento al trattamento dei miei dati per la prenotazione.',
    formConsentLink: 'Informativa sulla privacy',
    formMessagePlaceholder: 'Desideri o domande',
    formSubmit: 'Invia richiesta',
    formSending: 'Invio in corso…',
    formSuccess: 'Grazie! Abbiamo ricevuto la richiesta. La specialista ti contatterà per confermare la prenotazione.',
    formError: 'La richiesta non è stata inviata. Riprova o chiama.',
    made: 'Fatto con amore per la bellezza.',
  },
  footer: { services: 'Trattamenti', contacts: 'Contatti', ctaTitle: 'Prenditi un momento', ctaTitleEm: 'per te', cta: 'Prenota una consulenza', privacy: 'Informativa sulla privacy' },
  privacy: {
    title: 'Informativa sulla', titleEm: 'privacy',
    updated: 'Aggiornata il 13 dicembre 2026',
    paragraphs: [
      'Il sito non usa cookie, strumenti di analisi o tracker pubblicitari. Nel tuo browser ricorda solo la lingua scelta. I caratteri tipografici vengono caricati da questo stesso sito. I video della sezione «Trattamenti in video» sono mostrati tramite il player di Instagram, soggetto all’informativa sulla privacy di Meta.',
      'Il nome, il numero di telefono, l’email, il trattamento, la data e l’orario della visita e il commento che inserisci nel modulo di prenotazione vengono conservati sul server di prenotazione del sito. La specialista riceve la richiesta come messaggio Telegram e la visita confermata viene aggiunta al suo Google Calendar. Le email sullo stato della prenotazione arrivano all’indirizzo indicato tramite il servizio di invio Resend. I dati servono solo a fissare l’appuntamento e a ricontattarti. Non vengono condivisi con nessun altro e puoi chiederne la cancellazione tramite uno qualsiasi dei contatti del sito. WhatsApp, Telegram o Instagram si aprono solo quando li tocchi tu; da quel momento valgono le regole del rispettivo servizio.',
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
