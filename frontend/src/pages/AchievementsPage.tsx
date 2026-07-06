import type { Item } from "../types";
import { API } from "../constants";
import { useI18n } from "../i18n";

const MEDIA_BASE = API.replace(/\/api$/, "");
const toMediaUrl = (value?: string) => {
  if (!value) return "";
  if (value.startsWith("data:")) return value;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${MEDIA_BASE}${value}`;
  return `${MEDIA_BASE}/${value}`;
};

const preview = (item: Item) => {
  const text = String(item.description || item.shortText || "");
  return text.length > 120 ? `${text.slice(0, 120)}...` : text;
};

type Props = {
  achievements: Item[];
  onNavigate: (path: string) => void;
};

export default function AchievementsPage({ achievements, onNavigate }: Props) {
  const { t } = useI18n();
  if (!achievements.length) {
    return (
      <section className="content">
        <h2>{t("achievements.title")}</h2>
        <p>{t("achievements.empty")}</p>
      </section>
    );
  }

  return (
    <section className="cards showcase-page achievements-page">
      <h2>{t("achievements.title")}</h2>
      <div className="showcase-grid">
        {achievements.map((a) => (
          <article key={a._id} className="showcase-card">
            <img
              className="showcase-cover"
              src={toMediaUrl(a.image) || "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1200&auto=format&fit=crop"}
              alt={a.name || t("achievements.imageAlt")}
            />
            <div className="showcase-avatar-wrap">
              <img
                className="showcase-avatar"
                src={toMediaUrl(a.image) || "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=500&auto=format&fit=crop"}
                alt={a.name || t("achievements.imageAlt")}
              />
            </div>
            <div className="showcase-body">
              <h3>{a.name || t("achievements.title")}</h3>
              <small>{t("achievements.kind")}</small>
              <p>{preview(a)}</p>
              <button type="button" className="showcase-btn" onClick={() => onNavigate(`/yutuqlarimiz/${encodeURIComponent(a._id)}`)}>
                {t("common.details")}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
