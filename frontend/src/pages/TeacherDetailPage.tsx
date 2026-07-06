import type { Item } from "../types";
import { API } from "../constants";
import { useI18n } from "../i18n";

type Props = {
  teacher: Item | null;
  onNavigate: (path: string) => void;
};

const resolveImage = (value: string) => {
  const mediaBase = API.replace(/\/api$/, "");
  if (!value) return "";
  if (value.startsWith("data:") || value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${mediaBase}${value}`;
  return `${mediaBase}/${value}`;
};

export default function TeacherDetailPage({ teacher, onNavigate }: Props) {
  const { t } = useI18n();
  if (!teacher) {
    return (
      <section className="content">
        <h2>{t("detail.teacherNotFound")}</h2>
        <p>{t("detail.itemNotFoundDesc")}</p>
        <button type="button" className="detail-back-btn" onClick={() => onNavigate("/oqituvchilar-haqida")}>{t("detail.backToList")}</button>
      </section>
    );
  }

  const fullName = `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || t("detail.teacherFallbackName");
  const img = resolveImage(String(teacher.image || ""));

  return (
    <section className="content news-detail-page teacher-detail-page">
      <h2>{fullName}</h2>
      <small className="muted">{teacher.subject || t("detail.subjectUnknown")}</small>
      <div className="news-detail-layout">
        <img
          className="news-detail-image teacher-detail-photo"
          src={img || "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=900&auto=format&fit=crop"}
          alt={fullName}
        />
        <div className="teacher-detail-text">
          {teacher.middleName ? <p><b>{t("detail.fatherNameLabel")}</b> {teacher.middleName}</p> : null}
          <p>{teacher.description || t("detail.noFullText")}</p>
        </div>
      </div>
      <button type="button" className="detail-back-btn" onClick={() => onNavigate("/oqituvchilar-haqida")}>{t("detail.backToList")}</button>
    </section>
  );
}
