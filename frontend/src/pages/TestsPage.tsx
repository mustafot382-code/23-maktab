import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { TestItem, TestLeaderboardRow } from "../types";
import { useI18n } from "../i18n";

function fillTemplate(template: string, vars: Record<string, string | number>) {
  let s = template;
  for (const [k, v] of Object.entries(vars)) {
    s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}

type Props = {
  categories: { _id: string; name?: string }[];
  tests: TestItem[];
  leaderboardTop: TestLeaderboardRow[];
  onSubmitTest: (id: string, answers: number[]) => Promise<{ score?: number; percent?: number }>;
};

export default function TestsPage({ categories, tests, leaderboardTop, onSubmitTest }: Props) {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams<{ grade?: string }>();
  const formatGradeLabel = (grade: string) => {
    const m = String(grade).match(/^(\d{1,2})-sinf$/i);
    if (!m) return grade;
    return fillTemplate(t("tests.gradeFormat"), { n: m[1] });
  };
  const queryGrade = useMemo(() => new URLSearchParams(location.search).get("grade")?.trim() || "", [location.search]);
  const isGradeRoute = Boolean(params.grade || queryGrade);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [activeTest, setActiveTest] = useState<TestItem | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [result, setResult] = useState<{ score?: number; percent?: number } | null>(null);
  const grades = categories.length ? categories.map((c) => c.name || "").filter(Boolean) : Array.from({ length: 11 }, (_, i) => `${i + 1}-sinf`);
  const gradeCards = useMemo(
    () =>
      grades.map((g) => ({
        grade: g,
        subjectsCount: new Set(tests.filter((t) => t.grade === g).map((t) => t.subject)).size,
      })),
    [grades, tests]
  );
  const visibleByGrade = useMemo(() => tests.filter((t) => t.grade === selectedGrade), [tests, selectedGrade]);
  const subjectGroups = useMemo(
    () =>
      Array.from(
        visibleByGrade.reduce((acc, t) => {
          if (!acc.has(t.subject)) acc.set(t.subject, []);
          acc.get(t.subject)!.push(t);
          return acc;
        }, new Map<string, TestItem[]>())
      ).map(([subject, list]) => ({
        subject,
        testsCount: list.length,
        titleGroups: Array.from(
          list.reduce((m, t) => {
            if (!m.has(t.title)) m.set(t.title, []);
            m.get(t.title)!.push(t);
            return m;
          }, new Map<string, TestItem[]>())
        ).map(([title, items]) => ({ title, items })),
      })),
    [visibleByGrade]
  );
  const activeSubjectGroup = subjectGroups.find((s) => s.subject === selectedSubject) || null;

  useEffect(() => {
    const fromPath = decodeURIComponent(String(params.grade || "")).trim();
    if (fromPath) {
      setSelectedGrade(fromPath);
      setSelectedSubject("");
      return;
    }
    if (!queryGrade) {
      setSelectedGrade("");
      return;
    }
    setSelectedGrade(queryGrade);
    setSelectedSubject("");
  }, [params.grade, queryGrade]);

  const openTest = (test: TestItem) => {
    setActiveTest(test);
    setAnswers(Array.from({ length: test.questions.length }, () => -1));
    setCurrentQuestion(0);
    setResult(null);
  };

  const submit = async () => {
    if (!activeTest) return;
    const res = await onSubmitTest(activeTest._id, answers);
    setResult(res);
  };

  return (
    <section className="cards test-cards">
      <h2>{t("tests.pageTitle")}</h2>
      <div className="test-leaderboard" aria-label={t("tests.leaderboardAria")}>
        <h3 className="test-leaderboard-title">{t("tests.leaderboardTitle")}</h3>
        <p className="muted test-leaderboard-hint">{t("tests.leaderboardHint")}</p>
        {leaderboardTop.length === 0 ? (
          <p className="muted test-leaderboard-empty">{t("tests.leaderboardEmpty")}</p>
        ) : (
          <ol className="test-leaderboard-list">
            {leaderboardTop.map((row, i) => (
              <li key={`${row.name}-${i}`} className={`test-leaderboard-row rank-${i + 1}`}>
                <span className="test-lb-medal" aria-hidden="true">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</span>
                <span className="test-lb-rank">{i + 1}</span>
                <span className="test-lb-name">{row.name}</span>
                <span className="test-lb-score">
                  {row.score} {t("tests.pointsUnit")}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {!isGradeRoute && (
        <>
          <p>{t("tests.pickGrade")}</p>
          <div className="class-grid">
            {gradeCards.map((card) => (
              <article
                key={card.grade}
                className={`class-card ${selectedGrade === card.grade ? "selected" : ""}`}
                onClick={() => {
                  navigate(`/test-ishlash/${encodeURIComponent(card.grade)}`);
                  setSelectedSubject("");
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(`/test-ishlash/${encodeURIComponent(card.grade)}`);
                    setSelectedSubject("");
                  }
                }}
              >
                <h3 className="class-card-title">{formatGradeLabel(card.grade)}</h3>
                <p className="class-card-subtitle">{fillTemplate(t("tests.subjectsCount"), { count: card.subjectsCount })}</p>
              </article>
            ))}
          </div>
        </>
      )}

      {!!selectedGrade && (
        <section className="test-browser">
          <h3>{fillTemplate(t("tests.subjectsForGrade"), { grade: formatGradeLabel(selectedGrade) })}</h3>
          <div className="test-subject-grid">
            {subjectGroups.map((group) => (
              <article key={group.subject} className={`test-subject-card ${selectedSubject === group.subject ? "active" : ""}`}>
                <button
                  type="button"
                  className="test-subject-head"
                  onClick={() => setSelectedSubject((prev) => (prev === group.subject ? "" : group.subject))}
                >
                  <b>{group.subject}</b>
                  <span>{fillTemplate(t("tests.testsCount"), { count: group.testsCount })}</span>
                </button>

                {selectedSubject === group.subject && (
                  <div className="test-title-list">
                    {group.titleGroups.map((tg) => (
                      <div key={tg.title} className="test-title-card">
                        <div className="test-title-head">
                          <strong>{tg.title}</strong>
                          <small>{fillTemplate(t("tests.variantsCount"), { count: tg.items.length })}</small>
                        </div>
                        <div className="admin-table">
                          {tg.items.map((testItem, idx) => (
                            <div key={testItem._id} className="admin-row">
                              <div className="muted">
                                {fillTemplate(t("tests.variantRow"), { v: idx + 1, q: testItem.questions.length })}
                              </div>
                              <button type="button" onClick={() => openTest(testItem)}>{t("tests.start")}</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>

          {!activeSubjectGroup && !subjectGroups.length ? <p className="muted">{t("tests.emptyGrade")}</p> : null}
        </section>
      )}

      {activeTest && (
        <div className="profile-modal-backdrop" onClick={() => setActiveTest(null)}>
          <div className="profile-modal test-run-modal" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head test-run-head">
              <div className="test-run-title-wrap">
                <span className="test-run-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <rect x="6" y="3.5" width="12" height="17" rx="2.2" />
                    <path d="M9 8.2h6M9 12h6M9 15.8h4.1" />
                  </svg>
                </span>
                <h4>{activeTest.title}</h4>
              </div>
              <button type="button" className="profile-modal-close" onClick={() => setActiveTest(null)} aria-label={t("tests.close")}>✕</button>
            </div>
            <div className="profile-settings-panel test-run-body">
              {!result && (
                <>
                  {activeTest.questions[currentQuestion] && (
                    <div className="test-question-card">
                      <div className="test-question-headline">
                        <span className="test-question-badge">{currentQuestion + 1}.</span>
                        <p><b>{activeTest.questions[currentQuestion].text}</b></p>
                      </div>
                      {activeTest.questions[currentQuestion].answers.map((a, aIdx) => (
                        <label key={aIdx} className={`test-answer-option ${answers[currentQuestion] === aIdx ? "selected" : ""}`}>
                          <input
                            type="checkbox"
                            checked={answers[currentQuestion] === aIdx}
                            onChange={() => setAnswers((prev) => prev.map((v, i) => (i === currentQuestion ? aIdx : v)))}
                          />
                          {a}
                        </label>
                      ))}
                    </div>
                  )}
                  <div className="test-run-actions">
                    {currentQuestion > 0 && (
                      <button type="button" className="test-prev-btn" onClick={() => setCurrentQuestion((q) => Math.max(0, q - 1))}>
                        {t("tests.prev")}
                      </button>
                    )}
                    {currentQuestion < activeTest.questions.length - 1 ? (
                      <button
                        type="button"
                        className="test-next-btn"
                        onClick={() => setCurrentQuestion((q) => Math.min(activeTest.questions.length - 1, q + 1))}
                        disabled={answers[currentQuestion] < 0}
                      >
                        {t("tests.next")}
                      </button>
                    ) : (
                      <button type="button" className="test-next-btn" onClick={submit} disabled={answers[currentQuestion] < 0}>{t("tests.finish")}</button>
                    )}
                  </div>
                </>
              )}
              {result && (
                <div className="test-summary-card">
                  <h5>{t("tests.doneTitle")}</h5>
                  <div className="test-result-box">
                    <p className="muted test-result-text">
                      {fillTemplate(t("tests.resultScore"), { score: result.score ?? 0, unit: t("tests.pointsUnit") })}
                    </p>
                    <strong className="test-result-percent">{result.percent ?? 0}%</strong>
                  </div>
                  <div className="test-summary-grid">
                    <div><span>{t("tests.labelGrade")}</span><strong>{formatGradeLabel(activeTest.grade)}</strong></div>
                    <div><span>{t("tests.labelSubject")}</span><strong>{activeTest.subject}</strong></div>
                  </div>
                </div>
              )}
              {result && (
                <div className="test-run-actions">
                  <button type="button" className="test-prev-btn" onClick={() => setActiveTest(null)}>{t("tests.close")}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
