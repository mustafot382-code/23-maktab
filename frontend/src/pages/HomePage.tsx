import { useEffect, useMemo, useRef, useState } from "react";
import type { AdItem, Item } from "../types";
import { API } from "../constants";
import { useI18n } from "../i18n";

type Props = {
  news: Item[];
  bannerAds: AdItem[];
  carouselAds: AdItem[];
  heroImage: string;
  setHeroImage: (value: string) => void;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
};

const toPreview = (item: Item, fallback: string) => {
  const text = String(item.shortText || item.description || item.fullText || "");
  if (!text) return fallback;
  return text.length > 110 ? `${text.slice(0, 110)}...` : text;
};
const MEDIA_BASE = API.replace(/\/api$/, "");
const toMediaUrl = (value?: string) => {
  if (!value) return "";
  if (value.startsWith("data:")) return value;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${MEDIA_BASE}${value}`;
  return `${MEDIA_BASE}/${value}`;
};
const getAdVideoUrl = (ad: AdItem) => {
  const raw = (ad.videoUrl || ad.video || "") as string;
  return toMediaUrl(raw);
};

export default function HomePage({ news, bannerAds, carouselAds, heroImage, setHeroImage, onNavigate, isAuthenticated }: Props) {
  const { t } = useI18n();
  const latestNews = [...news].slice(0, 4);
  const [carouselIndex, setCarouselIndex] = useState(1);
  const [carouselAnimated, setCarouselAnimated] = useState(true);
  const [carouselBusy, setCarouselBusy] = useState(false);
  const [dotPhase, setDotPhase] = useState(0);
  const [carouselDirection, setCarouselDirection] = useState<"next" | "prev">("next");
  const [sideAnimTick, setSideAnimTick] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const dragDeltaX = useRef(0);
  const carouselList = useMemo(() => carouselAds.slice(0, 6), [carouselAds]);
  const loopCarousel = useMemo(() => {
    if (carouselList.length <= 1) return carouselList;
    return [carouselList[carouselList.length - 1], ...carouselList, carouselList[0]];
  }, [carouselList]);
  const currentRealIndex = useMemo(() => {
    if (carouselList.length <= 1) return 0;
    if (carouselIndex === 0) return carouselList.length - 1;
    if (carouselIndex === carouselList.length + 1) return 0;
    return carouselIndex - 1;
  }, [carouselIndex, carouselList.length]);
  const sidePreview = useMemo(() => {
    if (carouselList.length === 0) return { prev: null as AdItem | null, next: null as AdItem | null };
    const prev = carouselList[(currentRealIndex - 1 + carouselList.length) % carouselList.length];
    const next = carouselList[(currentRealIndex + 1) % carouselList.length];
    return { prev, next };
  }, [carouselList, currentRealIndex]);
  const currentAd = carouselList[currentRealIndex];
  const currentAdVideo = currentAd ? getAdVideoUrl(currentAd) : "";
  useEffect(() => {
    setCarouselAnimated(true);
    setCarouselIndex(carouselList.length > 1 ? 1 : 0);
    setCarouselBusy(false);
    setDotPhase(0);
  }, [carouselList.length]);

  useEffect(() => {
    if (carouselList.length <= 1) return;
    if (carouselIndex < 0) {
      setCarouselAnimated(false);
      setCarouselIndex(carouselList.length);
      return;
    }
    if (carouselIndex > carouselList.length + 1) {
      setCarouselAnimated(false);
      setCarouselIndex(1);
    }
  }, [carouselIndex, carouselList.length]);

  useEffect(() => {
    if (carouselList.length === 0) return;
    const timer = window.setInterval(() => {
      if (currentAdVideo) return;
      setCarouselDirection("next");
      setDotPhase((prev) => (prev + 1) % 3);
      if (carouselList.length > 1) {
        setCarouselBusy(true);
        setCarouselAnimated(true);
        setCarouselIndex((prev) => prev + 1);
      }
    }, 3200);
    return () => window.clearInterval(timer);
  }, [carouselList.length, currentAdVideo]);

  const moveCarousel = (direction: 1 | -1) => {
    if (carouselList.length === 0) return;
    if (carouselBusy && carouselList.length > 1) return;
    setCarouselDirection(direction > 0 ? "next" : "prev");
    setDotPhase((prev) => (prev + direction + 3) % 3);
    if (carouselList.length === 1) return;
    setCarouselBusy(true);
    setCarouselAnimated(true);
    setCarouselIndex((prev) => prev + direction);
  };

  const handleCarouselTransitionEnd = () => {
    if (carouselList.length <= 1) return;
    if (carouselIndex === 0) {
      setCarouselAnimated(false);
      setCarouselIndex(carouselList.length);
      setCarouselBusy(false);
      return;
    }
    if (carouselIndex === carouselList.length + 1) {
      setCarouselAnimated(false);
      setCarouselIndex(1);
      setCarouselBusy(false);
      return;
    }
    setCarouselBusy(false);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragDeltaX.current = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    dragDeltaX.current = e.clientX - dragStartX.current;
  };

  const onPointerUp = () => {
    if (dragStartX.current === null) return;
    const delta = dragDeltaX.current;
    dragStartX.current = null;
    dragDeltaX.current = 0;
    if (Math.abs(delta) < 45) return;
    moveCarousel(delta < 0 ? 1 : -1);
  };

  useEffect(() => {
    if (carouselList.length === 0) return;
    setSideAnimTick((prev) => prev + 1);
  }, [currentRealIndex, carouselList.length]);

  return (
    <>
      <section className="hero">
        <div>
          <h4>{t("home.city")}</h4><h1>{t("home.schoolName")}</h1><h3>{t("home.slogan")}</h3><p>{t("home.lead")}</p>
          {!isAuthenticated && (
            <div className="row">
              <button onClick={() => onNavigate("/kirish")}>{t("nav.login")}</button>
              <button className="ghost" onClick={() => onNavigate("/royxatdan-otish")}>{t("nav.register")}</button>
            </div>
          )}
        </div>
        <div className="hero-media">
          <img src={heroImage} alt={t("home.heroImageAlt")} onError={() => setHeroImage("https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop")} />
        </div>
      </section>
      <section className="stats">{[[t("home.students"), "1445"], [t("home.teachers"), "97"], [t("home.classes"), "47"], [t("home.experience"), t("home.experienceValue")]].map(([k, v]) => <article key={k}><h3>{v}</h3><p>{k}</p></article>)}</section>
      {!!latestNews.length && (
        <section className="cards showcase-page">
          <h2>{t("home.latestNews")}</h2>
          <div className="showcase-grid">
            {latestNews.map((n) => (
              <article key={n._id} className="showcase-card">
                <img
                  className="showcase-cover"
                  src={toMediaUrl(n.image) || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1200&auto=format&fit=crop"}
                  alt={n.title || "Yangilik rasmi"}
                />
                <div className="showcase-avatar-wrap">
                  <img
                    className="showcase-avatar"
                    src={toMediaUrl(n.image) || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=500&auto=format&fit=crop"}
                    alt={n.title || "Yangilik rasmi"}
                  />
                </div>
                <div className="showcase-body">
                  <h3>{n.title}</h3>
                  <small>{String(n.date || "").slice(0, 10) || t("common.newlyAdded")}</small>
                  <p>{toPreview(n, t("common.previewFallback"))}</p>
                  <button className="showcase-btn" onClick={() => onNavigate(`/yangiliklar/${n._id}`)}>{t("common.details")}</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {(bannerAds.length > 0 || carouselAds.length > 0) && (
        <section className="ad-surface">
          {bannerAds.slice(0, 2).map((ad) => (
            <a key={ad._id} className="ad-banner-card" href={ad.linkUrl || "#"} target="_blank" rel="noreferrer">
              {getAdVideoUrl(ad) ? (
                <video className="ad-banner-video" src={getAdVideoUrl(ad)} muted playsInline autoPlay loop />
              ) : ad.image ? (
                <img src={toMediaUrl(ad.image)} alt={ad.title} />
              ) : null}
              <div className="ad-copy">
                <strong>{ad.title}</strong>
                {ad.description ? <p>{ad.description}</p> : null}
              </div>
            </a>
          ))}
          {carouselList.length > 0 ? (
            <div className={`ad-carousel ${carouselList.length === 1 ? "ad-carousel--single" : ""}`}>
              {sidePreview.prev ? (
                <a
                  key={`side-prev-${sideAnimTick}-${sidePreview.prev._id}`}
                  className={`ad-carousel-side ad-carousel-side--prev ${carouselDirection === "next" ? "swap-next" : "swap-prev"}`}
                  href={sidePreview.prev.linkUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                >
                  {getAdVideoUrl(sidePreview.prev) ? (
                    <video className="ad-carousel-side-video" src={getAdVideoUrl(sidePreview.prev)} muted playsInline autoPlay loop />
                  ) : sidePreview.prev.image ? (
                    <img src={toMediaUrl(sidePreview.prev.image)} alt={sidePreview.prev.title} />
                  ) : null}
                </a>
              ) : null}
              {sidePreview.next ? (
                <a
                  key={`side-next-${sideAnimTick}-${sidePreview.next._id}`}
                  className={`ad-carousel-side ad-carousel-side--next ${carouselDirection === "next" ? "swap-next" : "swap-prev"}`}
                  href={sidePreview.next.linkUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                >
                  {getAdVideoUrl(sidePreview.next) ? (
                    <video className="ad-carousel-side-video" src={getAdVideoUrl(sidePreview.next)} muted playsInline autoPlay loop />
                  ) : sidePreview.next.image ? (
                    <img src={toMediaUrl(sidePreview.next.image)} alt={sidePreview.next.title} />
                  ) : null}
                </a>
              ) : null}
              <button
                type="button"
                className="ad-carousel-nav ad-carousel-nav--prev"
                onClick={() => moveCarousel(-1)}
                aria-label="Oldingi reklama"
              >
                ‹
              </button>
              <div className="ad-carousel-viewport">
                <div
                  className={`ad-carousel-track ${carouselAnimated ? "" : "ad-carousel-track--no-anim"}`}
                  style={{ transform: `translate3d(-${carouselIndex * 100}%, 0, 0)` }}
                  onTransitionEnd={handleCarouselTransitionEnd}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onPointerLeave={onPointerUp}
                >
                  {loopCarousel.map((ad, idx) => (
                    <a
                      key={`${ad._id}-${idx}`}
                      className="ad-carousel-item"
                      href={ad.linkUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {getAdVideoUrl(ad) ? (
                        <video
                          src={getAdVideoUrl(ad)}
                          className="ad-carousel-video"
                          muted
                          playsInline
                          autoPlay={idx === carouselIndex}
                          onEnded={() => {
                            if (idx !== carouselIndex || carouselList.length <= 1) return;
                            moveCarousel(1);
                          }}
                        />
                      ) : ad.image ? (
                        <img src={toMediaUrl(ad.image)} alt={ad.title} />
                      ) : null}
                      <div className="ad-carousel-copy">
                        <span>{ad.title}</span>
                        {ad.description ? <p>{ad.description}</p> : null}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="ad-carousel-nav ad-carousel-nav--next"
                onClick={() => moveCarousel(1)}
                aria-label="Keyingi reklama"
              >
                ›
              </button>
              <div className="ad-carousel-controls">
                <div className="ad-carousel-dots" role="tablist" aria-label="Reklama slaydlari">
                  {[0, 1, 2].map((idx) => (
                    <button
                      key={`dot-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={idx === dotPhase}
                      className={`ad-carousel-dot ${idx === dotPhase ? "active" : ""}`}
                      onClick={() => {
                        const now = dotPhase;
                        const diff = (idx - now + 3) % 3;
                        setCarouselDirection(diff === 2 ? "prev" : "next");
                        setDotPhase(idx);
                        if (carouselList.length <= 1) return;
                      if (carouselBusy) return;
                      setCarouselBusy(true);
                        setCarouselAnimated(true);
                        setCarouselIndex(carouselList.length > 1 ? idx + 1 : idx);
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </section>
      )}
    </>
  );
}
