import { useEffect, useState } from "react";
import type { TestResultItem, User } from "../types";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../i18n";

type Props = {
  user: User | null;
  onLogout: () => void;
  onUpdateProfile: (payload: { fullName: string; phone: string; username: string; avatar: string }) => Promise<void>;
  myResults: TestResultItem[];
};

const DEFAULT_PHONE_DISPLAY = "+998 90 000 00 00";

export default function ProfilePage({ user, onLogout, onUpdateProfile, myResults }: Props) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const nameFallback = user?.fullName || t("profile.defaultName");
  const userId = user?.id ? String(user.id).slice(-6).padStart(6, "0") : "000000";
  const email = user?.email || localStorage.getItem("m23_last_email") || t("profile.emailMissing");
  const formatUzPhone = (raw: string): string => {
    const digits = String(raw || "").replace(/\D/g, "").replace(/^998/, "").slice(0, 9);
    const part1 = digits.slice(0, 2);
    const part2 = digits.slice(2, 5);
    const part3 = digits.slice(5, 7);
    const part4 = digits.slice(7, 9);
    return `+998 ${part1}${part2 ? ` ${part2}` : ""}${part3 ? ` ${part3}` : ""}${part4 ? ` ${part4}` : ""}`.trim();
  };
  const defaultUsername = email.includes("@") ? email.split("@")[0] : `user${userId}`;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [displayName, setDisplayName] = useState(nameFallback);
  const [username, setUsername] = useState(defaultUsername);
  const [phone, setPhone] = useState(DEFAULT_PHONE_DISPLAY);
  const [avatar, setAvatar] = useState("");
  /** Yangi tanlangan fayl nomi; bo'sh — hali tanlanmagan (ko'rsatish t() bilan) */
  const [pickedFileName, setPickedFileName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    setDisplayName(user.fullName || t("profile.defaultName"));
    const defUser = user.email?.includes("@") ? user.email.split("@")[0] : `user${String(user.id).slice(-6)}`;
    setUsername((user.username && user.username.trim()) || defUser);
    setPhone(user.phone && user.phone.replace(/\D/g, "").length >= 9 ? formatUzPhone(user.phone) : DEFAULT_PHONE_DISPLAY);
    setAvatar(user.avatar || "");
  }, [user?.id, user?.fullName, user?.email, user?.username, user?.phone, user?.avatar, t]);

  const saveSettings = async () => {
    if (!displayName.trim()) return setError(t("profile.errName"));
    if (!username.trim()) return setError(t("profile.errUsername"));
    const digits = phone.replace(/\D/g, "").replace(/^998/, "");
    if (digits.length !== 9) return setError(t("profile.errPhone"));
    setError("");
    const formatted = formatUzPhone(phone);
    setPhone(formatted);
    setSaving(true);
    try {
      await onUpdateProfile({
        fullName: displayName.trim(),
        phone: formatted,
        username: username.trim(),
        avatar,
      });
      setSettingsOpen(false);
    } catch (e) {
      setError((e as Error).message || t("profile.errSave"));
    } finally {
      setSaving(false);
    }
  };

  const solvedCount = myResults.length;
  const totalScore = myResults.reduce((sum, r) => sum + Number(r.score || 0), 0);
  const avgPercent = solvedCount ? Number((myResults.reduce((sum, r) => sum + Number(r.percent || 0), 0) / solvedCount).toFixed(1)) : 0;
  const filePickerCaption = pickedFileName || (avatar ? t("profile.fileSavedHint") : t("profile.fileNotChosen"));

  return (
    <section className="profile-page">
      <h2>{t("profile.title")}</h2>

      <article className="profile-card">
        <div className="profile-avatar" aria-hidden="true">
          {avatar ? (
            <img src={avatar} alt="Profil rasmi" className="profile-avatar-image" />
          ) : (
            <svg viewBox="0 0 24 24" className="profile-avatar-svg">
              <circle cx="12" cy="8.4" r="4.1" />
              <path d="M4.2 19.2c.9-3 3.8-5.2 7.8-5.2s6.9 2.2 7.8 5.2" />
            </svg>
          )}
        </div>
        <div className="profile-info">
          <div className="profile-head-row">
            <h3>{displayName.trim() || nameFallback}</h3>
            <div className="profile-actions">
              <button type="button" className="profile-logout-btn" onClick={onLogout}>{t("profile.logout")}</button>
              <button
                className="profile-settings-btn"
                type="button"
                onClick={() => {
                  setError("");
                  setPickedFileName("");
                  setSettingsOpen(true);
                }}
                aria-label={t("profile.settingsAria")}
              >
                <svg viewBox="0 0 24 24" className="phone-edit-icon" aria-hidden="true">
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M12 2.8v2.1M12 19.1v2.1M21.2 12h-2.1M4.9 12H2.8M18.5 5.5l-1.5 1.5M7 17l-1.5 1.5M18.5 18.5 17 17M7 7 5.5 5.5" />
                  <circle cx="12" cy="12" r="7.1" />
                </svg>
              </button>
            </div>
          </div>
          <p className="profile-id">{t("profile.idPrefix")}{userId}</p>
          <p>{email}</p>
          <p>{t("profile.phoneLinePrefix")} {formatUzPhone(phone)}</p>
          <p>{t("profile.usernamePrefix")} @{username}</p>

        </div>
      </article>

      <div className="profile-stats">
        <article>
          <span className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="5" y="3.8" width="14" height="16.4" rx="2.2" />
              <path d="M8.5 8.3h7M8.5 12h7M8.5 15.7h4.2" />
            </svg>
          </span>
          <strong>{solvedCount}</strong>
          <p>{t("profile.statsSolved")}</p>
        </article>
        <article>
          <span className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 4h8v2.6c0 2.2-1.8 4-4 4s-4-1.8-4-4V4Z" />
              <path d="M6 6H4.8A1.8 1.8 0 0 0 3 7.8c0 1.7 1.4 3.2 3.3 3.2H8M18 6h1.2A1.8 1.8 0 0 1 21 7.8c0 1.7-1.4 3.2-3.3 3.2H16" />
              <path d="M12 10.7V15M9 19.2h6" />
            </svg>
          </span>
          <strong>{totalScore}</strong>
          <p>{t("profile.statsTotalScore")}</p>
        </article>
        <article>
          <span className="metric-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="8.3" />
              <path d="m8.4 12.3 2.4 2.5 4.8-4.9" />
            </svg>
          </span>
          <strong>{avgPercent}%</strong>
          <p>{t("profile.statsAvgPercent")}</p>
        </article>
      </div>

      {user?.role === "teacher" && (
        <article className="profile-card profile-card--teacher">
          <div className="profile-teacher-inner">
            <div className="profile-teacher-copy">
              <h3>{t("profile.teacherTitle")}</h3>
              <p className="muted profile-teacher-lead">
                {t("profile.teacherLead")}
              </p>
            </div>
            <button type="button" className="profile-teacher-cta" onClick={() => navigate("/profil/mening-testlarim")}>
              {t("profile.teacherCta")}
            </button>
          </div>
        </article>
      )}

      {settingsOpen && (
        <div className="profile-modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h4>{t("profile.editTitle")}</h4>
              <button type="button" className="profile-modal-close" onClick={() => setSettingsOpen(false)} aria-label={t("profile.closeAria")}>✕</button>
            </div>

            <div className="profile-settings-panel">
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t("profile.placeholderName")}
              />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ""))}
                placeholder={t("profile.placeholderUsername")}
              />
              <input
                value={phone}
                onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                placeholder={t("profile.placeholderPhone")}
              />
              <input
                id="profile-avatar-file"
                className="profile-file-hidden"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) {
                    setPickedFileName("");
                    return;
                  }
                  setPickedFileName(file.name);
                  const reader = new FileReader();
                  reader.onload = () => setAvatar(String(reader.result || ""));
                  reader.readAsDataURL(file);
                }}
              />
              <label htmlFor="profile-avatar-file" className="profile-file-picker">
                <span className="profile-file-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8.5" />
                    <path d="M12 8v8" />
                    <path d="M8 12h8" />
                  </svg>
                </span>
                <span className="profile-file-text">
                  <strong>{t("profile.avatarUploadBold")}</strong>
                  <small>{filePickerCaption}</small>
                </span>
              </label>
              {error && <p className="phone-edit-error">{error}</p>}
              <button type="button" disabled={saving} onClick={() => void saveSettings()}>
                {saving ? t("profile.saving") : t("profile.save")}
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
