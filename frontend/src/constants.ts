export const API = `${window.location.protocol}//${window.location.hostname}:5000/api`;
export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "325551456757-iec9u4b92n6oj4gggocvue18ahlfbkce.apps.googleusercontent.com";
export const SCHOOL_NAME = "23-MAKTAB";
export const USER_IMAGE_PATH = "/img2.png";

export const defaultBanners = [
  { _id: "b1", title: "Maktabimiz 50 yilligi", description: "1972-2022 yillar oralig'idagi yutuqlar va tarixiy yo'l." },
  { _id: "b2", title: "Ingliz tiliga ixtisoslashgan maktab", description: "2020-2021 o'quv yilidan maktab ingliz tili yo'nalishida ixtisoslashgan." },
  { _id: "b3", title: "3367 nafar bitiruvchi", description: "50 yil davomida minglab bitiruvchilar orasidan olimlar, rahbarlar va mutaxassislar yetishib chiqqan." },
];

export const defaultFaqs = [
  { _id: "f1", question: "Maktab qachon tashkil etilgan?", answer: "Maktab 1972-yilda tashkil etilgan." },
  { _id: "f2", question: "2022-yil holatida nechta o'quvchi bor?", answer: "Risola ma'lumotiga ko'ra 1445 nafar o'quvchi tahsil olgan." },
  { _id: "f3", question: "Maktab bitiruvchilari soni qancha?", answer: "1972-2022 yillar oralig'ida 3367 nafar bitiruvchi." },
];

export const schoolAbout = [
  "Buxoro shahridagi Hamid Olimjon nomli 23-umumta'lim maktabi 1972-yilda Buxoro shahrining Qayum Murtazoyev ko'chasida (sobiq Pablo Neruda ko'chasi) qurilib foydalanishga topshirilgan.",
  "Maktabga shodlik va baxt kuychisi — buyuk o'zbek shoiri Hamid Olimjon nomi berilgan. Ilk direktor etib mohir pedagog va tashkilotchi Mahmud Sadikovich Azimov (1972–1976) tayinlangan.",
  "1974-yilda maktab VDNX (SSSR) ko'rgazmasida “Eng namunali maktab” maqomini qo'lga kiritgan.",
  "2012-yildan hozirga qadar maktabga Istat Rahimovna Imamova rahbarlik qilib kelmoqda. Bu yillarda infratuzilma va moddiy-texnik baza yangilandi, kadrlar salohiyati oshirildi.",
  "2022-yil holatiga ko'ra maktabda 1445 nafar o'quvchi, 47 ta sinf va 97 nafar pedagog faoliyat yuritgan (94 nafari oliy ma'lumotli).",
  "Pedagoglar toifasi: 26 nafar oliy toifali, 37 nafar birinchi toifali, 31 nafar ikkinchi toifali.",
  "2020–2021 o'quv yilidan maktab ingliz tiliga ixtisoslashtirilgan davlat umumta'lim maktabi maqomiga ega bo'lgan.",
  "2019–2020 o'quv yilidan boshlab PISA xalqaro baholash dasturi bo'yicha tajriba-sinov maydonchasi sifatida tanlangan.",
  "1972–2022 yillar oralig'ida maktab 3367 nafar bitiruvchini voyaga yetkazgan: 48 nafari oltin medal, 5 nafari kumush medal, 87 nafari imtiyozli (qizil) shahodatnoma bilan tamomlagan. Har yili bitiruvchilarning o'rtacha 60–70% oliy ta'limga kirgan.",
];

export const achievementsList = [
  "1972-yilda Buxoro shahrida 23-maktab binosi qurilib foydalanishga topshirildi.",
  "1974-yilda VDNX (SSSR) ko'rgazmasida “Eng namunali maktab” maqomi qo'lga kiritildi.",
  "2019–2020 yildan PISA xalqaro baholash dasturi bo'yicha tajriba-sinov maydonchasi sifatida tanlandi.",
  "2020–2021 o'quv yilidan ingliz tiliga ixtisoslashtirilgan maktab maqomiga ega bo'ldi.",
];

export const schoolStats = [
  { label: "O'quvchilar soni", value: "1445" },
  { label: "Sinflar soni", value: "47" },
  { label: "Pedagoglar soni", value: "97" },
  { label: "Bitiruvchilar (1972–2022)", value: "3367" },
  { label: "Oltin medal", value: "48" },
  { label: "Kumush medal", value: "5" },
  { label: "Imtiyozli shahodatnoma", value: "87" },
];

export const directorTimeline = [
  { years: "1972-1976", name: "Mahmud Sadikovich Azimov", role: "Maktab asoschisi, birinchi direktor" },
  { years: "2012-h.k.", name: "Istat Rahimovna Imamova", role: "Hozirgi direktor" },
];

export const featuredTeachers = [
  { _id: "t1", firstName: "Istat", lastName: "Imamova", middleName: "Raximovna", subject: "Direktor", description: "2012-yildan hozirgacha maktab rahbari." },
  { _id: "t2", firstName: "Nigina", lastName: "Soliyeva", middleName: "Jamoliddinovna", subject: "Informatika", description: "O'quv-tarbiyaviy ishlar bo'yicha direktor o'rinbosari." },
];

export const fallbackLocation = {
  address: "Buxoro shahar, Q. Murtazoyev ko'chasi, 23-uy",
  phone: "+998 93 624 49 77, +998 97 305 44 66",
  email: "buxoroshaharmaktab23@gmail.com",
  mapEmbedUrl: "https://maps.google.com/maps?q=School%2023%20Bukhara&z=17&output=embed",
};

export const mainNavItems = [
  { label: "Bosh sahifa", path: "/boshsahifa" },
  { label: "Yangiliklar", path: "/yangiliklar" },
  { label: "Yutuqlarimiz", path: "/yutuqlarimiz" },
  { label: "Test ishlash", path: "/test-ishlash", protected: true },
  { label: "Aloqa", path: "/aloqa" },
];

export const testClassCards = ["1-sinf", "2-sinf", "3-sinf", "4-sinf"];
