import type { Item } from "../types";
import { API } from "../constants";
import { useI18n } from "../i18n";

type Props = {
  item: Item | null;
  onNavigate: (path: string) => void;
};

const resolveImage = (value: string) => {
  const mediaBase = API.replace(/\/api$/, "");
  if (!value) return "";
  if (value.startsWith("data:") || value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${mediaBase}${value}`;
  return `${mediaBase}/${value}`;
};

export default function AchievementDetailPage({ item, onNavigate }: Props) {
  const { t } = useI18n();
  if (!item) {
    return (
      <section className="content">
        <h2>{t("detail.achievementNotFound")}</h2>
        <p>{t("detail.itemNotFoundDesc")}</p>
        <button type="button" className="detail-back-btn" onClick={() => onNavigate("/yutuqlarimiz")}>{t("detail.backToList")}</button>
      </section>
    );
  }

  const title = item.name || t("detail.achievementDefaultTitle");
  const img = resolveImage(String(item.image || ""));
  const video = String(item.videoUrl || "").trim();

  return (
    <section className="content news-detail-page">
      <h2>{title}</h2>
      <small className="muted">{t("achievements.kind")}</small>
      <div className="news-detail-layout">
        <img
          className="news-detail-image achievement-detail-photo"
          src={img || "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1200&auto=format&fit=crop"}
          alt={title}
        />
        <div>
          <p>{item.description || item.shortText || t("detail.noFullText")}</p>
          {video ? (
            <p>
              <a href={video} target="_blank" rel="noreferrer">
                {t("detail.videoLink")}
              </a>
            </p>
          ) : null}
        </div>
      </div>
      <button type="button" className="detail-back-btn" onClick={() => onNavigate("/yutuqlarimiz")}>{t("detail.backToList")}</button>
    </section>
  );
}
