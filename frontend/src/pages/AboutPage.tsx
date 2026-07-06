import { useMemo } from "react";
import { useI18n } from "../i18n";

const ABOUT_CONTENT = {
  uz: {
    headings: {
      stats: "Asosiy raqamlar",
      history: "Maktab tarixi",
      directors: "Rahbarlar tarixi",
      achievementsBlock: "Yutuq va erishganlarimiz",
    },
    schoolStats: [
      { label: "O'quvchilar soni", value: "1445" },
      { label: "Sinflar soni", value: "47" },
      { label: "Pedagoglar soni", value: "97" },
      { label: "Bitiruvchilar (1972–2022)", value: "3367" },
      { label: "Oltin medal", value: "48" },
      { label: "Kumush medal", value: "5" },
      { label: "Imtiyozli shahodatnoma", value: "87" },
    ],
    schoolAbout: [
      "Buxoro shahridagi Hamid Olimjon nomli 23-umumta'lim maktabi 1972-yilda Buxoro shahrining Qayum Murtazoyev ko'chasida (sobiq Pablo Neruda ko'chasi) qurilib foydalanishga topshirilgan.",
      "Maktabga shodlik va baxt kuychisi — buyuk o'zbek shoiri Hamid Olimjon nomi berilgan. Ilk direktor etib mohir pedagog va tashkilotchi Mahmud Sadikovich Azimov (1972–1976) tayinlangan.",
      "1974-yilda maktab VDNX (SSSR) ko'rgazmasida “Eng namunali maktab” maqomini qo'lga kiritgan.",
      "2012-yildan hozirga qadar maktabga Istat Rahimovna Imamova rahbarlik qilib kelmoqda. Bu yillarda infratuzilma va moddiy-texnik baza yangilandi, kadrlar salohiyati oshirildi.",
      "2022-yil holatiga ko'ra maktabda 1445 nafar o'quvchi, 47 ta sinf va 97 nafar pedagog faoliyat yuritgan (94 nafari oliy ma'lumotli).",
      "Pedagoglar toifasi: 26 nafar oliy toifali, 37 nafar birinchi toifali, 31 nafar ikkinchi toifali.",
      "2020–2021 o'quv yilidan maktab ingliz tiliga ixtisoslashtirilgan davlat umumta'lim maktabi maqomiga ega bo'lgan.",
      "2019–2020 o'quv yilidan boshlab PISA xalqaro baholash dasturi bo'yicha tajriba-sinov maydonchasi sifatida tanlangan.",
      "1972–2022 yillar oralig'ida maktab 3367 nafar bitiruvchini voyaga yetkazgan: 48 nafari oltin medal, 5 nafari kumush medal, 87 nafari imtiyozli (qizil) shahodatnoma bilan tamomlagan. Har yili bitiruvchilarning o'rtacha 60–70% oliy ta'limga kirgan.",
    ],
    directorTimeline: [
      { years: "1972-1976", name: "Mahmud Sadikovich Azimov", role: "Maktab asoschisi, birinchi direktor" },
      { years: "2012-h.k.", name: "Istat Rahimovna Imamova", role: "Hozirgi direktor" },
    ],
    achievementsList: [
      "1972-yilda Buxoro shahrida 23-maktab binosi qurilib foydalanishga topshirildi.",
      "1974-yilda VDNX (SSSR) ko'rgazmasida “Eng namunali maktab” maqomi qo'lga kiritildi.",
      "2019–2020 yildan PISA xalqaro baholash dasturi bo'yicha tajriba-sinov maydonchasi sifatida tanlandi.",
      "2020–2021 o'quv yilidan ingliz tiliga ixtisoslashtirilgan maktab maqomiga ega bo'ldi.",
    ],
  },
  en: {
    headings: {
      stats: "Key figures",
      history: "School history",
      directors: "Leadership history",
      achievementsBlock: "Achievements",
    },
    schoolStats: [
      { label: "Students", value: "1445" },
      { label: "Classes", value: "47" },
      { label: "Teachers", value: "97" },
      { label: "Graduates (1972–2022)", value: "3367" },
      { label: "Gold medals", value: "48" },
      { label: "Silver medals", value: "5" },
      { label: "Honors certificates", value: "87" },
    ],
    schoolAbout: [
      "Secondary School No. 23 named after Hamid Olimjon in Bukhara was commissioned in 1972 on Qayum Murtazoyev Street (formerly Pablo Neruda Street).",
      "The school was named after the great Uzbek poet Hamid Olimjon. The first principal was skilled educator and organizer Mahmud Sadikovich Azimov (1972–1976).",
      "In 1974, the school won the title of 'Model School' at the VDNKh (USSR) exhibition.",
      "Since 2012, the school has been led by Istat Rahimovna Imamova. During this time, infrastructure and resources were modernized and staff capacity improved.",
      "As of 2022, the school had 1,445 students, 47 classes, and 97 teachers (94 with higher education).",
      "Teacher qualification levels: 26 top category, 37 first category, 31 second category.",
      "Since the 2020–2021 academic year, the school has official specialization in English.",
      "Since 2019–2020, the school has been selected as a pilot site for the international PISA assessment program.",
      "From 1972 to 2022, the school graduated 3,367 students: 48 gold medalists, 5 silver medalists, and 87 honor certificate graduates. Each year, about 60–70% of graduates entered higher education.",
    ],
    directorTimeline: [
      { years: "1972-1976", name: "Mahmud Sadikovich Azimov", role: "Founder of the school, first principal" },
      { years: "2012-present", name: "Istat Rahimovna Imamova", role: "Current principal" },
    ],
    achievementsList: [
      "In 1972, the School No. 23 building in Bukhara was built and put into operation.",
      "In 1974, the school won the title of 'Model School' at the VDNKh (USSR) exhibition.",
      "Since 2019–2020, it has been selected as a pilot site for the international PISA assessment program.",
      "Since the 2020–2021 academic year, it has gained the status of a school specialized in English.",
    ],
  },
  ru: {
    headings: {
      stats: "Основные показатели",
      history: "История школы",
      directors: "История руководства",
      achievementsBlock: "Наши достижения",
    },
    schoolStats: [
      { label: "Количество учеников", value: "1445" },
      { label: "Количество классов", value: "47" },
      { label: "Количество педагогов", value: "97" },
      { label: "Выпускники (1972–2022)", value: "3367" },
      { label: "Золотые медали", value: "48" },
      { label: "Серебряные медали", value: "5" },
      { label: "Льготные аттестаты", value: "87" },
    ],
    schoolAbout: [
      "Средняя школа №23 имени Хамида Олимжона в Бухаре была построена и введена в эксплуатацию в 1972 году на улице Каюма Муртазоева (бывшая улица Пабло Неруды).",
      "Школе присвоено имя великого узбекского поэта Хамида Олимжона. Первым директором был назначен опытный педагог и организатор Махмуд Садыкович Азимов (1972–1976).",
      "В 1974 году школа получила звание «Образцовая школа» на выставке ВДНХ (СССР).",
      "С 2012 года школу возглавляет Исат Рахимовна Имамова. За эти годы были обновлены инфраструктура и материально-техническая база, повышен кадровый потенциал.",
      "По состоянию на 2022 год в школе обучалось 1445 учеников, было 47 классов и 97 педагогов (94 с высшим образованием).",
      "Квалификационные категории педагогов: 26 высшей категории, 37 первой категории, 31 второй категории.",
      "С 2020–2021 учебного года школа имеет статус специализированной по английскому языку.",
      "С 2019–2020 учебного года школа выбрана экспериментальной площадкой по международной программе оценки PISA.",
      "За 1972–2022 годы школа выпустила 3367 учеников: 48 золотых медалистов, 5 серебряных и 87 выпускников с отличием. Ежегодно в вузы поступает в среднем 60–70% выпускников.",
    ],
    directorTimeline: [
      { years: "1972-1976", name: "Махмуд Садыкович Азимов", role: "Основатель школы, первый директор" },
      { years: "2012-н.в.", name: "Исат Рахимовна Имамова", role: "Действующий директор" },
    ],
    achievementsList: [
      "В 1972 году в Бухаре было построено и введено в эксплуатацию здание школы №23.",
      "В 1974 году школа получила звание «Образцовая школа» на выставке ВДНХ (СССР).",
      "С 2019–2020 года школа выбрана экспериментальной площадкой по международной программе оценки PISA.",
      "С 2020–2021 учебного года школа получила статус специализированной по английскому языку.",
    ],
  },
} as const;

export default function AboutPage() {
  const { lang } = useI18n();
  const content = useMemo(() => ABOUT_CONTENT[lang] || ABOUT_CONTENT.uz, [lang]);

  return (
    <section className="about-page">
      <article className="about-card">
        <h3>{content.headings.stats}</h3>
        <div className="timeline-list">
          {content.schoolStats.map((s) => (
            <div key={s.label} className="timeline-item">
              <span className="timeline-years">{s.value}</span>
              <span className="timeline-name">{s.label}</span>
            </div>
          ))}
        </div>
      </article>
      <article className="about-card">
        <h3>{content.headings.history}</h3>
        {content.schoolAbout.map((text, idx) => (
          <p key={idx}>{text}</p>
        ))}
      </article>
      <article className="about-card">
        <h3>{content.headings.directors}</h3>
        <div className="timeline-list">
          {content.directorTimeline.map((item) => (
            <div key={item.years} className="timeline-item">
              <span className="timeline-years">{item.years}</span>
              <span className="timeline-name">{item.name}</span>
              <span className="timeline-role">{item.role}</span>
            </div>
          ))}
        </div>
      </article>
      <article className="about-card">
        <h3>{content.headings.achievementsBlock}</h3>
        <ul className="achieve-list">
          {content.achievementsList.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}
