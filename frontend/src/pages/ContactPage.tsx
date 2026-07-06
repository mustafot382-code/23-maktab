import { useI18n } from "../i18n";

export default function ContactPage({ locationData }: { locationData: Record<string, string> }) {
  const { t } = useI18n();
  const socialTelegram = "https://t.me/Buxoro23_maktab";
  const socialInstagram =
    "https://www.instagram.com/buxoroshahar_23_maktab?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";
  const normalizeEmail = (value: string) => value.replace("buxoroshaharmmaktab23@gmail.com", "buxoroshaharmaktab23@gmail.com");
  const address = locationData.address || t("contact.addressFallback");
  const phoneList = String(locationData.phone || t("contact.phoneFallback"))
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const email = normalizeEmail(locationData.email || t("contact.emailFallback"));
  const mapSrc =
    locationData.mapEmbedUrl ||
    "https://maps.google.com/maps?q=School%2023%20Bukhara&z=17&output=embed";

  return (
    <section className="contact-page-wrap">
      <div className="contact-grid">
        <article className="contact-card">
          <h2>{t("contact.infoTitle")}</h2>
          <div className="contact-list">
            <div className="contact-item">
              <span className="contact-item-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M6.5 2.5h3l1.4 4.1-1.9 1.9a16.2 16.2 0 0 0 6.5 6.5l1.9-1.9 4.1 1.4v3a2 2 0 0 1-2.2 2 18.7 18.7 0 0 1-8.2-2.9 19.1 19.1 0 0 1-5.8-5.8A18.7 18.7 0 0 1 2.5 4.7a2 2 0 0 1 2-2.2Z"/></svg>
              </span>
              <strong>{t("contact.phone")}</strong>
              {phoneList.map((phone) => (
                <p key={phone}>{phone}</p>
              ))}
            </div>
            <div className="contact-item">
              <span className="contact-item-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M3 5h18v14H3z"/><path d="m3 7 9 6 9-6"/></svg>
              </span>
              <strong>{t("contact.email")}</strong>
              <p>{email}</p>
            </div>
            <div className="contact-item">
              <span className="contact-item-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>
              </span>
              <strong>{t("contact.address")}</strong>
              <p>{address}</p>
            </div>
          </div>
        </article>

        <article className="contact-map-card">
          <iframe title={t("contact.mapTitle")} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </article>

        <article className="contact-card contact-social-card">
          <h3>{t("contact.socialTitle")}</h3>
          <div className="contact-social-links">
            <a href={socialTelegram} target="_blank" rel="noreferrer">
              <span className="contact-social-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M21.5 4 18.7 19.5c-.2 1-1 .8-1.7.4l-5-3.7-2.4 2.3c-.3.3-.6.6-1.1.6l.4-5 9.1-8.3c.4-.4-.1-.6-.7-.2L6.1 12.7 1.3 11c-1-.3-1-.9.2-1.4L20.2 3c.9-.3 1.6.2 1.3 1Z"/></svg>
              </span>
              {t("contact.telegram")}
            </a>
            <a href={socialInstagram} target="_blank" rel="noreferrer">
              <span className="contact-social-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1"/></svg>
              </span>
              {t("contact.instagram")}
            </a>
            <a href={`mailto:${email}`}>{t("contact.email")}</a>
          </div>
        </article>
      </div>
    </section>
  );
}
