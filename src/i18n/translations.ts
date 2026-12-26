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

type Review = { name: string; theme?: string; text: string }
type Question = { question: string; answer: string }
type CaseText = { title: string; alt: string; note: string }
export type CertificateKey = 'pmu' | 'browArtist' | 'microneedling' | 'diamond' | 'studySpace'
type Step = { title: string; text: string }

export interface Dict {
  meta: { title: string; description: string }
  nav: {
    services: string; cases: string; about: string; process: string; faq: string; reviews: string
    book: string; home: string; menuOpen: string; menuClose: string; mainNav: string; language: string
  }
  slider: { prev: string; next: string; goTo: string; slideOf: string; carousel: string }
  /* H1 у два рядки: titleLead + title; note — пояснення під кнопками */
  hero: {
    overline: string; titleLead: string; title: string; text: string; cta: string; ctaSecondary: string; note: string; how: string
    photoAlt: string; badge: string; badgeNote: string
  }
  /* An answer with \n is shown as numbered steps, one per line */
  needs: { title: string; titleEm: string; lead: string; discover: string; items: Question[] }
  /* Послуги: список у блоці «Послуги», у формі запису та у футері; motto — вислів у футері (\n = новий рядок) */
  services: {
    motto: string; book: string; title: string; titleEm: string; advice: string; listLabel: string; how: string
    /* key: тема консультації, яку підставляє у форму ця послуга */
    items: { key: Exclude<Topic, 'general'>; title: string; text: string; details: string; time: string; alt: string }[]
  }
  cases: {
    title: string; titleEm: string; lead: string; talk: string; zoom: string; close: string
    /* Labels of the optional case facts (shown only when a case has them, see Cases.tsx) */
    goal: string; path: string; taken: string
    items: { microneedling: CaseText; acne: CaseText; removal: CaseText }
  }
  /* question: the bold opening phrase of the first paragraph; note: the line under the button */
  about: { title: string; titleEm: string; role: string; question: string; paragraphs: string[]; cta: string; note: string; whatsapp: string; photoAlt: string; detailAlt: string; detailCaption: string }
  /* Captions state only what is printed on the documents; photos in Certificates.tsx */
  certificates: { title: string; titleEm: string; lead: string; items: Record<CertificateKey, { title: string; by: string; date: string; alt: string }> }
  /* rows: treatment durations */
  prices: { title: string; titleEm: string; rows: { name: string; value: string }[]; note: string }
  /* "In the studio" video carousel; reels in the same order as reelIds in Portfolio.tsx */
  portfolio: { title: string; titleEm: string; lead: string; reels: { title: string; category: string }[]; openInstagram: string }
  process: { title: string; titleEm: string; steps: Step[]; cta: string }
  reviews: { title: string; titleEm: string; lead: string; items: Review[] }
  faq: { title: string; titleEm: string; items: Question[] }
  contact: {
    title: string; titleEm: string; text: string; quick: string
    phone: string; instagram: string; telegram: string; whatsapp: string; address: string
    formTitle: string
    /* Consultation topic: label, the label of "general" (other topics use services.items titles) */
    formTopic: string; formTopicGeneral: string
    formName: string; formPhone: string; formEmail: string; formEmailHint: string; formRequiredHint: string
    formDate: string; formDatePlaceholder: string; formDateClear: string; formDateDialog: string
    formTime: string; formTimePlaceholder: string
    /* Under the calendar while free times load, when they fail to load, and for a month with no free days */
    formSlotsLoading: string; formSlotsError: string; formSlotsNone: string; formRetry: string; formNextMonth: string
    /* Submit without day/time; the chosen time was taken meanwhile (API 409) */
    formSlotRequired: string; formSlotTaken: string; formPickOther: string
    /* Messages under an invalid field */
    formNameError: string; formPhoneError: string; formEmailError: string; formConsentError: string
    /* Required checkbox: text, then a link to #privacy */
    formConsent: string; formConsentLink: string
    formMessage: string; formMessagePlaceholder: string
    /* Summary above the button: "{topic} · {date} · {time}" follows summaryLabel; the note is under the button */
    formSummaryLabel: string; formSummaryNote: string
    formSubmit: string; formSending: string; formSuccess: string; formError: string
    /* First consultation: text and question until a price is approved (config/prices.ts), then priceApproved.
       priceAsk: the link from the form to #prices; once approved it shows priceTitle */
    priceTitle: string; priceText: string; priceCta: string; priceApproved: string; priceAsk: string
    /* Prefilled WhatsApp messages: advice (default), times not loading, price question */
    waAdvice: string; waSlots: string; waPrice: string; waDirections: string
    made: string
  }
  footer: { place: string; directions: string; services: string; contacts: string; privacy: string }
  /* Сторінка #privacy. Якщо сайт почне збирати нові дані (аналітика, cookies, вбудовані сервіси), оновити ці тексти */
  privacy: { title: string; titleEm: string; updated: string; paragraphs: string[]; back: string }
}

const uk: Dict = {
  meta: {
    title: 'Догляд за обличчям і перманентний макіяж у Портогруаро | IrenBeauty',
    description: 'У Портогруаро Ірина допоможе обрати між доглядом за обличчям, перманентним макіяжем і процедурами для тіла. Надішліть запит на консультацію або напишіть у WhatsApp.',
  },
  nav: {
    services: 'Послуги', cases: 'Результати', about: 'Про мене', process: 'Консультація', faq: 'Питання', reviews: 'Відгуки',
    book: 'Запит на консультацію', home: 'IrenBeauty, на головну', menuOpen: 'Відкрити меню', menuClose: 'Закрити меню',
    mainNav: 'Головна навігація', language: 'Мова сайту',
  },
  slider: { prev: 'Попередній слайд', next: 'Наступний слайд', goTo: 'Перейти до слайду {n}', slideOf: '{n} з {total}', carousel: 'слайдшоу' },
  hero: {
    overline: 'Догляд за обличчям і перманентний макіяж',
    titleLead: 'Доглянута зовнішність –',
    title: 'це просто.',
    text: 'Я Ірина. Якщо ви хочете доглянуту шкіру і підкреслити красу вашого обличчя, давайте разом розберемо, як цього досягнути.',
    cta: 'Запит на консультацію',
    ctaSecondary: 'Написати у WhatsApp',
    note: 'Чи робити процедуру, ви вирішите після консультації.',
    how: 'Як проходить консультація',
    photoAlt: 'Ірина, майстриня IrenBeauty',
    badge: 'Irina',
    badgeNote: 'IrenBeauty · Portogruaro',
  },
  needs: {
    title: 'З чого розпочати',
    titleEm: 'догляд?',
    lead: 'Почніть із того, що помічаєте в дзеркалі. Задайте собі питання: «А що я хочу змінити?»',
    discover: 'Докладніше',
    items: [
      { question: 'Який мій підхід?', answer: 'Визначаємо тип шкіри, стан на даному етапі та її актуальні проблеми.\nПідбираємо домашній догляд згідно з типом шкіри (бонусна послуга першої консультації).\nВизначаємо комплекс процедур відповідно до вашого запиту.' },
      { question: 'Як змінюється догляд за шкірою з віком?', answer: 'У молодості головне — м’яке очищення, базове зволоження та щоденний SPF для захисту від фотостаріння. З роками акцент зміщується на відновлення бар’єру і ліфтингові процедури для шкіри, а у формулах частіше з’являються ретиноїди, пептиди та щільніші текстури. У зрілому віці ключовими стають інтенсивне живлення, підтримка еластичності і делікатна робота з пігментацією та сухістю.' },
      { question: 'Як повернути бровам форму?', answer: 'Подивимося на дугу та менш густі ділянки. Порівняємо форму й колір, перш ніж вирішувати, чи підходить вам перманентний макіяж.' },
      { question: 'Що можна зробити з плямами?', answer: 'Можемо переглянути ваш косметичний догляд. Якщо пляма нова або змінюється, спершу порадьтеся з дерматологом.' },
      { question: 'Як обрати процедуру для тіла?', answer: 'Скажіть, яка зона вас цікавить і що хотілося б змінити у вигляді шкіри. Я поясню варіанти та скільки часу вони потребують.' },
    ],
  },
  services: {
    motto: 'Твоя краса.\nТвій ритм.',
    book: 'Обговорити на консультації',
    title: 'Процедури',
    titleEm: 'саме для вас',
    advice: 'Хочу отримати пораду',
    listLabel: 'Послуги: оберіть, щоб дізнатися більше',
    how: 'Як це відбувається?',
    items: [
      { key: 'skincare', title: 'Догляд за обличчям', text: 'Делікатне очищення чи зволожувальна процедура? Обираємо з огляду на те, як ви відчуваєте шкіру протягом дня.', details: 'Після очищення наношу засоби, підібрані для вашої шкіри. Наприкінці показую, що можна повторювати вдома.', time: 'Тривалість процедури · від 60 хв', alt: 'Апаратний догляд за шкірою обличчя' },
      { key: 'pmu', title: 'Перманентний макіяж', text: 'Виразніші брови, делікатний контур губ або яскравіший погляд. Відштовхуємося від ваших рис.', details: 'Узгоджуємо форму й відтінок, перш ніж наносити пігмент. Я пояснюю, як змінюється колір під час загоєння і коли варто подумати про корекцію.', time: 'Тривалість процедури · від 90 хв', alt: 'Майстер у масці й рукавичках виконує перманентний макіяж брів' },
      { key: 'microneedling', title: 'Мікронідлінг', text: 'Хочете, щоб дрібні нерівності шкіри були менш помітними? Оцінимо зону та час, який ви можете приділити відновленню.', details: 'Пристрій із маленькими голками робить у шкірі мікропроколи. Перед процедурою обговорюємо можливий дискомфорт, обмеження та інші варіанти.', time: 'Тривалість процедури · від 60 хв', alt: 'Апарат для мікронідлінгу на шкірі щоки' },
      { key: 'acne', title: 'Пігментація та недосконалості', text: 'Якщо помічаєте нерівний тон або сліди після висипань, почнемо з косметики, якою ви вже користуєтеся.', details: 'Переглядаємо кроки вашого догляду й обираємо засоби для естетичної процедури. По діагноз і лікування скеровую до дерматолога.', time: 'Тривалість процедури · від 60 хв', alt: 'Шкіра з акне до та після лікування' },
      { key: 'body', title: 'Процедури для тіла', text: 'Разом оберемо зону, якій хочете приділити увагу, і курс, що пасує вашому ритму.', details: 'Залежно від курсу роблю обгортання або працюю апаратом на узгодженій зоні. Спершу пояснюю, що ви можете відчути.', time: 'Тривалість процедури · від 60 хв', alt: 'Фігура до та після процедур корекції тіла' },
      { key: 'removal', title: 'Видалення перманентного макіяжу та тату', text: 'Колір чи форма більше вам не пасують? Разом оцінимо, що можна виправити.', details: 'Оцінюю зону, колір і попередні процедури. Пояснюю можливі техніки, ризики та час між сеансами. Повне видалення не гарантоване.', time: 'Тривалість процедури · від 60 хв', alt: 'Видалення перманентного макіяжу брів: апарат біля брови та флакон із ремувером' },
    ],
  },
  cases: {
    title: 'Мої',
    titleEm: 'роботи',
    lead: 'Світло й кут зйомки можуть змінювати вигляд шкіри. Результати індивідуальні.',
    talk: 'Хочу про це поговорити',
    zoom: 'Збільшити фото',
    close: 'Закрити',
    goal: 'Мета',
    path: 'Курс',
    taken: 'Фото зроблене',
    items: {
      removal: {
        title: 'Виведення старого перманенту',
        alt: 'Два зображення тієї самої брови з різною інтенсивністю пігменту',
        note: 'Результат одразу ж після першої процедури: зелений колір змінився на попелястий. Результати процедури завжди індивідуальні в залежності від типу шкіри, введених пігментів, глибини внесення перманенту.',
      },
      acne: {
        title: 'Недосконалості на щоці',
        alt: 'Щока з помітними недосконалостями у два різні моменти',
        note: 'На нижньому фото недосконалості на щоці менш помітні. Якщо у вас схожа потреба, почнемо із засобів, якими ви користуєтеся, і з того, як реагує ваша шкіра.',
      },
      microneedling: { title: 'Мікронідлінг', alt: 'Шкіра обличчя у два різні моменти', note: 'До процедури мікронідлінгу шкіра мала нерівний рельєф, виражені рубці постакне та неоднорідний тон. Після процедури шкіра виглядає помітно гладкішою та свіжішою, рубці стали менш вираженими, а тон обличчя — рівномірнішим.' },
    },
  },
  about: {
    title: 'Привіт, я',
    titleEm: 'Ірина',
    role: 'Фахівчиня з естетичної косметології та перманентного макіяжу в Портогруаро',
    question: '«Що вам найбільше подобається у своєму обличчі?»',
    paragraphs: [
      'Я люблю починати знайомство з цього запитання. Мені важливо знати, які риси ви хочете підкреслити, а що хочете залишити саме таким, як є.',
      'Якщо ви іноді підфарбовуєте брови, покажіть мені, де саме проводите олівцем. Один такий штрих допомагає мені зрозуміти, що для вас означає «трохи виразніше». А далі ми разом оберемо форму й відтінок, з якими вам буде комфортно.',
      'Якщо після звичного крему шкіру все одно стягує, почнемо з того, як ви її очищуєте та зволожуєте. Я підбираю доглядові й апаратні процедури для обличчя та тіла, а також займаюся мікронідлінгом і видаленням старого перманентного макіяжу.',
      'Перед процедурою я пояснюю кожен крок і розповідаю, що ви можете відчувати. Після неї підкажу, як доглядати за шкірою вдома. Якщо запитання виникнуть пізніше, ви можете написати мені.',
      '«Хочу виглядати свіжіше, але не знаю, з чого почати». Цього цілком достатньо для нашої першої розмови. Розберемося разом.',
    ],
    cta: 'Залишити заявку на консультацію',
    note: 'Після консультації ви самі вирішите, чи хочете записатися на процедуру.',
    whatsapp: 'Написати Ірині у WhatsApp',
    photoAlt: 'Ірина, б’юті-майстриня IrenBeauty',
    detailAlt: 'Ірина в масці та рукавичках під час процедури перманентного макіяжу',
    detailCaption: 'Під час процедури перманентного макіяжу',
  },
  certificates: {
    title: 'Навчання', titleEm: 'та сертифікати',
    lead: 'Натисніть на сертифікат, щоб прочитати його повністю.',
    items: {
      pmu: { title: 'Перманентний макіяж (PMU)', by: 'Брови, губи, очі', date: '20.01.2026', alt: 'Сертифікат Iryna Boiko: курс перманентного макіяжу, брови, губи та очі' },
      browArtist: { title: 'Master Brow Artist Course', by: 'Beauty Academy', date: '14.05.2025', alt: 'Сертифікат Iryna Boiko: Master Brow Artist Course, теорія та практика' },
      microneedling: { title: 'Мікронідлінг і фракційна мезотерапія', by: 'Поглиблений курс', date: '13.02.2025', alt: 'Сертифікат Iryna Boiko: поглиблений курс мікронідлінгу та фракційної мезотерапії' },
      diamond: { title: 'Конференція Diamond, Варшава', by: 'Волоскова техніка брів', date: '21.11.2026', alt: 'Сертифікат учасниці Iryna Boiko: конференція Diamond для майстрів краси, Варшава' },
      studySpace: { title: 'Beauty Study Space', by: 'Перманентний макіяж', date: 'червень 2026', alt: 'Сертифікат Beauty Study Space про навчання з перманентного макіяжу' },
    },
  },
  prices: {
    title: 'Ціни',
    titleEm: 'й тривалість',
    rows: [
      { name: 'Перманентний макіяж', value: 'Від 90 хв' },
      { name: 'Інші процедури', value: 'Від 60 хв' },
    ],
    note: 'Вказаний час стосується процедур. Для розрахунку вартості враховуємо також кількість сеансів і можливі корекції.',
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
    steps: [
      { title: 'Я слухаю вас', text: 'Ви розповідаєте, що хотіли б покращити, а що залишити як є.' },
      { title: 'Оцінюємо варіанти', text: 'Я пояснюю, як проходить сеанс, скільки він орієнтовно коштує і скільки триває відновлення.' },
      { title: 'Ви вирішуєте без поспіху', text: 'Перша консультація не включає процедуру. Якщо захочете продовжити, домовимося про іншу зустріч.' },
    ],
    cta: 'Запит на консультацію',
  },
  reviews: {
    title: 'Слова',
    titleEm: 'клієнток',
    lead: 'Уривки з повідомлень клієнток мовою оригіналу.',
    // Реальні відгуки з листування. Тексти дослівні (uk: мовою оригіналу, укр. або рос.), en/it — переклади
    items: [
      { name: 'Катя', text: 'Добрий день. У мене все добре, лущення взагалі не було. Сподіваюся, що твій візит до Польщі також пройшов дуже плідно і ти дізналася багато нового та навчилася чогось цікавого.' },
      { name: 'Наташа', theme: 'Зволоження', text: 'Цей раз результат суперовий, шкіра добре зволоженна, еластична та сіяє як сонечко.' },
      { name: 'Viktoriya', theme: 'Сяяння', text: 'Кожа гладкая, блестящая, пигментация посветлела, все хорошо.' },
      { name: 'Юля', text: 'Привіт, дякую за новини. Розкажу також моїм колегам може комусь щось потрібно. Личко поки ще лікується, але після чистки точно посвітлішало. На креми ніякої побічної реакції не сталося.' },
      { name: 'Маренко Наталія', text: 'З обличчям все добре використовую косметику яку придбала... но хотіла зробити чистку а потім у нас зустріч у грудні... Я сподіваюся я тебе не загублю на завжди.' },
      { name: 'Наталія Сергієнко', text: 'Доброе утро, Ирочка! Всё уже прошло, совсем чуть-чуть осталось на носу. Всё отлично, спасибо большое за беспокойство. Ты умничка! Хорошего дня!!!' },
      { name: 'Катя Гафтон', theme: 'Брови', text: '[…] дякую тобі дорогесенька за все за підтримку, розуміння і витримку до моїх брів, дякую за виконану роботу.' },
    ],
  },
  faq: {
    title: 'Часті',
    titleEm: 'запитання',
    items: [
      { question: 'Не знаю, яку процедуру обрати. Можна попросити поради?', answer: 'Так. У формі оберіть «Хочу отримати пораду». Почнемо з того, чого ви бажаєте, навіть якщо не знаєте назви техніки.' },
      { question: 'Як зрозуміти, чи підходить мені процедура?', answer: 'Поговоримо приватно про ваші очікування та можливі протипоказання. Якщо потрібна думка лікаря, спершу дочекаємося її.' },
      { question: 'Чи буде боляче?', answer: 'Відчуття залежать від техніки, зони та вашої чутливості. Перед сеансом я поясню, що ви можете відчути і коли можна зробити паузу.' },
      { question: 'Коли я побачу результат? Скільки потрібно сеансів?', answer: 'Залежить від зони, техніки та бажаного результату. На консультації я скажу, скільки сеансів передбачаю, коли оцінювати перші зміни та чи може знадобитися корекція.' },
      { question: 'Чи можна наступного дня вийти на роботу?', answer: 'Залежить від процедури. Якщо маєте важливу подію, скажіть про це до запису на сеанс. Зважимо можливе почервоніння та час відновлення.' },
      { question: 'Як ви готуєте робоче місце?', answer: 'Перед початком можу показати, як готую робоче місце, і пояснити, які матеріали використовую для вашого сеансу.' },
      { question: 'Де ви приймаєте? Чи є паркування?', answer: 'Я приймаю в Портогруаро, у провінції Венеція. Напишіть мені, і я підкажу, як дістатися та де припаркуватися.' },
      { question: 'Як перенести або скасувати зустріч?', answer: 'Напишіть у WhatsApp або зателефонуйте, вказавши день і час. Я відповім, щоб домовитися про нову дату або підтвердити скасування.' },
    ],
  },
  contact: {
    title: 'Запит на',
    titleEm: 'консультацію',
    text: 'Оберіть лише тему консультації. Жодна процедура не бронюється.',
    quick: 'Зручніше написати чи зателефонувати?',
    phone: 'Телефон',
    instagram: 'Instagram',
    telegram: 'Telegram-канал',
    whatsapp: 'WhatsApp',
    address: 'Адреса',
    formTitle: 'Запит на консультацію',
    formTopic: 'Що хочете обговорити?',
    formTopicGeneral: 'Хочу отримати пораду',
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
    formNameError: 'Введіть своє ім’я.',
    formPhoneError: 'Введіть правильний номер телефону.',
    formEmailError: 'Введіть правильну електронну адресу.',
    formConsentError: 'Щоб надіслати запит, підтвердьте, що ви прочитали політику та погоджуєтеся на обробку даних.',
    formConsent: 'Погоджуюся на обробку моїх даних для опрацювання запиту.',
    formConsentLink: 'Політика конфіденційності',
    formMessage: 'Повідомлення (необов’язково)',
    formMessagePlaceholder: 'Що б ви хотіли в мене запитати?',
    formSummaryLabel: 'Консультація',
    formSummaryNote: 'Дочекайтеся мого підтвердження, перш ніж приходити.',
    formSubmit: 'Надіслати запит',
    formSending: 'Надсилаємо…',
    formSuccess: 'Дякую, я отримала ваш запит. Я зв’яжуся з вами, щоб підтвердити день і час консультації.',
    formError: 'Запит не надіслано. Спробуйте ще раз або напишіть мені у WhatsApp.',
    priceApproved: 'Перша консультація коштує {price} і триває {minutes} хв.',
    priceAsk: 'Як дізнатися вартість і тривалість',
    formNextMonth: 'Наступний місяць',
    formPickOther: 'Обрати інший час',
    priceTitle: 'Вартість і тривалість консультації',
    priceText: 'Напишіть мені, щоб дізнатися ціну та тривалість зустрічі, перш ніж обирати дату.',
    priceCta: 'Запитати у WhatsApp',
    waAdvice: 'Добрий день, Ірино! Хочу попросити поради, перш ніж обирати процедуру.',
    waSlots: 'Добрий день, Ірино! Не бачу вільного часу на сайті. Коли можна домовитися про консультацію?',
    waPrice: 'Добрий день, Ірино! Скільки коштує перша консультація, скільки триває і що до неї входить?',
    waDirections: 'Добрий день, Ірино! Підкажіть, будь ласка, як дістатися до кабінету в Портогруаро?',
    made: 'Зроблено з любов’ю до краси.',
  },
  footer: { place: 'Портогруаро · Венеція', directions: 'Запитати, як дістатися', services: 'Послуги', contacts: 'Контакти', privacy: 'Політика конфіденційності' },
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
    services: 'Treatments', cases: 'Results', about: 'About me', process: 'Consultation', faq: 'Questions', reviews: 'Reviews',
    book: 'Request a consultation', home: 'IrenBeauty, back to top', menuOpen: 'Open menu', menuClose: 'Close menu',
    mainNav: 'Main navigation', language: 'Site language',
  },
  slider: { prev: 'Previous slide', next: 'Next slide', goTo: 'Go to slide {n}', slideOf: '{n} of {total}', carousel: 'carousel' },
  hero: {
    overline: 'Facial treatments and permanent makeup',
    titleLead: 'Looking your best',
    title: 'is simple.',
    text: 'I’m Irina. If you want well-cared-for skin and to bring out the beauty of your face, let’s work out together how to get there.',
    cta: 'Request a consultation',
    ctaSecondary: 'Message on WhatsApp',
    note: 'You decide about a treatment after the consultation.',
    how: 'How the consultation works',
    photoAlt: 'Irina, the IrenBeauty artist',
    badge: 'Irina',
    badgeNote: 'IrenBeauty · Portogruaro',
  },
  needs: {
    title: 'Where to start',
    titleEm: 'with your care?',
    lead: 'Start from what you notice in the mirror. Ask yourself: “What would I like to change?”',
    discover: 'Discover',
    items: [
      { question: 'What is my approach?', answer: 'We identify your skin type, its current condition and the problems it has now.\nWe choose a home care routine for your skin type (a bonus service of the first consultation).\nWe put together a set of treatments to match your request.' },
      { question: 'How does skin care change with age?', answer: 'When you are young, what matters most is gentle cleansing, basic hydration and daily SPF against photoageing. Over the years the focus moves to restoring the skin barrier and to lifting treatments, and formulas more often include retinoids, peptides and richer textures. In mature age the key things are intensive nourishment, support for elasticity and careful work on pigmentation and dryness.' },
      { question: 'How can I give my brows their shape back?', answer: 'We look at the arch and the thinner spots. We compare shape and colour before deciding whether permanent makeup is for you.' },
      { question: 'What can I do about dark spots?', answer: 'We can review your cosmetic routine. If a spot is new or changing, ask a dermatologist first.' },
      { question: 'How do I choose a body treatment?', answer: 'Tell me which area you have in mind and what you would like to change in the look of your skin. I explain the options and how much time they take.' },
    ],
  },
  services: {
    motto: 'Your beauty.\nYour pace.',
    book: 'Talk it over',
    title: 'Treatments',
    titleEm: 'made for you',
    advice: 'I’d like advice',
    listLabel: 'Treatments: select one to read more',
    how: 'How does it work?',
    items: [
      { key: 'skincare', title: 'Facial care', text: 'A gentle cleansing or a hydrating treatment? We choose from how your skin feels during the day.', details: 'After cleansing I apply the products chosen for your skin. At the end I show you which steps you can repeat at home.', time: 'Treatment length · from 60 min', alt: 'Facial skin care treatment' },
      { key: 'pmu', title: 'Permanent makeup', text: 'More defined brows, a soft lip contour or a more intense look. We start from your features.', details: 'We agree on shape and shade before I apply the pigment. I explain how the colour changes while it heals and when to consider a touch-up.', time: 'Treatment length · from 90 min', alt: 'The artist in a mask and gloves doing permanent brow makeup' },
      { key: 'microneedling', title: 'Microneedling', text: 'Would you like small irregularities in your skin to be less visible? We look at the area and the time you can give to recovery.', details: 'A device with tiny needles makes micro-perforations in the skin. Before going ahead we talk about possible discomfort, limits and alternatives.', time: 'Treatment length · from 60 min', alt: 'Microneedling device on the skin of the cheek' },
      { key: 'acne', title: 'Dark spots and blemishes', text: 'If you notice an uneven tone or marks left by blemishes, we start from the cosmetics you already use.', details: 'We go through the steps of your routine and choose the products for the cosmetic treatment. For diagnosis and therapy I refer you to a dermatologist.', time: 'Treatment length · from 60 min', alt: 'Acne-prone skin before and after treatment' },
      { key: 'body', title: 'Body treatments', text: 'Together we choose the area you want to focus on and a plan that fits your pace.', details: 'Depending on the plan, I apply wraps or use a device on the agreed area. First I explain what you may feel.', time: 'Treatment length · from 60 min', alt: 'Figure before and after body contouring treatments' },
      { key: 'removal', title: 'Removal of permanent makeup and tattoos', text: 'The colour or shape no longer feels like you? We look together at what can be corrected.', details: 'I assess the area, the colour and earlier treatments. I explain the possible techniques, the risks and the time between sessions. Complete removal is not guaranteed.', time: 'Treatment length · from 60 min', alt: 'Permanent brow makeup removal: the device at the brow and a bottle of remover' },
    ],
  },
  cases: {
    title: 'My',
    titleEm: 'work',
    lead: 'Light and angle can change how skin looks. Results are individual.',
    talk: 'I’d like to talk about it',
    zoom: 'Enlarge the photo',
    close: 'Close',
    goal: 'Goal',
    path: 'Course',
    taken: 'Photo taken',
    items: {
      removal: {
        title: 'Removal of old permanent makeup',
        alt: 'Two images of the same brow with different pigment intensity',
        note: 'The result right after the first session: the green colour turned ash. Results always depend on your skin type, the pigments used and how deep the permanent makeup was applied.',
      },
      acne: {
        title: 'Blemishes on the cheek',
        alt: 'Cheek with visible blemishes at two different moments',
        note: 'In the lower photo the blemishes on the cheek look less visible. If you have a similar concern, we start from the products you use and how your skin reacts.',
      },
      microneedling: { title: 'Microneedling', alt: 'Facial skin at two different moments', note: 'Before microneedling the skin had an uneven texture, pronounced post-acne scars and a patchy tone. After the treatment it looks noticeably smoother and fresher, the scars are less pronounced and the complexion is more even.' },
    },
  },
  about: {
    title: 'Hi, I’m',
    titleEm: 'Irina',
    role: 'Face and body treatments · Permanent makeup · Portogruaro',
    question: '“What do you like most about your face?”',
    paragraphs: [
      'I like to start with this question. It matters to me to know which features you want to bring out and what you would rather leave just as it is.',
      'If you sometimes use a brow pencil, show me where you draw. One small stroke can be enough for me to see what “a bit more defined” means to you. Then we choose the shape and shade you feel comfortable with.',
      'If your skin feels tight even after your usual cream, we start from how you cleanse and hydrate it. I choose face and body treatments with you and explain when a device can help. I also do microneedling and remove old permanent makeup.',
      'Before the treatment I explain each step and what you may feel. Afterwards I show you how to look after your skin at home. If a question comes up later, you can write to me.',
      '“I’d like to look fresher, but I don’t know where to start.” That is enough for our first conversation. We’ll work out the rest together.',
    ],
    cta: 'Request a consultation',
    note: 'After the consultation you decide whether to book a treatment.',
    whatsapp: 'Write to Irina on WhatsApp',
    photoAlt: 'Irina, IrenBeauty beauty artist',
    detailAlt: 'Irina in a mask and gloves during a permanent makeup treatment',
    detailCaption: 'During a permanent makeup treatment',
  },
  certificates: {
    title: 'Training', titleEm: 'and certificates',
    lead: 'Select a certificate to read it in full.',
    items: {
      pmu: { title: 'Semi-permanent makeup (PMU)', by: 'Brows, lips, eyes', date: '20.01.2026', alt: 'Certificate of Iryna Boiko: semi-permanent makeup course for brows, lips and eyes' },
      browArtist: { title: 'Master Brow Artist Course', by: 'Beauty Academy', date: '14.05.2025', alt: 'Certificate of Iryna Boiko: Master Brow Artist Course, theory and practice' },
      microneedling: { title: 'Microneedling and fractional mesotherapy', by: 'Advanced training', date: '13.02.2025', alt: 'Certificate of Iryna Boiko: advanced training in microneedling and fractional mesotherapy' },
      diamond: { title: 'Diamond Conference, Warsaw', by: 'Hairstroke brows', date: '21.11.2026', alt: 'Certificate of participation of Iryna Boiko: Diamond Conference for beauty masters, Warsaw' },
      studySpace: { title: 'Beauty Study Space', by: 'Permanent makeup', date: 'June 2026', alt: 'Beauty Study Space certificate for training in permanent makeup' },
    },
  },
  prices: {
    title: 'Prices',
    titleEm: 'and times',
    rows: [
      { name: 'Permanent makeup', value: 'From 90 min' },
      { name: 'Other treatments', value: 'From 60 min' },
    ],
    note: 'These times are for treatments. For a quote we also consider the number of sessions and any touch-ups.',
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
    steps: [
      { title: 'I listen', text: 'You tell me what you would like to improve and what you would rather leave as it is.' },
      { title: 'We weigh the options', text: 'I explain how the session works, the expected cost and the recovery time.' },
      { title: 'You decide calmly', text: 'The first consultation does not include a treatment. If you want to go ahead, we arrange another appointment.' },
    ],
    cta: 'Request a consultation',
  },
  reviews: {
    title: 'In the words of',
    titleEm: 'clients',
    lead: 'Excerpts from client messages, translated into English.',
    // Real client messages, translated from the originals (see the uk dictionary)
    items: [
      { name: 'Katya', text: 'Hello. I’m doing well, there was no peeling at all. I hope your visit to Poland also went very fruitfully and that you learned a lot of new things and picked up something interesting.' },
      { name: 'Natasha', theme: 'Hydration', text: 'This time the result is superb: my skin is well moisturised, elastic and glows like the sun.' },
      { name: 'Viktoriya', theme: 'Glow', text: 'My skin is smooth and glossy, the pigmentation has lightened, everything is good.' },
      { name: 'Yulia', text: 'Hi, thank you for the news. I’ll tell my colleagues too, maybe someone needs something. My face is still healing, but after the cleansing it has definitely brightened. No side reaction to the creams.' },
      { name: 'Marenko Natalia', text: 'My face is fine, I’m using the cosmetics I bought... but I wanted to have a cleansing first, and then we meet in December... I hope I won’t lose you forever.' },
      { name: 'Natalia Sergienko', text: 'Good morning, Irochka! It has all gone, just a tiny bit left on my nose. Everything is great, thank you so much for worrying. You’re a clever girl! Have a good day!!!' },
      { name: 'Katya Gafton', theme: 'Brows', text: '[…] thank you, dear, for everything, for the support, understanding and patience with my brows, thank you for the work done.' },
    ],
  },
  faq: {
    title: 'Frequent',
    titleEm: 'questions',
    items: [
      { question: 'I don’t know which treatment to choose. Can I ask you for advice?', answer: 'Yes. In the form choose “I’d like advice”. We start from what you want, even if you don’t know the name of the technique.' },
      { question: 'How do I know if a treatment is right for me?', answer: 'We talk in private about your expectations and any contraindications. If a doctor’s opinion is needed, we wait for it before going ahead.' },
      { question: 'Will it hurt?', answer: 'What you feel depends on the technique, the area and your sensitivity. Before the session I explain what you may feel and when we can take a break.' },
      { question: 'When will I see the result? How many sessions will I need?', answer: 'It depends on the area, the technique and the result you are after. At the consultation I tell you how many sessions I expect, when to judge the first changes and whether a touch-up may be needed.' },
      { question: 'Can I go back to work the next day?', answer: 'It depends on the treatment. If you have something important coming up, tell me before booking the session. We consider possible redness and the recovery time.' },
      { question: 'How do you prepare the workstation?', answer: 'Before starting I can show you how I prepare the workstation and explain which materials I use for your session.' },
      { question: 'Where do you work? Is there parking?', answer: 'I work in Portogruaro, in the province of Venice. Write to me for directions and where to park.' },
      { question: 'How can I move or cancel an appointment?', answer: 'Write to me on WhatsApp or call, giving the day and time. I will answer to agree on a new date or confirm the cancellation.' },
    ],
  },
  contact: {
    title: 'Request a',
    titleEm: 'consultation',
    text: 'Choose only the topic of the consultation. No treatment is being booked.',
    quick: 'Would you rather write or call?',
    phone: 'Phone',
    instagram: 'Instagram',
    telegram: 'Telegram channel',
    whatsapp: 'WhatsApp',
    address: 'Address',
    formTitle: 'Consultation request',
    formTopic: 'What would you like to discuss?',
    formTopicGeneral: 'I’d like advice',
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
    formConsentError: 'To send the request, confirm that you have read the policy and agree to your data being processed.',
    formConsent: 'I agree to my data being used to handle the request.',
    formConsentLink: 'Privacy Policy',
    formMessage: 'Message (optional)',
    formMessagePlaceholder: 'What would you like to ask me?',
    formSummaryLabel: 'Consultation',
    formSummaryNote: 'Please wait for my confirmation before coming to the studio.',
    formSubmit: 'Send request',
    formSending: 'Sending…',
    formSuccess: 'Thank you, I have received your request. I will get in touch to confirm the day and time of the consultation.',
    formError: 'Your request was not sent. Try again or contact me on WhatsApp.',
    priceApproved: 'The first consultation costs {price} and takes {minutes} minutes.',
    priceAsk: 'How to ask about cost and length',
    formNextMonth: 'Go to the next month',
    formPickOther: 'Choose another time',
    priceTitle: 'Cost and length of the consultation',
    priceText: 'Write to me to learn the price and length of the meeting before choosing a date.',
    priceCta: 'Ask on WhatsApp',
    waAdvice: 'Hi Irina, I would like some advice before choosing a treatment.',
    waSlots: 'Hi Irina, I can’t see the free times. When could we arrange a consultation?',
    waPrice: 'Hi Irina, how much is the first consultation, how long does it take and what does it include?',
    waDirections: 'Hi Irina, could you send me directions to the studio in Portogruaro?',
    made: 'Made with love for beauty.',
  },
  footer: { place: 'Portogruaro · Venice', directions: 'Ask for directions', services: 'Treatments', contacts: 'Contact', privacy: 'Privacy Policy' },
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
    services: 'Trattamenti', cases: 'Risultati', about: 'Chi sono', process: 'Consulenza', faq: 'Domande', reviews: 'Recensioni',
    book: 'Richiedi consulenza', home: 'IrenBeauty, torna all’inizio', menuOpen: 'Apri il menu', menuClose: 'Chiudi il menu',
    mainNav: 'Navigazione principale', language: 'Lingua del sito',
  },
  slider: { prev: 'Slide precedente', next: 'Slide successiva', goTo: 'Vai alla slide {n}', slideOf: '{n} di {total}', carousel: 'carosello' },
  hero: {
    overline: 'Trattamenti viso e trucco permanente',
    titleLead: 'Un aspetto curato',
    title: 'è semplice.',
    text: 'Sono Irina. Se desideri una pelle curata e vuoi valorizzare la bellezza del tuo viso, vediamo insieme come arrivarci.',
    cta: 'Richiedi una consulenza',
    ctaSecondary: 'Scrivi su WhatsApp',
    note: 'Deciderai dopo la consulenza se fare un trattamento.',
    how: 'Come funziona la consulenza',
    photoAlt: 'Irina, estetista di IrenBeauty',
    badge: 'Irina',
    badgeNote: 'IrenBeauty · Portogruaro',
  },
  needs: {
    title: 'Da dove iniziare',
    titleEm: 'a prenderti cura di te?',
    lead: 'Parti da ciò che noti allo specchio. Chiediti: «Che cosa vorrei cambiare?»',
    discover: 'Scopri',
    items: [
      { question: 'Qual è il mio approccio?', answer: 'Individuiamo il tipo di pelle, le sue condizioni attuali e i problemi del momento.\nScegliamo la cura da fare a casa in base al tipo di pelle (un servizio bonus della prima consulenza).\nDefiniamo un ciclo di trattamenti in base alla tua richiesta.' },
      { question: 'Come cambia la cura della pelle con l’età?', answer: 'Da giovani contano soprattutto una detersione delicata, un’idratazione di base e l’SPF ogni giorno contro il fotoinvecchiamento. Con gli anni l’attenzione si sposta sul ripristino della barriera cutanea e sui trattamenti liftanti, e nelle formule compaiono più spesso retinoidi, peptidi e texture più ricche. Nell’età matura diventano fondamentali un nutrimento intenso, il sostegno dell’elasticità e un lavoro delicato su pigmentazione e secchezza.' },
      { question: 'Come ridare forma alle sopracciglia?', answer: 'Osserviamo l’arcata e i punti meno folti. Confrontiamo forma e colore prima di decidere se il trucco permanente fa per te.' },
      { question: 'Cosa posso fare per le macchie?', answer: 'Possiamo rivedere la tua routine cosmetica. Per una macchia nuova o che cambia, chiedi prima un parere al dermatologo.' },
      { question: 'Come scelgo un trattamento per il corpo?', answer: 'Dimmi quale zona ti interessa e cosa vorresti cambiare nell’aspetto della pelle. Ti spiego le opzioni e quanto tempo richiedono.' },
    ],
  },
  services: {
    motto: 'La tua bellezza.\nIl tuo ritmo.',
    book: 'Parliamone in consulenza',
    title: 'Trattamenti',
    titleEm: 'su misura',
    advice: 'Vorrei un consiglio',
    listLabel: 'Trattamenti: scegli per saperne di più',
    how: 'Come funziona?',
    items: [
      { key: 'skincare', title: 'Cura del viso', text: 'Una pulizia delicata o un trattamento idratante? Scegliamo in base a come senti la pelle durante la giornata.', details: 'Dopo la detersione applico i prodotti scelti per la tua pelle. Alla fine ti mostro quali passaggi puoi ripetere a casa.', time: 'Durata del trattamento · da 60 min', alt: 'Trattamento viso' },
      { key: 'pmu', title: 'Trucco permanente', text: 'Sopracciglia più definite, un contorno labbra delicato o uno sguardo più intenso. Partiamo dai tuoi lineamenti.', details: 'Concordiamo forma e tonalità prima di applicare il pigmento. Ti spiego come cambia il colore durante la guarigione e quando valutare un ritocco.', time: 'Durata del trattamento · da 90 min', alt: 'La specialista con mascherina e guanti esegue il trucco permanente delle sopracciglia' },
      { key: 'microneedling', title: 'Microneedling', text: 'Vorresti rendere meno visibili piccole irregolarità della pelle? Valutiamo la zona e il tempo che puoi dedicare al recupero.', details: 'Un dispositivo con piccoli aghi crea microperforazioni nella pelle. Prima di procedere parliamo di possibili fastidi, limiti e alternative.', time: 'Durata del trattamento · da 60 min', alt: 'Dispositivo per microneedling sulla pelle della guancia' },
      { key: 'acne', title: 'Macchie e imperfezioni', text: 'Se noti un colorito poco uniforme o segni dopo le imperfezioni, partiamo dai cosmetici che usi già.', details: 'Rivediamo i passaggi della tua routine e scegliamo i prodotti per il trattamento estetico. Per diagnosi e terapie ti indirizzo al dermatologo.', time: 'Durata del trattamento · da 60 min', alt: 'Pelle con acne prima e dopo il trattamento' },
      { key: 'body', title: 'Trattamenti corpo', text: 'Scegliamo insieme la zona a cui vuoi dedicare attenzione e un percorso compatibile con i tuoi ritmi.', details: 'A seconda del percorso, applico bendaggi oppure uso un’apparecchiatura sulla zona concordata. Prima ti spiego cosa potresti sentire.', time: 'Durata del trattamento · da 60 min', alt: 'Silhouette prima e dopo i trattamenti di rimodellamento del corpo' },
      { key: 'removal', title: 'Rimozione di trucco permanente e tatuaggi', text: 'Il colore o la forma non ti rispecchiano più? Valutiamo insieme cosa è possibile correggere.', details: 'Valuto la zona, il colore e i trattamenti precedenti. Ti spiego le tecniche possibili, i rischi e i tempi tra le sedute. La rimozione completa non è garantita.', time: 'Durata del trattamento · da 60 min', alt: 'Rimozione del trucco permanente: il dispositivo vicino al sopracciglio e un flacone di remover' },
    ],
  },
  cases: {
    title: 'I miei',
    titleEm: 'lavori',
    lead: 'Luce e angolazione possono cambiare l’aspetto della pelle. I risultati sono individuali.',
    talk: 'Vorrei parlarne',
    zoom: 'Ingrandisci la foto',
    close: 'Chiudi',
    goal: 'Obiettivo',
    path: 'Percorso',
    taken: 'Foto scattata',
    items: {
      removal: {
        title: 'Rimozione del vecchio trucco permanente',
        alt: 'Due immagini dello stesso sopracciglio con pigmento di diversa intensità.',
        note: 'Il risultato subito dopo la prima seduta: il colore verde è diventato cenere. I risultati sono sempre individuali e dipendono dal tipo di pelle, dai pigmenti usati e dalla profondità a cui è stato applicato il trucco permanente.',
      },
      acne: {
        title: 'Imperfezioni sulla guancia',
        alt: 'Guancia con imperfezioni visibili in due momenti diversi.',
        note: 'Nella foto in basso le imperfezioni sulla guancia appaiono meno evidenti. Se hai un’esigenza simile, iniziamo dai prodotti che usi e da come reagisce la tua pelle.',
      },
      microneedling: { title: 'Microneedling', alt: 'Pelle del viso in due momenti diversi.', note: 'Prima del microneedling la pelle aveva una grana irregolare, cicatrici post-acne evidenti e un colorito non uniforme. Dopo il trattamento appare visibilmente più liscia e fresca, le cicatrici sono meno evidenti e il colorito del viso è più uniforme.' },
    },
  },
  about: {
    title: 'Ciao, sono',
    titleEm: 'Irina',
    role: 'Trattamenti viso e corpo · Trucco permanente · Portogruaro',
    question: '«Cosa ti piace di più del tuo viso?»',
    paragraphs: [
      'Mi piace iniziare da questa domanda. Per me è importante capire quali tratti vuoi valorizzare e cosa desideri lasciare così com’è.',
      'Se ogni tanto usi la matita per le sopracciglia, mostrami dove la passi. A volte basta un piccolo tratto per farmi capire cosa intendi per «un po’ più definite». Poi scegliamo insieme la forma e la tonalità con cui ti senti a tuo agio.',
      'Se la pelle tira anche dopo aver messo la tua solita crema, partiamo da come la detergi e la idrati. Scelgo con te i trattamenti per il viso e il corpo e ti spiego quando può essere utile usare un’apparecchiatura. Mi occupo anche di microneedling e di rimozione del vecchio trucco permanente.',
      'Prima del trattamento ti spiego ogni passaggio e cosa potresti sentire. Dopo la seduta ti mostro come prenderti cura della pelle a casa. Se più tardi ti viene in mente una domanda, puoi scrivermi.',
      '«Vorrei un viso più fresco, ma non so da dove cominciare.» Per iniziare basta questo. Al resto pensiamo insieme.',
    ],
    cta: 'Richiedi una consulenza',
    note: 'Dopo la consulenza deciderai tu se prenotare un trattamento.',
    whatsapp: 'Scrivi a Irina su WhatsApp',
    photoAlt: 'Irina, estetista di IrenBeauty',
    detailAlt: 'Irina con mascherina e guanti durante un trattamento di trucco permanente',
    detailCaption: 'Durante un trattamento di trucco permanente',
  },
  certificates: {
    title: 'Formazione', titleEm: 'e certificati',
    lead: 'Scegli un certificato per leggerlo per intero.',
    items: {
      pmu: { title: 'Trucco semipermanente (PMU)', by: 'Sopracciglia, labbra, occhi', date: '20.01.2026', alt: 'Certificato di Iryna Boiko: corso di trucco semipermanente per sopracciglia, labbra e occhi' },
      browArtist: { title: 'Master Brow Artist Course', by: 'Beauty Academy', date: '14.05.2025', alt: 'Certificato di Iryna Boiko: Master Brow Artist Course, teoria e pratica' },
      microneedling: { title: 'Microneedling e mesoterapia frazionata', by: 'Corso avanzato', date: '13.02.2025', alt: 'Certificato di Iryna Boiko: corso avanzato di microneedling e mesoterapia frazionata' },
      diamond: { title: 'Diamond Conference, Varsavia', by: 'Tecnica hairstroke', date: '21.11.2026', alt: 'Certificato di partecipazione di Iryna Boiko: Diamond Conference per professionisti della bellezza, Varsavia' },
      studySpace: { title: 'Beauty Study Space', by: 'Trucco permanente', date: 'giugno 2026', alt: 'Certificato Beauty Study Space per la formazione in trucco permanente' },
    },
  },
  prices: {
    title: 'Costi',
    titleEm: 'e tempi',
    rows: [
      { name: 'Trucco permanente', value: 'Da 90 min' },
      { name: 'Altri trattamenti', value: 'Da 60 min' },
    ],
    note: 'I tempi indicati riguardano i trattamenti. Per il preventivo consideriamo anche il numero di sedute e gli eventuali ritocchi.',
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
    steps: [
      { title: 'Ti ascolto', text: 'Mi racconti cosa vorresti migliorare e cosa preferisci lasciare com’è.' },
      { title: 'Valutiamo le opzioni', text: 'Ti spiego come si svolge la seduta, il costo previsto e i tempi di recupero.' },
      { title: 'Decidi con calma', text: 'La prima consulenza non include un trattamento. Se vuoi procedere, fissiamo un altro appuntamento.' },
    ],
    cta: 'Richiedi una consulenza',
  },
  reviews: {
    title: 'Le parole delle',
    titleEm: 'clienti',
    lead: 'Estratti da messaggi delle clienti, tradotti in italiano.',
    // Messaggi reali delle clienti, tradotti dagli originali (vedi il dizionario uk)
    items: [
      { name: 'Katya', text: 'Buongiorno. Sto bene, non c’è stata affatto desquamazione. Spero che anche la tua visita in Polonia sia andata molto bene e che tu abbia scoperto tante cose nuove e imparato qualcosa di interessante.' },
      { name: 'Natasha', theme: 'Idratazione', text: 'Stavolta il risultato è super: la pelle è ben idratata, elastica e splende come un piccolo sole.' },
      { name: 'Viktoriya', theme: 'Luminosità', text: 'La pelle è liscia e luminosa, la pigmentazione si è schiarita, va tutto bene.' },
      { name: 'Yulia', text: 'Ciao, grazie per le novità. Lo dirò anche ai miei colleghi, magari a qualcuno serve qualcosa. Il viso si sta ancora curando, ma dopo la pulizia è decisamente più luminoso. Nessuna reazione indesiderata alle creme.' },
      { name: 'Marenko Natalia', text: 'Con il viso va tutto bene, uso i cosmetici che ho comprato... ma volevo fare prima una pulizia, e poi ci vediamo a dicembre... Spero di non perderti per sempre.' },
      { name: 'Natalia Sergienko', text: 'Buongiorno, Irochka! È già passato tutto, è rimasto solo un pochino sul naso. Va tutto benissimo, grazie mille per l’interessamento. Sei bravissima! Buona giornata!!!' },
      { name: 'Katya Gafton', theme: 'Sopracciglia', text: '[…] grazie cara per tutto, per il sostegno, la comprensione e la pazienza con le mie sopracciglia, grazie per il lavoro svolto.' },
    ],
  },
  faq: {
    title: 'Domande',
    titleEm: 'frequenti',
    items: [
      { question: 'Non so quale trattamento scegliere. Posso chiederti un consiglio?', answer: 'Sì. Nel modulo scegli “Vorrei un consiglio”. Partiremo da quello che desideri, anche se non conosci il nome della tecnica.' },
      { question: 'Come capisco se un trattamento è adatto a me?', answer: 'Parliamo delle tue aspettative e di eventuali controindicazioni in privato. Se serve un parere medico, aspettiamo prima di procedere.' },
      { question: 'Sentirò dolore?', answer: 'Le sensazioni dipendono dalla tecnica, dalla zona e dalla tua sensibilità. Prima della seduta ti spiego cosa potresti sentire e quando possiamo fare una pausa.' },
      { question: 'Quando vedrò il risultato? Quante sedute servono?', answer: 'Dipende dalla zona, dalla tecnica e dal risultato che cerchi. In consulenza ti indico quante sedute prevedo, quando valutare i primi cambiamenti e se può servire un ritocco.' },
      { question: 'Posso tornare al lavoro il giorno dopo?', answer: 'Dipende dal trattamento. Se hai un impegno importante, dimmelo prima di fissare la seduta. Valutiamo i possibili rossori e il tempo di recupero.' },
      { question: 'Come prepari la postazione?', answer: 'Prima di iniziare posso mostrarti come preparo la postazione e spiegarti quali materiali utilizzo per la tua seduta.' },
      { question: 'Dove ricevi? C’è parcheggio?', answer: 'Ricevo a Portogruaro, in provincia di Venezia. Scrivimi per le indicazioni e per sapere dove parcheggiare.' },
      { question: 'Come posso spostare o annullare un appuntamento?', answer: 'Scrivimi su WhatsApp o chiamami indicando giorno e orario. Ti risponderò per concordare una nuova data o confermare la cancellazione.' },
    ],
  },
  contact: {
    title: 'Richiedi una',
    titleEm: 'consulenza',
    text: 'Scegli solo l’argomento della consulenza. Nessun trattamento viene prenotato.',
    quick: 'Preferisci scrivermi o chiamarmi?',
    phone: 'Telefono',
    instagram: 'Instagram',
    telegram: 'Canale Telegram',
    whatsapp: 'WhatsApp',
    address: 'Indirizzo',
    formTitle: 'Richiesta di consulenza',
    formTopic: 'Di cosa vorresti parlare?',
    formTopicGeneral: 'Vorrei un consiglio',
    formName: 'Nome',
    formPhone: 'Telefono',
    formEmail: 'Email',
    formEmailHint: 'Qui riceverai gli aggiornamenti sulla richiesta.',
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
    formNameError: 'Inserisci il tuo nome.',
    formPhoneError: 'Inserisci un numero di telefono valido.',
    formEmailError: 'Inserisci un indirizzo email valido.',
    formConsentError: 'Per inviare la richiesta, conferma di aver letto l’informativa e di acconsentire al trattamento dei dati.',
    formConsent: 'Acconsento al trattamento dei miei dati per gestire la richiesta.',
    formConsentLink: 'Informativa sulla privacy',
    formMessage: 'Messaggio (facoltativo)',
    formMessagePlaceholder: 'Cosa vorresti chiedermi?',
    formSummaryLabel: 'Consulenza',
    formSummaryNote: 'Attendi la mia conferma prima di venire in studio.',
    formSubmit: 'Invia la richiesta',
    formSending: 'Invio in corso…',
    formSuccess: 'Grazie, ho ricevuto la tua richiesta. Ti contatterò per confermare giorno e orario della consulenza.',
    formError: 'La richiesta non è stata inviata. Riprova o scrivimi su WhatsApp.',
    priceApproved: 'La prima consulenza costa {price} e dura {minutes} minuti.',
    priceAsk: 'Come chiedere costo e durata',
    formNextMonth: 'Vai al mese successivo',
    formPickOther: 'Scegli un altro orario',
    priceTitle: 'Costo e durata della consulenza',
    priceText: 'Scrivimi per conoscere il prezzo e la durata dell’incontro prima di scegliere una data.',
    priceCta: 'Chiedi costo e durata su WhatsApp',
    waAdvice: 'Ciao Irina, vorrei un consiglio prima di scegliere un trattamento.',
    waSlots: 'Ciao Irina, non riesco a vedere gli orari. Quando possiamo fissare una consulenza?',
    waPrice: 'Ciao Irina, quanto costa la prima consulenza, quanto dura e cosa comprende?',
    waDirections: 'Ciao Irina, potresti inviarmi le indicazioni per raggiungere lo studio a Portogruaro?',
    made: 'Fatto con amore per la bellezza.',
  },
  footer: { place: 'Portogruaro · Venezia', directions: 'Chiedi indicazioni', services: 'Trattamenti', contacts: 'Contatti', privacy: 'Informativa sulla privacy' },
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
