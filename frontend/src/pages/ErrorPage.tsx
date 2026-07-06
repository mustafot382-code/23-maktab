import { useNavigate } from "react-router-dom";
import { useI18n } from "../i18n";

export default function ErrorPage() {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <section className="e404-wrap">
      <style>{`
        .e404-wrap { width: min(1220px, 96%); margin: 18px auto 28px; }
        .e404-layout {
          position: relative;
          display: grid;
          grid-template-columns: minmax(280px, 0.9fr) minmax(320px, 1.1fr);
          align-items: center;
          gap: 10px;
          border-radius: 18px;
          padding: 26px 28px 18px;
          overflow: hidden;
          background: linear-gradient(180deg, #f8fcff 0%, #dbf1ff 100%);
          border: 1px solid #d6ebff;
        }
        .e404-layout::before {
          content: "";
          position: absolute;
          left: -8%;
          bottom: -120px;
          width: 66%;
          height: 320px;
          border-radius: 50%;
          background: rgba(190, 223, 242, 0.52);
        }
        .e404-left { position: relative; z-index: 1; padding-left: 14px; padding-top: 4px; }
        .e404-left h2 { margin: 0; font-size: clamp(28px, 4vw, 56px); color: #1f7bd7; line-height: 0.95; }
        .e404-left h3 { margin: 4px 0 0; font-size: clamp(24px, 4vw, 36px); line-height: 1.1; color: #0e2f88; }
        .e404-btn { margin-top: 130px; border: 2px solid #4a2388; background: #4a2388; color: #fff; font-weight: 700; padding: 10px 28px; box-shadow: none; }
        .e404-right { position: relative; min-height: 420px; }
        .e404-gear {
          position: absolute;
          border-radius: 999px;
          border: 20px solid #b8ddf7;
          opacity: .8;
        }
        .e404-gear::before {
          content: "";
          position: absolute;
          inset: -16px;
          border-radius: 999px;
          border: 12px dashed #b8ddf7;
        }
        .e404-gear.g1 { width: 150px; height: 150px; left: 10%; top: 0; border-width: 14px; }
        .e404-gear.g2 { width: 300px; height: 300px; right: 6%; top: 16px; border-width: 22px; }
        .e404-monitor {
          position: absolute;
          left: 8%;
          right: 3%;
          bottom: 34px;
          border-radius: 18px;
          border: 12px solid #1873d8;
          background: linear-gradient(180deg, #f2fbff 0%, #d3eeff 100%);
          min-height: 220px;
        }
        .e404-screen {
          position: absolute;
          inset: 10px;
          border-radius: 8px;
          border: 2px solid #99ccff;
          background: linear-gradient(140deg, #fefefe 0%, #e6f4ff 100%);
          display: grid;
          place-items: center;
        }
        .e404-screen strong { font-size: clamp(90px, 11vw, 160px); color: #f06286; line-height: 0.84; letter-spacing: 1px; }
        .e404-base {
          position: absolute;
          left: 16%;
          right: 6%;
          bottom: 8px;
          height: 24px;
          border-radius: 14px;
          background: linear-gradient(180deg, #59b9ff 0%, #1f93e6 100%);
        }
        .e404-base::before {
          content: "";
          position: absolute;
          left: 34%;
          right: 28%;
          bottom: 5px;
          height: 6px;
          border-radius: 999px;
          background: #236ed7;
        }
        @media (max-width: 900px) {
          .e404-layout { grid-template-columns: 1fr; padding: 18px; }
          .e404-left { text-align: center; }
          .e404-btn { margin-top: 20px; }
          .e404-right { min-height: 280px; }
          .e404-monitor { left: 4%; right: 4%; }
        }
      `}</style>
      <div className="e404-layout">
        <div className="e404-left">
          <h2>{t("error.oops")}</h2>
          <h3>{t("error.title")}</h3>
          <button type="button" className="e404-btn" onClick={() => navigate("/boshsahifa")}>
            {t("error.home")}
          </button>
        </div>
        <div className="e404-right" aria-hidden="true">
          <div className="e404-gear g1" />
          <div className="e404-gear g2" />
          <div className="e404-monitor">
            <div className="e404-screen">
              <strong>404</strong>
            </div>
          </div>
          <div className="e404-base" />
        </div>
      </div>
    </section>
  );
}
