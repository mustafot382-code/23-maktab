import { Link } from "react-router-dom";
import { useI18n } from "../i18n";

type Props = {
  locationData: Record<string, string>;
};

export default function Footer({ locationData }: Props) {
  const { t } = useI18n();
  const normalizeEmail = (value: string) => value.replace("buxoroshaharmmaktab23@gmail.com", "buxoroshaharmaktab23@gmail.com");
  const socialTelegram = "https://t.me/Buxoro23_maktab";
  const socialInstagram =
    "https://www.instagram.com/buxoroshahar_23_maktab?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";
  const email = normalizeEmail(locationData.email || t("footer.fallbackEmail"));
  const phoneList = String(locationData.phone || t("footer.fallbackPhone"))
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  return (
    <footer className="footer">
      <div><h3>{t("footer.brandTitle")}</h3><p>{t("footer.tagline")}</p></div>
      <div>
        <h3>{t("footer.pages")}</h3>
        <ul>
          <li><Link to="/boshsahifa">{t("nav.home")}</Link></li>
          <li><Link to="/yangiliklar">{t("nav.news")}</Link></li>
          <li><Link to="/yutuqlarimiz">{t("nav.achievements")}</Link></li>
          <li><Link to="/savol-javob">{t("footer.faq")}</Link></li>
          <li><Link to="/biz-haqimizda">{t("nav.schoolAbout")}</Link></li>
          <li><Link to="/aloqa">{t("nav.contact")}</Link></li>
        </ul>
      </div>
      <div>
        <h3>{t("footer.contact")}</h3>
        {phoneList.map((phone) => (
          <p key={phone}>{phone}</p>
        ))}
        <p>{email}</p>
        <p>{locationData.address || t("footer.fallbackAddress")}</p>
        <div className="footer-social-links">
          <a href={socialTelegram} target="_blank" rel="noreferrer">{t("contact.telegram")}</a>
          <a href={socialInstagram} target="_blank" rel="noreferrer">{t("contact.instagram")}</a>
          <a href={`mailto:${email}`}>{t("contact.email")}</a>
        </div>
      </div>
      <small>{t("footer.copy")}</small>
    </footer>
  );
}
