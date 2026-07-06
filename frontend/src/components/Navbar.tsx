import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n";

type NavItem = { label: string; path: string; protected?: boolean };

const MOBILE_NAV_MQ = "(max-width: 900px)";

const ABOUT_PATH_PREFIXES = ["/oqituvchilar-haqida", "/biz-haqimizda"] as const;

/** Mobil menyuda “Haqida” o‘rniga — to‘g‘ridan-to‘g‘ri havolalar */
const MOBILE_ABOUT_LINKS: { key: string; path: string }[] = [
  { key: "nav.teachersAbout", path: "/oqituvchilar-haqida" },
  { key: "nav.schoolAbout", path: "/biz-haqimizda" },
];

function pathMatchesItem(pathName: string, itemPath: string) {
  if (pathName === itemPath) return true;
  if (itemPath === "/") return false;
  return pathName.startsWith(`${itemPath}/`);
}

function getActiveSegmentIndex(pathName: string, aboutOpen: boolean, items: NavItem[]): number {
  const onAbout = ABOUT_PATH_PREFIXES.some((p) => pathName === p || pathName.startsWith(`${p}/`));
  if (aboutOpen || onAbout) return items.length;

  const i = items.findIndex((item) => pathMatchesItem(pathName, item.path));
  return i;
}

function getMobileFlatSegmentIndex(pathName: string, items: NavItem[]): number {
  const paths = [...items.map((it) => it.path), ...MOBILE_ABOUT_LINKS.map((a) => a.path)];
  return paths.findIndex((p) => pathMatchesItem(pathName, p));
}

type Props = {
  pathName: string;
  aboutOpen: boolean;
  setAboutOpen: (value: boolean) => void;
  items: NavItem[];
  onGo: (path: string, isProtected?: boolean) => void;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  disableActive?: boolean;
};

export default function Navbar({ pathName, aboutOpen, setAboutOpen, items, onGo, onNavigate, isAuthenticated, disableActive = false }: Props) {
  const { t, lang, setLang } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobileNav, setIsMobileNav] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_NAV_MQ).matches : false
  );
  const navMainRef = useRef<HTMLDivElement>(null);
  const itemBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const aboutBtnRef = useRef<HTMLButtonElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });

  const segmentIndex = useMemo(() => {
    if (disableActive) return -1;
    if (isMobileNav) return getMobileFlatSegmentIndex(pathName, items);
    return getActiveSegmentIndex(pathName, aboutOpen, items);
  }, [disableActive, isMobileNav, pathName, aboutOpen, items]);

  useEffect(() => {
    if (isMobileNav) setAboutOpen(false);
  }, [isMobileNav, setAboutOpen]);

  useLayoutEffect(() => {
    const nav = navMainRef.current;
    if (!nav) return;

    const placePill = () => {
      const mobile = window.matchMedia(MOBILE_NAV_MQ).matches;
      if (mobile) {
        setPill((p) => ({ ...p, visible: false }));
        return;
      }
      if (segmentIndex < 0) {
        setPill((p) => ({ ...p, visible: false }));
        return;
      }
      const activeEl =
        segmentIndex < items.length
          ? itemBtnRefs.current[segmentIndex]
          : aboutBtnRef.current;
      if (!activeEl) {
        setPill((p) => ({ ...p, visible: false }));
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      if (navRect.width < 8 || elRect.width < 2) {
        setPill((p) => ({ ...p, visible: false }));
        return;
      }
      setPill({
        left: elRect.left - navRect.left,
        width: elRect.width,
        visible: true,
      });
    };

    placePill();
    const ro = new ResizeObserver(() => placePill());
    ro.observe(nav);
    window.addEventListener("resize", placePill);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", placePill);
    };
  }, [segmentIndex, items.length, pathName, aboutOpen, mobileMenuOpen]);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_NAV_MQ);
    const onMq = () => {
      setIsMobileNav(mq.matches);
      if (!mq.matches) setMobileMenuOpen(false);
    };
    onMq();
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="navbar">
      <button
        type="button"
        className="nav-burger"
        aria-label={mobileMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen((o) => !o)}
      >
        <span />
        <span />
        <span />
      </button>
      <div className="brand">
        <span className="brand-wordmark">23-maktab</span>
        <img className="brand-logo" src="/school-logo.png" alt={t("nav.logoAlt")} />
        <div className="brand-text">
          {/* <strong>23-Maktab</strong> */}
        </div>
      </div>
      <nav className="navbar-nav">
        <div ref={navMainRef} className={`nav-main ${mobileMenuOpen ? "nav-main--open" : ""}`}>
          <span
            className="nav-main__pill"
            aria-hidden
            style={{
              width: pill.width,
              transform: `translate3d(${pill.left}px, 0, 0)`,
              opacity: pill.visible ? 1 : 0,
            }}
          />
          {items.map((item, i) => (
            <button
              key={item.path}
              ref={(el) => {
                itemBtnRefs.current[i] = el;
              }}
              type="button"
              onClick={() => {
                setAboutOpen(false);
                closeMobileMenu();
                onGo(item.path, item.protected);
              }}
              className={`nav-main-link ${segmentIndex === i ? "active" : ""}`}
            >
              {item.label}
            </button>
          ))}
          {isMobileNav ? (
            MOBILE_ABOUT_LINKS.map((sub, j) => {
              const idx = items.length + j;
              const isLast = j === MOBILE_ABOUT_LINKS.length - 1;
              return (
                <button
                  key={sub.path}
                  ref={(el) => {
                    itemBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  className={`nav-main-link${isLast ? " nav-main-link--mobile-end" : ""}${segmentIndex === idx ? " active" : ""}`}
                  onClick={() => {
                    closeMobileMenu();
                    onNavigate(sub.path);
                  }}
                >
                  {t(sub.key)}
                </button>
              );
            })
          ) : (
            <div className="dropdown">
              <button
                ref={aboutBtnRef}
                type="button"
                className={`nav-main-link ${segmentIndex === items.length ? "active" : ""}`}
                onClick={() => setAboutOpen(!aboutOpen)}
              >
                {t("nav.about")}
              </button>
              {aboutOpen && (
                <div className="menu">
                  <button
                    type="button"
                    className="menu-card"
                    onClick={() => {
                      onNavigate("/oqituvchilar-haqida");
                      setAboutOpen(false);
                      closeMobileMenu();
                    }}
                  >
                    {t("nav.teachersAbout")}
                  </button>
                  <button
                    type="button"
                    className="menu-card"
                    onClick={() => {
                      onNavigate("/biz-haqimizda");
                      setAboutOpen(false);
                      closeMobileMenu();
                    }}
                  >
                    {t("nav.schoolAbout")}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="nav-auth">
          <label className="nav-lang-select-wrap" aria-label={t("lang.label")}>
            <select
              className="nav-lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as "uz" | "en" | "ru")}
            >
              <option value="uz">{t("lang.uz")}</option>
              <option value="en">{t("lang.en")}</option>
              <option value="ru">{t("lang.ru")}</option>
            </select>
          </label>
          {isAuthenticated ? (
            <button
              type="button"
              className={`profile-btn ${pathName === "/profil" ? "active" : ""}`}
              onClick={() => {
                closeMobileMenu();
                onNavigate("/profil");
              }}
            >
              <span className="profile-btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="profile-nav-svg">
                  <path d="M12 12.2a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2.3c-4.4 0-7.3 2.3-8.1 4.6-.2.6.3 1.2.9 1.2h14.4c.6 0 1.1-.6.9-1.2-.8-2.3-3.7-4.6-8.1-4.6Z" />
                </svg>
              </span>
              <span className="profile-btn-label">{t("nav.userPage")}</span>
            </button>
          ) : (
            <>
              <button type="button" className={pathName === "/kirish" ? "active" : ""} onClick={() => { closeMobileMenu(); onNavigate("/kirish"); }}>{t("nav.login")}</button>
              <button type="button" className={pathName === "/royxatdan-otish" ? "active" : ""} onClick={() => { closeMobileMenu(); onNavigate("/royxatdan-otish"); }}>{t("nav.register")}</button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
