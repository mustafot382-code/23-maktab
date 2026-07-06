import { useEffect, useMemo, useRef, useState } from "react";
import type { AdItem, Item, TestItem } from "../types";
import { useI18n } from "../i18n";

type CrudTarget = "news" | "achievements" | "teachers";
type Tab = "users" | "content" | "tests" | "stats" | "ads";

type Props = {
  users: Item[];
  news: Item[];
  achievements: Item[];
  teachers: Item[];
  categories: { _id: string; name?: string }[];
  tests: TestItem[];
  ads: AdItem[];
  onApproval: (id: string, role: "teacher" | "user") => Promise<void>;
  onUpdateUserFullName: (id: string, fullName: string) => Promise<void>;
  onLogout: () => void;
  onCreate: (target: CrudTarget, payload: FormData) => Promise<void>;
  onUpdate: (target: CrudTarget, id: string, payload: FormData) => Promise<void>;
  onDelete: (target: CrudTarget, id: string) => Promise<void>;
  onCreateTest: (payload: Omit<TestItem, "_id">) => Promise<void>;
  onUpdateTest: (id: string, payload: Partial<TestItem>) => Promise<void>;
  onDeleteTest: (id: string) => Promise<void>;
  onCreateAd: (payload: FormData) => Promise<void>;
  onUpdateAd: (id: string, payload: FormData) => Promise<void>;
  onDeleteAd: (id: string) => Promise<void>;
  onFetchStats: () => Promise<{ tests: any[]; teachers: any[] }>;
};

const MOBILE_SIDEBAR_MQ = "(max-width: 900px)";
const AD_PLACEMENT_OPTIONS = [
  { value: "all-pages", label: "Barcha sahifalar" },
  { value: "home", label: "Bosh sahifa" },
  { value: "news", label: "Yangiliklar" },
  { value: "achievements", label: "Yutuqlarimiz" },
  { value: "teachers", label: "O'qituvchilar" },
  { value: "tests", label: "Test ishlash" },
  { value: "contact", label: "Aloqa" },
  { value: "about", label: "Biz haqimizda" },
  { value: "profile", label: "Profil" },
];

type ContentFormState = {
  titleUz: string;
  titleEn: string;
  titleRu: string;
  shortTextUz: string;
  shortTextEn: string;
  shortTextRu: string;
  fullTextUz: string;
  fullTextEn: string;
  fullTextRu: string;
  videoUrl: string;
  nameUz: string;
  nameEn: string;
  nameRu: string;
  descriptionUz: string;
  descriptionEn: string;
  descriptionRu: string;
  firstName: string;
  lastName: string;
  middleName: string;
  subjectUz: string;
  subjectEn: string;
  subjectRu: string;
};

const EMPTY_CONTENT_FORM: ContentFormState = {
  titleUz: "",
  titleEn: "",
  titleRu: "",
  shortTextUz: "",
  shortTextEn: "",
  shortTextRu: "",
  fullTextUz: "",
  fullTextEn: "",
  fullTextRu: "",
  videoUrl: "",
  nameUz: "",
  nameEn: "",
  nameRu: "",
  descriptionUz: "",
  descriptionEn: "",
  descriptionRu: "",
  firstName: "",
  lastName: "",
  middleName: "",
  subjectUz: "",
  subjectEn: "",
  subjectRu: "",
};

function itemToContentForm(it: Item): ContentFormState {
  return {
    titleUz: String(it.titleI18n?.uz ?? it.title ?? ""),
    titleEn: String(it.titleI18n?.en ?? ""),
    titleRu: String(it.titleI18n?.ru ?? ""),
    shortTextUz: String(it.shortTextI18n?.uz ?? it.shortText ?? ""),
    shortTextEn: String(it.shortTextI18n?.en ?? ""),
    shortTextRu: String(it.shortTextI18n?.ru ?? ""),
    fullTextUz: String(it.fullTextI18n?.uz ?? it.fullText ?? ""),
    fullTextEn: String(it.fullTextI18n?.en ?? ""),
    fullTextRu: String(it.fullTextI18n?.ru ?? ""),
    videoUrl: String(it.videoUrl ?? ""),
    nameUz: String(it.nameI18n?.uz ?? it.name ?? ""),
    nameEn: String(it.nameI18n?.en ?? ""),
    nameRu: String(it.nameI18n?.ru ?? ""),
    descriptionUz: String(it.descriptionI18n?.uz ?? it.description ?? ""),
    descriptionEn: String(it.descriptionI18n?.en ?? ""),
    descriptionRu: String(it.descriptionI18n?.ru ?? ""),
    firstName: String(it.firstName ?? ""),
    lastName: String(it.lastName ?? ""),
    middleName: String(it.middleName ?? ""),
    subjectUz: String(it.subjectI18n?.uz ?? it.subject ?? ""),
    subjectEn: String(it.subjectI18n?.en ?? ""),
    subjectRu: String(it.subjectI18n?.ru ?? ""),
  };
}

export default function AdminPage({
  users,
  news,
  achievements,
  teachers,
  categories,
  tests,
  ads,
  onApproval,
  onUpdateUserFullName,
  onLogout,
  onCreate,
  onUpdate,
  onDelete,
  onCreateTest,
  onUpdateTest,
  onDeleteTest,
  onCreateAd,
  onUpdateAd,
  onDeleteAd,
  onFetchStats,
}: Props) {
  const { t } = useI18n();
  const REQUIRE_CODE = "0206";
  const [tab, setTab] = useState<Tab>("users");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_SIDEBAR_MQ).matches : false
  );

  const [contentTarget, setContentTarget] = useState<CrudTarget>("news");
  const [editingId, setEditingId] = useState<string>("");
  const [contentForm, setContentForm] = useState<ContentFormState>(EMPTY_CONTENT_FORM);
  const contentFileRef = useRef<HTMLInputElement>(null);
  const [contentError, setContentError] = useState("");
  const [editingUserNameId, setEditingUserNameId] = useState("");
  const [userNameDraft, setUserNameDraft] = useState("");
  const [userNameError, setUserNameError] = useState("");
  const [userNameSaving, setUserNameSaving] = useState(false);
  const [editingTestId, setEditingTestId] = useState("");
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testError, setTestError] = useState("");
  const [editingAdId, setEditingAdId] = useState("");
  const [adError, setAdError] = useState("");
  const adFileRef = useRef<HTMLInputElement>(null);
  const [adDraft, setAdDraft] = useState({
    title: "",
    description: "",
    linkUrl: "",
    format: "banner" as "banner" | "popup" | "carousel",
    placement: "all-pages",
    isActive: true,
    priority: 0,
    startAt: "",
    endAt: "",
  });
  const [stats, setStats] = useState<{ tests: any[]; teachers: any[] }>({ tests: [], teachers: [] });
  const gradeOptions = useMemo(
    () => (categories.length ? categories.map((c) => c.name || "").filter(Boolean) : Array.from({ length: 11 }, (_, i) => `${i + 1}-sinf`)),
    [categories]
  );
  const buildDefaultDraft = (): Omit<TestItem, "_id"> => ({
    grade: gradeOptions[0] || "1-sinf",
    subject: "",
    title: "",
    maxScore: 0,
    contentLang: undefined,
    questions: [{ text: "", answers: ["", ""], correctAnswerIndex: 0, points: 1, usePoints: false }],
  });
  const [testDraft, setTestDraft] = useState<Omit<TestItem, "_id">>(buildDefaultDraft);

  const allUsers = useMemo(() => users.filter((u) => u.role !== "admin"), [users]);
  const teacherUsers = useMemo(() => allUsers.filter((u) => u.role === "teacher"), [allUsers]);

  const list = contentTarget === "news" ? news : contentTarget === "achievements" ? achievements : teachers;

  const resetContentForm = () => {
    setContentForm({ ...EMPTY_CONTENT_FORM });
    if (contentFileRef.current) contentFileRef.current.value = "";
  };

  const selectContentTarget = (target: CrudTarget) => {
    setContentTarget(target);
    setEditingId("");
    resetContentForm();
    setContentError("");
  };

  useEffect(() => {
    if (tab !== "stats") return;
    onFetchStats().then(setStats).catch(() => setStats({ tests: [], teachers: [] }));
  }, [tab, onFetchStats]);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_SIDEBAR_MQ);
    const onChange = () => {
      setIsNarrow(mq.matches);
      if (!mq.matches) setMobileNavOpen(false);
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const selectTab = (next: Tab) => {
    setTab(next);
    if (isNarrow) setMobileNavOpen(false);
  };

  const hasTeacherImageRatio = (file: File) =>
    new Promise<boolean>((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const ratio = img.width / img.height;
        URL.revokeObjectURL(url);
        resolve(Math.abs(ratio - 3 / 4) <= 0.03);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    });

  const mapContentErrorUz = (error: unknown) => {
    const raw = String((error as Error)?.message || "").trim();
    const msg = raw.toLowerCase();
    if (!raw) return "Kontentni saqlab bo'lmadi";
    if (msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("serverga ulanib bo'lmadi")) {
      return "Serverga ulanib bo'lmadi. Internet yoki backend holatini tekshiring.";
    }
    if (msg.includes("unauthorized") || msg.includes("token")) {
      return "Sessiya muddati tugagan. Qayta tizimga kiring.";
    }
    if (msg.includes("forbidden") || msg.includes("ruxsat")) {
      return "Bu amal uchun sizda ruxsat yo'q.";
    }
    if (msg.includes("validation failed")) {
      if (msg.includes("title")) return "Yangilik sarlavhasi majburiy.";
      if (msg.includes("name")) return "Yutuq nomi majburiy.";
      if (msg.includes("firstname") || msg.includes("lastname")) return "O'qituvchi ism va familiyasi majburiy.";
      return "Kiritilgan ma'lumotlar to'liq emas yoki noto'g'ri.";
    }
    if (msg.includes("path `title` is required")) return "Yangilik sarlavhasini kiriting.";
    if (msg.includes("path `name` is required")) return "Yutuq nomini kiriting.";
    if (msg.includes("path `firstname` is required") || msg.includes("path `lastname` is required")) {
      return "O'qituvchi uchun ism va familiyani kiriting.";
    }
    return raw;
  };

  const submitContent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContentError("");
    try {
      const fd = new FormData();
      if (contentTarget === "news") {
        fd.append("titleUz", contentForm.titleUz.trim());
        fd.append("titleEn", contentForm.titleEn.trim());
        fd.append("titleRu", contentForm.titleRu.trim());
        fd.append("shortTextUz", contentForm.shortTextUz.trim());
        fd.append("shortTextEn", contentForm.shortTextEn.trim());
        fd.append("shortTextRu", contentForm.shortTextRu.trim());
        fd.append("fullTextUz", contentForm.fullTextUz.trim());
        fd.append("fullTextEn", contentForm.fullTextEn.trim());
        fd.append("fullTextRu", contentForm.fullTextRu.trim());
        fd.append("videoUrl", contentForm.videoUrl.trim());
      } else if (contentTarget === "achievements") {
        fd.append("nameUz", contentForm.nameUz.trim());
        fd.append("nameEn", contentForm.nameEn.trim());
        fd.append("nameRu", contentForm.nameRu.trim());
        fd.append("descriptionUz", contentForm.descriptionUz.trim());
        fd.append("descriptionEn", contentForm.descriptionEn.trim());
        fd.append("descriptionRu", contentForm.descriptionRu.trim());
        fd.append("videoUrl", contentForm.videoUrl.trim());
      } else {
        fd.append("firstName", contentForm.firstName.trim());
        fd.append("lastName", contentForm.lastName.trim());
        fd.append("middleName", contentForm.middleName.trim());
        fd.append("subjectUz", contentForm.subjectUz.trim());
        fd.append("subjectEn", contentForm.subjectEn.trim());
        fd.append("subjectRu", contentForm.subjectRu.trim());
        fd.append("descriptionUz", contentForm.descriptionUz.trim());
        fd.append("descriptionEn", contentForm.descriptionEn.trim());
        fd.append("descriptionRu", contentForm.descriptionRu.trim());
      }
      const file = contentFileRef.current?.files?.[0];
      if (file && file.size > 0) fd.append("file", file);
      if (contentTarget === "teachers" && file && file.size > 0) {
        const ratioOk = await hasTeacherImageRatio(file);
        if (!ratioOk) {
          setContentError("O'qituvchi rasmi 3:4 formatda bo'lishi kerak (masalan: 900x1200).");
          return;
        }
      }
      if (editingId) await onUpdate(contentTarget, editingId, fd);
      else await onCreate(contentTarget, fd);
      setEditingId("");
      setContentError("");
      resetContentForm();
    } catch (e) {
      setContentError(mapContentErrorUz(e));
    }
  };

  const resetTestDraft = () => {
    setEditingTestId("");
    setTestError("");
    setTestModalOpen(false);
    setTestDraft(buildDefaultDraft());
  };

  const openNewTestModal = () => {
    setEditingTestId("");
    setTestError("");
    setTestDraft(buildDefaultDraft());
    setTestModalOpen(true);
  };

  const addQuestion = () => {
    setTestDraft((prev) => ({
      ...prev,
      questions: [...prev.questions, { text: "", answers: ["", ""], correctAnswerIndex: 0, points: 1, usePoints: false }],
    }));
  };
  const removeQuestion = (index: number) => {
    setTestDraft((prev) => ({ ...prev, questions: prev.questions.filter((_, i) => i !== index) }));
  };
  const updateQuestion = (index: number, patch: Partial<TestItem["questions"][number]>) => {
    setTestDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === index ? { ...q, ...patch } : q)),
    }));
  };
  const addAnswer = (qIndex: number) => {
    setTestDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === qIndex ? { ...q, answers: [...q.answers, ""] } : q)),
    }));
  };
  const updateAnswer = (qIndex: number, aIndex: number, value: string) => {
    setTestDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIndex ? { ...q, answers: q.answers.map((a, j) => (j === aIndex ? value : a)) } : q
      ),
    }));
  };

  const saveTest = async () => {
    if (!testDraft.subject.trim() || !testDraft.title.trim()) return setTestError("Fan va test nomini kiriting");
    if (!testDraft.questions.length) return setTestError("Kamida 1 ta savol bo'lishi kerak");
    if (testDraft.questions.some((q) => !q.text.trim() || q.answers.length < 2 || q.answers.some((a) => !a.trim()))) {
      return setTestError("Savol va javoblar to'liq to'ldirilsin");
    }
    setTestError("");
    try {
      if (editingTestId) await onUpdateTest(editingTestId, testDraft);
      else await onCreateTest(testDraft);
      resetTestDraft();
      onFetchStats().catch(() => {});
    } catch (e) {
      setTestError((e as Error).message || "Testni saqlab bo'lmadi");
    }
  };

  const resetAdDraft = () => {
    setEditingAdId("");
    setAdError("");
    setAdDraft({
      title: "",
      description: "",
      linkUrl: "",
      format: "banner",
      placement: "all-pages",
      isActive: true,
      priority: 0,
      startAt: "",
      endAt: "",
    });
    if (adFileRef.current) adFileRef.current.value = "";
  };

  const saveAd = async () => {
    if (!adDraft.title.trim()) return setAdError("Reklama sarlavhasini kiriting");
    const code = window.prompt(editingAdId ? "Reklamani tahrirlash uchun kodni kiriting:" : "Reklamani saqlash uchun kodni kiriting:");
    if (code !== REQUIRE_CODE) {
      setAdError("Kod noto'g'ri");
      return;
    }
    setAdError("");
    const fd = new FormData();
    fd.append("title", adDraft.title.trim());
    fd.append("description", adDraft.description.trim());
    fd.append("linkUrl", adDraft.linkUrl.trim());
    fd.append("format", adDraft.format);
    fd.append("placement", adDraft.placement || "all-pages");
    fd.append("isActive", String(adDraft.isActive));
    fd.append("priority", String(adDraft.priority || 0));
    fd.append("startAt", adDraft.startAt || "");
    fd.append("endAt", adDraft.endAt || "");
    const file = adFileRef.current?.files?.[0];
    if (file) fd.append("file", file);
    try {
      if (editingAdId) await onUpdateAd(editingAdId, fd);
      else await onCreateAd(fd);
      resetAdDraft();
    } catch (e) {
      setAdError((e as Error).message || "Reklamani saqlab bo'lmadi");
    }
  };

  return (
    <section className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <button type="button" className="admin-logout-btn" onClick={onLogout}>
            Chiqish
          </button>
          <button
            type="button"
            className="admin-burger"
            aria-label="Menyu"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        <div className="admin-brand">
          <strong>23-Maktab</strong>
          <span>{t("admin.dashboardLabel")}</span>
        </div>
        <div className={`admin-nav ${isNarrow && !mobileNavOpen ? "admin-nav--mobile-closed" : ""}`}>
          <button type="button" className={tab === "users" ? "active" : ""} onClick={() => selectTab("users")}>Foydalanuvchilar</button>
          <button type="button" className={tab === "tests" ? "active" : ""} onClick={() => selectTab("tests")}>Testlar</button>
          <button type="button" className={tab === "ads" ? "active" : ""} onClick={() => selectTab("ads")}>O'zgarmas reklama</button>
          <button type="button" className={tab === "stats" ? "active" : ""} onClick={() => selectTab("stats")}>Statistika</button>
          <button type="button" className={tab === "content" ? "active" : ""} onClick={() => selectTab("content")}>Kontent</button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <h2>Admin panel</h2>
          <p>Barcha boshqaruv bo'limlari bir joyda.</p>
        </header>

        <div className="admin-metrics">
          <article className="admin-metric-card"><small>Foydalanuvchilar</small><strong>{allUsers.length}</strong></article>
          <article className="admin-metric-card"><small>O'qituvchilar</small><strong>{teacherUsers.length}</strong></article>
          <article className="admin-metric-card"><small>Yangiliklar</small><strong>{news.length}</strong></article>
          <article className="admin-metric-card"><small>Testlar</small><strong>{tests.length}</strong></article>
          <article className="admin-metric-card"><small>Reklamalar</small><strong>{ads.length}</strong></article>
        </div>

        {tab === "users" && (
          <article className="admin-card admin-card--users-full">
            <h3>Rol boshqaruvi</h3>
            {allUsers.length === 0 && <p className="muted">Foydalanuvchi yo&apos;q.</p>}
            <div className="admin-user-manage-list">
              {allUsers.map((u) => (
                <div key={u._id} className="admin-user admin-user--manage">
                  <div className="admin-avatar" aria-hidden="true">
                    {String((editingUserNameId === u._id ? userNameDraft : u.fullName) || "U").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="admin-user-manage-content">
                    <div className="admin-row-lines">
                      {editingUserNameId === u._id ? (
                        <div className="admin-row-line">
                          <input
                            className="admin-user-name-input"
                            value={userNameDraft}
                            onChange={(e) => setUserNameDraft(e.target.value)}
                            placeholder="F.I.Sh."
                            autoComplete="name"
                          />
                          {userNameError ? <p className="phone-edit-error" style={{ marginTop: 6 }}>{userNameError}</p> : null}
                        </div>
                      ) : (
                        <div className="admin-row-line"><b>{u.fullName}</b></div>
                      )}
                      <div className="admin-row-line muted">{u.email}</div>
                    </div>
                    <div className="admin-actions">
                      {editingUserNameId === u._id ? (
                        <>
                          <button
                            type="button"
                            disabled={userNameSaving}
                            onClick={() => {
                              void (async () => {
                                const t = userNameDraft.trim();
                                if (!t) {
                                  setUserNameError("Nom bo'sh bo'lmasin");
                                  return;
                                }
                                setUserNameError("");
                                setUserNameSaving(true);
                                try {
                                  await onUpdateUserFullName(String(u._id), t);
                                  setEditingUserNameId("");
                                  setUserNameDraft("");
                                } catch (e) {
                                  setUserNameError((e as Error).message || "Saqlab bo'lmadi");
                                } finally {
                                  setUserNameSaving(false);
                                }
                              })();
                            }}
                          >
                            {userNameSaving ? "Saqlanmoqda..." : "Saqlash"}
                          </button>
                          <button
                            type="button"
                            className="ghost"
                            disabled={userNameSaving}
                            onClick={() => {
                              setEditingUserNameId("");
                              setUserNameDraft("");
                              setUserNameError("");
                            }}
                          >
                            Bekor
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => {
                              setEditingUserNameId(String(u._id));
                              setUserNameDraft(String(u.fullName || ""));
                              setUserNameError("");
                            }}
                          >
                            Nomni tahrirlash
                          </button>
                          {u.role !== "teacher" ? (
                            <button type="button" onClick={() => onApproval(u._id, "teacher")}>O&apos;qituvchi qilish</button>
                          ) : (
                            <button type="button" className="ghost" onClick={() => onApproval(u._id, "user")}>O&apos;quvchiga qaytarish</button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}

        {tab === "tests" && (
          <>
            <div className="admin-grid">
              <article className="admin-card">
                <h3>Testlar boshqaruvi</h3>
                <p className="muted">Savollar va javoblarni modal orqali kiriting — o&apos;qituvchi panelidagi kabi.</p>
                <button type="button" onClick={openNewTestModal}>
                  Yangi test qo&apos;shish
                </button>
              </article>
              <article className="admin-card">
                <h3>Barcha testlar</h3>
                <div className="admin-table">
                  {tests.map((t) => (
                    <div key={t._id} className="admin-row">
                      <div className="admin-row-lines">
                        <div className="admin-row-line"><b>{t.title}</b></div>
                        <div className="admin-row-line muted">{t.grade}</div>
                        <div className="admin-row-line muted">{t.subject}</div>
                        <div className="admin-row-line muted">Savollar: {t.questions?.length ?? 0}</div>
                        <div className="admin-row-line muted">Muallif: {t.owner?.fullName || "-"}</div>
                      </div>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => {
                            setEditingTestId(t._id);
                            setTestError("");
                            setTestDraft({
                              grade: t.grade,
                              subject: t.subject,
                              title: t.title,
                              maxScore: Number(t.maxScore || 0),
                              contentLang: t.contentLang === "en" ? "en" : undefined,
                              questions: t.questions?.length ? t.questions : buildDefaultDraft().questions,
                            });
                            setTestModalOpen(true);
                          }}
                        >
                          Tahrirlash
                        </button>
                        <button type="button" onClick={() => onDeleteTest(t._id)}>O&apos;chirish</button>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>

            {testModalOpen && (
              <div className="profile-modal-backdrop" onClick={() => resetTestDraft()}>
                <div className="profile-modal teacher-test-modal" onClick={(e) => e.stopPropagation()}>
                  <div className="profile-modal-head">
                    <h4>{editingTestId ? "Testni tahrirlash" : "Yangi test qo'shish"}</h4>
                    <button type="button" className="profile-modal-close" onClick={() => resetTestDraft()} aria-label="Yopish">✕</button>
                  </div>
                  <div className="profile-settings-panel teacher-test-scroll">
                    <div className="admin-form-row">
                      <select value={testDraft.grade} onChange={(e) => setTestDraft((p) => ({ ...p, grade: e.target.value }))}>
                        {gradeOptions.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                    <input value={testDraft.subject} onChange={(e) => setTestDraft((p) => ({ ...p, subject: e.target.value }))} placeholder="Fan" />
                    <input value={testDraft.title} onChange={(e) => setTestDraft((p) => ({ ...p, title: e.target.value }))} placeholder="Test nomi" />
                    <input type="number" min={0} value={testDraft.maxScore || 0} onChange={(e) => setTestDraft((p) => ({ ...p, maxScore: Number(e.target.value || 0) }))} placeholder="Maksimal ball (ixtiyoriy)" />
                    <label className="teacher-content-lang-en" style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={testDraft.contentLang === "en"}
                        onChange={(e) =>
                          setTestDraft((p) => ({
                            ...p,
                            contentLang: e.target.checked ? "en" : undefined,
                          }))
                        }
                      />
                      <span>
                        <strong>{t("teacher.contentLangEn")}</strong>
                        <span className="muted" style={{ display: "block", fontWeight: "normal", marginTop: "0.25rem" }}>{t("teacher.contentLangEnHint")}</span>
                      </span>
                    </label>

                    {testDraft.questions.map((q, qIndex) => (
                      <div key={qIndex} className="teacher-question-card">
                        <div className="teacher-question-head">
                          <span className="teacher-question-index">{qIndex + 1}.</span>
                          <input className="teacher-question-text-input" value={q.text} onChange={(e) => updateQuestion(qIndex, { text: e.target.value })} placeholder={`Savol ${qIndex + 1} matni`} />
                          <button type="button" className="ghost" onClick={() => removeQuestion(qIndex)}>Savolni o&apos;chirish</button>
                        </div>
                        <div className="teacher-points-row">
                          <label className="teacher-correct-only">
                            <input
                              type="checkbox"
                              checked={Boolean(q.usePoints)}
                              onChange={(e) => updateQuestion(qIndex, { usePoints: e.target.checked })}
                            />
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={Number(q.points || 1)}
                            onChange={(e) => updateQuestion(qIndex, { points: Number(e.target.value || 1) })}
                            className="teacher-small-input"
                            title="Savol bali"
                            disabled={!q.usePoints}
                          />
                        </div>
                        {q.answers.map((a, aIndex) => (
                          <div key={aIndex} className="teacher-answer-row">
                            <input value={a} onChange={(e) => updateAnswer(qIndex, aIndex, e.target.value)} placeholder={`Javob ${aIndex + 1}`} />
                            <label className="teacher-correct-only">
                              <input
                                type="checkbox"
                                checked={q.correctAnswerIndex === aIndex}
                                onChange={() => updateQuestion(qIndex, { correctAnswerIndex: aIndex })}
                              />
                            </label>
                          </div>
                        ))}
                        <div className="admin-actions">
                          <button type="button" className="ghost" onClick={() => addAnswer(qIndex)}>Javob qo&apos;shish</button>
                        </div>
                      </div>
                    ))}
                    <div className="admin-actions">
                      <button type="button" className="ghost" onClick={addQuestion}>Yangi savol qo&apos;shish</button>
                      <button type="button" className="ghost" onClick={() => resetTestDraft()}>Bekor qilish</button>
                      <button type="button" onClick={() => void saveTest()}>Saqlash</button>
                    </div>
                    {testError && <p className="phone-edit-error">{testError}</p>}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "ads" && (
          <div className="admin-grid">
            <article className="admin-card">
              <h3>{editingAdId ? "O'zgarmas reklamani tahrirlash" : "O'zgarmas reklama qo'shish"}</h3>
              <div className="admin-form">
                <input
                  value={adDraft.title}
                  onChange={(e) => setAdDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Sarlavha"
                />
                <textarea
                  value={adDraft.description}
                  onChange={(e) => setAdDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Qisqa matn"
                />
                <input
                  value={adDraft.linkUrl}
                  onChange={(e) => setAdDraft((p) => ({ ...p, linkUrl: e.target.value }))}
                  placeholder="https://havola"
                />
                <div className="admin-form-row">
                  <select value={adDraft.format} onChange={(e) => setAdDraft((p) => ({ ...p, format: e.target.value as "banner" | "popup" | "carousel" }))}>
                    <option value="banner">{t("admin.format.banner")}</option>
                    <option value="popup">{t("admin.format.popup")}</option>
                    <option value="carousel">{t("admin.format.carousel")}</option>
                  </select>
                  <select value={adDraft.placement} onChange={(e) => setAdDraft((p) => ({ ...p, placement: e.target.value }))}>
                    {AD_PLACEMENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div className="admin-form-row">
                  <input
                    type="number"
                    value={adDraft.priority}
                    onChange={(e) => setAdDraft((p) => ({ ...p, priority: Number(e.target.value || 0) }))}
                    placeholder={t("admin.priority")}
                  />
                  <label className="teacher-correct-only" style={{ gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={adDraft.isActive}
                      onChange={(e) => setAdDraft((p) => ({ ...p, isActive: e.target.checked }))}
                    />
                    {t("admin.active")}
                  </label>
                </div>
                <div className="admin-form-row">
                  <input type="datetime-local" value={adDraft.startAt} onChange={(e) => setAdDraft((p) => ({ ...p, startAt: e.target.value }))} />
                  <input type="datetime-local" value={adDraft.endAt} onChange={(e) => setAdDraft((p) => ({ ...p, endAt: e.target.value }))} />
                </div>
                <input ref={adFileRef} type="file" accept="image/*,video/*" />
                {adError ? <p className="phone-edit-error">{adError}</p> : null}
                <div className="admin-actions">
                  <button type="button" className="ghost" onClick={resetAdDraft}>Tozalash</button>
                  <button type="button" onClick={() => void saveAd()}>Saqlash</button>
                </div>
              </div>
            </article>
            <article className="admin-card">
              <h3>O'zgarmas reklamalar</h3>
              <div className="admin-table">
                {ads.map((ad) => (
                  <div key={ad._id} className="admin-row admin-row-valign-top">
                    <div className="admin-row-lines">
                      <div className="admin-row-line"><b>{ad.title}</b></div>
                      <div className="admin-row-line muted">{ad.format} · {ad.placement || "all-pages"}</div>
                      <div className="admin-row-line muted">{t("admin.priority")}: {Number(ad.priority || 0)} · {ad.isActive ? t("admin.active") : t("admin.inactive")}</div>
                    </div>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => {
                          setEditingAdId(String(ad._id));
                          setAdError("");
                          setAdDraft({
                            title: String(ad.title || ""),
                            description: String(ad.description || ""),
                            linkUrl: String(ad.linkUrl || ""),
                            format: (ad.format as "banner" | "popup" | "carousel") || "banner",
                            placement: String(ad.placement || "all-pages"),
                            isActive: Boolean(ad.isActive),
                            priority: Number(ad.priority || 0),
                            startAt: ad.startAt ? String(ad.startAt).slice(0, 16) : "",
                            endAt: ad.endAt ? String(ad.endAt).slice(0, 16) : "",
                          });
                          if (adFileRef.current) adFileRef.current.value = "";
                        }}
                      >
                        Tahrirlash
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const code = window.prompt("Reklamani o'chirish uchun kodni kiriting:");
                          if (code !== REQUIRE_CODE) {
                            setAdError("Kod noto'g'ri");
                            return;
                          }
                          void onDeleteAd(String(ad._id));
                        }}
                      >
                        O'chirish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        )}

        {tab === "stats" && (
          <div className="admin-grid">
            <article className="admin-card">
              <h3>O&apos;qituvchilar reytingi</h3>
              <div className="admin-stat-stack">
                {stats.teachers.map((t: any, idx: number) => (
                  <div key={idx} className="admin-stat-card">
                    <div className="admin-stat-card-title">{t.owner?.fullName || "Noma'lum"}</div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">Testlar</span>
                      <span className="admin-stat-v">{t.testsCount}</span>
                    </div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">Foydalanuvchilar</span>
                      <span className="admin-stat-v">{t.usersCount}</span>
                    </div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">Urinishlar</span>
                      <span className="admin-stat-v">{t.attempts}</span>
                    </div>
                  </div>
                ))}
                {!stats.teachers.length && <p className="muted">Hozircha statistika yo&apos;q.</p>}
              </div>
            </article>
            <article className="admin-card">
              <h3>Har bir test statistikasi</h3>
              <div className="admin-stat-stack">
                {stats.tests.map((s: any) => (
                  <div key={s.testId} className="admin-stat-card">
                    <div className="admin-stat-card-title">{s.title}</div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">Sinf</span>
                      <span className="admin-stat-v admin-stat-v--muted">{s.grade}</span>
                    </div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">Fan</span>
                      <span className="admin-stat-v admin-stat-v--muted">{s.subject}</span>
                    </div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">Foydalanuvchilar</span>
                      <span className="admin-stat-v">{s.usersCount}</span>
                    </div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">O&apos;rtacha %</span>
                      <span className="admin-stat-v">{s.avgPercent}</span>
                    </div>
                    <div className="admin-stat-kv">
                      <span className="admin-stat-k">O&apos;rtacha ball</span>
                      <span className="admin-stat-v">{s.avgScore}</span>
                    </div>
                    {Array.isArray(s.participantNames) && s.participantNames.length > 0 ? (
                      <div className="admin-stat-kv">
                        <span className="admin-stat-k">Ishtirokchilar</span>
                        <span className="admin-stat-v admin-stat-v--multiline admin-participant-names">{s.participantNames.join(", ")}</span>
                      </div>
                    ) : null}
                  </div>
                ))}
                {!stats.tests.length && <p className="muted">Hozircha test statistikasi yo&apos;q.</p>}
              </div>
            </article>
          </div>
        )}

        {tab === "content" && (
          <div className="admin-grid">
            <article className="admin-card">
              <h3>Bo'lim</h3>
              <div className="admin-tabs">
                <button type="button" className={contentTarget === "news" ? "active" : ""} onClick={() => selectContentTarget("news")}>Yangiliklar</button>
                <button type="button" className={contentTarget === "achievements" ? "active" : ""} onClick={() => selectContentTarget("achievements")}>Yutuqlar</button>
                <button type="button" className={contentTarget === "teachers" ? "active" : ""} onClick={() => selectContentTarget("teachers")}>O'qituvchilar</button>
              </div>
              <form className="admin-form" onSubmit={submitContent}>
                {contentTarget === "news" && (
                  <>
                    <input value={contentForm.titleUz} onChange={(e) => setContentForm((p) => ({ ...p, titleUz: e.target.value }))} placeholder="Sarlavha (UZ)" required />
                    <input value={contentForm.titleEn} onChange={(e) => setContentForm((p) => ({ ...p, titleEn: e.target.value }))} placeholder="Title (EN)" required />
                    <input value={contentForm.titleRu} onChange={(e) => setContentForm((p) => ({ ...p, titleRu: e.target.value }))} placeholder="Заголовок (RU)" required />
                    <input value={contentForm.shortTextUz} onChange={(e) => setContentForm((p) => ({ ...p, shortTextUz: e.target.value }))} placeholder="Qisqa matn (UZ)" required />
                    <input value={contentForm.shortTextEn} onChange={(e) => setContentForm((p) => ({ ...p, shortTextEn: e.target.value }))} placeholder="Short text (EN)" required />
                    <input value={contentForm.shortTextRu} onChange={(e) => setContentForm((p) => ({ ...p, shortTextRu: e.target.value }))} placeholder="Краткий текст (RU)" required />
                    <textarea value={contentForm.fullTextUz} onChange={(e) => setContentForm((p) => ({ ...p, fullTextUz: e.target.value }))} placeholder="To'liq matn (UZ)" required />
                    <textarea value={contentForm.fullTextEn} onChange={(e) => setContentForm((p) => ({ ...p, fullTextEn: e.target.value }))} placeholder="Full text (EN)" required />
                    <textarea value={contentForm.fullTextRu} onChange={(e) => setContentForm((p) => ({ ...p, fullTextRu: e.target.value }))} placeholder="Полный текст (RU)" required />
                    <input value={contentForm.videoUrl} onChange={(e) => setContentForm((p) => ({ ...p, videoUrl: e.target.value }))} placeholder="Video URL (ixtiyoriy)" />
                    <input ref={contentFileRef} name="file" type="file" />
                  </>
                )}
                {contentTarget === "achievements" && (
                  <>
                    <input value={contentForm.nameUz} onChange={(e) => setContentForm((p) => ({ ...p, nameUz: e.target.value }))} placeholder="Nomi (UZ)" required />
                    <input value={contentForm.nameEn} onChange={(e) => setContentForm((p) => ({ ...p, nameEn: e.target.value }))} placeholder="Name (EN)" required />
                    <input value={contentForm.nameRu} onChange={(e) => setContentForm((p) => ({ ...p, nameRu: e.target.value }))} placeholder="Название (RU)" required />
                    <textarea value={contentForm.descriptionUz} onChange={(e) => setContentForm((p) => ({ ...p, descriptionUz: e.target.value }))} placeholder="Tavsif (UZ)" required />
                    <textarea value={contentForm.descriptionEn} onChange={(e) => setContentForm((p) => ({ ...p, descriptionEn: e.target.value }))} placeholder="Description (EN)" required />
                    <textarea value={contentForm.descriptionRu} onChange={(e) => setContentForm((p) => ({ ...p, descriptionRu: e.target.value }))} placeholder="Описание (RU)" required />
                    <input value={contentForm.videoUrl} onChange={(e) => setContentForm((p) => ({ ...p, videoUrl: e.target.value }))} placeholder="Video URL (ixtiyoriy)" />
                    <input ref={contentFileRef} name="file" type="file" />
                  </>
                )}
                {contentTarget === "teachers" && (
                  <>
                    <div className="admin-form-row">
                      <input value={contentForm.firstName} onChange={(e) => setContentForm((p) => ({ ...p, firstName: e.target.value }))} placeholder="Ism" required />
                      <input value={contentForm.lastName} onChange={(e) => setContentForm((p) => ({ ...p, lastName: e.target.value }))} placeholder="Familiya" required />
                    </div>
                    <input value={contentForm.middleName} onChange={(e) => setContentForm((p) => ({ ...p, middleName: e.target.value }))} placeholder="Otasining ismi" />
                    <input value={contentForm.subjectUz} onChange={(e) => setContentForm((p) => ({ ...p, subjectUz: e.target.value }))} placeholder="Lavozim/Fan (UZ)" required />
                    <input value={contentForm.subjectEn} onChange={(e) => setContentForm((p) => ({ ...p, subjectEn: e.target.value }))} placeholder="Role/Subject (EN)" required />
                    <input value={contentForm.subjectRu} onChange={(e) => setContentForm((p) => ({ ...p, subjectRu: e.target.value }))} placeholder="Должность/Предмет (RU)" required />
                    <textarea value={contentForm.descriptionUz} onChange={(e) => setContentForm((p) => ({ ...p, descriptionUz: e.target.value }))} placeholder="Tavsif (UZ)" required />
                    <textarea value={contentForm.descriptionEn} onChange={(e) => setContentForm((p) => ({ ...p, descriptionEn: e.target.value }))} placeholder="Description (EN)" required />
                    <textarea value={contentForm.descriptionRu} onChange={(e) => setContentForm((p) => ({ ...p, descriptionRu: e.target.value }))} placeholder="Описание (RU)" required />
                    <input ref={contentFileRef} name="file" type="file" accept="image/*" />
                    <small className="muted">Rasm formati: 3:4 (masalan 900x1200)</small>
                  </>
                )}
                {contentError && <p className="muted" style={{ color: "#b02020", marginTop: 6 }}>{contentError}</p>}
                <div className="admin-actions">
                  <button type="submit">{editingId ? "Saqlash" : "Qo'shish"}</button>
                  {editingId && (
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => {
                        setEditingId("");
                        resetContentForm();
                        setContentError("");
                      }}
                    >
                      Bekor qilish
                    </button>
                  )}
                </div>
              </form>
            </article>
            <article className="admin-card">
              <h3>Ro'yxat</h3>
              <div className="admin-table">
                {list.map((it) => (
                  <div key={it._id} className="admin-row">
                    <div className="admin-row-lines">
                      <div className="admin-row-line"><b>{it.title || it.name || `${it.firstName || ""} ${it.lastName || ""}`.trim()}</b></div>
                      {(it.shortText || it.description || it.subject) ? (
                        <div className="admin-row-line muted">{it.shortText || it.description || it.subject}</div>
                      ) : null}
                    </div>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => {
                          setEditingId(it._id);
                          setContentForm(itemToContentForm(it));
                          if (contentFileRef.current) contentFileRef.current.value = "";
                          setContentError("");
                        }}
                      >
                        Tahrirlash
                      </button>
                      <button onClick={() => onDelete(contentTarget, it._id)}>O'chirish</button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
