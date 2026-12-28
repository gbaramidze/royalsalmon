import { Language } from '@/types';
import { DELIVERY_FEE } from '@/lib/promos';

/** "Frequently asked questions" in the side menu */
export const FAQ: Array<{ icon: string; q: Record<Language, string>; a: Record<Language, string> }> = [
  {
    icon: '❗',
    q: {
      ru: 'Важная информация: косточки в рыбе',
      ka: 'მნიშვნელოვანი ინფორმაცია: ფხები თევზში',
      en: 'Important: fish bones',
    },
    a: {
      ru: 'Мы готовим из свежей охлаждённой рыбы и тщательно проверяем филе вручную. Однако в редких случаях в блюдах могут встречаться мелкие косточки. Пожалуйста, будьте внимательны!',
      ka: 'ჩვენ ვამზადებთ ახალი, გაციებული თევზისგან და ფილეს ყურადღებით ვამოწმებთ ხელით. თუმცა იშვიათ შემთხვევებში კერძში შეიძლება შეგხვდეთ წვრილი ფხები. გთხოვთ, იყოთ ყურადღებით!',
      en: 'We cook with fresh chilled fish and carefully check every fillet by hand. In rare cases, however, small bones may still be found in the dishes. Please be careful!',
    },
  },
  {
    icon: '🍣',
    q: {
      ru: 'Почему роллы разваливаются в соевом соусе?',
      ka: 'რატომ იშლება როლი სოიოს სოუსში?',
      en: 'Why do rolls fall apart in soy sauce?',
    },
    a: {
      ru: 'Мы варим рис по классической технологии — он должен быть нежным и воздушным, а не плотно спрессованным. Если опустить такой ролл в соевый соус целиком, рис мгновенно впитает слишком много жидкости и потеряет форму.\nНаш совет: окунайте ролл в соус только рыбной стороной (на 1–2 секунды) — так он сохранит форму, а соус не перебьёт вкус начинки.',
      ka: 'ბრინჯს კლასიკური ტექნოლოგიით ვხარშავთ — ის ნაზი და ჰაეროვანი უნდა იყოს და არა მჭიდროდ დაწნეხილი. თუ ასეთ როლს სოიოს სოუსში მთლიანად ჩადებთ, ბრინჯი მყისიერად შეიწოვს ზედმეტ სითხეს და ფორმას დაკარგავს.\nჩვენი რჩევა: როლი სოუსში მხოლოდ თევზის მხრიდან ჩააწეთ (1–2 წამით) — ასე ის ფორმას შეინარჩუნებს და სოუსი შიგთავსის გემოს არ გადაფარავს.',
      en: 'We cook rice the classic way: it should be tender and airy, not tightly pressed. If you dip the whole roll in soy sauce, the rice instantly soaks up too much liquid and loses its shape.\nOur tip: dip the roll fish side down, for just 1–2 seconds. It will keep its shape and the sauce won’t overpower the filling.',
    },
  },
  {
    icon: '🌡️',
    q: {
      ru: 'Почему роллы не горячие?',
      ka: 'რატომ არ არის როლები ცხელი?',
      en: 'Why aren’t the rolls hot?',
    },
    a: {
      ru: 'По технологии приготовления запечённые и жареные роллы должны быть не обжигающими, а комфортно тёплыми. Внутри находятся свежие и нежные ингредиенты (рыба, сливочный сыр, овощи), которые при сильном нагреве теряют свой вкус и текстуру. Мы запекаем или обжариваем только верхний слой (шапочку) и сразу упаковываем роллы в контейнер, чтобы они доехали к вам оптимальной температуры.',
      ka: 'მომზადების ტექნოლოგიის მიხედვით, გამომცხვარი და შემწვარი როლები უნდა იყოს სასიამოვნოდ თბილი და არა ცხელი. შიგნით არის ახალი და ნაზი ინგრედიენტები (თევზი, ნაღების ყველი, ბოსტნეული), რომლებიც ძლიერი გაცხელებისას გემოსა და ტექსტურას კარგავს. ვაცხობთ ან ვწვავთ მხოლოდ ზედა ფენას და როლებს მაშინვე ვათავსებთ კონტეინერში, რომ თქვენამდე ოპტიმალური ტემპერატურით მოვიდეს.',
      en: 'Baked and fried rolls are meant to be comfortably warm, not piping hot. Inside are fresh, delicate ingredients (fish, cream cheese, vegetables) that lose their flavour and texture when heated too much. We bake or fry only the top layer and pack the rolls straight away, so they reach you at the right temperature.',
    },
  },
  {
    icon: '🥑',
    q: {
      ru: 'Почему авокадо в роллах тёмного цвета?',
      ka: 'რატომ არის ავოკადო როლებში მუქი ფერის?',
      en: 'Why is the avocado in the rolls dark?',
    },
    a: {
      ru: 'У спелого авокадо мякоть ближе к кожуре сама по себе имеет более насыщенный, тёмно-зелёный или коричневатый оттенок, а при контакте с воздухом она ещё и слегка окисляется. Мы нарезаем авокадо строго под ваш заказ, поэтому лёгкое потемнение — это лишь признак натурального и спелого плода, а не несвежести.',
      ka: 'მწიფე ავოკადოს რბილობს კანთან ახლოს ბუნებრივად აქვს უფრო მუქი მწვანე ან მოყავისფრო ელფერი, ჰაერთან შეხებისას კი ოდნავ იჟანგება. ავოკადოს მხოლოდ თქვენი შეკვეთისთვის ვჭრით, ამიტომ მსუბუქი გამუქება ნატურალური და მწიფე ნაყოფის ნიშანია და არა სიძველის.',
      en: 'The flesh of a ripe avocado is naturally a deeper dark green or brownish shade near the skin, and it also oxidises slightly on contact with air. We cut avocado only for your order, so slight darkening is a sign of a natural, ripe fruit, not of poor freshness.',
    },
  },
  {
    icon: '⚖️',
    q: {
      ru: 'Мне кажется, что мои роллы меньше, чем должны быть',
      ka: 'მგონია, რომ ჩემი როლები უფრო პატარაა, ვიდრე უნდა იყოს',
      en: 'My rolls seem smaller than they should be',
    },
    a: {
      ru: 'Наши повара — профессионалы своего дела, они готовят строго по стандартам компании. При этом каждый ролл скручивается и нарезается вручную из свежих натуральных продуктов, поэтому допускается небольшая естественная разница в весе (буквально плюс-минус несколько граммов). Это особенность ручной работы, а не экономия на ингредиентах — мы всегда следим, чтобы порция оставалась честной и вкусной.',
      ka: 'ჩვენი მზარეულები თავიანთი საქმის პროფესიონალები არიან და კომპანიის სტანდარტების მკაცრი დაცვით ამზადებენ. ამასთან, თითოეული როლი ხელით იხვევა და იჭრება ახალი ნატურალური პროდუქტებისგან, ამიტომ დასაშვებია წონის მცირე ბუნებრივი სხვაობა (სულ რამდენიმე გრამი). ეს ხელით მუშაობის თავისებურებაა და არა ინგრედიენტების დაზოგვა — ყოველთვის ვზრუნავთ, რომ პორცია სამართლიანი და გემრიელი იყოს.',
      en: 'Our chefs are professionals and cook strictly to our standards. Each roll is rolled and cut by hand from fresh natural products, so a small natural difference in weight is possible (just a few grams either way). That is the nature of handmade food, not saving on ingredients: we always make sure the portion stays fair and tasty.',
    },
  },
  {
    icon: '🥢',
    q: {
      ru: 'Входят ли палочки и соусы в состав сетов?',
      ka: 'შედის თუ არა ჩხირები და სოუსები სეტებში?',
      en: 'Are chopsticks and sauces included in sets?',
    },
    a: {
      ru: 'Соевый соус, имбирь, васаби и учебные палочки покупаются отдельно: в разделе меню «Соусы и добавки» или в корзине.',
      ka: 'სოიოს სოუსი, კოჭა, ვასაბი და სასწავლო ჩხირები ცალკე იყიდება: მენიუს განყოფილებაში „სოუსები და დანამატები“ ან კალათაში.',
      en: 'Soy sauce, ginger, wasabi and training chopsticks are sold separately: in the “Sauces & extras” menu section or in the cart.',
    },
  },
  {
    icon: '💳',
    q: {
      ru: 'Какие способы оплаты доступны?',
      ka: 'გადახდის რა მეთოდებია ხელმისაწვდომი?',
      en: 'How can I pay?',
    },
    a: {
      ru: 'Доставка — только онлайн картой Visa или Mastercard: заказ и доставка оплачиваются сразу. Самовывоз — картой онлайн либо наличными или картой при получении.',
      ka: 'მიტანა — მხოლოდ ონლაინ, Visa ან Mastercard ბარათით: შეკვეთისა და მიტანის საფასური ერთად, წინასწარ იხდება. გატანა — ონლაინ ბარათით, ან ადგილზე ნაღდი ფულით ან ბარათით.',
      en: 'Delivery: online by Visa or Mastercard only, with the order and delivery paid together upfront. Pickup: online by card, or in cash or by card when you collect.',
    },
  },
  {
    icon: '🚕',
    q: {
      ru: 'Кто привезёт мой заказ?',
      ka: 'ვინ მოიტანს ჩემს შეკვეთას?',
      en: 'Who brings my order?',
    },
    a: {
      ru: `Заказ привезёт Яндекс Такси, а не курьер ресторана. Доставка по Батуми стоит ${DELIVERY_FEE} GEL, она оплачивается онлайн вместе с заказом.`,
      ka: `შეკვეთას მოიტანს Yandex Taxi და არა რესტორნის კურიერი. მიტანა ბათუმში ღირს ${DELIVERY_FEE} GEL და ონლაინ, შეკვეთასთან ერთად იხდება.`,
      en: `Yandex Taxi brings your order, not a restaurant courier. Delivery across Batumi costs ${DELIVERY_FEE} GEL and is paid online together with the order.`,
    },
  },
  {
    icon: '🐟',
    q: {
      ru: 'Откуда поставляется рыба?',
      ka: 'საიდან შემოდის თევზი?',
      en: 'Where does your fish come from?',
    },
    a: {
      ru: 'Мы используем исключительно свежий охлаждённый норвежский лосось высшей категории качества.',
      ka: 'ვიყენებთ მხოლოდ უმაღლესი ხარისხის ახალ, გაციებულ ნორვეგიულ ორაგულს.',
      en: 'We use only fresh chilled Norwegian salmon of the highest quality grade.',
    },
  },
];
