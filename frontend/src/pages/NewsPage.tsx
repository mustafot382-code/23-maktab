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
  const text = String((item as Item).shortText || item.description || (item as Item).fullText || "");
  return text.length > 130 ? `${text.slice(0, 130)}...` : text;
};

export default function NewsPage({ news, onNavigate }: { news: Item[]; onNavigate: (path: string) => void }) {
  const { t } = useI18n();
  if (!news.length) {
    return (
      <section className="content">
        <h2>{t("news.title")}</h2>
        <p>{t("news.empty")}</p>
      </section>
    );
  }

  return (
    <section className="cards showcase-page">
      <h2>{t("news.title")}</h2>
      <div className="showcase-grid">
      {news.slice(0, 12).map((n) => (
        <article key={n._id} className="showcase-card">
          {toMediaUrl((n as Item).image) ? (
            <>
              <img
                className="showcase-cover"
                src={toMediaUrl((n as Item).image)}
                alt={n.title || "Yangilik rasmi"}
              />
              <div className="showcase-avatar-wrap">
                <img
                  className="showcase-avatar"
                  src={toMediaUrl((n as Item).image)}
                  alt={n.title || "Yangilik rasmi"}
                />
              </div>
            </>
          ) : null}
          <div className="showcase-body">
            <h3>{n.title || t("news.title")}</h3>
            <small>{String((n as Item).date || "").slice(0, 10) || t("common.newlyAdded")}</small>
            <p>{preview(n as Item) || t("common.previewFallback")}</p>
            {(n as Item)._id && (
              <button className="showcase-btn" onClick={() => onNavigate(`/yangiliklar/${(n as Item)._id}`)}>
                {t("common.details")}
              </button>
            )}
          </div>
        </article>
      ))}
      </div>
    </section>
  );
}
