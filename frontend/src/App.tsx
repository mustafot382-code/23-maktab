import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import "./App.css";
import { API, USER_IMAGE_PATH, mainNavItems } from "./constants";
import type { AdItem, Item, TestItem, TestResultItem, TestLeaderboardRow, User } from "./types";
import { useI18n } from "./i18n";
import type { Language } from "./i18n";
import { translateBatch } from "./translateClient";
import { applyContentTranslations, collectContentStrings, mergeTranslatedTestsIntoResults } from "./contentTranslate";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import NewsPage from "./pages/NewsPage";
import AchievementsPage from "./pages/AchievementsPage";
import AboutPage from "./pages/AboutPage";
import TeachersPage from "./pages/TeachersPage";
import ContactPage from "./pages/ContactPage";
import TestsPage from "./pages/TestsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPage from "./pages/AdminPage";
import ProfilePage from "./pages/ProfilePage";
import TeacherTestsPage from "./pages/TeacherTestsPage";
import NewsDetailPage from "./pages/NewsDetailPage";
import TeacherDetailPage from "./pages/TeacherDetailPage";
import AchievementDetailPage from "./pages/AchievementDetailPage";
import ErrorPage from "./pages/ErrorPage";

type MockStoredUser = {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: "admin" | "teacher" | "user";
  teacherApproval: "pending" | "approved" | "rejected";
  phone?: string;
  username?: string;
  avatar?: string;
};

type MockTest = {
  _id: string;
  owner: { _id: string; fullName?: string; email?: string; role?: "admin" | "teacher" | "user" };
  grade: string;
  subject: string;
  title: string;
  maxScore?: number;
  contentLang?: "en";
  questions: { text: string; answers: string[]; correctAnswerIndex: number; points?: number; usePoints?: boolean }[];
};
type MockResult = { _id: string; user: string; test: string; score: number; percent: number };

const MOCK_USERS_KEY = "m23_mock_users";
const MOCK_TESTS_KEY = "m23_mock_tests";
const MOCK_RESULTS_KEY = "m23_mock_results";
const MOCK_NEWS_KEY = "m23_mock_news";
const MOCK_ACHIEVEMENTS_KEY = "m23_mock_achievements";
const MOCK_TEACHERS_KEY = "m23_mock_teachers";
const MOCK_LOCATION_KEY = "m23_mock_location";
const MOCK_ADS_KEY = "m23_mock_ads";
const MOCK_TOKEN_PREFIX = "mock-token:";
const LAST_EMAIL_KEY = "m23_last_email";
const REAL_ADMIN_LOGIN = "maktab23";
const defaultPopupAdByLang = (lang: Language): AdItem => {
  if (lang === "en") {
    return {
      _id: "default-popup-ad",
      title: "Site creator",
      description: "Site creator: Muso. Tap to open Telegram.",
      linkUrl: "https://t.me/muso_0206",
      format: "popup",
      placement: "all-pages",
      isActive: true,
      priority: 100,
    };
  }
  if (lang === "ru") {
    return {
      _id: "default-popup-ad",
      title: "Создатель сайта",
      description: "Создатель сайта: Muso. Нажмите, чтобы открыть Telegram.",
      linkUrl: "https://t.me/muso_0206",
      format: "popup",
      placement: "all-pages",
      isActive: true,
      priority: 100,
    };
  }
  return {
    _id: "default-popup-ad",
    title: "Sayt yaratuvchisi",
    description: "Sayt yaratuvchisi: Muso. Ustiga bosib telegramga o'ting.",
    linkUrl: "https://t.me/muso_0206",
    format: "popup",
    placement: "all-pages",
    isActive: true,
    priority: 100,
  };
};

const normalizeLogin = (value: unknown) => String(value || "").trim().toLowerCase();

const ensureMockData = () => {
  const raw = localStorage.getItem(MOCK_USERS_KEY);
  const list: MockStoredUser[] = raw ? JSON.parse(raw) : [];
  const hasAdmin = list.some((u) => u.email === "maktab23");
  if (!hasAdmin) {
    list.push({
      id: crypto.randomUUID(),
      fullName: "Maktab 23 Admin",
      email: "maktab23",
      password: "mnalyb45m",
      role: "admin",
      teacherApproval: "approved",
    });
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(list));
  } else if (!raw) {
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(list));
  }
};

const getMockUsers = (): MockStoredUser[] => {
  ensureMockData();
  return JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || "[]");
};

const saveMockUsers = (users: MockStoredUser[]) => localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
const getMockTests = (): MockTest[] => JSON.parse(localStorage.getItem(MOCK_TESTS_KEY) || "[]");
const saveMockTests = (tests: MockTest[]) => localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(tests));
const getMockResults = (): MockResult[] => JSON.parse(localStorage.getItem(MOCK_RESULTS_KEY) || "[]");
const saveMockResults = (results: MockResult[]) => localStorage.setItem(MOCK_RESULTS_KEY, JSON.stringify(results));

function shortLeaderName(fullName: string) {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "Foydalanuvchi";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1]}`;
}

function computeMockLeaderboardTop(): TestLeaderboardRow[] {
  const results = getMockResults();
  const users = getMockUsers();
  const byUser = new Map<string, number>();
  for (const r of results) {
    const uid = String(r.user || "");
    if (!uid) continue;
    byUser.set(uid, (byUser.get(uid) || 0) + Number(r.score || 0));
  }
  return [...byUser.entries()]
    .map(([uid, score]) => {
      const u = users.find((x) => x.id === uid);
      return { name: shortLeaderName(u?.fullName || u?.email || ""), score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, 3);
}
const getMockItems = (key: string): Item[] => JSON.parse(localStorage.getItem(key) || "[]");
const saveMockItems = (key: string, list: Item[]) => localStorage.setItem(key, JSON.stringify(list));
const getMockLocation = () => JSON.parse(localStorage.getItem(MOCK_LOCATION_KEY) || "{}");
const getMockAds = (): AdItem[] => JSON.parse(localStorage.getItem(MOCK_ADS_KEY) || "[]");
const saveMockAds = (ads: AdItem[]) => localStorage.setItem(MOCK_ADS_KEY, JSON.stringify(ads));
const toMediaUrl = (value?: string) => {
  if (!value) return "";
  if (value.startsWith("data:")) return value;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${API.replace(/\/api$/, "")}${value}`;
  return `${API.replace(/\/api$/, "")}/${value}`;
};
const getAdVideoUrl = (ad?: AdItem | null) => {
  const raw = String(ad?.videoUrl || ad?.video || "");
  return toMediaUrl(raw);
};
const ensurePopupAdInList = (ads: AdItem[], _lang: Language): AdItem[] => {
  const list = Array.isArray(ads) ? ads : [];
  return list;
};
const ensureDefaultMockAd = (lang: Language) => {
  const list = getMockAds();
  if (list.length > 0) return;
  saveMockAds([defaultPopupAdByLang(lang)]);
};
const resolvePlacementFromPath = (pathname: string): string => {
  if (pathname === "/boshsahifa" || pathname === "/") return "home";
  if (pathname.startsWith("/yangiliklar")) return "news";
  if (pathname.startsWith("/yutuqlarimiz")) return "achievements";
  if (pathname.startsWith("/oqituvchilar-haqida")) return "teachers";
  if (pathname.startsWith("/test-ishlash")) return "tests";
  if (pathname.startsWith("/aloqa")) return "contact";
  if (pathname.startsWith("/biz-haqimizda")) return "about";
  if (pathname.startsWith("/profil")) return "profile";
  return "all-pages";
};

const localizedField = (row: Record<string, any>, key: string, lang: Language): string => {
  const i18n = row?.[`${key}I18n`];
  const translated = i18n?.[lang];
  if (typeof translated === "string" && translated.trim()) return translated;
  const uzValue = i18n?.uz;
  if (typeof uzValue === "string" && uzValue.trim()) return uzValue;
  return String(row?.[key] ?? "");
};

const localizeContentForLang = (news: Item[], achievements: Item[], teachers: Item[], lang: Language) => {
  const localizedNews = news.map((n) => ({
    ...n,
    title: localizedField(n, "title", lang),
    shortText: localizedField(n, "shortText", lang),
    fullText: localizedField(n, "fullText", lang),
  }));
  const localizedAchievements = achievements.map((a) => ({
    ...a,
    name: localizedField(a, "name", lang),
    description: localizedField(a, "description", lang),
  }));
  const localizedTeachers = teachers.map((t) => ({
    ...t,
    subject: localizedField(t, "subject", lang),
    description: localizedField(t, "description", lang),
  }));
  return { localizedNews, localizedAchievements, localizedTeachers };
};

const createMockToken = (userId: string) => `${MOCK_TOKEN_PREFIX}${userId}`;
const getUserIdFromToken = (value: string) => (value.startsWith(MOCK_TOKEN_PREFIX) ? value.slice(MOCK_TOKEN_PREFIX.length) : "");
const decodeJwtPayload = (token: string) => {
  try {
    const part = token.split(".")[1] || "";
    const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4 || 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};
const setLastEmail = (email: string) => {
  const normalized = normalizeLogin(email);
  if (normalized) localStorage.setItem(LAST_EMAIL_KEY, normalized);
};
const getLastEmail = () => normalizeLogin(localStorage.getItem(LAST_EMAIL_KEY) || "");
const isGmail = (value: string) => /@gmail\.com$/i.test(value.trim());
const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Faylni o'qib bo'lmadi"));
    reader.readAsDataURL(file);
  });

function App() {
  const { t, lang } = useI18n();
  const [aboutOpen, setAboutOpen] = useState(false);
  const [token, setToken] = useState(sessionStorage.getItem("token") || "");
  const [user, setUser] = useState<User | null>(null);
  const [news, setNews] = useState<Item[]>([]);
  const [achievements, setAchievements] = useState<Item[]>([]);
  const [teachers, setTeachers] = useState<Item[]>([]);
  const [locationData, setLocationData] = useState<Record<string, string>>({});
  const [tests, setTests] = useState<TestItem[]>([]);
  const [ads, setAds] = useState<AdItem[]>([]);
  const [myResults, setMyResults] = useState<TestResultItem[]>([]);
  const [categories, setCategories] = useState<Item[]>([]);
  const [users, setUsers] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [heroImage, setHeroImage] = useState(USER_IMAGE_PATH);
  const [sessionReady, setSessionReady] = useState(() => !sessionStorage.getItem("token"));
  const [testLeaderboardTop, setTestLeaderboardTop] = useState<TestLeaderboardRow[]>([]);
  const [displayNews, setDisplayNews] = useState<Item[]>([]);
  const [displayAchievements, setDisplayAchievements] = useState<Item[]>([]);
  const [displayTeachers, setDisplayTeachers] = useState<Item[]>([]);
  const [displayLocationData, setDisplayLocationData] = useState<Record<string, string>>({});
  const [displayTests, setDisplayTests] = useState<TestItem[]>([]);
  const [displayCategories, setDisplayCategories] = useState<Item[]>([]);
  const [displayAds, setDisplayAds] = useState<AdItem[]>([]);
  const [popupAdId, setPopupAdId] = useState("");
  const [popupShownOnce, setPopupShownOnce] = useState(false);

  const routerLocation = useLocation();
  const navigate = useNavigate();
  const isAuthPage = routerLocation.pathname === "/kirish" || routerLocation.pathname === "/royxatdan-otish";
  const isAdminRoute = routerLocation.pathname.startsWith("/admin");
  const hideGlobalLayout = isAuthPage || isAdminRoute;
  const isKnownRoute =
    routerLocation.pathname === "/" ||
    routerLocation.pathname === "/boshsahifa" ||
    routerLocation.pathname === "/yangiliklar" ||
    routerLocation.pathname.startsWith("/yangiliklar/") ||
    routerLocation.pathname === "/yutuqlarimiz" ||
    routerLocation.pathname.startsWith("/yutuqlarimiz/") ||
    routerLocation.pathname === "/biz-haqimizda" ||
    routerLocation.pathname === "/oqituvchilar-haqida" ||
    routerLocation.pathname.startsWith("/oqituvchilar-haqida/") ||
    routerLocation.pathname === "/aloqa" ||
    routerLocation.pathname === "/test-ishlash" ||
    routerLocation.pathname.startsWith("/test-ishlash/") ||
    routerLocation.pathname === "/profil" ||
    routerLocation.pathname === "/profil/mening-testlarim" ||
    routerLocation.pathname === "/kirish" ||
    routerLocation.pathname === "/royxatdan-otish" ||
    routerLocation.pathname === "/admin";
  const disableNavbarActive = !isAuthPage && !isAdminRoute && !isKnownRoute;
  const isMockToken = token.startsWith(MOCK_TOKEN_PREFIX);
  const newsDetailId = routerLocation.pathname.startsWith("/yangiliklar/") ? routerLocation.pathname.split("/")[2] : "";
  const selectedNews = displayNews.find((n) => String(n._id) === String(newsDetailId)) || null;
  const teacherDetailId =
    routerLocation.pathname.startsWith("/oqituvchilar-haqida/") && routerLocation.pathname.split("/")[2]
      ? decodeURIComponent(routerLocation.pathname.split("/")[2])
      : "";
  const selectedTeacher = displayTeachers.find((row) => String(row._id) === String(teacherDetailId)) || null;
  const achievementDetailId =
    routerLocation.pathname.startsWith("/yutuqlarimiz/") && routerLocation.pathname.split("/")[2]
      ? decodeURIComponent(routerLocation.pathname.split("/")[2])
      : "";
  const selectedAchievement = displayAchievements.find((a) => String(a._id) === String(achievementDetailId)) || null;
  const displayMyResults = useMemo(
    () => mergeTranslatedTestsIntoResults(myResults, displayTests),
    [myResults, displayTests]
  );
  const localizedNavItems = mainNavItems.map((item) => {
    const keyMap: Record<string, string> = {
      "/boshsahifa": "nav.home",
      "/yangiliklar": "nav.news",
      "/yutuqlarimiz": "nav.achievements",
      "/test-ishlash": "nav.tests",
      "/aloqa": "nav.contact",
    };
    return { ...item, label: t(keyMap[item.path] || item.label) };
  });
  const activeAds = useMemo(() => {
    const now = new Date();
    const currentPlacement = resolvePlacementFromPath(routerLocation.pathname);
    return displayAds
      .filter((ad) => {
        if (ad.isActive === false) return false;
        const startsOk = !ad.startAt || new Date(ad.startAt) <= now;
        const endsOk = !ad.endAt || new Date(ad.endAt) >= now;
        const placement = String(ad.placement || "all-pages");
        const placementOk = placement === "all-pages" || placement === currentPlacement;
        return startsOk && endsOk && placementOk;
      })
      .sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0));
  }, [displayAds, routerLocation.pathname]);
  const bannerAds = useMemo(() => activeAds.filter((x) => x.format === "banner"), [activeAds]);
  const carouselAds = useMemo(() => activeAds.filter((x) => x.format === "carousel"), [activeAds]);
  const popupAds = useMemo(() => activeAds.filter((x) => x.format === "popup"), [activeAds]);

  useEffect(() => {
    if (hideGlobalLayout) {
      setPopupAdId("");
      return;
    }
    if (popupShownOnce) return;
    setPopupAdId(popupAds[0]?._id || "");
    if (popupAds[0]?._id) setPopupShownOnce(true);
  }, [popupAds, hideGlobalLayout, popupShownOnce]);

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(""), 2500);
  };

  const api = async (path: string, options?: RequestInit) => {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options?.headers || {}) },
    });
    if (!res.ok) throw new Error((await res.json()).message || "Xatolik");
    return res.json();
  };

  const load = async () => {
    setLoading(true);

    const fetchPublicJson = async (path: string) => {
      const res = await fetch(`${API}${path}`, { headers: { "Content-Type": "application/json" } });
      if (!res.ok) {
        let msg = "Xatolik";
        try {
          const j = await res.json();
          msg = (j as { message?: string }).message || msg;
        } catch {
          /* ignore */
        }
        throw new Error(msg);
      }
      return res.json();
    };

    const pullPublicCore = async () => {
      const [n, a, tch, l, c, adList] = await Promise.all([
        fetchPublicJson("/news"),
        fetchPublicJson("/achievements"),
        fetchPublicJson("/teachers"),
        fetchPublicJson("/location"),
        fetchPublicJson("/categories"),
        fetchPublicJson("/ads"),
      ]);
      setNews(n);
      setAchievements(a);
      setTeachers(tch);
      setLocationData(l || {});
      setCategories(c);
      setAds(ensurePopupAdInList(Array.isArray(adList) ? adList : [], lang));
    };

    const applyOfflinePublicFallback = () => {
      ensureDefaultMockAd(lang);
      setNews(getMockItems(MOCK_NEWS_KEY));
      setAchievements(getMockItems(MOCK_ACHIEVEMENTS_KEY));
      setTeachers(getMockItems(MOCK_TEACHERS_KEY));
      setLocationData(getMockLocation());
      setAds(getMockAds());
    };

    if (!token) {
      setUser(null);
      setTests([]);
      setMyResults([]);
      setUsers([]);
      try {
        await pullPublicCore();
      } catch (e) {
        const msg = (e as Error).message || "Xatolik";
        if (msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("networkerror")) {
          applyOfflinePublicFallback();
        } else {
          showToast(msg);
        }
      }
      try {
        const lr = await fetch(`${API}/tests/leaderboard-top`);
        if (lr.ok) setTestLeaderboardTop(await lr.json());
        else setTestLeaderboardTop([]);
      } catch {
        setTestLeaderboardTop([]);
      }
      setLoading(false);
      setSessionReady(true);
      return;
    }

    if (isMockToken) {
      const mockUserId = getUserIdFromToken(token);
      const mockUsers = getMockUsers();
      const current = mockUsers.find((u) => u.id === mockUserId);
      if (!current) {
        sessionStorage.removeItem("token");
        setToken("");
        setUser(null);
        setLoading(false);
        setSessionReady(true);
        return;
      }
      setLastEmail(current.email);
      setUser({
        id: current.id,
        fullName: current.fullName,
        email: current.email,
        role: current.role,
        phone: current.phone || "",
        username: current.username || "",
        avatar: current.avatar || "",
      });
      setUsers(
        mockUsers.map((u) => ({
          _id: u.id,
          fullName: u.fullName,
          email: u.email,
          role: u.role,
          teacherApproval: u.teacherApproval,
          phone: u.phone || "",
          username: u.username || "",
        }))
      );
      setCategories(Array.from({ length: 11 }, (_, i) => ({ _id: `c-${i + 1}`, name: `${i + 1}-sinf` })) as Item[]);
      try {
        await pullPublicCore();
      } catch {
        applyOfflinePublicFallback();
      }
      setTests(getMockTests() as unknown as TestItem[]);
      const mine = getMockResults()
        .filter((r) => r.user === mockUserId)
        .map((r) => ({ _id: r._id, score: r.score, percent: r.percent, test: getMockTests().find((t) => t._id === r.test) }))
        .filter((r) => r.test) as TestResultItem[];
      setMyResults(mine);
      setTestLeaderboardTop(computeMockLeaderboardTop());
      setLoading(false);
      setSessionReady(true);
      return;
    }
    try {
      await pullPublicCore();
      const me = await api("/me");
      const safeEmail = normalizeLogin((me as User)?.email) || getLastEmail();
      if (safeEmail) setLastEmail(safeEmail);
      const m = me as User & { profileUsername?: string };
      setUser({
        id: String(m.id),
        fullName: m.fullName,
        email: safeEmail || m.email,
        role: m.role,
        phone: m.phone ?? "",
        username: m.username || m.profileUsername || "",
        avatar: m.avatar ?? "",
      });
      setTests(await api("/tests"));
      try {
        const adList = await api(me.role === "admin" ? "/admin/ads" : "/ads");
        setAds(ensurePopupAdInList(Array.isArray(adList) ? adList : [], lang));
      } catch {
        setAds(ensurePopupAdInList([], lang));
      }
      setMyResults(await api("/my-results"));
      if (me.role === "admin") {
        try {
          setUsers(await api("/users"));
        } catch {
          setUsers([]);
        }
      }
      try {
        const lr = await fetch(`${API}/tests/leaderboard-top`);
        if (lr.ok) setTestLeaderboardTop(await lr.json());
        else setTestLeaderboardTop([]);
      } catch {
        setTestLeaderboardTop([]);
      }
    } catch (e) {
      const msg = (e as Error).message || "Xatolik";
      showToast(msg);
      const lower = msg.toLowerCase();
      if (
        lower.includes("token") ||
        lower.includes("jwt") ||
        lower.includes("unauthorized") ||
        lower.includes("ruxsat") ||
        lower.includes("forbidden")
      ) {
        sessionStorage.removeItem("token");
        setToken("");
        setUser(null);
      }
      if (msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("serverga ulanib bo'lmadi")) {
        applyOfflinePublicFallback();
      }
    } finally {
      setLoading(false);
      setSessionReady(true);
    }
  };

  useEffect(() => { load(); }, [token]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const localized = localizeContentForLang(news, achievements, teachers, lang);
      if (lang === "uz") {
        if (!cancelled) {
          setDisplayNews(localized.localizedNews);
          setDisplayAchievements(localized.localizedAchievements);
          setDisplayTeachers(localized.localizedTeachers);
          setDisplayLocationData(locationData || {});
          setDisplayTests(tests);
          setDisplayCategories(categories);
          setDisplayAds(ads);
        }
        return;
      }
      const payload = {
        news: localized.localizedNews,
        achievements: localized.localizedAchievements,
        teachers: localized.localizedTeachers,
        locationData: locationData || {},
        tests,
        categories,
        ads,
      };
      const strings = collectContentStrings(payload);
      if (!strings.length) {
        if (!cancelled) {
          setDisplayNews(localized.localizedNews);
          setDisplayAchievements(localized.localizedAchievements);
          setDisplayTeachers(localized.localizedTeachers);
          setDisplayLocationData(locationData || {});
          setDisplayTests(tests);
          setDisplayCategories(categories);
          setDisplayAds(ads);
        }
        return;
      }
      try {
        const tr = await translateBatch(strings, lang);
        if (cancelled) return;
        const applied = applyContentTranslations(tr, payload);
        setDisplayNews(applied.news);
        setDisplayAchievements(applied.achievements);
        setDisplayTeachers(applied.teachers);
        setDisplayLocationData(applied.locationData);
        setDisplayTests(applied.tests);
        setDisplayCategories(applied.categories);
        setDisplayAds(applied.ads);
      } catch {
        if (!cancelled) {
          setDisplayNews(localized.localizedNews);
          setDisplayAchievements(localized.localizedAchievements);
          setDisplayTeachers(localized.localizedTeachers);
          setDisplayLocationData(locationData || {});
          setDisplayTests(tests);
          setDisplayCategories(categories);
          setDisplayAds(ads);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [lang, news, achievements, teachers, locationData, tests, categories, ads]);

  const goToPath = (path: string, isProtected = false) => {
    if (!token && isProtected) { showToast(t("app.loginRequired")); navigate("/kirish"); return; }
    navigate(path);
  };

  const submitLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = normalizeLogin(form.get("email"));
    const password = String(form.get("password") || "");
    if (!email || !password) return t("app.usernamePasswordRequired");
    try {
      const res = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setLastEmail(email);
      setSessionReady(false);
      sessionStorage.setItem("token", res.token);
      setToken(res.token);
      navigate(res.user?.role === "admin" ? "/admin" : "/boshsahifa");
      showToast(t("app.welcome"));
      return null;
    } catch (error) {
      const msg = (error as Error).message;
      if (msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("serverga ulanib bo'lmadi")) {
        if (email === REAL_ADMIN_LOGIN) {
          return t("app.adminBackendOnly");
        }
        const match = getMockUsers().find((u) => u.email === email && u.password === password);
        if (!match) return t("app.userNotFound");
        if (match.role === "admin") {
          return t("app.adminMockDisabled");
        }
        const mockToken = createMockToken(match.id);
        setLastEmail(match.email);
        setSessionReady(false);
        sessionStorage.setItem("token", mockToken);
        setToken(mockToken);
        navigate(match.role === "admin" ? "/admin" : "/boshsahifa");
        showToast(t("app.mockLogin"));
        return null;
      }
      if (msg.toLowerCase().includes("login xato")) return t("app.userNotFound");
      return msg || t("app.userNotFound");
    }
  };

  const submitRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const fullName = String(form.get("fullName") || "").trim();
    const email = normalizeLogin(form.get("email"));
    const password = String(form.get("password") || "");
    const confirmPassword = String(form.get("confirmPassword") || "");
    if (!fullName || !email || !password || !confirmPassword) return t("app.fieldsRequired");
    if (!isGmail(email)) return t("app.gmailOnly");
    if (password !== confirmPassword) return t("app.passwordMismatch");
    try {
      await api("/auth/register", { method: "POST", body: JSON.stringify({ fullName, email, password, confirmPassword }) });
      showToast(t("app.registerSuccess"));
      navigate("/kirish");
      return null;
    } catch (error) {
      const msg = (error as Error).message;
      if (msg.toLowerCase().includes("email band")) return t("app.loginTaken");
      if (msg.toLowerCase().includes("failed to fetch")) {
        const mockUsers = getMockUsers();
        if (mockUsers.some((u) => u.email === email)) return t("app.loginTaken");
        mockUsers.push({
          id: crypto.randomUUID(),
          fullName,
          email,
          password,
          role: "user",
          teacherApproval: "approved",
        });
        saveMockUsers(mockUsers);
        showToast(t("app.mockRegister"));
        navigate("/kirish");
        return null;
      }
      return msg || t("app.registerError");
    }
  };

  const submitGoogleAuth = async (credential: string, mode: "login" | "register") => {
    try {
      const res = await api("/auth/google", { method: "POST", body: JSON.stringify({ credential, mode }) });
      setLastEmail(String(res?.user?.email || ""));
      setSessionReady(false);
      sessionStorage.setItem("token", res.token);
      setToken(res.token);
      navigate(res.user?.role === "admin" ? "/admin" : "/boshsahifa");
      showToast(res.message || t("app.googleLogin"));
      return null;
    } catch (error) {
      const msg = (error as Error).message || "";
      const canFallback = msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("serverga ulanib bo'lmadi");
      if (!canFallback) return msg || t("app.googleAuthError");

      const payload = decodeJwtPayload(credential);
      const email = normalizeLogin(payload?.email);
      const fullName = String(payload?.name || payload?.given_name || t("app.googleUser")).trim();
      if (!email) return t("app.googleUserParse");
      setLastEmail(email);

      const mockUsers = getMockUsers();
      let user = mockUsers.find((u) => u.email === email);
      let created = false;
      if (mode === "login" && !user) return t("app.googleNotRegistered");
      if (!user) {
        user = {
          id: crypto.randomUUID(),
          fullName,
          email,
          password: `google-${Date.now()}`,
          role: "user",
          teacherApproval: "approved",
        };
        mockUsers.push(user);
        saveMockUsers(mockUsers);
        created = true;
      }

      const mockToken = createMockToken(user.id);
      setSessionReady(false);
      sessionStorage.setItem("token", mockToken);
      setToken(mockToken);
      navigate("/boshsahifa");
      showToast(
        mode === "register"
          ? created
            ? t("app.googleMockRegister")
            : t("app.googleMockExists")
          : t("app.googleMockLogin")
      );
      return null;
    }
  };

  const updateMyProfile = async (payload: { fullName: string; phone: string; username: string; avatar: string }) => {
    if (isMockToken) {
      const mockUserId = getUserIdFromToken(token);
      const mockUsers = getMockUsers();
      const idx = mockUsers.findIndex((u) => u.id === mockUserId);
      if (idx < 0) throw new Error("Foydalanuvchi topilmadi");
      const next = {
        ...mockUsers[idx],
        fullName: payload.fullName,
        phone: payload.phone,
        username: payload.username,
        avatar: payload.avatar,
      };
      mockUsers[idx] = next;
      saveMockUsers(mockUsers);
      const testsList = getMockTests();
      testsList.forEach((t) => {
        if (t.owner && String(t.owner._id) === String(mockUserId)) {
          t.owner = { ...t.owner, fullName: payload.fullName, email: next.email, role: next.role };
        }
      });
      saveMockTests(testsList);
      await load();
      showToast(t("app.profileUpdated"));
      return;
    }
    await api("/me", { method: "PATCH", body: JSON.stringify(payload) });
    await load();
    showToast(t("app.profileUpdated"));
  };

  const updateUserFullName = async (id: string, fullName: string) => {
    const name = fullName.trim();
    if (!name) throw new Error("Foydalanuvchi nomi bo'sh bo'lmasin");
    if (isMockToken) {
      const mockUsers = getMockUsers();
      const idx = mockUsers.findIndex((u) => u.id === id);
      if (idx < 0) throw new Error("Foydalanuvchi topilmadi");
      mockUsers[idx] = { ...mockUsers[idx], fullName: name };
      saveMockUsers(mockUsers);
      const testsList = getMockTests();
      testsList.forEach((tr) => {
        if (tr.owner && String(tr.owner._id) === String(id)) {
          tr.owner = { ...tr.owner, fullName: name };
        }
      });
      saveMockTests(testsList);
      await load();
      showToast(t("app.userNameUpdated"));
      return;
    }
    await api(`/users/${id}`, { method: "PATCH", body: JSON.stringify({ fullName: name }) });
    await load();
    showToast(t("app.userNameUpdated"));
  };

  const handleApproval = async (id: string, role: "teacher" | "user") => {
    if (isMockToken) {
      const mockUsers = getMockUsers();
      const idx = mockUsers.findIndex((u) => u.id === id);
      if (idx >= 0) {
        mockUsers[idx].teacherApproval = role === "teacher" ? "approved" : "rejected";
        mockUsers[idx].role = role;
        saveMockUsers(mockUsers);
        await load();
      }
      return;
    }
    await api(`/users/${id}/teacher-approval`, { method: "PUT", body: JSON.stringify({ role }) });
    load();
  };

  const createTest = async (payload: Omit<TestItem, "_id">) => {
    if (isMockToken) {
      const uid = getUserIdFromToken(token);
      const u = getMockUsers().find((x) => x.id === uid);
      const list = getMockTests();
      list.unshift({
        _id: crypto.randomUUID(),
        owner: { _id: uid, fullName: u?.fullName, email: u?.email, role: u?.role },
        grade: payload.grade,
        subject: payload.subject,
        title: payload.title,
        maxScore: Number(payload.maxScore || 0),
        ...(payload.contentLang === "en" ? { contentLang: "en" as const } : {}),
        questions: payload.questions,
      });
      saveMockTests(list);
      await load();
      return;
    }
    try {
      await api("/tests", { method: "POST", body: JSON.stringify(payload) });
      await load();
    } catch (e) {
      if (!(e as Error).message.toLowerCase().includes("failed to fetch")) throw e;
      const uid = getUserIdFromToken(token);
      const u = getMockUsers().find((x) => x.id === uid);
      const list = getMockTests();
      list.unshift({
        _id: crypto.randomUUID(),
        owner: { _id: uid, fullName: u?.fullName, email: u?.email, role: u?.role },
        grade: payload.grade,
        subject: payload.subject,
        title: payload.title,
        maxScore: Number(payload.maxScore || 0),
        ...(payload.contentLang === "en" ? { contentLang: "en" as const } : {}),
        questions: payload.questions,
      });
      saveMockTests(list);
      await load();
    }
  };
  const updateTest = async (id: string, payload: Partial<TestItem>) => {
    if (isMockToken) {
      const list = getMockTests();
      const idx = list.findIndex((t) => t._id === id);
      if (idx >= 0) {
        const merged = { ...list[idx], ...payload } as MockTest;
        if (payload.contentLang !== "en") delete merged.contentLang;
        list[idx] = merged;
      }
      saveMockTests(list);
      await load();
      return;
    }
    await api(`/tests/${id}`, { method: "PUT", body: JSON.stringify(payload) });
    await load();
  };
  const deleteTest = async (id: string) => {
    if (isMockToken) {
      saveMockTests(getMockTests().filter((t) => t._id !== id));
      saveMockResults(getMockResults().filter((r) => r.test !== id));
      await load();
      return;
    }
    await api(`/tests/${id}`, { method: "DELETE" });
    await load();
  };
  const createAd = async (payload: FormData) => {
    if (isMockToken) {
      const list = getMockAds();
      const file = payload.get("file");
      const image = file instanceof File && file.size > 0 ? await fileToDataUrl(file) : "";
      const row: AdItem = {
        _id: crypto.randomUUID(),
        title: String(payload.get("title") || "").trim(),
        description: String(payload.get("description") || "").trim(),
        linkUrl: String(payload.get("linkUrl") || "").trim(),
        format: (String(payload.get("format") || "banner") as "banner" | "popup" | "carousel"),
        placement: String(payload.get("placement") || "all-pages"),
        isActive: String(payload.get("isActive") || "true").toLowerCase() !== "false",
        priority: Number(payload.get("priority") || 0),
        startAt: String(payload.get("startAt") || "") || undefined,
        endAt: String(payload.get("endAt") || "") || undefined,
        image,
      };
      list.unshift(row);
      saveMockAds(list);
      await load();
      return;
    }
    const res = await fetch(`${API}/admin/ads`, {
      method: "POST",
      body: payload,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
    if (!res.ok) throw new Error((await res.json()).message || "Xatolik");
    await load();
  };
  const updateAd = async (id: string, payload: FormData) => {
    if (isMockToken) {
      const list = getMockAds();
      const idx = list.findIndex((x) => String(x._id) === String(id));
      if (idx >= 0) {
        const file = payload.get("file");
        const image = file instanceof File && file.size > 0 ? await fileToDataUrl(file) : list[idx].image;
        list[idx] = {
          ...list[idx],
          title: String(payload.get("title") || "").trim(),
          description: String(payload.get("description") || "").trim(),
          linkUrl: String(payload.get("linkUrl") || "").trim(),
          format: (String(payload.get("format") || "banner") as "banner" | "popup" | "carousel"),
          placement: String(payload.get("placement") || "all-pages"),
          isActive: String(payload.get("isActive") || "true").toLowerCase() !== "false",
          priority: Number(payload.get("priority") || 0),
          startAt: String(payload.get("startAt") || "") || undefined,
          endAt: String(payload.get("endAt") || "") || undefined,
          image,
        };
      }
      saveMockAds(list);
      await load();
      return;
    }
    const res = await fetch(`${API}/admin/ads/${id}`, {
      method: "PUT",
      body: payload,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
    if (!res.ok) throw new Error((await res.json()).message || "Xatolik");
    await load();
  };
  const deleteAd = async (id: string) => {
    if (isMockToken) {
      saveMockAds(getMockAds().filter((x) => String(x._id) !== String(id)));
      await load();
      return;
    }
    await api(`/admin/ads/${id}`, { method: "DELETE" });
    await load();
  };
  const submitTest = async (id: string, answers: number[]) => {
    if (isMockToken) {
      const uid = getUserIdFromToken(token);
      const t = getMockTests().find((x) => x._id === id);
      if (!t) return { score: 0, percent: 0 };
      let score = 0;
      let maxByQuestions = 0;
      t.questions.forEach((q, i) => {
        const pts = q.usePoints ? Number(q.points || 1) : 0;
        maxByQuestions += pts;
        if (Number(answers[i]) === Number(q.correctAnswerIndex)) score += pts;
      });
      const baseMax = Number(t.maxScore || 0) > 0 ? Number(t.maxScore) : maxByQuestions;
      const percent = baseMax > 0 ? Number(((score / baseMax) * 100).toFixed(2)) : 0;
      const results = getMockResults();
      results.push({ _id: crypto.randomUUID(), user: uid, test: t._id, score, percent });
      saveMockResults(results);
      await load();
      return { score, percent };
    }
    const res = await api(`/tests/${id}/submit`, { method: "POST", body: JSON.stringify({ answers }) });
    try {
      setMyResults(await api("/my-results"));
    } catch {
      // ignore refresh errors
    }
    try {
      const lr = await fetch(`${API}/tests/leaderboard-top`);
      if (lr.ok) setTestLeaderboardTop(await lr.json());
    } catch {
      // ignore
    }
    return res;
  };
  const fetchTestStats = async () => {
    if (isMockToken) {
      const list = getMockTests();
      const results = getMockResults();
      const mockUsers = getMockUsers();
      const testsStats = list.map((t) => {
        const own = results.filter((r) => r.test === t._id);
        const usersCount = new Set(own.map((r) => r.user)).size;
        const attempts = own.length;
        const avgPercent = attempts ? Number((own.reduce((s, r) => s + Number(r.percent || 0), 0) / attempts).toFixed(2)) : 0;
        const avgScore = attempts ? Number((own.reduce((s, r) => s + Number(r.score || 0), 0) / attempts).toFixed(2)) : 0;
        const nameById = new Map<string, string>();
        for (const r of own) {
          const uid = String(r.user || "");
          if (!uid || nameById.has(uid)) continue;
          const u = mockUsers.find((x) => x.id === uid);
          nameById.set(uid, u?.fullName?.trim() || u?.email || "Noma'lum");
        }
        const participantNames = [...nameById.values()];
        return {
          testId: t._id,
          title: t.title,
          grade: t.grade,
          subject: t.subject,
          usersCount,
          attempts,
          avgPercent,
          avgScore,
          maxScore: Number(t.maxScore || 0),
          owner: t.owner,
          participantNames,
        };
      });
      const teachers = Array.from(
        testsStats.reduce((acc, s) => {
          const key = String(s.owner?._id || "");
          const prev = acc.get(key) || { owner: s.owner, usersCount: 0, attempts: 0, testsCount: 0 };
          prev.usersCount += s.usersCount;
          prev.attempts += s.attempts;
          prev.testsCount += 1;
          acc.set(key, prev);
          return acc;
        }, new Map<string, any>())
      ).map(([, v]) => v);
      return { tests: testsStats, teachers };
    }
    return api("/tests/stats");
  };

  const formCrud = async (target: "news" | "achievements" | "teachers", method: "POST" | "PUT", id: string, formData: FormData) => {
    const url = id ? `/${target}/${id}` : `/${target}`;
    const res = await fetch(`${API}${url}`, {
      method,
      body: formData,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
    if (!res.ok) throw new Error((await res.json()).message || "Xatolik");
    await load();
  };

  const deleteContent = async (target: "news" | "achievements" | "teachers", id: string) => {
    await api(`/${target}/${id}`, { method: "DELETE" });
    await load();
  };

  const logout = () => {
    sessionStorage.removeItem("token");
    setToken("");
    setUser(null);
    setSessionReady(true);
    window.location.replace("/boshsahifa");
  };

  return (
    <div className="page">
      {toast && <div className="toast">{toast}</div>}
      {loading && <div className="loader">{t("app.loading")}</div>}

      {!hideGlobalLayout && <Navbar pathName={routerLocation.pathname} aboutOpen={aboutOpen} setAboutOpen={setAboutOpen} items={localizedNavItems} onGo={goToPath} onNavigate={navigate} isAuthenticated={Boolean(token)} disableActive={disableNavbarActive} />}
      <Routes>
        <Route path="/" element={<Navigate to="/boshsahifa" replace />} />
        <Route
          path="/boshsahifa"
          element={
            <HomePage
              news={displayNews}
              bannerAds={bannerAds}
              carouselAds={carouselAds}
              heroImage={heroImage}
              setHeroImage={setHeroImage}
              onNavigate={navigate}
              isAuthenticated={Boolean(token)}
            />
          }
        />
        <Route path="/yangiliklar" element={<NewsPage news={displayNews} onNavigate={navigate} />} />
        <Route path="/yangiliklar/:id" element={<NewsDetailPage item={selectedNews} onNavigate={navigate} />} />
        <Route path="/yutuqlarimiz" element={<AchievementsPage achievements={displayAchievements} onNavigate={navigate} />} />
        <Route path="/yutuqlarimiz/:id" element={<AchievementDetailPage item={selectedAchievement} onNavigate={navigate} />} />
        <Route path="/biz-haqimizda" element={<AboutPage />} />
        <Route path="/oqituvchilar-haqida" element={<TeachersPage teachers={displayTeachers} onNavigate={navigate} />} />
        <Route path="/oqituvchilar-haqida/:id" element={<TeacherDetailPage teacher={selectedTeacher} onNavigate={navigate} />} />
        <Route path="/aloqa" element={<ContactPage locationData={displayLocationData} />} />
        <Route path="/test-ishlash" element={<ProtectedRoute token={token} user={user} authSettled={sessionReady}><TestsPage categories={displayCategories} tests={displayTests} leaderboardTop={testLeaderboardTop} onSubmitTest={submitTest} /></ProtectedRoute>} />
        <Route path="/test-ishlash/:grade" element={<ProtectedRoute token={token} user={user} authSettled={sessionReady}><TestsPage categories={displayCategories} tests={displayTests} leaderboardTop={testLeaderboardTop} onSubmitTest={submitTest} /></ProtectedRoute>} />
        <Route path="/profil" element={<ProtectedRoute token={token} user={user} authSettled={sessionReady}><ProfilePage user={user} onLogout={logout} onUpdateProfile={updateMyProfile} myResults={displayMyResults} /></ProtectedRoute>} />
        <Route
          path="/profil/mening-testlarim"
          element={
            <ProtectedRoute token={token} user={user} teacherOnly authSettled={sessionReady}>
              <TeacherTestsPage user={user} tests={tests} displayTests={displayTests} categories={categories} onCreateTest={createTest} onUpdateTest={updateTest} onDeleteTest={deleteTest} onFetchStats={fetchTestStats} />
            </ProtectedRoute>
          }
        />
        <Route path="/kirish" element={<LoginPage onSubmit={submitLogin} onGoogleAuth={(credential) => submitGoogleAuth(credential, "login")} />} />
        <Route path="/royxatdan-otish" element={<RegisterPage onSubmit={submitRegister} onGoogleAuth={(credential) => submitGoogleAuth(credential, "register")} />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute token={token} user={user} adminOnly redirectUnauthorizedToError authSettled={sessionReady}>
              <AdminPage
                users={users}
                news={news}
                achievements={achievements}
                teachers={teachers}
                categories={categories}
                ads={displayAds}
                onApproval={handleApproval}
                onUpdateUserFullName={updateUserFullName}
                onLogout={logout}
                onCreate={(t, fd) => formCrud(t, "POST", "", fd)}
                onUpdate={(t, id, fd) => formCrud(t, "PUT", id, fd)}
                onDelete={deleteContent}
                tests={tests}
                onCreateTest={createTest}
                onUpdateTest={updateTest}
                onDeleteTest={deleteTest}
                onCreateAd={createAd}
                onUpdateAd={updateAd}
                onDeleteAd={deleteAd}
                onFetchStats={fetchTestStats}
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<ErrorPage />} />
      </Routes>

      {!hideGlobalLayout && popupAdId ? (
        <div className="profile-modal-backdrop" onClick={() => setPopupAdId("")}>
          <div className="profile-modal ad-popup-modal" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const popup = popupAds.find((x) => String(x._id) === String(popupAdId));
              if (!popup) return null;
              return (
                <>
                  <div className="profile-modal-head">
                    <h4>{popup.title}</h4>
                    <button
                      type="button"
                      className="profile-modal-close"
                      onClick={() => {
                        setPopupAdId("");
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  {popup.linkUrl ? (
                    <a
                      href={popup.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: "none", color: "inherit" }}
                      onClick={() => {
                        setPopupAdId("");
                      }}
                    >
                      {getAdVideoUrl(popup) ? (
                        <video className="ad-popup-image" src={getAdVideoUrl(popup)} muted playsInline autoPlay loop controls />
                      ) : popup.image ? (
                        <img className="ad-popup-image" src={toMediaUrl(popup.image)} alt={popup.title} />
                      ) : null}
                      {popup.description ? <p className="muted">{popup.description}</p> : null}
                    </a>
                  ) : (
                    <>
                      {getAdVideoUrl(popup) ? (
                        <video className="ad-popup-image" src={getAdVideoUrl(popup)} muted playsInline autoPlay loop controls />
                      ) : popup.image ? (
                        <img className="ad-popup-image" src={toMediaUrl(popup.image)} alt={popup.title} />
                      ) : null}
                      {popup.description ? <p className="muted">{popup.description}</p> : null}
                    </>
                  )}
                  {popup.linkUrl ? (
                    <a
                      className="ad-popup-link"
                      href={popup.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        setPopupAdId("");
                      }}
                    >
                      {t("common.details")}
                    </a>
                  ) : null}
                </>
              );
            })()}
          </div>
        </div>
      ) : null}

      {!hideGlobalLayout && <Footer locationData={displayLocationData} />}
    </div>
  );
}

export default App;
