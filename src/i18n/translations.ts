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

type Review = { name: string; theme: string; text: string }
type Question = { question: string; answer: string }
type CaseText = { title: string; alt: string; note: string }
type Step = { title: string; text: string }

export interface Dict {
  meta: { title: string; description: string }
  nav: {
    services: string; about: string; process: string; prices: string; faq: string; reviews: string; contact: string
    book: string; home: string; menuOpen: string; menuClose: string; mainNav: string; language: string
  }
  slider: { prev: string; next: string; goTo: string; slideOf: string; carousel: string }
  /* H1 у два рядки: titleLead + title; note — пояснення під кнопками */
  hero: {
    overline: string; titleLead: string; title: string; text: string; cta: string; ctaSecondary: string; note: string
    photoAlt: string; badge: string; badgeNote: string
  }
  needs: { title: string; titleEm: string; lead: string; discover: string; advice: string; prices: string; items: Question[] }
  /* Послуги: список у блоці «Послуги», у формі запису та у футері; motto — вислів у футері (\n = новий рядок) */
  services: {
    motto: string; book: string; title: string; titleEm: string; lead: string; listLabel: string; how: string
    /* key: тема консультації, яку підставляє у форму ця послуга */
    items: { key: Exclude<Topic, 'general'>; title: string; text: string; details: string; time: string; alt: string }[]
  }
  cases: {
    title: string; titleEm: string; lead: string; talk: string; zoom: string; close: string
    /* Labels of the optional case facts (shown only when a case has them, see Cases.tsx) */
    goal: string; path: string; taken: string
    items: { microneedling: CaseText; acne: CaseText; removal: CaseText }
  }
  about: { title: string; titleEm: string; paragraphs: string[]; cta: string; photoAlt: string; detailAlt: string; detailCaption: string; signature: string }
  /* rows: treatment durations; first/free: used once a consultation price is approved (config/prices.ts) */
  prices: { title: string; titleEm: string; rows: { name: string; value: string }[]; note: string; first: string; free: string }
  /* "In the studio" video carousel; reels in the same order as reelIds in Portfolio.tsx */
  portfolio: { title: string; titleEm: string; lead: string; reels: { title: string; category: string }[]; openInstagram: string }
  process: { title: string; titleEm: string; lead: string; steps: Step[]; cta: string }
  reviews: { title: string; titleEm: string; lead: string; items: Review[] }
  faq: { title: string; titleEm: string; items: Question[] }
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
    waAdvice: string; waSlots: string; waPrice: string; waDirections: string
    made: string
  }
  footer: { place: string; directions: string; services: string; contacts: string; ctaTitle: string; ctaTitleEm: string; cta: string; privacy: string }
  /* Сторінка #privacy. Якщо сайт почне збирати нові дані (аналітика, cookies, вбудовані сервіси), оновити ці тексти */
  privacy: { title: string; titleEm: string; updated: string; paragraphs: string[]; back: string }
}

const uk: Dict = {
  meta: {
    title: 'Догляд за обличчям і перманентний макіяж у Портогруаро | IrenBeauty',
    description: 'У Портогруаро Ірина допоможе обрати між доглядом за обличчям, перманентним макіяжем і процедурами для тіла. Надішліть запит на консультацію або напишіть у WhatsApp.',
  },
  nav: {
    services: 'Послуги', about: 'Про мене', process: 'Консультація', prices: 'Ціни', faq: 'Питання', reviews: 'Відгуки', contact: 'Контакти',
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
  needs: {
    title: 'З чого хочете',
    titleEm: 'почати?',
    lead: 'Оберіть запитання. Передумати можна будь-коли.',
    discover: 'Дізнатися про процедуру',
    advice: 'Попросити поради',
    prices: 'Ціни й тривалість',
    items: [
      {
        question: 'Як повернути обличчю свіжість?',
        answer: 'Почнемо з того, як ви відчуваєте шкіру після вмивання і чим користуєтеся щодня. Якщо обличчя здається тьмяним, можна розглянути процедуру для зволоження та сяяння.',
      },
      {
        question: 'Що можна зробити з плямами?',
        answer: 'Допоможу підібрати косметичний догляд для рівнішого тону. Якщо пляма нова або змінюється, спершу порадьтеся з дерматологом.',
      },
      {
        question: 'Як змінюється догляд за зрілою шкірою?',
        answer: 'Якщо шкіра стягнута або макіяж підкреслює тонкі лінії, розкажіть, коли ви це помічаєте. Разом переглянемо ваші засоби й оберемо кілька кроків, які вам підходять.',
      },
      {
        question: 'Як повернути бровам форму?',
        answer: 'Разом подивимося на дугу та менш густі ділянки. Перш ніж вирішувати, порівняємо форми й відтінки, які зберігають ваш вираз обличчя.',
      },
      {
        question: 'Чи підходить мені процедура?',
        answer: 'Поговоримо про бажаний результат, ваші звички та час на відновлення. Якщо краще зачекати або порадитися з лікарем, я скажу.',
      },
      {
        question: 'Скільки коштує почати?',
        answer: 'Запитайте про вартість консультації, перш ніж обирати дату. Щодо процедури я назву ціну за сеанс, можливі корекції та очікувану загальну суму.',
      },
    ],
  },
  services: {
    motto: 'Твоя краса.\nТвій ритм.',
    book: 'Обговорити на консультації',
    title: 'Процедури',
    titleEm: 'саме для вас',
    lead: 'Подивіться, що ми можемо зробити разом. Запитати про консультацію можна, навіть якщо ви ще сумніваєтеся.',
    listLabel: 'Послуги: оберіть, щоб дізнатися більше',
    how: 'Як це відбувається?',
    items: [
      { key: 'skincare', title: 'Догляд за обличчям', text: 'Шкіра стягнута або обличчя здається тьмяним? Розкажіть, як ви відчуваєте її протягом дня. Разом оберемо догляд у кабінеті та простий ритуал удома.', details: 'Можна почати з делікатного очищення або зволожувальної процедури. Я поясню, чим працюватиму і чому.', time: 'Тривалість процедури · від 60 хв', alt: 'Апаратний догляд за шкірою обличчя' },
      { key: 'pmu', title: 'Перманентний макіяж', text: 'Виразніші брови, делікатний контур губ або яскравіший погляд. Форму й колір підбираємо разом, виходячи з ваших рис.', details: 'За бажанням візьміть фото макіяжу, який вам подобається. Поговоримо і про те, як змінюється колір після сеансу, та про корекції.', time: 'Тривалість процедури · від 90 хв', alt: 'Перманентний макіяж брів' },
      { key: 'microneedling', title: 'Мікронідлінг', text: 'Якщо хочете покращити вигляд текстури шкіри чи дрібних слідів, разом з’ясуємо, чи підходить вам ця техніка.', details: 'На потрібній ділянці працюють маленькими голками. Перш ніж вирішувати, обговоримо можливий дискомфорт, час відновлення та інші варіанти.', time: 'Тривалість процедури · від 60 хв', alt: 'Шкіра обличчя до та після курсу мікронідлінгу' },
      { key: 'acne', title: 'Пігментація та недосконалості', text: 'Якщо помічаєте нерівний тон або сліди від висипань, разом переглянемо ваш догляд і косметику.', details: 'Консультація стосується косметичного догляду. Для діагнозу чи лікування акне зверніться до дерматолога.', time: 'Тривалість процедури · від 60 хв', alt: 'Шкіра з акне до та після лікування' },
      { key: 'body', title: 'Процедури для тіла', text: 'Хочете приділити більше уваги певній зоні тіла? Почнемо з того, як ви відчуваєте шкіру і скільки маєте часу.', details: 'Я поясню, що таке обгортання чи апаратні процедури та яких косметичних змін можна очікувати.', time: 'Тривалість процедури · від 60 хв', alt: 'Фігура до та після процедур корекції тіла' },
      { key: 'removal', title: 'Видалення перманентного макіяжу та тату', text: 'Форма чи колір більше вам не пасують? Спершу оцінимо зону та пігмент, а тоді поговоримо про можливі варіанти.', details: 'Поясню обмеження, можливі ризики та скільки сеансів може знадобитися. Повне видалення не завжди можливе.', time: 'Тривалість процедури · від 60 хв', alt: 'Брови до та після виведення перманентного макіяжу' },
    ],
  },
  cases: {
    title: 'До',
    titleEm: 'та після',
    lead: 'Кожна шкіра різна. Результати можуть відрізнятися від людини до людини.',
    talk: 'Хочу про це поговорити',
    zoom: 'Збільшити фото',
    close: 'Закрити',
    goal: 'Мета',
    path: 'Курс',
    taken: 'Фото зроблене',
    items: {
      microneedling: { title: 'Мікронідлінг', alt: 'Текстура шкіри обличчя до та після мікронідлінгу', note: '' },
      acne: { title: 'Пігментація та недосконалості', alt: 'Щока з висипаннями до та після догляду', note: '' },
      removal: {
        title: 'Видалення перманентного макіяжу',
        alt: 'Брова до та після сеансу видалення',
        note: 'На нижньому фото шкіра ще почервоніла: це не остаточний результат.',
      },
    },
  },
  about: {
    title: 'Привіт, я',
    titleEm: 'Ірина',
    paragraphs: [
      'Перш ніж говорити про техніки, я люблю запитати, що ви хотіли б бачити в дзеркалі і що вже любите у своєму обличчі.',
      'Наприклад, якщо хочете виразніші брови, разом подивимося на форму й колір. Якщо шкіра змінилася, почнемо з того, як ви її відчуваєте і чим користуєтеся.',
      'Після процедури я поясню, як доглядати за зоною вдома, і відповім на ваші запитання.',
    ],
    cta: 'Запитати в Ірини',
    photoAlt: 'Ірина, б’юті-майстриня IrenBeauty',
    detailAlt: 'Ірина в масці та рукавичках під час процедури перманентного макіяжу',
    detailCaption: 'Під час процедури перманентного макіяжу',
    signature: 'Ірина',
  },
  prices: {
    title: 'Ціни',
    titleEm: 'й тривалість',
    rows: [
      { name: 'Перманентний макіяж', value: 'Від 90 хв' },
      { name: 'Інші процедури', value: 'Від 60 хв' },
    ],
    note: 'Вказаний час стосується процедур. Для розрахунку вартості враховуємо також кількість сеансів і можливі корекції.',
    first: 'Перша консультація',
    free: 'Безкоштовно',
  },
  portfolio: {
    title: 'У кабінеті',
    titleEm: 'з Іриною',
    lead: 'Подивіться, як я працюю, крок за кроком.',
    openInstagram: 'Відкрити в Instagram',
    reels: [
      { title: 'Мікронідлінг у кабінеті', category: 'Мікронідлінг' },
      { title: 'Ремувер до та після', category: 'Ремувер' },
      { title: 'Догляд за чутливою шкірою', category: 'Догляд за шкірою' },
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
    title: 'Слова',
    titleEm: 'клієнток',
    lead: 'Уривки з повідомлень клієнток мовою оригіналу.',
    items: [
      { name: 'Наташа', theme: 'Зволоження', text: 'Цей раз результат суперовий, шкіра добре зволоженна, еластична та сіяє як сонечко.' },
      {
        name: 'Катя',
        theme: 'Брови',
        text: '[…] дякую тобі дорогесенька за все за підтримку, розуміння і витримку до моїх брів, дякую за виконану роботу.',
      },
      { name: 'Viktoriya', theme: 'Сяяння', text: 'Кожа гладкая, блестящая, пигментация посветлела, все хорошо.' },
    ],
  },
  faq: {
    title: 'Часті',
    titleEm: 'запитання',
    items: [
      {
        question: 'Чи треба вже знати, яку процедуру обрати?',
        answer: 'Ні. Оберіть «Хочу отримати пораду» і розкажіть, чого бажаєте. Запит стосується лише консультації.',
      },
      { question: 'Консультація безкоштовна?', answer: 'Напишіть мені, щоб дізнатися вартість і тривалість консультації, перш ніж обирати час.' },
      {
        question: 'Чи буде боляче?',
        answer: 'Це залежить від техніки, зони та вашої чутливості. Перш ніж вирішувати, поговоримо про можливі відчуття та паузи.',
      },
      {
        question: 'Коли буде видно результат?',
        answer: 'Терміни залежать від процедури та шкіри. Я покажу відповідні приклади й поясню, коли варто оцінювати результат.',
      },
      {
        question: 'Скільки потрібно сеансів?',
        answer: 'Це залежить від вашої мети. Перед початком окремо обговорюємо перший сеанс, можливі корекції та підтримку.',
      },
      {
        question: 'Чи можна наступного дня вийти на роботу?',
        answer: 'Залежить від процедури. Якщо маєте важливу подію, скажіть про це до запису на сеанс. Разом зважимо можливе почервоніння та час відновлення.',
      },
      {
        question: 'Як ви готуєте кабінет?',
        answer: 'Перед початком можу показати, як готую робоче місце та які матеріали використовую. Просіть пояснити кожен крок.',
      },
      {
        question: 'Чи є протипоказання?',
        answer: 'Так, вони різні для різних технік. Обговоримо їх приватно перед початком. Якщо потрібно, пораджу звернутися до лікаря.',
      },
      {
        question: 'Як змінити або скасувати запит?',
        answer: 'Напишіть у WhatsApp або зателефонуйте й назвіть обрані день і час. Я відповім, щоб домовитися про зміну або підтвердити скасування.',
      },
      {
        question: 'Де кабінет? Чи є паркування?',
        answer: 'Я приймаю в Портогруаро, у провінції Венеція. Напишіть мені, щоб дізнатися, як дістатися і де припаркуватися.',
      },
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
    waDirections: 'Добрий день, Ірино! Підкажіть, будь ласка, як дістатися до кабінету?',
    made: 'Зроблено з любов’ю до краси.',
  },
  footer: { place: 'Портогруаро · Венеція', directions: 'Запитати, як дістатися', services: 'Послуги', contacts: 'Контакти', ctaTitle: 'Знайдіть час', ctaTitleEm: 'для себе', cta: 'Запит на консультацію', privacy: 'Політика конфіденційності' },
  privacy: {
    title: 'Політика', titleEm: 'конфіденційності',
    updated: 'Оновлено: 24 грудня 2026',
    paragraphs: [
      'Сайт не використовує cookies, аналітику чи рекламні трекери. У вашому браузері він запам’ятовує лише вибрану мову. Шрифти завантажуються з цього ж сайту. Відео в блоці «У кабінеті з Іриною» показує плеєр Instagram, на який поширюється політика конфіденційності Meta.',
      'Ім’я, телефон, email, тема розмови, день і час консультації та повідомлення, які ви вказуєте у формі запиту, зберігаються на сервері онлайн-запису цього сайту. Майстер отримує заявку повідомленням у Telegram, а підтверджена консультація потрапляє в її Google Календар. Листи про стан заявки приходять на вказаний email через поштовий сервіс Resend. Ці дані потрібні лише для того, щоб записати вас і зв’язатися з вами щодо візиту. Нікому іншому вони не передаються, а видалити їх можна на ваше прохання через будь-який контакт на сайті. Перехід у WhatsApp, Telegram чи Instagram відбувається тільки після вашого натискання; далі діють правила відповідного сервісу.',
    ],
    back: 'На головну',
  },
}

const en: Dict = {
  meta: {
    title: 'Facial treatments and permanent makeup in Portogruaro | IrenBeauty',
    description: 'In Portogruaro, Irina helps you choose between facial care, permanent makeup and body treatments. Request a consultation or write on WhatsApp.',
  },
  nav: {
    services: 'Treatments', about: 'About me', process: 'Consultation', prices: 'Prices', faq: 'Questions', reviews: 'Reviews', contact: 'Contact',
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
  needs: {
    title: 'Where would you like',
    titleEm: 'to start?',
    lead: 'Pick a question. You can change your mind at any time.',
    discover: 'See the treatment',
    advice: 'Ask for advice',
    prices: 'See prices and times',
    items: [
      {
        question: 'How can my face look fresher?',
        answer: 'We start from how your skin feels after cleansing and what you use every day. If your face looks dull, we can consider a treatment for hydration and glow.',
      },
      {
        question: 'What can I do about dark spots?',
        answer: 'I help you choose a cosmetic routine for a more even tone. If a spot is new or changing, ask a dermatologist first.',
      },
      {
        question: 'How does care change for mature skin?',
        answer: 'If your skin feels tight or makeup brings out fine lines, tell me when you notice it. We go through the products you use and choose a few steps that suit you.',
      },
      {
        question: 'How can I give my brows their shape back?',
        answer: 'We look at the arch and the thinner spots together. Before deciding, we compare shapes and shades that keep your expression.',
      },
      {
        question: 'Is the treatment right for me?',
        answer: 'We talk about the result you are after, your habits and the time you have to recover. If it is better to wait or to ask a doctor, I will tell you.',
      },
      {
        question: 'How much does it cost to start?',
        answer: 'Ask me the price of the consultation before choosing a date. For a treatment I will tell you the price per session, any touch-ups and the expected total.',
      },
    ],
  },
  services: {
    motto: 'Your beauty.\nYour pace.',
    book: 'Talk it over',
    title: 'Treatments',
    titleEm: 'made for you',
    lead: 'See what we can do together. You can ask for a consultation even if you still have doubts.',
    listLabel: 'Treatments: select one to read more',
    how: 'How does it work?',
    items: [
      { key: 'skincare', title: 'Facial care', text: 'Does your skin feel tight or look dull? Tell me how it feels during the day. We choose a treatment in the studio and a simple routine for home.', details: 'We can start with a gentle cleansing or a hydrating treatment. I explain what I will use and why.', time: 'Treatment length · from 60 min', alt: 'Facial skin care treatment' },
      { key: 'pmu', title: 'Permanent makeup', text: 'More defined brows, a soft lip contour or a more intense look. We choose the shape and colour together, starting from your features.', details: 'Bring a photo of makeup you love, if you like. We will also talk about how the colour changes after the session and about touch-ups.', time: 'Treatment length · from 90 min', alt: 'Permanent brow makeup' },
      { key: 'microneedling', title: 'Microneedling', text: 'If you would like to improve the look of your skin texture or small marks, we will find out together whether this technique suits you.', details: 'Tiny needles are used on the area. Before deciding, we talk about possible discomfort, recovery time and alternatives.', time: 'Treatment length · from 60 min', alt: 'Facial skin before and after a course of microneedling' },
      { key: 'acne', title: 'Dark spots and blemishes', text: 'If you notice an uneven tone or marks left by blemishes, we will go through your routine and the products you use.', details: 'The consultation is about cosmetic care. For a diagnosis or to treat acne, see a dermatologist.', time: 'Treatment length · from 60 min', alt: 'Acne-prone skin before and after treatment' },
      { key: 'body', title: 'Body treatments', text: 'Would you like to give an area of your body more attention? We start from how your skin feels and the time you have.', details: 'I explain what wraps or device treatments involve and which cosmetic changes you can expect.', time: 'Treatment length · from 60 min', alt: 'Figure before and after body contouring treatments' },
      { key: 'removal', title: 'Removal of permanent makeup and tattoos', text: 'The shape or colour no longer feels like you? We look at the area and the pigment before talking about the options.', details: 'I explain the limits, the possible risks and how many sessions it may take. Complete removal is not always possible.', time: 'Treatment length · from 60 min', alt: 'Brows before and after permanent makeup removal' },
    ],
  },
  cases: {
    title: 'Before',
    titleEm: 'and after',
    lead: 'Every skin is different. Results can vary from person to person.',
    talk: 'I’d like to talk about it',
    zoom: 'Enlarge the photo',
    close: 'Close',
    goal: 'Goal',
    path: 'Course',
    taken: 'Photo taken',
    items: {
      microneedling: { title: 'Microneedling', alt: 'Facial skin texture before and after microneedling', note: '' },
      acne: { title: 'Dark spots and blemishes', alt: 'Cheek with blemishes before and after treatment', note: '' },
      removal: {
        title: 'Permanent makeup removal',
        alt: 'Brow before and after a removal session',
        note: 'In the lower photo the skin is still red: this is not the final result.',
      },
    },
  },
  about: {
    title: 'Hi, I’m',
    titleEm: 'Irina',
    paragraphs: [
      'Before we talk about techniques, I like to ask what you would like to see in the mirror and what you already love about your face.',
      'If you want your brows to have more character, for example, we look at shape and colour together. If your skin has changed, we start from how it feels and the products you use.',
      'After a treatment I explain how to care for the area at home and I stay available for your questions.',
    ],
    cta: 'Ask Irina a question',
    photoAlt: 'Irina, IrenBeauty beauty artist',
    detailAlt: 'Irina in a mask and gloves during a permanent makeup treatment',
    detailCaption: 'During a permanent makeup treatment',
    signature: 'Irina',
  },
  prices: {
    title: 'Prices',
    titleEm: 'and times',
    rows: [
      { name: 'Permanent makeup', value: 'From 90 min' },
      { name: 'Other treatments', value: 'From 60 min' },
    ],
    note: 'These times are for treatments. For a quote we also consider the number of sessions and any touch-ups.',
    first: 'First consultation',
    free: 'Free',
  },
  portfolio: {
    title: 'In the studio',
    titleEm: 'with Irina',
    lead: 'See how I work, step by step.',
    openInstagram: 'Open in Instagram',
    reels: [
      { title: 'Microneedling in the studio', category: 'Microneedling' },
      { title: 'Removal: before and after', category: 'Removal' },
      { title: 'Care for sensitive skin', category: 'Skin care' },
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
    title: 'In the words of',
    titleEm: 'clients',
    lead: 'Excerpts from client messages, translated into English.',
    items: [
      {
        name: 'Natasha',
        theme: 'Hydration',
        text: 'This time the result is superb: my skin is well moisturised, elastic and glows like the sun.',
      },
      {
        name: 'Katya',
        theme: 'Brows',
        text: '[…] thank you, dear, for everything, for the support, understanding and patience with my brows, thank you for the work done.',
      },
      { name: 'Viktoriya', theme: 'Glow', text: 'My skin is smooth and glossy, the pigmentation has lightened, everything is good.' },
    ],
  },
  faq: {
    title: 'Frequent',
    titleEm: 'questions',
    items: [
      {
        question: 'Do I need to know which treatment to choose?',
        answer: 'No. Select “I’d like advice” and tell me what you want. The request is only for a consultation.',
      },
      { question: 'Is the consultation free?', answer: 'Write to me to learn the price and length of the consultation before choosing a time.' },
      {
        question: 'Will it hurt?',
        answer: 'It depends on the technique, the area and your sensitivity. Before deciding, we talk about what you may feel and about possible breaks.',
      },
      {
        question: 'When will I see results?',
        answer: 'Timing depends on the treatment and the skin. I will show you relevant examples and explain when it makes sense to judge the result.',
      },
      {
        question: 'How many sessions will I need?',
        answer: 'It depends on your goal. Before starting we separate the first session, any touch-ups and upkeep.',
      },
      {
        question: 'Can I go to work the next day?',
        answer: 'It depends on the procedure. If you have something important coming up, tell me before booking the session. We weigh possible redness and recovery time together.',
      },
      {
        question: 'How do you prepare the studio?',
        answer: 'Before starting I can show you how I prepare the workstation and which materials I use. Feel free to ask me to explain every step.',
      },
      {
        question: 'Are there contraindications?',
        answer: 'Yes, they differ from one technique to another. We discuss them in private before going ahead. When needed, I will advise you to see a doctor.',
      },
      {
        question: 'How do I change or cancel the request?',
        answer: 'Write to me on WhatsApp or call, giving the day and time you asked for. I will answer to arrange the change or confirm the cancellation.',
      },
      {
        question: 'Where is the studio? Is there parking?',
        answer: 'I work in Portogruaro, in the province of Venice. Write to me for directions and where to park.',
      },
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
    waDirections: 'Hi Irina, could you give me directions to the studio?',
    made: 'Made with love for beauty.',
  },
  footer: { place: 'Portogruaro · Venice', directions: 'Ask for directions', services: 'Treatments', contacts: 'Contact', ctaTitle: 'Take a moment', ctaTitleEm: 'for yourself', cta: 'Request a consultation', privacy: 'Privacy Policy' },
  privacy: {
    title: 'Privacy', titleEm: 'Policy',
    updated: 'Updated: 24 December 2026',
    paragraphs: [
      'This site uses no cookies, analytics or advertising trackers. The only thing it remembers in your browser is your chosen language. Fonts are loaded from this site itself. Videos in the “In the studio with Irina” section are shown in the Instagram player, which is covered by Meta’s privacy policy.',
      'The name, phone number, email, topic, day and time of the consultation and the message you enter in the request form are stored on this site’s booking server. The artist receives the request as a Telegram message, and a confirmed consultation is added to her Google Calendar. Emails about your booking reach the address you give through the Resend email service. The data is used only to book your visit and contact you about it. It is not shared with anyone else, and you can ask for it to be deleted through any contact on this site. WhatsApp, Telegram or Instagram open only when you tap them; from then on, that service’s own rules apply.',
    ],
    back: 'Back to home',
  },
}

const it: Dict = {
  meta: {
    title: 'Trattamenti viso e trucco permanente a Portogruaro | IrenBeauty',
    description: 'A Portogruaro, Irina ti aiuta a scegliere tra cura del viso, trucco permanente e trattamenti corpo. Richiedi una consulenza o scrivi su WhatsApp.',
  },
  nav: {
    services: 'Trattamenti', about: 'Chi sono', process: 'Consulenza', prices: 'Costi', faq: 'Domande', reviews: 'Recensioni', contact: 'Contatti',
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
  needs: {
    title: 'Da dove vuoi',
    titleEm: 'iniziare?',
    lead: 'Scegli una domanda. Puoi cambiare idea in qualsiasi momento.',
    discover: 'Scopri il trattamento',
    advice: 'Chiedi un consiglio',
    prices: 'Vedi costi e tempi',
    items: [
      {
        question: 'Come posso dare freschezza al viso?',
        answer: 'Partiamo da come senti la pelle dopo la detersione e da cosa usi ogni giorno. Se il viso appare spento, possiamo valutare un trattamento mirato all’idratazione e alla luminosità.',
      },
      {
        question: 'Cosa posso fare per le macchie?',
        answer: 'Ti aiuto a scegliere una routine cosmetica per un tono più uniforme. Se una macchia è nuova o sta cambiando, chiedi prima un parere al dermatologo.',
      },
      {
        question: 'Come cambia la cura della pelle matura?',
        answer: 'Se la pelle tira o il trucco mette in risalto le linee sottili, raccontami quando lo noti. Rivediamo insieme i prodotti che usi e scegliamo pochi gesti adatti a te.',
      },
      {
        question: 'Come ridare forma alle sopracciglia?',
        answer: 'Guardiamo insieme l’arcata e i punti meno folti. Prima di decidere, confrontiamo forme e tonalità che rispettino la tua espressione.',
      },
      {
        question: 'Il trattamento è adatto a me?',
        answer: 'Parliamo del risultato che cerchi, delle tue abitudini e del tempo che hai per il recupero. Se è meglio aspettare o chiedere un parere medico, te lo dirò.',
      },
      {
        question: 'Quanto costa iniziare?',
        answer: 'Chiedimi il costo della consulenza prima di fissare la data. Per il trattamento ti indicherò il prezzo per seduta, gli eventuali ritocchi e il costo complessivo previsto.',
      },
    ],
  },
  services: {
    motto: 'La tua bellezza.\nIl tuo ritmo.',
    book: 'Parliamone in consulenza',
    title: 'Trattamenti',
    titleEm: 'su misura',
    lead: 'Scopri cosa possiamo fare insieme. Puoi chiedere una consulenza anche se hai ancora dei dubbi.',
    listLabel: 'Trattamenti: scegli per saperne di più',
    how: 'Come funziona?',
    items: [
      { key: 'skincare', title: 'Cura del viso', text: 'La pelle tira o il viso ti sembra spento? Raccontami come lo senti durante la giornata. Scegliamo insieme un gesto di cura in studio e una routine semplice da seguire a casa.', details: 'Possiamo partire da una pulizia delicata o da un trattamento idratante. Ti spiego cosa userò e perché.', time: 'Durata del trattamento · da 60 min', alt: 'Trattamento viso' },
      { key: 'pmu', title: 'Trucco permanente', text: 'Sopracciglia più definite, labbra dal contorno delicato o uno sguardo più intenso. Scegliamo insieme forma e colore a partire dai tuoi lineamenti.', details: 'Porta, se vuoi, una foto del trucco che ami. Parleremo anche di come cambia il colore dopo la seduta e di eventuali ritocchi.', time: 'Durata del trattamento · da 90 min', alt: 'Trucco permanente delle sopracciglia' },
      { key: 'microneedling', title: 'Microneedling', text: 'Se ti interessa migliorare l’aspetto della grana della pelle o di piccoli segni, scopriamo insieme se questa tecnica è adatta a te.', details: 'Si usano piccoli aghi sulla zona interessata. Prima di decidere, parliamo di possibili fastidi, tempi di recupero e alternative.', time: 'Durata del trattamento · da 60 min', alt: 'Pelle del viso prima e dopo un ciclo di microneedling' },
      { key: 'acne', title: 'Macchie e imperfezioni', text: 'Se noti un colorito poco uniforme o segni lasciati dalle imperfezioni, rivediamo insieme la tua routine e i cosmetici che usi.', details: 'La consulenza riguarda la cura estetica. Per una diagnosi o per curare l’acne, rivolgiti al dermatologo.', time: 'Durata del trattamento · da 60 min', alt: 'Pelle con acne prima e dopo il trattamento' },
      { key: 'body', title: 'Trattamenti corpo', text: 'Vuoi dedicare più attenzione a una zona del corpo? Partiamo da come senti la pelle e dal tempo che hai a disposizione.', details: 'Ti spiego in cosa consistono i bendaggi o i trattamenti con apparecchiature e quali cambiamenti estetici puoi aspettarti.', time: 'Durata del trattamento · da 60 min', alt: 'Silhouette prima e dopo i trattamenti di rimodellamento del corpo' },
      { key: 'removal', title: 'Rimozione di trucco permanente e tatuaggi', text: 'La forma o il colore non ti rispecchiano più? Valutiamo la zona e il pigmento prima di parlare delle opzioni possibili.', details: 'Ti spiego i limiti, i possibili rischi e quante sedute potrebbero servire. La rimozione completa non è sempre possibile.', time: 'Durata del trattamento · da 60 min', alt: 'Sopracciglia prima e dopo la rimozione del trucco permanente' },
    ],
  },
  cases: {
    title: 'Prima',
    titleEm: 'e dopo',
    lead: 'Ogni pelle è diversa. I risultati possono variare da persona a persona.',
    talk: 'Vorrei parlarne',
    zoom: 'Ingrandisci la foto',
    close: 'Chiudi',
    goal: 'Obiettivo',
    path: 'Percorso',
    taken: 'Foto scattata',
    items: {
      microneedling: { title: 'Microneedling', alt: 'Grana della pelle del viso prima e dopo il microneedling', note: '' },
      acne: { title: 'Macchie e imperfezioni', alt: 'Guancia con imperfezioni prima e dopo il trattamento', note: '' },
      removal: {
        title: 'Rimozione del trucco permanente',
        alt: 'Sopracciglio prima e dopo una seduta di rimozione',
        note: 'Nella foto in basso la pelle è ancora arrossata: non è il risultato finale.',
      },
    },
  },
  about: {
    title: 'Ciao, sono',
    titleEm: 'Irina',
    paragraphs: [
      'Prima di parlare di tecniche, mi piace chiederti cosa vorresti vedere allo specchio e cosa ami già del tuo viso.',
      'Se vuoi dare più carattere alle sopracciglia, ad esempio, guardiamo insieme forma e colore. Se la tua pelle è cambiata, partiamo da come la senti e dai prodotti che usi.',
      'Dopo il trattamento ti spiego come prenderti cura della zona a casa e resto a disposizione per le tue domande.',
    ],
    cta: 'Fai una domanda a Irina',
    photoAlt: 'Irina, estetista di IrenBeauty',
    detailAlt: 'Irina con mascherina e guanti durante un trattamento di trucco permanente',
    detailCaption: 'Durante un trattamento di trucco permanente',
    signature: 'Irina',
  },
  prices: {
    title: 'Costi',
    titleEm: 'e tempi',
    rows: [
      { name: 'Trucco permanente', value: 'Da 90 min' },
      { name: 'Altri trattamenti', value: 'Da 60 min' },
    ],
    note: 'I tempi indicati riguardano i trattamenti. Per il preventivo consideriamo anche il numero di sedute e gli eventuali ritocchi.',
    first: 'Prima consulenza',
    free: 'Gratuita',
  },
  portfolio: {
    title: 'In studio',
    titleEm: 'con Irina',
    lead: 'Guarda come lavoro, passo dopo passo.',
    openInstagram: 'Apri su Instagram',
    reels: [
      { title: 'Microneedling in studio', category: 'Microneedling' },
      { title: 'Rimozione: prima e dopo', category: 'Rimozione' },
      { title: 'Cura della pelle sensibile', category: 'Cura della pelle' },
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
    title: 'Le parole delle',
    titleEm: 'clienti',
    lead: 'Estratti da messaggi delle clienti, tradotti in italiano.',
    items: [
      {
        name: 'Natasha',
        theme: 'Idratazione',
        text: 'Stavolta il risultato è super: la pelle è ben idratata, elastica e splende come un piccolo sole.',
      },
      {
        name: 'Katya',
        theme: 'Sopracciglia',
        text: '[…] grazie cara per tutto, per il sostegno, la comprensione e la pazienza con le mie sopracciglia, grazie per il lavoro svolto.',
      },
      { name: 'Viktoriya', theme: 'Luminosità', text: 'La pelle è liscia e luminosa, la pigmentazione si è schiarita, va tutto bene.' },
    ],
  },
  faq: {
    title: 'Domande',
    titleEm: 'frequenti',
    items: [
      {
        question: 'Devo già sapere quale trattamento scegliere?',
        answer: 'No. Seleziona “Vorrei un consiglio” e raccontami cosa desideri. La richiesta riguarda solo la consulenza.',
      },
      {
        question: 'La consulenza è gratuita?',
        answer: 'Scrivimi per conoscere il costo e la durata della consulenza prima di scegliere un orario.',
      },
      {
        question: 'Sentirò dolore?',
        answer: 'Dipende dalla tecnica, dalla zona e dalla tua sensibilità. Prima di decidere, parliamo delle sensazioni che potresti avvertire e delle possibili pause.',
      },
      {
        question: 'Quando si vedono i risultati?',
        answer: 'I tempi cambiano in base al trattamento e alla pelle. Ti mostrerò esempi pertinenti e ti spiegherò quando ha senso valutare il risultato.',
      },
      {
        question: 'Quante sedute servono?',
        answer: 'Dipende dal tuo obiettivo. Prima di iniziare distinguiamo la prima seduta, gli eventuali ritocchi e il mantenimento.',
      },
      {
        question: 'Posso tornare al lavoro il giorno dopo?',
        answer: 'Dipende dalla procedura. Se hai un impegno importante, dimmelo prima di fissare la seduta. Valutiamo insieme eventuali rossori e tempi di recupero.',
      },
      {
        question: 'Come prepari lo studio?',
        answer: 'Prima di iniziare posso mostrarti come preparo la postazione e quali materiali utilizzo. Chiedimi pure di spiegarti ogni passaggio.',
      },
      {
        question: 'Ci sono controindicazioni?',
        answer: 'Sì, variano da una tecnica all’altra. Ne parliamo in privato prima di procedere. Quando serve, ti consiglierò di consultare il medico.',
      },
      {
        question: 'Come cambio o annullo la richiesta?',
        answer: 'Scrivimi su WhatsApp o chiamami indicando il giorno e l’orario richiesti. Ti risponderò per concordare il cambio o confermare la cancellazione.',
      },
      {
        question: 'Dove si trova lo studio? C’è parcheggio?',
        answer: 'Ricevo a Portogruaro, in provincia di Venezia. Scrivimi per ricevere le indicazioni e sapere dove parcheggiare.',
      },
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
    waDirections: 'Ciao Irina, mi puoi dare le indicazioni per raggiungere lo studio?',
    made: 'Fatto con amore per la bellezza.',
  },
  footer: { place: 'Portogruaro · Venezia', directions: 'Chiedi indicazioni', services: 'Trattamenti', contacts: 'Contatti', ctaTitle: 'Prenditi un momento', ctaTitleEm: 'per te', cta: 'Richiedi una consulenza', privacy: 'Informativa sulla privacy' },
  privacy: {
    title: 'Informativa sulla', titleEm: 'privacy',
    updated: 'Aggiornata il 24 dicembre 2026',
    paragraphs: [
      'Il sito non usa cookie, strumenti di analisi o tracker pubblicitari. Nel tuo browser ricorda solo la lingua scelta. I caratteri tipografici vengono caricati da questo stesso sito. I video della sezione «In studio con Irina» sono mostrati tramite il player di Instagram, soggetto all’informativa sulla privacy di Meta.',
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
}

/* A WhatsApp chat with the message already typed; the client presses send herself */
export const whatsappLink = (message: string) => `${CONTACTS.whatsapp}?text=${encodeURIComponent(message)}`
