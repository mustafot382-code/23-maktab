import type { Item } from "../types";
import { API } from "../constants";
import { useI18n } from "../i18n";

const MEDIA_BASE = API.replace(/\/api$/, "");
const getImageUrl = (value?: string) => {
  if (!value) return "";
  if (value.startsWith("data:")) return value;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${MEDIA_BASE}${value}`;
  return `${MEDIA_BASE}/${value}`;
};

type Props = {
  teachers: Item[];                                                                                                                                                                                                                                                                                                                                                                                                         
  onNavigate: (path: string) => void;
};

export default function TeachersPage({ teachers, onNavigate }: Props) {
  const { t } = useI18n();
  if (!teachers.length) {
    return (
      <section className="teacher-page">
        <div className="teacher-head">
          <h2>{t("teachers.title")}</h2>
          <p>{t("teachers.empty")}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="teacher-page showcase-page teachers-page">
      <div className="teacher-head">
        <h2>{t("teachers.title")}</h2>
        <p>{t("teachers.subtitle")}</p>
      </div>
      <div className="showcase-grid">
        {teachers.map((teacher) => {
          const desc = String(teacher.description || t("teachers.noInfo"));
          const short = desc.length > 120 ? `${desc.slice(0, 120)}...` : desc;
          return (
            <article key={teacher._id} className="showcase-card">
              <img
                className="showcase-cover"
                src={getImageUrl(teacher.image) || "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1200&auto=format&fit=crop"}
                alt={`${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || t("teachers.imageAlt")}
              />
              <div className="showcase-avatar-wrap">
                <img
                  className="showcase-avatar"
                  src={getImageUrl(teacher.image) || "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=300&auto=format&fit=crop"}
                  alt={`${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || t("teachers.imageAlt")}
                />
              </div>
              <div className="showcase-body">
                <h3>
                  {teacher.firstName} {teacher.lastName}
                </h3>
                <small>{teacher.subject || t("teachers.defaultRole")}</small>
                <p>{short}</p>
                <button type="button" className="showcase-btn" onClick={() => onNavigate(`/oqituvchilar-haqida/${encodeURIComponent(teacher._id)}`)}>
                  {t("common.details")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
