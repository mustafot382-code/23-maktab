import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useI18n } from "../i18n";
import type { User } from "../types";

type Props = {
  children: ReactNode;
  token: string;
  user: User | null;
  adminOnly?: boolean;
  teacherOnly?: boolean;
  redirectUnauthorizedToError?: boolean;
  /** false = sessiya (/me) hali yuklanmoqda; refreshda admin chiqib ketmasin */
  authSettled: boolean;
};

export default function ProtectedRoute({
  children,
  token,
  user,
  adminOnly = false,
  teacherOnly = false,
  redirectUnauthorizedToError = false,
  authSettled,
}: Props) {
  const { t } = useI18n();
  const deniedRoute = redirectUnauthorizedToError ? "/not-found" : "/kirish";
  if (token && !authSettled) {
    return (
      <div className="loader" style={{ minHeight: "48vh" }}>
        {t("app.loading")}
      </div>
    );
  }
  if (!token) return <Navigate to={deniedRoute} replace />;
  if (!user) return <Navigate to={deniedRoute} replace />;
  if (adminOnly && user?.role !== "admin") {
    return <Navigate to={redirectUnauthorizedToError ? "/not-found" : "/kirish"} replace />;
  }
  if (teacherOnly && user?.role !== "teacher") return <Navigate to="/profil" replace />;
  return <>{children}</>;
}
