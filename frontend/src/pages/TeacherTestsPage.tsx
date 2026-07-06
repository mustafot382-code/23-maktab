import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TestItem, User } from "../types";
import { useI18n } from "../i18n";

function fillTemplate(template: string, vars: Record<string, string | number>) {
  let s = template;
  for (const [k, v] of Object.entries(vars)) {
    s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}

type Props = {
  user: User | null;
  /** Asl ma'lumot (tahrirlash/saqlash uchun). */
  tests: TestItem[];
  /** Ko'rsatish uchun tarjima qilingan nusxa (sarlavha va savol matnlari). */
  displayTests: TestItem[];
  categories: { _id: string; name?: string }[];
  onCreateTest: (payload: Omit<TestItem, "_id">) => Promise<void>;
  onUpdateTest: (id: string, payload: Partial<TestItem>) => Promise<void>;
  onDeleteTest: (id: string) => Promise<void>;
  onFetchStats: () => Promise<{ tests: any[]; teachers: any[] }>;
};

export default function TeacherTestsPage({ user, tests, displayTests, categories, onCreateTest, onUpdateTest, onDeleteTest, onFetchStats }: Props) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const formatGradeLabel = (grade: string) => {
    const m = String(grade).match(/^(\d{1,2})-sinf$/i);
    if (!m) return grade;
    return fillTemplate(t("tests.gradeFormat"), { n: m[1] });
  };
  const [stats, setStats] = useState<{ tests: any[]; teachers: any[] }>({ tests: [], teachers: [] });
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [teacherError, setTeacherError] = useState("");
  const [editingTestId, setEditingTestId] = useState("");
  const [openGrades, setOpenGrades] = useState<Record<string, boolean>>({});

  const gradeOptions = useMemo(
    () => (categories.length ? categories.map((c) => c.name || "").filter(Boolean) : Array.from({ length: 11 }, (_, i) => `${i + 1}-sinf`)),
    [categories]
  );

  const myTests = useMemo(() => tests.filter((t) => String(t.owner?._id) === String(user?.id)), [tests, user?.id]);

  const rawById = useMemo(() => new Map(tests.map((tt) => [String(tt._id), tt])), [tests]);
  const labelById = useMemo(() => new Map(displayTests.map((tt) => [String(tt._id), tt])), [displayTests]);
  const showTitle = (id: string) => labelById.get(String(id))?.title || rawById.get(String(id))?.title || "";

  const gradesOrdered = useMemo(() => {
    const uniq = [...new Set(myTests.map((t) => t.grade))];
    return uniq.sort((a, b) => {
      const na = parseInt(String(a).replace(/\D/g, ""), 10) || 0;
      const nb = parseInt(String(b).replace(/\D/g, ""), 10) || 0;
      if (na && nb && na !== nb) return na - nb;
      return String(a).localeCompare(String(b), "uz");
    });
  }, [myTests]);

  useEffect(() => {
    onFetchStats().then(setStats).catch(() => setStats({ tests: [], teachers: [] }));
  }, [onFetchStats, user?.id, myTests.length]);

  useEffect(() => {
    setOpenGrades((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (!gradesOrdered.includes(k)) delete next[k];
      });
      return next;
    });
  }, [gradesOrdered]);

  const myStats = useMemo(
    () => stats.tests.filter((s: any) => String(s.owner?._id) === String(user?.id)),
    [stats.tests, user?.id]
  );

  const statByTestId = useMemo(() => {
    const m = new Map<string, any>();
    myStats.forEach((s: any) => m.set(String(s.testId), s));
    return m;
  }, [myStats]);

  const [testDraft, setTestDraft] = useState<Omit<TestItem, "_id">>({
    grade: "1-sinf",
    subject: "",
    title: "",
    maxScore: 0,
    contentLang: undefined,
    questions: [{ text: "", answers: ["", ""], correctAnswerIndex: 0, points: 1, usePoints: false }],
  });

  const openNewModal = () => {
    setEditingTestId("");
    setTeacherError("");
    setTestDraft({
      grade: gradeOptions[0] || "1-sinf",
      subject: "",
      title: "",
      maxScore: 0,
      contentLang: undefined,
      questions: [{ text: "", answers: ["", ""], correctAnswerIndex: 0, points: 1, usePoints: false }],
    });
    setTeacherModalOpen(true);
  };

  const closeModal = () => {
    setTeacherModalOpen(false);
    setEditingTestId("");
    setTeacherError("");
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
    if (!testDraft.subject.trim() || !testDraft.title.trim()) return setTeacherError(t("teacher.errSubjectTitle"));
    if (!testDraft.questions.length) return setTeacherError(t("teacher.errQuestions"));
    if (testDraft.questions.some((q) => !q.text.trim() || q.answers.length < 2 || q.answers.some((a) => !a.trim()))) {
      return setTeacherError(t("teacher.errFillAnswers"));
    }
    const enteredPassword = window.prompt("Saqlash uchun parolni kiriting:");
    if (enteredPassword !== "0206") {
      setTeacherError("Parol noto'g'ri");
      window.alert("Parol noto'g'ri");
      return;
    }
    setTeacherError("");
    try {
      if (editingTestId) await onUpdateTest(editingTestId, testDraft);
      else await onCreateTest(testDraft);
      closeModal();
      setTestDraft({
        grade: gradeOptions[0] || "1-sinf",
        subject: "",
        title: "",
        maxScore: 0,
        questions: [{ text: "", answers: ["", ""], correctAnswerIndex: 0, points: 1, usePoints: false }],
      });
      onFetchStats().then(setStats).catch(() => {});
    } catch (e) {
      setTeacherError((e as Error).message || t("teacher.errSave"));
    }
  };

  const toggleGrade = (grade: string) => {
    setOpenGrades((p) => ({ ...p, [grade]: !p[grade] }));
  };

  return (
    <section className="profile-page teacher-tests-page">
      <div className="teacher-tests-head">
        <button type="button" className="teacher-back-btn" onClick={() => navigate("/profil")}>
          {t("teacher.backToProfile")}
        </button>
        <div className="teacher-tests-head-text">
          <h2>{t("teacher.pageTitle")}</h2>
          <p className="muted">{t("teacher.pageSubtitle")}</p>
        </div>
        <button type="button" className="profile-logout-btn" onClick={openNewModal}>
          {t("teacher.newTest")}
        </button>
      </div>

      {!gradesOrdered.length ? (
        <article className="profile-card">
          <p className="muted">{t("teacher.emptyHint")}</p>
        </article>
      ) : (
        <div className="teacher-grade-accordion">
          {gradesOrdered.map((grade) => {
            const testsInGrade = myTests.filter((t) => t.grade === grade);
            const isOpen = openGrades[grade] === true;
            return (
              <article key={grade} className="teacher-grade-panel">
                <button type="button" className="teacher-grade-toggle" onClick={() => toggleGrade(grade)} aria-expanded={isOpen}>
                  <span className="teacher-grade-title">
                    <strong>{formatGradeLabel(grade)}</strong>
                    <span className="muted">{fillTemplate(t("tests.testsCount"), { count: testsInGrade.length })}</span>
                  </span>
                  <span className="teacher-grade-chevron" aria-hidden="true">{isOpen ? "▼" : "▶"}</span>
                </button>
                {isOpen && (
                  <div className="teacher-grade-body">
                    <div className="admin-table teacher-tests-in-grade">
                      {testsInGrade.map((testItem) => (
                        <div key={testItem._id} className="admin-row admin-row-valign-top">
                          <div className="admin-row-lines">
                            <div className="admin-row-line"><b>{showTitle(testItem._id)}</b></div>
                            <div className="admin-row-line muted">
                              {fillTemplate(t("teacher.subjectQuestions"), { subject: testItem.subject, count: testItem.questions.length })}
                            </div>
                          </div>
                          <div className="admin-actions">
                            <button
                              type="button"
                              className="ghost"
                              onClick={() => {
                                const raw = rawById.get(String(testItem._id)) || testItem;
                                setEditingTestId(raw._id);
                                setTestDraft({
                                  grade: raw.grade,
                                  subject: raw.subject,
                                  title: raw.title,
                                  maxScore: Number(raw.maxScore || 0),
                                  contentLang: raw.contentLang === "en" ? "en" : undefined,
                                  questions: raw.questions,
                                });
                                setTeacherError("");
                                setTeacherModalOpen(true);
                              }}
                            >
                              {t("teacher.edit")}
                            </button>
                            <button type="button" onClick={() => void onDeleteTest(String(testItem._id))}>{t("teacher.delete")}</button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <h4 className="teacher-grade-stats-title">{fillTemplate(t("teacher.statsTitle"), { grade: formatGradeLabel(grade) })}</h4>
                    <div className="admin-stat-stack">
                      {testsInGrade.map((testItem) => {
                        const s = statByTestId.get(String(testItem._id));
                        if (!s) {
                          return (
                            <div key={testItem._id} className="admin-stat-card admin-stat-card--muted">
                              <div className="admin-stat-card-title">{showTitle(testItem._id)}</div>
                              <p className="muted" style={{ margin: 0 }}>{t("teacher.noStatYet")}</p>
                            </div>
                          );
                        }
                        return (
                          <div key={testItem._id} className="admin-stat-card">
                            <div className="admin-stat-card-title">{showTitle(testItem._id)}</div>
                            <div className="admin-stat-kv">
                              <span className="admin-stat-k">{t("tests.labelSubject")}</span>
                              <span className="admin-stat-v admin-stat-v--muted">{testItem.subject}</span>
                            </div>
                            <div className="admin-stat-kv">
                              <span className="admin-stat-k">{t("teacher.statUsers")}</span>
                              <span className="admin-stat-v">{s.usersCount}</span>
                            </div>
                            <div className="admin-stat-kv">
                              <span className="admin-stat-k">{t("teacher.statAvgPercent")}</span>
                              <span className="admin-stat-v">{s.avgPercent}</span>
                            </div>
                            <div className="admin-stat-kv">
                              <span className="admin-stat-k">{t("teacher.statAvgScore")}</span>
                              <span className="admin-stat-v">{s.avgScore}</span>
                            </div>
                            {Array.isArray(s.participantNames) && s.participantNames.length > 0 ? (
                              <div className="admin-stat-kv">
                                <span className="admin-stat-k">{t("teacher.statParticipants")}</span>
                                <span className="admin-stat-v admin-stat-v--multiline admin-participant-names">{s.participantNames.join(", ")}</span>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {teacherModalOpen && (
        <div className="profile-modal-backdrop" onClick={closeModal}>
          <div className="profile-modal teacher-test-modal" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h4>{editingTestId ? t("teacher.modalEdit") : t("teacher.modalNew")}</h4>
              <button type="button" className="profile-modal-close" onClick={closeModal} aria-label={t("profile.closeAria")}>✕</button>
            </div>
            <div className="profile-settings-panel teacher-test-scroll">
              <div className="admin-form-row">
                <select value={testDraft.grade} onChange={(e) => setTestDraft((p) => ({ ...p, grade: e.target.value }))}>
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>{formatGradeLabel(g)}</option>
                  ))}
                </select>
              </div>
              <input value={testDraft.subject} onChange={(e) => setTestDraft((p) => ({ ...p, subject: e.target.value }))} placeholder={t("teacher.phSubject")} />
              <input value={testDraft.title} onChange={(e) => setTestDraft((p) => ({ ...p, title: e.target.value }))} placeholder={t("teacher.phTestTitle")} />
              <input type="number" min={0} value={testDraft.maxScore || 0} onChange={(e) => setTestDraft((p) => ({ ...p, maxScore: Number(e.target.value || 0) }))} placeholder={t("teacher.phMaxScore")} />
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
                    <input
                      className="teacher-question-text-input"
                      value={q.text}
                      onChange={(e) => updateQuestion(qIndex, { text: e.target.value })}
                      placeholder={fillTemplate(t("teacher.questionTextPh"), { n: qIndex + 1 })}
                    />
                    <button type="button" className="ghost" onClick={() => removeQuestion(qIndex)}>{t("teacher.removeQuestion")}</button>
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
                      title={t("teacher.questionPoints")}
                      disabled={!q.usePoints}
                    />
                  </div>
                  {q.answers.map((a, aIndex) => (
                    <div key={aIndex} className="teacher-answer-row">
                      <input
                        value={a}
                        onChange={(e) => updateAnswer(qIndex, aIndex, e.target.value)}
                        placeholder={fillTemplate(t("teacher.answerPh"), { n: aIndex + 1 })}
                      />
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
                    <button type="button" className="ghost" onClick={() => addAnswer(qIndex)}>{t("teacher.addAnswer")}</button>
                  </div>
                </div>
              ))}
              <div className="admin-actions">
                <button type="button" className="ghost" onClick={addQuestion}>{t("teacher.addQuestion")}</button>
                <button type="button" onClick={() => void saveTest()}>{t("profile.save")}</button>
              </div>
              {teacherError && <p className="phone-edit-error">{teacherError}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
