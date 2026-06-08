import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Info, Smartphone, UtensilsCrossed, Star } from "lucide-react";

import { api, getToken } from "@/api";
import { dayName } from "@/i18n";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Spinner, pickLocale } from "@/components/kit";

const DAYS = [0, 1, 2, 3, 4, 5, 6];

function countDishes(menu) {
  if (!menu) return 0;
  if (menu.variants_mode === "mare_terra" && Array.isArray(menu.variants)) {
    return menu.variants.reduce((sum, v) => sum + (v.categories || []).reduce((s, c) => s + (c.items?.length || 0), 0), 0);
  }
  return (menu.categories || []).reduce((sum, c) => sum + (c.items?.length || 0), 0);
}

export default function AdminPreview() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const [menus, setMenus] = useState({});
  const [loading, setLoading] = useState(true);
  const todayDow = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.all(DAYS.map((d) => api.getMenuByDay(d).catch(() => null)));
      const map = {};
      DAYS.forEach((d, i) => { map[d] = results[i]; });
      setMenus(map);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={22} color={COLORS.textMain} /></button>
        <div style={{ flex: 1 }}>
          <div style={S.title}>Anteprima Menu</div>
          <div style={S.sub}>Vista ospite di ogni giorno della settimana</div>
        </div>
      </div>

      {loading ? (
        <div style={S.center}><Spinner size={40} /></div>
      ) : (
        <div style={S.scroll}>
          <div style={S.legend}>
            <Info size={16} color={COLORS.secondary} />
            <span style={S.legendTxt}>Tocca un giorno per vedere esattamente cosa vedrà l'ospite.</span>
          </div>
          {DAYS.map((d) => {
            const m = menus[d];
            const isToday = d === todayDow;
            const isSpecial = m?.variants_mode === "mare_terra";
            return (
              <div key={d} style={{ ...S.card, ...(isToday ? S.cardToday : {}) }}>
                <div style={S.cardHead}>
                  <div style={{ ...S.dowBadge, ...(isToday ? S.dowBadgeOn : {}) }}>
                    <span style={{ ...S.dowBadgeTxt, color: isToday ? "#fff" : COLORS.primary }}>{dayName(d, lang).slice(0, 3).toUpperCase()}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={S.cardTitle}>{dayName(d, lang)}{isToday ? " · oggi" : ""}</div>
                    <div style={S.cardSub}>{m ? pickLocale(m.title, lang) : "Menu mancante"}</div>
                    {m ? <div style={S.cardMeta}>{countDishes(m)} pietanze{isSpecial ? "  ·  Menu Mare/Terra" : ""}</div> : null}
                  </div>
                  {isSpecial ? <span style={S.specialPill}><Star size={11} color={COLORS.secondary} /> Speciale</span> : null}
                </div>
                <div style={S.cardActions}>
                  <button data-testid={`preview-home-${d}`} onClick={() => navigate(`/?day=${d}`)} style={{ ...S.actionBtn, ...S.actionBtnPrimary }}>
                    <Smartphone size={16} color="#fff" /> <span style={S.actionBtnTxt}>Homepage</span>
                  </button>
                  <button data-testid={`preview-order-${d}`} onClick={() => navigate(`/order?day=${d}`)} style={{ ...S.actionBtn, ...S.actionBtnGhost }}>
                    <UtensilsCrossed size={16} color={COLORS.primary} /> <span style={{ ...S.actionBtnTxt, color: COLORS.primary }}>Ordina</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  header: { display: "flex", alignItems: "center", padding: `${SPACING.sm}px ${SPACING.md}px`, borderBottom: `1px solid ${COLORS.border}`, gap: SPACING.sm },
  iconBtn: { width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  title: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.textMain },
  sub: { fontSize: 12, color: COLORS.textMuted },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  scroll: { padding: SPACING.md, paddingBottom: 60, maxWidth: 720, margin: "0 auto" },
  legend: { display: "flex", alignItems: "center", gap: 8, padding: SPACING.sm, marginBottom: SPACING.md, background: COLORS.secondaryLight, borderRadius: RADII.md, border: `1px solid ${COLORS.secondary}` },
  legendTxt: { fontSize: 12, color: COLORS.textMain, flex: 1 },
  card: { background: COLORS.surface, borderRadius: RADII.lg, border: `1px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.sm },
  cardToday: { borderColor: COLORS.primary, borderWidth: 2 },
  cardHead: { display: "flex", alignItems: "center", gap: SPACING.sm },
  dowBadge: { width: 48, height: 48, borderRadius: RADII.md, background: COLORS.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  dowBadgeOn: { background: COLORS.primary },
  dowBadgeTxt: { fontSize: 11, fontWeight: 800, color: COLORS.primary, letterSpacing: 1 },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 16, fontWeight: 700, color: COLORS.textMain },
  cardSub: { fontSize: 13, color: COLORS.primary, fontWeight: 600, marginTop: 2 },
  cardMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  specialPill: { display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 8px", borderRadius: RADII.full, background: COLORS.secondaryLight, border: `1px solid ${COLORS.secondary}`, fontSize: 10, fontWeight: 800, color: COLORS.secondary, textTransform: "uppercase" },
  cardActions: { display: "flex", gap: SPACING.sm, marginTop: SPACING.md },
  actionBtn: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px", borderRadius: RADII.md, border: "none", cursor: "pointer" },
  actionBtnPrimary: { background: COLORS.primary },
  actionBtnGhost: { background: COLORS.surface, border: `1.5px solid ${COLORS.primary}` },
  actionBtnTxt: { color: "#fff", fontWeight: 700, fontSize: 13 },
};
