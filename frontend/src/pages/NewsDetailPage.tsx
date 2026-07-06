import type { Item } from "../types";
import { API } from "../constants";
import { useI18n } from "../i18n";

type Props = {
  item: Item | null;
  onNavigate: (path: string) => void;
};

export default function NewsDetailPage({ item, onNavigate }: Props) {
  const { t } = useI18n();
  const mediaBase = API.replace(/\/api$/, "");
  const imageUrl = String(item?.image || "");
  const resolvedImage = !imageUrl
    ? ""
    : imageUrl.startsWith("data:") || imageUrl.startsWith("http://") || imageUrl.startsWith("https://")
      ? imageUrl
      : imageUrl.startsWith("/")
        ? `${mediaBase}${imageUrl}`
        : `${mediaBase}/${imageUrl}`;

  if (!item) {
    return (
      <section className="content">
        <h2>{t("detail.newsNotFound")}</h2>
        <p>{t("detail.newsNotFoundDesc")}</p>
        <button type="button" onClick={() => onNavigate("/yangiliklar")}>{t("detail.backToNews")}</button>
      </section>
    );
  }

  return (
    <section className="content news-detail-page">
      <h2>{item.title || t("detail.newsDefaultTitle")}</h2>
      <small className="muted">{String(item.date || "").slice(0, 10) || t("detail.dateUnknown")}</small>
      <div className="news-detail-layout">
        <img
          className="news-detail-image"
          src={resolvedImage || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1200&auto=format&fit=crop"}
          alt={item.title || t("news.imageAlt")}
        />
        <p>{item.fullText || item.description || item.shortText || t("detail.noFullText")}</p>
      </div>
      <button type="button" onClick={() => onNavigate("/yangiliklar")}>{t("detail.backToNews")}</button>
    </section>
  );
}
