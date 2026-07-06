import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { GOOGLE_CLIENT_ID } from "../constants";
import { useI18n } from "../i18n";

export default function RegisterPage({
  onSubmit,
  onGoogleAuth,
}: {
  onSubmit: (e: FormEvent<HTMLFormElement>) => Promise<string | null>;
  onGoogleAuth: (credential: string) => Promise<string | null>;
}) {
  const { t } = useI18n();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    const msg = await onSubmit(e);
    setError(msg || "");
  };

  useEffect(() => {
    const w = window as any;
    if (!GOOGLE_CLIENT_ID || !googleButtonRef.current) return;

    const initGoogle = () => {
      if (!w.google?.accounts?.id || !googleButtonRef.current) return;
      googleButtonRef.current.innerHTML = "";
      w.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential?: string }) => {
          if (!response?.credential) return;
          const msg = await onGoogleAuth(response.credential);
          setError(msg || "");
        },
      });
      w.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "signup_with",
        shape: "rectangular",
      });
    };

    if (w.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.body.appendChild(script);
    return () => {
      script.onload = null;
    };
  }, [onGoogleAuth]);

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h2>{t("auth.registerTitle")}</h2>
        {error && <div className="form-error">{error}</div>}
        <form className="auth-form" onSubmit={submit}>
          <input name="fullName" placeholder={t("auth.fullName")} required />
          <input name="email" placeholder={t("auth.usernameGmail")} required />
          <div className="password-wrap">
            <input name="password" type={showPassword ? "text" : "password"} placeholder={t("auth.password")} required />
            <button
              type="button"
              className="eye-btn"
              aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
              onClick={() => setShowPassword((s) => !s)}
            >
              <svg viewBox="0 0 24 24" className="eye-icon" aria-hidden="true">
                <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z" />
                <circle cx="12" cy="12" r="3.2" />
                {!showPassword && <line x1="4" y1="20" x2="20" y2="4" />}
              </svg>
            </button>
          </div>
          <div className="password-wrap">
            <input name="confirmPassword" type={showPassword ? "text" : "password"} placeholder={t("auth.confirmPassword")} required />
            <button
              type="button"
              className="eye-btn"
              aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
              onClick={() => setShowPassword((s) => !s)}
            >
              <svg viewBox="0 0 24 24" className="eye-icon" aria-hidden="true">
                <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z" />
                <circle cx="12" cy="12" r="3.2" />
                {!showPassword && <line x1="4" y1="20" x2="20" y2="4" />}
              </svg>
            </button>
          </div>
          <button type="submit">{t("auth.submit")}</button>
        </form>
        <div className="google-auth">
          <div className="google-sep"><span>{t("auth.or")}</span></div>
          <div ref={googleButtonRef} className="google-btn-wrap" />
          <Link to="/kirish" className="auth-switch-btn">
            {t("auth.haveAccountLogin")}
          </Link>
        </div>
      </div>
    </section>
  );
}
