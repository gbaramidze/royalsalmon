/**
 * Texts of the legal pages (Terms, Privacy, Refund policy) in Georgian, English and Russian.
 * `**bold**` inside a string is shown in bold.
 */
import { DELIVERY_FEE } from '@/lib/promos';

export type LegalLang = 'ka' | 'en' | 'ru';
export type LegalDocId = 'terms' | 'privacy' | 'refund';

export type LegalBlock = { p: string } | { ul: string[] };
export interface LegalSection {
  title: string;
  blocks: LegalBlock[];
}
export interface LegalDoc {
  title: string;
  description: string;
  sections: LegalSection[];
}

export const LEGAL_LANGS: LegalLang[] = ['ka', 'en', 'ru'];
export const DEFAULT_LEGAL_LANG: LegalLang = 'ka';

export function parseLegalLang(value: string | string[] | undefined): LegalLang {
  const v = Array.isArray(value) ? value[0] : value;
  return LEGAL_LANGS.includes(v as LegalLang) ? (v as LegalLang) : DEFAULT_LEGAL_LANG;
}

export const LEGAL_PATHS: Record<LegalDocId, string> = {
  terms: '/terms',
  privacy: '/privacy',
  refund: '/refund-policy',
};

export const EFFECTIVE_DATE: Record<LegalLang, string> = {
  ka: '21 დეკემბერი, 2026',
  en: 'December 21, 2026',
  ru: '21 декабря 2026 г.',
};

export const CONTACTS = {
  /** The legal entity running the shop */
  entity: {
    ka: 'ი/მ ანნა მალინსკაია',
    en: 'Individual Entrepreneur Anna Malinskaia',
    ru: 'ИП Анна Малинская',
  } as Record<LegalLang, string>,
  idCode: '345865922',
  phone: '+995 550 505 454',
  phoneHref: 'tel:+995550505454',
  email: 'info@royalsalmon.ge',
  telegram: '@royalsalmon_bot',
  address: {
    ka: 'საქართველო, ბათუმი, ჯავახიშვილის ქ. 9',
    en: '9 Javakhishvili St., Batumi, Georgia',
    ru: 'Грузия, Батуми, ул. Джавахишвили, 9',
  } as Record<LegalLang, string>,
  hours: {
    ka: 'ყოველდღე 11:00 – 23:00',
    en: 'Daily 11:00 – 23:00',
    ru: 'Ежедневно 11:00 – 23:00',
  } as Record<LegalLang, string>,
};

export const UI: Record<LegalLang, {
  back: string;
  effective: string;
  contactsTitle: string;
  seller: string;
  idCode: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  otherDocs: string;
  rights: string;
  docNames: Record<LegalDocId, string>;
}> = {
  ka: {
    back: 'მენიუში დაბრუნება',
    effective: 'ძალაშია',
    contactsTitle: 'საკონტაქტო ინფორმაცია',
    seller: 'გამყიდველი',
    idCode: 'საიდენტიფიკაციო კოდი',
    phone: 'ტელეფონი',
    email: 'ელ. ფოსტა',
    address: 'მისამართი',
    hours: 'სამუშაო საათები',
    otherDocs: 'სხვა დოკუმენტები',
    rights: 'ყველა უფლება დაცულია.',
    docNames: {
      terms: 'წესები და პირობები',
      privacy: 'კონფიდენციალურობის პოლიტიკა',
      refund: 'გაუქმებისა და თანხის დაბრუნების პოლიტიკა',
    },
  },
  en: {
    back: 'Back to menu',
    effective: 'Effective',
    contactsTitle: 'Contact information',
    seller: 'Seller',
    idCode: 'ID code',
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    hours: 'Opening hours',
    otherDocs: 'Other documents',
    rights: 'All rights reserved.',
    docNames: {
      terms: 'Terms & Conditions',
      privacy: 'Privacy Policy',
      refund: 'Cancellation & Refund Policy',
    },
  },
  ru: {
    back: 'Вернуться в меню',
    effective: 'Действует с',
    contactsTitle: 'Контактная информация',
    seller: 'Продавец',
    idCode: 'Идентификационный код',
    phone: 'Телефон',
    email: 'Эл. почта',
    address: 'Адрес',
    hours: 'Часы работы',
    otherDocs: 'Другие документы',
    rights: 'Все права защищены.',
    docNames: {
      terms: 'Пользовательское соглашение',
      privacy: 'Политика конфиденциальности',
      refund: 'Политика отмены и возврата средств',
    },
  },
};

const fee = DELIVERY_FEE;

export const LEGAL_DOCS: Record<LegalDocId, Record<LegalLang, LegalDoc>> = {
  // ---------------------------------------------------------------- TERMS
  terms: {
    ka: {
      title: 'წესები და პირობები',
      description: 'Royal Salmon-ის (ბათუმი) ონლაინ შეკვეთის, გადახდის, მიტანისა და გატანის წესები.',
      sections: [
        {
          title: '1. ზოგადი დებულებები',
          blocks: [
            { p: 'ეს წესები და პირობები არეგულირებს **Royal Salmon**-ის (შემდგომში — „რესტორანი“) ვებგვერდისა და Telegram-ბოტის მეშვეობით იაპონური და პანაზიური სამზარეულოს კერძების შეკვეთას, გადახდას, მიტანასა და გატანას ქ. ბათუმში. სერვისს ახორციელებს **ი/მ ანნა მალინსკაია** (საიდენტიფიკაციო კოდი 345865922).' },
            { p: 'შეკვეთის გაფორმებით მომხმარებელი ადასტურებს, რომ გაეცნო და ეთანხმება ამ წესებს, ასევე **კონფიდენციალურობის პოლიტიკას** და **გაუქმებისა და თანხის დაბრუნების პოლიტიკას**.' },
          ],
        },
        {
          title: '2. შეკვეთის გაფორმება',
          blocks: [
            { ul: [
              'შეკვეთა შეიძლება გაფორმდეს ვებგვერდზე ან Telegram-ბოტში **@royalsalmon_bot** სამუშაო საათებში (ყოველდღე 11:00 – 23:00).',
              'შეკვეთისთვის საჭიროა სახელი და მოქმედი ტელეფონის ნომერი. ნომერი დასტურდება ერთჯერადი კოდით SMS-ით ან Telegram-ით.',
              'შეკვეთა მიღებულად ითვლება მას შემდეგ, რაც რესტორანი დაადასტურებს მას. ონლაინ ბარათით გადახდისას შეკვეთა მზადდება მხოლოდ გადახდის წარმატებით დასრულების შემდეგ.',
              'მომხმარებელი პასუხისმგებელია მითითებული მონაცემების (ტელეფონი, მისამართი, კომენტარები) სისწორეზე.',
            ] },
          ],
        },
        {
          title: '3. ფასები და გადახდა',
          blocks: [
            { p: 'ყველა ფასი მითითებულია საქართველოს ეროვნულ ვალუტაში — **ლარში (GEL)**. საბოლოო თანხა (კერძები, დამატებები და მიტანის ღირებულება) ნაჩვენებია კალათაში შეკვეთის დადასტურებამდე.' },
            { ul: [
              '**ონლაინ ბარათით:** Visa და Mastercard ბარათებით გადახდა ხორციელდება საგადახდო სისტემა **Flitt**-ის დაცულ გვერდზე, 3-D Secure ავთენტიფიკაციით. Royal Salmon არ იღებს და არ ინახავს ბარათის მონაცემებს.',
              '**ადგილზე (მხოლოდ გატანისას):** ნაღდი ფულით ან ბარათით შეკვეთის მიღებისას.',
              '**მიტანის შეკვეთები** იხდება მხოლოდ ონლაინ ბარათით: კერძებისა და მიტანის ღირებულება ერთად ჩამოიჭრება შეკვეთის გაფორმებისას.',
            ] },
            { p: 'თუ გადახდა ვერ განხორციელდა ან გაუქმდა, შეკვეთა არ მზადდება. გადახდის განმეორება შესაძლებელია შეკვეთის სტატუსის გვერდიდან.' },
          ],
        },
        {
          title: '4. მიტანა და გატანა',
          blocks: [
            { ul: [
              `**მიტანის ზონა:** ქ. ბათუმი. შეკვეთა მიაქვს Yandex Taxi-ს, მიტანის ღირებულებაა ${fee} ლარი.`,
              '**სავარაუდო დრო:** საშუალოდ 35–60 წუთი შეკვეთის დადასტურებიდან. დატვირთულ საათებში ან ცუდი ამინდის დროს დრო შეიძლება გაიზარდოს — ამის შესახებ მომხმარებელს ვატყობინებთ.',
              `**გატანა:** შეკვეთის აღება შესაძლებელია რესტორანში: ${CONTACTS.address.ka}.`,
              'მიტანის სერვისი შეიძლება დროებით შეჩერდეს — ასეთ შემთხვევაში ვებგვერდზე ხელმისაწვდომია მხოლოდ გატანა.',
              'თუ Yandex Taxi-ის მძღოლი ვერ უკავშირდება მომხმარებელს მითითებულ მისამართზე 15 წუთის განმავლობაში, შეკვეთა შეიძლება ჩაითვალოს შესრულებულად.',
            ] },
          ],
        },
        {
          title: '5. გაუქმება და თანხის დაბრუნება',
          blocks: [
            { p: 'შეკვეთის გაუქმება შესაძლებელია მის მომზადებამდე. თანხის დაბრუნების წესები და ვადები აღწერილია **გაუქმებისა და თანხის დაბრუნების პოლიტიკაში**.' },
          ],
        },
        {
          title: '6. ხარისხი და ალერგენები',
          blocks: [
            { p: 'კერძები მზადდება შეკვეთისთანავე, ახალი ინგრედიენტებისგან. ზოგიერთი კერძი შეიცავს უმ თევზს, ზღვის პროდუქტებს, სოიოს, სეზამს, კვერცხს, გლუტენს და სხვა ალერგენებს. საკვები ალერგიის შემთხვევაში, გთხოვთ, შეკვეთამდე დაგვიკავშირდეთ.' },
            { p: 'მზა კერძები რეკომენდებულია მიღებისთანავე ან 2 საათის განმავლობაში მოხმარდეს. რესტორანი არ აგებს პასუხს არასათანადო შენახვის შედეგებზე.' },
          ],
        },
        {
          title: '7. პასუხისმგებლობა და დავები',
          blocks: [
            { p: 'რესტორანი არ აგებს პასუხს შეფერხებაზე, რომელიც გამოწვეულია დაუძლეველი ძალით, საგადახდო ან სატელეკომუნიკაციო სისტემების გაუმართაობით ან მომხმარებლის მიერ არასწორი მონაცემების მითითებით.' },
            { p: 'ეს წესები რეგულირდება საქართველოს კანონმდებლობით. დავები, პირველ რიგში, წყდება მოლაპარაკებით; შეთანხმების მიუღწევლობისას — საქართველოს სასამართლოში.' },
            { p: 'რესტორანს უფლება აქვს შეცვალოს ეს წესები. ახალი რედაქცია ძალაში შედის ვებგვერდზე გამოქვეყნებისთანავე და არ ვრცელდება უკვე გაფორმებულ შეკვეთებზე.' },
          ],
        },
      ],
    },
    en: {
      title: 'Terms & Conditions',
      description: 'Rules for ordering, payment, delivery and pickup at Royal Salmon, Batumi.',
      sections: [
        {
          title: '1. General',
          blocks: [
            { p: 'These Terms & Conditions govern ordering, payment, delivery and pickup of Japanese and Pan-Asian dishes from **Royal Salmon** (the "Restaurant") in Batumi through its website and Telegram bot. The service is operated by **Individual Entrepreneur Anna Malinskaia** (ID code 345865922).' },
            { p: 'By placing an order you confirm that you have read and agree to these Terms, as well as the **Privacy Policy** and the **Cancellation & Refund Policy**.' },
          ],
        },
        {
          title: '2. Placing an order',
          blocks: [
            { ul: [
              'Orders can be placed on the website or in the Telegram bot **@royalsalmon_bot** during opening hours (daily 11:00 – 23:00).',
              'An order requires your name and a valid phone number. The number is confirmed with a one-time code sent by SMS or Telegram.',
              'An order is accepted once the Restaurant confirms it. For online card payment, the order is prepared only after the payment has been completed successfully.',
              'You are responsible for the accuracy of the details you provide (phone, address, comments).',
            ] },
          ],
        },
        {
          title: '3. Prices and payment',
          blocks: [
            { p: 'All prices are in Georgian lari (**GEL**). The final amount (dishes, extras and delivery fee) is shown in the cart before you confirm the order.' },
            { ul: [
              '**Online by card:** Visa and Mastercard payments are processed on the secure page of the **Flitt** payment system with 3-D Secure authentication. Royal Salmon does not receive or store your card details.',
              '**On receipt (pickup only):** in cash or by card when you collect the order.',
              '**Delivery orders** are paid online by card only: the dishes and the delivery fee are charged together when you place the order.',
            ] },
            { p: 'If a payment fails or is cancelled, the order is not prepared. You can retry the payment from the order status page.' },
          ],
        },
        {
          title: '4. Delivery and pickup',
          blocks: [
            { ul: [
              `**Delivery area:** Batumi. Orders are delivered by Yandex Taxi; the delivery fee is ${fee} GEL.`,
              '**Estimated time:** 35–60 minutes on average from order confirmation. At peak times or in bad weather it may take longer; we will let you know.',
              `**Pickup:** you can collect your order at the Restaurant: ${CONTACTS.address.en}.`,
              'Delivery may be temporarily unavailable; in that case only pickup is offered on the website.',
              'If the Yandex Taxi driver cannot reach you at the given address within 15 minutes, the order may be considered fulfilled.',
            ] },
          ],
        },
        {
          title: '5. Cancellation and refunds',
          blocks: [
            { p: 'An order can be cancelled before it is prepared. Refund rules and timelines are set out in the **Cancellation & Refund Policy**.' },
          ],
        },
        {
          title: '6. Quality and allergens',
          blocks: [
            { p: 'Dishes are made to order from fresh ingredients. Some dishes contain raw fish, seafood, soy, sesame, egg, gluten and other allergens. If you have a food allergy, please contact us before ordering.' },
            { p: 'Dishes should be eaten on receipt or within 2 hours. The Restaurant is not responsible for the effects of improper storage.' },
          ],
        },
        {
          title: '7. Liability and disputes',
          blocks: [
            { p: 'The Restaurant is not liable for delays caused by force majeure, failures of payment or telecommunication systems, or incorrect details provided by the customer.' },
            { p: 'These Terms are governed by the laws of Georgia. Disputes are settled first through negotiation and, failing agreement, by the courts of Georgia.' },
            { p: 'The Restaurant may change these Terms. A new version takes effect when it is published on the website and does not apply to orders already placed.' },
          ],
        },
      ],
    },
    ru: {
      title: 'Пользовательское соглашение',
      description: 'Правила заказа, оплаты, доставки и самовывоза Royal Salmon в Батуми.',
      sections: [
        {
          title: '1. Общие положения',
          blocks: [
            { p: 'Настоящие условия регулируют заказ, оплату, доставку и самовывоз блюд японской и паназиатской кухни **Royal Salmon** (далее — «Ресторан») в Батуми через сайт и Telegram-бота. Услуги оказывает **ИП Анна Малинская** (идентификационный код 345865922).' },
            { p: 'Оформляя заказ, клиент подтверждает, что ознакомлен и согласен с настоящими условиями, а также с **Политикой конфиденциальности** и **Политикой отмены и возврата средств**.' },
          ],
        },
        {
          title: '2. Оформление заказа',
          blocks: [
            { ul: [
              'Заказ можно оформить на сайте или в Telegram-боте **@royalsalmon_bot** в часы работы (ежедневно 11:00 – 23:00).',
              'Для заказа нужны имя и действующий номер телефона. Номер подтверждается одноразовым кодом по SMS или в Telegram.',
              'Заказ считается принятым после подтверждения Рестораном. При онлайн-оплате картой заказ готовится только после успешной оплаты.',
              'Клиент отвечает за правильность указанных данных (телефон, адрес, комментарии).',
            ] },
          ],
        },
        {
          title: '3. Цены и оплата',
          blocks: [
            { p: 'Все цены указаны в национальной валюте Грузии — **лари (GEL)**. Итоговая сумма (блюда, дополнения и доставка) показывается в корзине до подтверждения заказа.' },
            { ul: [
              '**Онлайн картой:** оплата картами Visa и Mastercard проходит на защищённой странице платёжной системы **Flitt** с проверкой 3-D Secure. Royal Salmon не получает и не хранит данные карты.',
              '**При получении (только самовывоз):** наличными или картой при получении заказа.',
              '**Заказы с доставкой** оплачиваются только онлайн картой: стоимость блюд и доставки списывается вместе при оформлении заказа.',
            ] },
            { p: 'Если оплата не прошла или отменена, заказ не готовится. Повторить оплату можно со страницы статуса заказа.' },
          ],
        },
        {
          title: '4. Доставка и самовывоз',
          blocks: [
            { ul: [
              `**Зона доставки:** Батуми. Заказ доставляет Яндекс Такси, стоимость доставки — ${fee} GEL.`,
              '**Ориентировочное время:** в среднем 35–60 минут с момента подтверждения. В часы пик или в плохую погоду время может увеличиться — мы предупредим об этом.',
              `**Самовывоз:** заказ можно забрать в Ресторане: ${CONTACTS.address.ru}.`,
              'Доставка может быть временно недоступна — тогда на сайте доступен только самовывоз.',
              'Если водитель Яндекс Такси не может связаться с клиентом по указанному адресу в течение 15 минут, заказ может считаться выполненным.',
            ] },
          ],
        },
        {
          title: '5. Отмена и возврат',
          blocks: [
            { p: 'Заказ можно отменить до начала приготовления. Правила и сроки возврата средств описаны в **Политике отмены и возврата средств**.' },
          ],
        },
        {
          title: '6. Качество и аллергены',
          blocks: [
            { p: 'Блюда готовятся под заказ из свежих ингредиентов. Некоторые блюда содержат сырую рыбу, морепродукты, сою, кунжут, яйцо, глютен и другие аллергены. При пищевой аллергии свяжитесь с нами до заказа.' },
            { p: 'Готовые блюда рекомендуется употребить сразу или в течение 2 часов. Ресторан не отвечает за последствия неправильного хранения.' },
          ],
        },
        {
          title: '7. Ответственность и споры',
          blocks: [
            { p: 'Ресторан не отвечает за задержки, вызванные форс-мажором, сбоями платёжных или телекоммуникационных систем либо неверными данными, указанными клиентом.' },
            { p: 'Настоящие условия регулируются законодательством Грузии. Споры решаются путём переговоров, а при недостижении согласия — в суде Грузии.' },
            { p: 'Ресторан вправе изменять эти условия. Новая редакция вступает в силу с момента публикации на сайте и не распространяется на уже оформленные заказы.' },
          ],
        },
      ],
    },
  },

  // ---------------------------------------------------------------- PRIVACY
  privacy: {
    ka: {
      title: 'კონფიდენციალურობის პოლიტიკა',
      description: 'როგორ აგროვებს, იყენებს და იცავს Royal Salmon მომხმარებლების პერსონალურ მონაცემებს.',
      sections: [
        {
          title: '1. ზოგადი დებულებები',
          blocks: [
            { p: 'ეს პოლიტიკა განმარტავს, როგორ ამუშავებს **Royal Salmon** (ბათუმი, საქართველო) ვებგვერდისა და Telegram-ბოტის მომხმარებლების პერსონალურ მონაცემებს. მონაცემები მუშავდება საქართველოს კანონის „პერსონალურ მონაცემთა დაცვის შესახებ“ შესაბამისად. მონაცემთა დამმუშავებელია **ი/მ ანნა მალინსკაია** (საიდენტიფიკაციო კოდი 345865922).' },
          ],
        },
        {
          title: '2. რა მონაცემებს ვაგროვებთ',
          blocks: [
            { ul: [
              '**სახელი და ტელეფონის ნომერი** — შეკვეთის დადასტურებისა და თქვენთან კავშირისთვის;',
              '**მიტანის მისამართი** და კომენტარები კურიერისთვის (მიტანის შემთხვევაში);',
              '**შეკვეთის შემადგენლობა**, თანხა, გადახდის მეთოდი და სტატუსი;',
              '**Telegram-ის იდენტიფიკატორი** — თუ ნომერს ადასტურებთ ან შეკვეთას აკეთებთ Telegram-ით.',
            ] },
            { p: 'ჩვენ **არ ვაგროვებთ და არ ვინახავთ** საბანკო ბარათის მონაცემებს (ნომერი, მოქმედების ვადა, CVV/CVC).' },
          ],
        },
        {
          title: '3. მონაცემების გამოყენების მიზნები',
          blocks: [
            { ul: [
              'შეკვეთის მიღება, მომზადება, მიტანა ან გატანისთვის გადაცემა;',
              'ტელეფონის ნომრის დადასტურება და ყალბი შეკვეთების თავიდან აცილება;',
              'შეკვეთის სტატუსის შესახებ შეტყობინება SMS-ით ან Telegram-ით;',
              'გადახდების დამუშავება, თანხის დაბრუნება და პრეტენზიების განხილვა;',
              'კანონით დადგენილი ბუღალტრული და საგადასახადო ვალდებულებების შესრულება.',
            ] },
          ],
        },
        {
          title: '4. ბარათით გადახდის უსაფრთხოება',
          blocks: [
            { p: 'Visa და Mastercard ბარათებით ონლაინ გადახდა მუშავდება საგადახდო სისტემა **Flitt**-ის მიერ, რომელიც შეესაბამება **PCI DSS** სტანდარტს. ბარათის მონაცემები შეიყვანება უშუალოდ Flitt-ის დაცულ გვერდზე, გადაიცემა დაშიფრული (TLS) არხით და დასტურდება 3-D Secure-ით. Royal Salmon იღებს მხოლოდ ინფორმაციას გადახდის შედეგის შესახებ.' },
          ],
        },
        {
          title: '5. მონაცემების გადაცემა მესამე პირებისთვის',
          blocks: [
            { p: 'ჩვენ არ ვყიდით და არ ვაქირავებთ თქვენს მონაცემებს. მონაცემები გადაეცემა მხოლოდ იმ მომწოდებლებს, რომლებიც აუცილებელია სერვისის გასაწევად:' },
            { ul: [
              '**Flitt** — ბარათით გადახდის დამუშავება და თანხის დაბრუნება;',
              '**SMS-მომსახურების მომწოდებელი** და **Telegram** — დადასტურების კოდისა და შეტყობინებების გაგზავნა;',
              '**ღრუბლოვანი ჰოსტინგი და მონაცემთა ბაზა** — ვებგვერდის მუშაობა და შეკვეთების შენახვა;',
              '**რესტორნის სალარო (POS) სისტემა და კურიერი (მათ შორის Yandex Taxi)** — შეკვეთის მომზადება და მიტანა.',
            ] },
            { p: 'მონაცემები შეიძლება გადაეცეს სახელმწიფო ორგანოებს მხოლოდ კანონით გათვალისწინებულ შემთხვევებში.' },
          ],
        },
        {
          title: '6. შენახვის ვადა',
          blocks: [
            { p: 'შეკვეთების მონაცემებს ვინახავთ იმდენ ხანს, რამდენიც საჭიროა მომსახურების გასაწევად და კანონით დადგენილი ბუღალტრული ვალდებულებების შესასრულებლად. დადასტურების კოდები მოქმედებს შეზღუდული დროით და ინახება მხოლოდ შემოწმებისთვის.' },
          ],
        },
        {
          title: '7. თქვენი უფლებები',
          blocks: [
            { p: 'თქვენ გაქვთ უფლება მოითხოვოთ ინფორმაცია თქვენი მონაცემების დამუშავების შესახებ, მათი გასწორება ან წაშლა, დამუშავების შეზღუდვა და თანხმობის გამოხმობა. მოთხოვნის გასაგზავნად დაგვიკავშირდით ქვემოთ მითითებულ კონტაქტებზე — ვუპასუხებთ კანონით დადგენილ ვადაში.' },
          ],
        },
        {
          title: '8. Cookie და ლოკალური მეხსიერება',
          blocks: [
            { p: 'ვებგვერდი იყენებს ბრაუზერის ლოკალურ მეხსიერებას (localStorage) და ტექნიკურ cookie-ებს მხოლოდ კალათის, ინტერფეისის ენის, საკონტაქტო მონაცემებისა და ამ მოწყობილობაზე შეკვეთების ისტორიის შესანახად. ჩვენ არ ვიყენებთ სარეკლამო cookie-ებს.' },
          ],
        },
        {
          title: '9. პოლიტიკის ცვლილება',
          blocks: [
            { p: 'ჩვენ შეიძლება განვაახლოთ ეს პოლიტიკა. ახალი რედაქცია ქვეყნდება ამ გვერდზე, ძალაში შესვლის თარიღის მითითებით.' },
          ],
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      description: 'How Royal Salmon collects, uses and protects customers’ personal data.',
      sections: [
        {
          title: '1. General',
          blocks: [
            { p: 'This policy explains how **Royal Salmon** (Batumi, Georgia) processes the personal data of users of its website and Telegram bot. Data is processed in accordance with the Law of Georgia on Personal Data Protection. The data controller is **Individual Entrepreneur Anna Malinskaia** (ID code 345865922).' },
          ],
        },
        {
          title: '2. Data we collect',
          blocks: [
            { ul: [
              '**Name and phone number** — to confirm the order and contact you;',
              '**Delivery address** and comments for the courier (for delivery orders);',
              '**Order contents**, amount, payment method and status;',
              '**Telegram ID** — if you verify your number or order through Telegram.',
            ] },
            { p: 'We **do not collect or store** bank card details (number, expiry date, CVV/CVC).' },
          ],
        },
        {
          title: '3. Why we use it',
          blocks: [
            { ul: [
              'to accept, prepare, deliver or hand over your order;',
              'to verify your phone number and prevent fake orders;',
              'to notify you of the order status by SMS or Telegram;',
              'to process payments and refunds and handle complaints;',
              'to meet accounting and tax obligations required by law.',
            ] },
          ],
        },
        {
          title: '4. Card payment security',
          blocks: [
            { p: 'Online Visa and Mastercard payments are processed by the **Flitt** payment system, which complies with **PCI DSS**. Card details are entered directly on Flitt’s secure page, sent over an encrypted (TLS) connection and confirmed with 3-D Secure. Royal Salmon receives only the payment result.' },
          ],
        },
        {
          title: '5. Sharing with third parties',
          blocks: [
            { p: 'We do not sell or rent your data. It is shared only with providers needed to deliver the service:' },
            { ul: [
              '**Flitt** — card payment processing and refunds;',
              '**SMS provider** and **Telegram** — sending verification codes and notifications;',
              '**Cloud hosting and database** — running the website and storing orders;',
              '**The restaurant’s POS system and couriers (including Yandex Taxi)** — preparing and delivering the order.',
            ] },
            { p: 'Data may be disclosed to public authorities only where required by law.' },
          ],
        },
        {
          title: '6. Retention',
          blocks: [
            { p: 'We keep order data for as long as needed to provide the service and to meet accounting obligations required by law. Verification codes are valid for a limited time and are kept only to check them.' },
          ],
        },
        {
          title: '7. Your rights',
          blocks: [
            { p: 'You may request information about how your data is processed, ask for it to be corrected or deleted, restrict its processing and withdraw your consent. Contact us using the details below — we will reply within the time required by law.' },
          ],
        },
        {
          title: '8. Cookies and local storage',
          blocks: [
            { p: 'The website uses browser local storage (localStorage) and technical cookies only to keep your cart, interface language, contact details and order history on this device. We do not use advertising cookies.' },
          ],
        },
        {
          title: '9. Changes',
          blocks: [
            { p: 'We may update this policy. The new version is published on this page with its effective date.' },
          ],
        },
      ],
    },
    ru: {
      title: 'Политика конфиденциальности',
      description: 'Как Royal Salmon собирает, использует и защищает персональные данные клиентов.',
      sections: [
        {
          title: '1. Общие положения',
          blocks: [
            { p: 'Настоящая политика объясняет, как **Royal Salmon** (Батуми, Грузия) обрабатывает персональные данные пользователей сайта и Telegram-бота. Данные обрабатываются в соответствии с Законом Грузии «О защите персональных данных». Оператор данных — **ИП Анна Малинская** (идентификационный код 345865922).' },
          ],
        },
        {
          title: '2. Какие данные мы собираем',
          blocks: [
            { ul: [
              '**Имя и номер телефона** — для подтверждения заказа и связи с вами;',
              '**Адрес доставки** и комментарии для курьера (при доставке);',
              '**Состав заказа**, сумма, способ и статус оплаты;',
              '**Идентификатор Telegram** — если вы подтверждаете номер или заказываете через Telegram.',
            ] },
            { p: 'Мы **не собираем и не храним** данные банковских карт (номер, срок действия, CVV/CVC).' },
          ],
        },
        {
          title: '3. Цели использования',
          blocks: [
            { ul: [
              'приём, приготовление, доставка или выдача заказа;',
              'подтверждение номера телефона и защита от ложных заказов;',
              'уведомления о статусе заказа по SMS или в Telegram;',
              'обработка платежей и возвратов, рассмотрение претензий;',
              'выполнение бухгалтерских и налоговых обязанностей, установленных законом.',
            ] },
          ],
        },
        {
          title: '4. Безопасность оплаты картой',
          blocks: [
            { p: 'Онлайн-оплата картами Visa и Mastercard обрабатывается платёжной системой **Flitt**, соответствующей стандарту **PCI DSS**. Данные карты вводятся прямо на защищённой странице Flitt, передаются по зашифрованному каналу (TLS) и подтверждаются 3-D Secure. Royal Salmon получает только результат оплаты.' },
          ],
        },
        {
          title: '5. Передача данных третьим лицам',
          blocks: [
            { p: 'Мы не продаём и не сдаём в аренду ваши данные. Они передаются только поставщикам, без которых невозможно оказать услугу:' },
            { ul: [
              '**Flitt** — обработка оплаты картой и возвратов;',
              '**SMS-провайдер** и **Telegram** — отправка кодов подтверждения и уведомлений;',
              '**Облачный хостинг и база данных** — работа сайта и хранение заказов;',
              '**Кассовая (POS) система ресторана и курьеры (включая Яндекс Такси)** — приготовление и доставка заказа.',
            ] },
            { p: 'Данные могут быть переданы государственным органам только в случаях, предусмотренных законом.' },
          ],
        },
        {
          title: '6. Срок хранения',
          blocks: [
            { p: 'Данные заказов хранятся столько, сколько нужно для оказания услуги и выполнения бухгалтерских обязанностей по закону. Коды подтверждения действуют ограниченное время и хранятся только для проверки.' },
          ],
        },
        {
          title: '7. Ваши права',
          blocks: [
            { p: 'Вы вправе запросить информацию об обработке ваших данных, потребовать их исправления или удаления, ограничить обработку и отозвать согласие. Свяжитесь с нами по контактам ниже — мы ответим в срок, установленный законом.' },
          ],
        },
        {
          title: '8. Cookie и локальное хранилище',
          blocks: [
            { p: 'Сайт использует локальное хранилище браузера (localStorage) и технические cookie только для сохранения корзины, языка интерфейса, контактных данных и истории заказов на этом устройстве. Рекламные cookie мы не используем.' },
          ],
        },
        {
          title: '9. Изменения политики',
          blocks: [
            { p: 'Мы можем обновлять эту политику. Новая редакция публикуется на этой странице с указанием даты вступления в силу.' },
          ],
        },
      ],
    },
  },

  // ---------------------------------------------------------------- REFUND
  refund: {
    ka: {
      title: 'გაუქმებისა და თანხის დაბრუნების პოლიტიკა',
      description: 'Royal Salmon-ის შეკვეთის გაუქმებისა და ბარათზე თანხის დაბრუნების წესები და ვადები.',
      sections: [
        {
          title: '1. შეკვეთის გაუქმება',
          blocks: [
            { ul: [
              '**მომზადების დაწყებამდე** შეკვეთის გაუქმება შესაძლებელია უფასოდ — დაგვირეკეთ ან მოგვწერეთ Telegram-ში. გადახდილი თანხა სრულად დაგიბრუნდებათ.',
              '**მომზადების დაწყების შემდეგ** შეკვეთის გაუქმება შეუძლებელია, რადგან კერძები მზადდება ინდივიდუალურად და მალფუჭებადია. გამონაკლისია რესტორნის ბრალით გამოწვეული შემთხვევები (იხ. პუნქტი 2).',
              'თუ რესტორანი ვერ შეასრულებს შეკვეთას (მაგ., პროდუქტის არარსებობა, მიტანის შეუძლებლობა), შეკვეთა უქმდება და თანხა სრულად ბრუნდება.',
            ] },
          ],
        },
        {
          title: '2. ხარისხთან დაკავშირებული პრეტენზიები',
          blocks: [
            { p: 'საკვები პროდუქტი, რომელიც სათანადო ხარისხისაა, დაბრუნებას არ ექვემდებარება. თუ მიიღეთ:' },
            { ul: [
              'არასწორი ან არასრული შეკვეთა;',
              'დაზიანებული შეფუთვის ან არასათანადო ხარისხის კერძი,',
            ] },
            { p: 'დაგვიკავშირდით **შეკვეთის მიღებიდან 2 საათის განმავლობაში** და გამოგვიგზავნეთ ფოტო. დადასტურების შემთხვევაში უფასოდ შევცვლით კერძს ან დაგიბრუნებთ მისი ღირებულების შესაბამის თანხას.' },
          ],
        },
        {
          title: '3. თანხის დაბრუნების წესი და ვადები',
          blocks: [
            { ul: [
              '**ონლაინ ბარათით გადახდა:** თანხა ბრუნდება მხოლოდ იმავე ბარათზე, რომლითაც განხორციელდა გადახდა, Flitt-ის მეშვეობით. დაბრუნებას ვიწყებთ მოთხოვნის დადასტურებიდან 1–2 სამუშაო დღეში; თანხის ანგარიშზე ასახვა, ბანკის მიხედვით, საჭიროებს **3–10 სამუშაო დღეს**.',
              '**ნაღდი ფულით გადახდა:** თანხა ბრუნდება ნაღდი ფულით რესტორანში ან, შეთანხმებით, საბანკო გადარიცხვით.',
              'თუ გადახდა ჩამოიჭრა, მაგრამ შეკვეთა არ შეიქმნა, ან თანხა ორჯერ ჩამოიჭრა, დაგვიკავშირდით — ზედმეტად გადახდილ თანხას სრულად დაგიბრუნებთ.',
              'დაბრუნება ხდება ლარში (GEL), გადახდილი თანხის ფარგლებში, დამატებითი საკომისიოს გარეშე.',
            ] },
          ],
        },
        {
          title: '4. როგორ მოვითხოვოთ თანხის დაბრუნება',
          blocks: [
            { p: 'დაგვიკავშირდით ტელეფონით, ელ. ფოსტით ან Telegram-ით და მიუთითეთ შეკვეთის ნომერი, შეკვეთისას გამოყენებული ტელეფონის ნომერი და მიზეზი. ჩვენ განვიხილავთ მოთხოვნას და გიპასუხებთ 1 სამუშაო დღის განმავლობაში.' },
          ],
        },
      ],
    },
    en: {
      title: 'Cancellation & Refund Policy',
      description: 'Rules and timelines for cancelling Royal Salmon orders and refunding card payments.',
      sections: [
        {
          title: '1. Cancelling an order',
          blocks: [
            { ul: [
              '**Before preparation starts** you can cancel free of charge — call us or message us on Telegram. Any amount paid is refunded in full.',
              '**After preparation has started** the order cannot be cancelled, because dishes are made individually and are perishable. Exceptions are cases caused by the Restaurant (see section 2).',
              'If the Restaurant cannot fulfil the order (e.g. an item is unavailable or delivery is impossible), the order is cancelled and refunded in full.',
            ] },
          ],
        },
        {
          title: '2. Quality complaints',
          blocks: [
            { p: 'Food of proper quality cannot be returned. If you received:' },
            { ul: [
              'a wrong or incomplete order;',
              'a dish with damaged packaging or of improper quality,',
            ] },
            { p: 'contact us **within 2 hours of receiving the order** and send a photo. Once confirmed, we will replace the dish free of charge or refund its price.' },
          ],
        },
        {
          title: '3. How and when refunds are made',
          blocks: [
            { ul: [
              '**Online card payment:** refunds are made only to the card used for payment, through Flitt. We start the refund within 1–2 business days of approving the request; depending on your bank, it takes **3–10 business days** to appear on your account.',
              '**Cash payment:** refunded in cash at the Restaurant or, by agreement, by bank transfer.',
              'If you were charged but no order was created, or you were charged twice, contact us and we will refund the extra amount in full.',
              'Refunds are made in GEL, up to the amount paid, with no extra fees.',
            ] },
          ],
        },
        {
          title: '4. How to request a refund',
          blocks: [
            { p: 'Contact us by phone, email or Telegram with the order number, the phone number used for the order and the reason. We will review your request and reply within 1 business day.' },
          ],
        },
      ],
    },
    ru: {
      title: 'Политика отмены и возврата средств',
      description: 'Правила и сроки отмены заказов Royal Salmon и возврата оплаты на карту.',
      sections: [
        {
          title: '1. Отмена заказа',
          blocks: [
            { ul: [
              '**До начала приготовления** заказ можно отменить бесплатно — позвоните или напишите нам в Telegram. Оплаченная сумма возвращается полностью.',
              '**После начала приготовления** отмена невозможна, так как блюда готовятся индивидуально и являются скоропортящимися. Исключение — случаи по вине Ресторана (см. пункт 2).',
              'Если Ресторан не может выполнить заказ (например, нет продукта или доставка невозможна), заказ отменяется, а сумма возвращается полностью.',
            ] },
          ],
        },
        {
          title: '2. Претензии к качеству',
          blocks: [
            { p: 'Продукты питания надлежащего качества возврату не подлежат. Если вы получили:' },
            { ul: [
              'неверный или неполный заказ;',
              'блюдо с повреждённой упаковкой или ненадлежащего качества,',
            ] },
            { p: 'свяжитесь с нами **в течение 2 часов после получения заказа** и пришлите фото. После подтверждения мы бесплатно заменим блюдо или вернём его стоимость.' },
          ],
        },
        {
          title: '3. Порядок и сроки возврата',
          blocks: [
            { ul: [
              '**Онлайн-оплата картой:** средства возвращаются только на ту карту, с которой была оплата, через Flitt. Мы оформляем возврат в течение 1–2 рабочих дней после одобрения запроса; зачисление на счёт, в зависимости от банка, занимает **3–10 рабочих дней**.',
              '**Оплата наличными:** возврат наличными в Ресторане или, по договорённости, банковским переводом.',
              'Если деньги списаны, а заказ не создан, или оплата списана дважды, свяжитесь с нами — лишняя сумма будет возвращена полностью.',
              'Возврат производится в GEL, в пределах оплаченной суммы, без дополнительных комиссий.',
            ] },
          ],
        },
        {
          title: '4. Как запросить возврат',
          blocks: [
            { p: 'Свяжитесь с нами по телефону, эл. почте или в Telegram и укажите номер заказа, телефон, использованный при заказе, и причину. Мы рассмотрим запрос и ответим в течение 1 рабочего дня.' },
          ],
        },
      ],
    },
  },
};
