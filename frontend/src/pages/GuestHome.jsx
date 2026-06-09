import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Eye, Info, Lock } from "lucide-react";

import { api } from "@/api";
import { dayName } from "@/i18n";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { LangSwitcher, Spinner, pickLocale, useT } from "@/components/kit";
import logo from "@/assets/logo.jpg";

const DISCLAIMER = {
  it: [
    "Non disponiamo di cucina specializzata per vegetariani, vegani, celiaci, intolleranti al lattosio, al glutine ed intolleranze ed allergie di vario genere come aglio, cipolla, prezzemolo ecc.",
    "Per la Vostra sicurezza alimentare, l'Hotel Delfino non si assume nessuna responsabilità in caso di contaminazioni e nessuna pietanza, verrà modificata.",
  ],
  en: [
    "We do not have a kitchen specialized for vegetarians, vegans, celiacs, lactose or gluten intolerants and other intolerances or allergies (garlic, onion, parsley, etc.).",
    "For your food safety, Hotel Delfino takes no responsibility in case of contamination and no dish will be modified.",
  ],
  de: [
    "Wir verfügen über keine spezialisierte Küche für Vegetarier, Veganer, Zöliakiebetroffene, Laktose- oder Glutenintolerante und sonstige Unverträglichkeiten oder Allergien (Knoblauch, Zwiebel, Petersilie usw.).",
    "Zu Ihrer Sicherheit übernimmt das Hotel Delfino keine Verantwortung für Kontaminationen und kein Gericht wird abgeändert.",
  ],
};

export default function GuestHome() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const tt = useT();
  const [params] = useSearchParams();
  const dayParam = params.get("day");
  const previewDay = dayParam != null ? Math.max(0, Math.min(6, Number(dayParam))) : null;
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const m = previewDay != null ? await api.getMenuByDay(previewDay) : await api.todayMenu();
        setMenu(m);
      } catch (e) {
        setErr(e?.message ?? String(e));
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayParam]);

  if (loading) {
    return <div style={S.centered}><Spinner size={40} /></div>;
  }
  if (err || !menu) {
    return <div style={S.centered}><span style={{ color: COLORS.error }}>{err || "Errore"}</span></div>;
  }

  const dow = menu.day_of_week;
  const orderHref = previewDay != null ? `/order?day=${previewDay}` : "/order";

  return (
    <div style={S.root} data-testid="guest-home">
      {previewDay != null ? (
        <div style={S.previewBanner}>
          <Eye size={14} color="#fff" />
          <span style={S.previewBannerTxt}>ANTEPRIMA · vista ospite</span>
          <button onClick={() => navigate("/admin/preview")} style={S.previewBannerBtn}>Chiudi</button>
        </div>
      ) : null}

      <div style={S.topBar}>
        <div style={{ flex: 1 }} />
        <LangSwitcher />
      </div>

      <div style={S.scroll} className="delfino-fade-in">
        <img src={logo} alt="Hotel Delfino" style={S.logo} />
        <div style={S.hotel}>HOTEL DELFINO · ISOLA D'ELBA</div>

        <div style={S.menuLabel}>{tt("todays_menu")}</div>
        <div style={S.day}>{dayName(dow, lang)} · {pickLocale(menu.title, lang)}</div>
        <div style={S.time}>{dow === 3 ? "Ore 20:00" : "Ore 19:45"}</div>
        {dow !== 3 ? <div style={S.timeSub}>ingresso gradito entro le 20:30</div> : <div style={{ height: SPACING.xl }} />}

        <div style={S.disclaimer}>
          <Info size={28} color={COLORS.secondary} style={{ marginBottom: 8 }} />
          {DISCLAIMER[lang].map((p, i) => (
            <div key={i} style={{ ...S.disclaimerTxt, marginTop: i > 0 ? SPACING.sm : 0 }}>{p}</div>
          ))}
        </div>
      </div>

      <div style={S.ctaWrap}>
        <button data-testid="start-order-btn" style={S.cta} onClick={() => navigate(orderHref)}>
          <span style={S.ctaTxt}>{tt("start_order")}</span>
          <ArrowRight size={20} color="#fff" />
        </button>
        <button data-testid="staff-link" onClick={() => navigate("/admin/login")} style={S.staffLink}>
          <Lock size={12} color={COLORS.textMuted} />
          <span style={S.staffLinkTxt}>{tt("staff_access")}</span>
        </button>
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background, position: "relative", paddingBottom: 160 },
  centered: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.background },
  topBar: { display: "flex", alignItems: "center", padding: `${SPACING.sm}px ${SPACING.md}px` },
  scroll: { maxWidth: 640, margin: "0 auto", padding: `0 ${SPACING.lg}px`, display: "flex", flexDirection: "column", alignItems: "center" },
  logo: { width: 200, height: 200, objectFit: "contain", marginTop: SPACING.lg, marginBottom: SPACING.md, borderRadius: 12 },
  hotel: { fontFamily: FONTS.heading, fontSize: 21, fontWeight: 700, color: COLORS.textMain, letterSpacing: 2, textAlign: "center", marginBottom: SPACING.xl },
  menuLabel: { fontSize: 16, fontWeight: 700, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 2 },
  day: { fontFamily: FONTS.heading, fontSize: 32, fontWeight: 700, color: COLORS.primary, textAlign: "center", marginTop: 6 },
  time: { fontFamily: FONTS.heading, fontSize: 30, color: COLORS.textMain, fontWeight: 800, textAlign: "center", marginTop: 10, letterSpacing: 0.5 },
  timeSub: { fontSize: 19, color: COLORS.textMuted, fontWeight: 600, textAlign: "center", marginTop: 4, marginBottom: SPACING.xl, fontStyle: "italic" },
  disclaimer: { padding: SPACING.lg, borderRadius: RADII.md, background: COLORS.secondaryLight, border: `1px solid ${COLORS.secondary}`, textAlign: "center", marginTop: SPACING.md },
  disclaimerTxt: { fontSize: 18, color: COLORS.textMain, textAlign: "center", lineHeight: 1.55, fontWeight: 500 },
  ctaWrap: { position: "fixed", left: 0, right: 0, bottom: 0, padding: `${SPACING.sm}px ${SPACING.md}px`, paddingBottom: SPACING.lg, maxWidth: 640, margin: "0 auto" },
  cta: { background: COLORS.primary, padding: "16px 24px", borderRadius: RADII.full, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", border: "none", cursor: "pointer", boxShadow: "0 6px 18px rgba(0,0,0,0.2)" },
  ctaTxt: { color: "#fff", fontWeight: 700, fontSize: 16 },
  staffLink: { display: "flex", alignItems: "center", gap: 6, margin: "8px auto 0", padding: "10px", background: "none", border: "none", cursor: "pointer" },
  staffLinkTxt: { fontSize: 11, color: COLORS.textMuted, textDecoration: "underline" },
  previewBanner: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: COLORS.secondary, padding: `6px ${SPACING.md}px` },
  previewBannerTxt: { color: "#fff", fontSize: 11, fontWeight: 800, letterSpacing: 1, flex: 1, textAlign: "center" },
  previewBannerBtn: { padding: "4px 10px", borderRadius: 12, border: "1px solid #fff", background: "transparent", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" },
};
