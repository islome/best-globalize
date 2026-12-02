/**
 * Best Globalize — Namangan filiali
 * Single source of truth for site content.
 * Content is taken from namglobalhr.uz and lightly edited.
 */

export const site = {
  name: "Best Globalize",
  branch: "Namangan filiali",
  legalName: "Best Globalize XBA",
  tagline: "Xalqaro mehnat bozorida ishonchli hamkoringiz",
  url: "https://namglobalize.uz",
  description:
    "Best Globalize Namangan filiali — chet elda qonuniy ish topish, hujjatlar tayyorlash, viza va ishga joylashishda professional yordam.",
  phones: [{ label: "+998 97 520 57 77", href: "tel:+998975205777" }],
  email: "akrommannonov@gmail.com",
  address: "Namangan sh., Boburshox ko‘chasi, 94-uy",
  landmark: "Lola-Chorsu yo‘lida, eski “Tamanno” oshxonasi yonida",
  mapUrl: "https://maps.app.goo.gl/KVC3U6Umex9GwDYKA",
  mapEmbed:
    "https://maps.google.com/maps?q=Namangan%2C%20Boburshox%20ko%27chasi%2094&z=16&output=embed",
  hours: { days: "Dushanba – Shanba", time: "09:00 – 18:00", closed: "Yakshanba — dam olish" },
  socials: {
    telegram: "https://t.me/migrationuz",
    /** "Bepul konsultatsiya" button in the header. Empty → the button shows but goes nowhere (link TBD). */
    telegramConsult: "" as string,
    whatsapp: "https://wa.me/998972307500",
    instagram: "https://www.instagram.com/globalagency_hr",
  },
} as const;

export const nav = [
  { href: "/countries", label: "Davlatlar" },
  { href: "/services", label: "Xizmatlar" },
  { href: "/guide", label: "Qo‘llanma" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Bog‘lanish" },
] as const;

export const stats = [
  { value: 1000, suffix: "+", label: "Muvaffaqiyatli mijozlar" },
  { value: 10, suffix: "+", label: "Hamkor davlatlar" },
  { value: 95, suffix: "%", label: "Viza olish darajasi" },
  { value: 5, suffix: "+", label: "Yillik tajriba" },
] as const;

export const steps = [
  {
    n: "01",
    title: "Konsultatsiya",
    text: "Bepul maslahat va to‘liq ma’lumot olish.",
    duration: "1 kun",
    detail:
      "Mutaxassisimiz sizning ma’lumotingiz, tajribangiz va maqsadingizni o‘rganib, eng mos davlat va vakansiyani tavsiya qiladi.",
  },
  {
    n: "02",
    title: "Hujjat tayyorlash",
    text: "Barcha kerakli hujjatlarni tayyorlash.",
    duration: "5–14 kun",
    detail:
      "Pasport, diplom, tibbiy ma’lumotnoma, notarial tarjimalar — barchasini to‘g‘ri va tez tayyorlashda yordam beramiz.",
  },
  {
    n: "03",
    title: "Viza arizasi",
    text: "Viza uchun ariza topshirish va kuzatish.",
    duration: "7–30 kun",
    detail:
      "Arizani topshiramiz, elchixona bilan yozishmalarni kuzatamiz va har bir bosqich haqida sizni xabardor qilamiz.",
  },
  {
    n: "04",
    title: "Ish shartnomasi",
    text: "Ish beruvchi bilan rasmiy shartnoma.",
    duration: "3–10 kun",
    detail:
      "Ish beruvchi bilan shartnomani birga tekshiramiz: maosh, ish vaqti, turar joy va sug‘urta shartlari aniq yozilgan bo‘lishi shart.",
  },
  {
    n: "05",
    title: "Jo‘nab ketish",
    text: "Yo‘lga tayyorgarlik va qo‘llab-quvvatlash.",
    duration: "1–3 kun",
    detail:
      "Chipta, kutib olish va birinchi kunlar bo‘yicha yo‘riqnoma beramiz — yangi davlatga ishonch bilan uchasiz.",
  },
  {
    n: "06",
    title: "Joylashish va monitoring",
    text: "Ishga joylashgandan keyin ham yoningizdamiz.",
    duration: "Doimiy",
    detail:
      "Ishga joylashganingizdan keyin ham aloqada bo‘lamiz. Muammo yuzaga kelsa — 24/7 yordam beramiz.",
  },
] as const;

export type ServiceIcon =
  | "consult"
  | "docs"
  | "translate"
  | "language"
  | "employers"
  | "monitoring";

export const services: {
  icon: ServiceIcon;
  badge: string;
  title: string;
  text: string;
  points: string[];
}[] = [
  {
    icon: "consult",
    badge: "Bepul",
    title: "Shaxsiy konsultatsiya",
    text: "Mutaxassislarimiz bilan individual maslahat va yo‘l-yo‘riq. Sizning vaziyatingizga mos eng to‘g‘ri yo‘nalishni tanlaymiz.",
    points: ["Davlat va vakansiya tanlash", "Xarajatlar rejasi", "Talablar tahlili"],
  },
  {
    icon: "docs",
    badge: "Tez xizmat",
    title: "Hujjat tayyorlash",
    text: "Barcha rasmiy hujjatlarni to‘g‘ri va tez tayyorlash. Viza, mehnat shartnomasi, apostil va boshqa hujjatlar.",
    points: ["Viza anketasi", "Apostil va legalizatsiya", "Shartnoma tekshiruvi"],
  },
  {
    icon: "translate",
    badge: "20+ til",
    title: "Tarjima xizmati",
    text: "Notarial tasdiqlangan professional tarjimalar. 20+ tilda hujjat tarjimasi, rasmiy muhr va imzo bilan.",
    points: ["Notarial tasdiq", "Diplom va guvohnomalar", "Tezkor muddatlar"],
  },
  {
    icon: "language",
    badge: "Online & Offline",
    title: "Til kurslari",
    text: "Chet tillarini o‘rganish uchun professional kurslar. Ingliz, nemis, polyak, chex va boshqa tillar.",
    points: ["Ingliz, nemis, polyak, chex", "Suhbatga tayyorgarlik", "Moslashuvchan jadval"],
  },
  {
    icon: "employers",
    badge: "100+ kompaniya",
    title: "Ish beruvchilar bilan aloqa",
    text: "Xorijdagi 100+ ishonchli kompaniyalar bilan to‘g‘ridan-to‘g‘ri aloqa. Siz uchun eng mos ish o‘rnini topamiz.",
    points: ["Tekshirilgan ish beruvchilar", "Rasmiy vakansiyalar", "Suhbatlarni tashkil etish"],
  },
  {
    icon: "monitoring",
    badge: "24/7",
    title: "To‘liq monitoring",
    text: "Ishga joylashganingizdan keyin doimiy qo‘llab-quvvatlash. Muammolar yuzaga kelganda biz doim yoningizdamiz.",
    points: ["Doimiy aloqa", "Huquqiy maslahat", "Favqulodda yordam"],
  },
];

export type Region = "Yevropa" | "Osiyo" | "Yaqin Sharq" | "MDH";

export type Country = {
  slug: string;
  name: string;
  flag: string;
  code: string;
  region: Region;
  jobs: string[];
  salary: string | null;
  visa: string | null;
  popular?: boolean;
  summary: string;
  /** true when salary / visa data comes from the official guide table */
  verified: boolean;
};

export const countries: Country[] = [
  {
    slug: "germaniya",
    name: "Germaniya",
    flag: "🇩🇪",
    code: "DE",
    region: "Yevropa",
    jobs: ["Muhandis", "Hamshira", "IT mutaxassis"],
    salary: "€2,000",
    visa: "4–8 hafta",
    popular: true,
    summary:
      "Yevropaning eng kuchli iqtisodiyoti. Malakali mutaxassislar — muhandislar, hamshiralar va IT xodimlariga yuqori talab.",
    verified: true,
  },
  {
    slug: "polsha",
    name: "Polsha",
    flag: "🇵🇱",
    code: "PL",
    region: "Yevropa",
    jobs: ["Ishlab chiqarish", "Qurilish", "Logistika"],
    salary: "€1,200",
    visa: "2–4 hafta",
    popular: true,
    summary:
      "Tez rasmiylashtiriladigan viza va ishlab chiqarish, qurilish hamda logistika sohalarida keng imkoniyatlar.",
    verified: true,
  },
  {
    slug: "chexiya",
    name: "Chexiya",
    flag: "🇨🇿",
    code: "CZ",
    region: "Yevropa",
    jobs: ["Fabrika", "Ombor", "Restoran"],
    salary: "€1,100",
    visa: "3–6 hafta",
    popular: true,
    summary:
      "Markaziy Yevropadagi barqaror mehnat bozori: fabrika, ombor va restoran sohalarida doimiy vakansiyalar.",
    verified: true,
  },
  {
    slug: "janubiy-koreya",
    name: "Janubiy Koreya",
    flag: "🇰🇷",
    code: "KR",
    region: "Osiyo",
    jobs: ["Ishlab chiqarish", "Elektron sanoat"],
    salary: "$1,800",
    visa: "6–12 hafta",
    popular: true,
    summary:
      "Yuqori texnologiyali ishlab chiqarish va elektron sanoat. Barqaror maosh va zamonaviy ish sharoitlari.",
    verified: true,
  },
  {
    slug: "baa",
    name: "BAA",
    flag: "🇦🇪",
    code: "AE",
    region: "Yaqin Sharq",
    jobs: ["Qurilish", "Xizmat ko‘rsatish", "IT", "Tibbiyot"],
    salary: "$1,500",
    visa: "2–4 hafta",
    popular: true,
    summary:
      "Birlashgan Arab Amirliklari — qurilish, xizmat ko‘rsatish, IT va tibbiyot sohalarida tez rivojlanayotgan bozor.",
    verified: true,
  },
  {
    slug: "vengriya",
    name: "Vengriya",
    flag: "🇭🇺",
    code: "HU",
    region: "Yevropa",
    jobs: ["Avtomobil sanoati", "Logistika"],
    salary: "€1,000",
    visa: "3–5 hafta",
    popular: true,
    summary:
      "Avtomobil sanoati va logistika markazi. Yevropa Ittifoqida ishlash uchun qulay boshlang‘ich nuqta.",
    verified: true,
  },
  {
    slug: "rossiya",
    name: "Rossiya",
    flag: "🇷🇺",
    code: "RU",
    region: "MDH",
    jobs: ["Qurilish"],
    salary: null,
    visa: null,
    summary:
      "Yirik qurilish kompaniyasi uchun birinchi tanlov e’lon qilingan. Batafsil shartlar uchun biz bilan bog‘laning.",
    verified: false,
  },
  {
    slug: "xorvatiya",
    name: "Xorvatiya",
    flag: "🇭🇷",
    code: "HR",
    region: "Yevropa",
    jobs: ["Qurilish", "Turizm va xizmat"],
    salary: null,
    visa: null,
    summary:
      "Adriatika sohilidagi Yevropa Ittifoqi davlati. Mavjud vakansiyalar va shartlar haqida mutaxassisdan so‘rang.",
    verified: false,
  },
  {
    slug: "bolgariya",
    name: "Bolgariya",
    flag: "🇧🇬",
    code: "BG",
    region: "Yevropa",
    jobs: ["Ishlab chiqarish", "Xizmat ko‘rsatish"],
    salary: null,
    visa: null,
    summary:
      "Yevropa Ittifoqi davlati. Mavjud vakansiyalar va shartlar haqida mutaxassisdan so‘rang.",
    verified: false,
  },
  {
    slug: "serbiya",
    name: "Serbiya",
    flag: "🇷🇸",
    code: "RS",
    region: "Yevropa",
    jobs: ["Qurilish", "Ishlab chiqarish"],
    salary: null,
    visa: null,
    summary:
      "Bolqon yarimorolidagi rivojlanayotgan bozor. Mavjud vakansiyalar va shartlar haqida mutaxassisdan so‘rang.",
    verified: false,
  },
  {
    slug: "slovakiya",
    name: "Slovakiya",
    flag: "🇸🇰",
    code: "SK",
    region: "Yevropa",
    jobs: ["Avtomobil sanoati", "Ishlab chiqarish"],
    salary: null,
    visa: null,
    summary:
      "Markaziy Yevropadagi sanoat davlati. Mavjud vakansiyalar va shartlar haqida mutaxassisdan so‘rang.",
    verified: false,
  },
  {
    slug: "isroil",
    name: "Isroil",
    flag: "🇮🇱",
    code: "IL",
    region: "Yaqin Sharq",
    jobs: ["Qurilish", "Qishloq xo‘jaligi"],
    salary: null,
    visa: null,
    summary:
      "Yaqin Sharqdagi yuqori maoshli bozor. Mavjud vakansiyalar va shartlar haqida mutaxassisdan so‘rang.",
    verified: false,
  },
];

export const regions: Region[] = ["Yevropa", "Osiyo", "Yaqin Sharq", "MDH"];

export const warnings = [
  {
    title: "Pasport muddati",
    text: "Xorijiy pasportingiz kamida 12 oy amal qilishi kerak.",
  },
  {
    title: "Ma’lumotlar mosligi",
    text: "Barcha hujjatlardagi ma’lumotlar to‘g‘ri va bir-biriga mos bo‘lishi shart.",
  },
  {
    title: "Tibbiy ma’lumotnoma",
    text: "Tibbiy ma’lumotnomani faqat akkreditatsiyadan o‘tgan klinikadan oling.",
  },
  {
    title: "Noma’lum vositachilar",
    text: "Noma’lum vositachilardan saqlaning — firibgarlik xavfi yuqori.",
  },
  {
    title: "Oldindan to‘lov",
    text: "Mehnat shartnomasi imzolanmaguncha hech qanday to‘lov qilmang.",
  },
] as const;

export const documents = [
  "Xorijiy pasport (kamida 12 oy amal qilish muddati bilan)",
  "Tug‘ilganlik haqida guvohnoma (tarjimasi bilan)",
  "Nikoh / ajrim haqida guvohnoma (mavjud bo‘lsa)",
  "Ma’lumot to‘g‘risidagi diplom (notarial tarjima bilan)",
  "Mehnat daftarchasi yoki ish tajribasini tasdiqlovchi hujjat",
  "Tibbiy ma’lumotnoma (masalan, sil kasalligi bo‘yicha)",
  "Bank ko‘chirmasi (ayrim davlatlar uchun)",
  "Sudlanmaganlik haqida ma’lumotnoma",
  "3×4 o‘lchamdagi 2 ta rasm (oq fonda)",
  "To‘ldirilgan ariza anketasi",
] as const;

export const faqs = [
  {
    q: "Birinchi konsultatsiya pullikmi?",
    a: "Yo‘q. Birinchi konsultatsiya mutlaqo bepul. Mutaxassisimiz vaziyatingizni o‘rganadi, mos davlat va vakansiyalarni tavsiya qiladi hamda keyingi qadamlarni tushuntiradi.",
  },
  {
    q: "Qaysi davlatlarga ishga jo‘natasiz?",
    a: "Germaniya, Polsha, Chexiya, Vengriya, Janubiy Koreya, BAA, shuningdek Rossiya, Xorvatiya, Bolgariya, Serbiya, Slovakiya, Isroil va boshqa davlatlar. Ro‘yxat ish beruvchilar talabiga qarab yangilanib boradi.",
  },
  {
    q: "Butun jarayon qancha vaqt oladi?",
    a: "Odatda hujjat tayyorlash 5–14 kun, viza arizasi 7–30 kun, ish shartnomasi 3–10 kun davom etadi. Umumiy muddat tanlangan davlat va elchixonaning ish yuklamasiga bog‘liq.",
  },
  {
    q: "To‘lovni qachon amalga oshiraman?",
    a: "Mehnat shartnomasi imzolanmaguncha hech qanday to‘lov qilmang. Barcha to‘lovlar rasmiy shartnoma asosida va kvitansiya bilan amalga oshiriladi.",
  },
  {
    q: "Chet tilini bilishim shartmi?",
    a: "Bu davlat va lavozimga bog‘liq. Ayrim vakansiyalar uchun boshlang‘ich daraja yetarli, ayrimlari esa sertifikat talab qiladi. Bizda ingliz, nemis, polyak va chex tillari bo‘yicha kurslar mavjud.",
  },
  {
    q: "Qanday hujjatlar kerak bo‘ladi?",
    a: "Asosiy hujjatlar: xorijiy pasport, diplom, tibbiy ma’lumotnoma, sudlanmaganlik haqida ma’lumotnoma va rasmlar. To‘liq ro‘yxat “Qo‘llanma” sahifasida keltirilgan — u davlatga qarab farq qilishi mumkin.",
  },
  {
    q: "Ishga joylashganimdan keyin ham yordam berasizmi?",
    a: "Albatta. To‘liq monitoring xizmatimiz doirasida ishga joylashganingizdan keyin ham aloqada bo‘lamiz va muammolar yuzaga kelganda 24/7 yordam beramiz.",
  },
  {
    q: "Firibgarlardan qanday saqlanish mumkin?",
    a: "Faqat rasmiy litsenziyaga ega agentliklar bilan ishlang, “oson ish” va “kafolatli viza” kabi va’dalarga ishonmang, shartnomasiz pul to‘lamang. Shubha tug‘ilsa, bizga yozing — bepul tekshirib beramiz.",
  },
] as const;

export type Post = {
  slug: string;
  title: string;
  date: string; // ISO
  category: "Yangiliklar" | "Muhim ogohlantirish";
  excerpt: string;
  body: string[];
};

export const posts: Post[] = [
  {
    slug: "namanganda-yangi-filial-ochildi",
    title: "Namanganda yangi filial ochildi!",
    date: "2026-07-31",
    category: "Yangiliklar",
    excerpt:
      "Best Globalize xususiy bandlik agentligining Namangan filiali rasman o‘z faoliyatini boshladi.",
    body: [
      "Best Globalize xususiy bandlik agentligining Namangan filiali rasman o‘z faoliyatini boshladi!",
      "Endilikda Namangan viloyati aholisi uchun Rossiya, Xorvatiya, Germaniya, Bolgariya, Serbiya, Slovakiya, Isroil va boshqa davlatlardagi yuqori maoshli ish o‘rinlariga hujjat topshirish imkoniyati yanada yaqinlashdi.",
      "Birinchi tanlov — Rossiyadagi yirik qurilish kompaniyasi uchun. Batafsil ma’lumot va ro‘yxatdan o‘tish uchun ofisimizga tashrif buyuring yoki Telegram orqali yozing.",
    ],
  },
  {
    slug: "konsalting-ish-emas",
    title: "“Konsalting” — ish emas. Bu faqat maslahat.",
    date: "2026-05-17",
    category: "Muhim ogohlantirish",
    excerpt:
      "Siz pul to‘laysiz… lekin na ish kafolati, na javobgarlik bor. Aldanmang!",
    body: [
      "Siz pul to‘laysiz… lekin na ish kafolati, na javobgarlik bor. Aldanmang!",
      "Ko‘plab “konsalting” firmalari faqat maslahat beradi — ular sizni ishga joylashtirish uchun huquqiy javobgar emas. Chet elda yolg‘iz va huquqsiz qolib ketmaslik uchun faqat litsenziyaga ega xususiy bandlik agentliklari orqali, rasmiy va tartibli yo‘l bilan ishga chiqing.",
      "Shartnomani diqqat bilan o‘qing va agentlik litsenziyasini tekshiring.",
    ],
  },
  {
    slug: "internetdagi-firibgarliklardan-ogoh-boling",
    title: "Diqqat! Internetdagi firibgarliklardan ogoh bo‘ling",
    date: "2026-02-27",
    category: "Muhim ogohlantirish",
    excerpt:
      "Internetda tarqalayotgan “xorijdagi oson ish” va mavsumiy ishlar haqidagi takliflarga ishonishdan avval tekshiring.",
    body: [
      "Internetda tarqalayotgan “xorijdagi oson ish” va mavsumiy ishlar haqidagi takliflarga ishonishdan avval tekshiring.",
      "Ko‘p hollarda bunday e’lonlar firibgarlar tomonidan tarqatiladi. Afsuski, aldanib qolganlar juda ko‘p.",
      "Har qanday taklifni rasmiy manbalar orqali tekshiring, shubhali hollarda esa bizga murojaat qiling.",
    ],
  },
  {
    slug: "norasmiy-ish-takliflariga-aldanmang",
    title: "Ogoh bo‘ling! Norasmiy ish takliflariga aldanmang",
    date: "2026-02-26",
    category: "Muhim ogohlantirish",
    excerpt:
      "“Yevropaga ish”, “kafolatli ish”, “oson hujjatlar” kabi jozibali takliflar ortida ko‘pincha qonunbuzarlik bo‘lishi mumkin.",
    body: [
      "“Yevropaga ish”, “kafolatli ish”, “oson hujjatlar” kabi jozibali takliflar ortida ko‘pincha qonunbuzarlik va firibgarlik bo‘lishi mumkin.",
      "Migratsiya agentligi noqonuniy migratsiyani tashkil etayotgan shaxslarga qarshi choralar ko‘rmoqda. O‘zingiz va yaqinlaringizni himoya qiling — faqat rasmiy yo‘ldan foydalaning.",
    ],
  },
];

export function formatDate(iso: string) {
  const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
  ];
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}-${months[m - 1]}, ${y}`;
}
