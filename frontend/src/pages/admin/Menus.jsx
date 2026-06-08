import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Trash2 } from "lucide-react";

import { api, getToken } from "@/api";
import { dayName } from "@/i18n";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Spinner, useT, inputStyle } from "@/components/kit";

export default function AdminMenus() {
  const navigate = useNavigate();
  const tt = useT();
  const { lang } = useLang();
  const [day, setDay] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  const load = async (d) => {
    setLoading(true);
    try {
      const m = await api.getMenuByDay(d);
      delete m.allergens;
      delete m.frozen_note;
      delete m.kids_menu;
      setMenu(m);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    load(day);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  const setItemField = (catIdx, itemIdx, langKey, value) => {
    setMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c, ci) =>
        ci !== catIdx ? c : { ...c, items: c.items.map((it, ii) => ii !== itemIdx ? it : { ...it, name: { ...it.name, [langKey]: value } }) }),
    }));
  };

  const setAllergens = (catIdx, itemIdx, value) => {
    setMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c, ci) =>
        ci !== catIdx ? c : { ...c, items: c.items.map((it, ii) => ii !== itemIdx ? it : { ...it, allergens: value.split(",").map((s) => s.trim()).filter(Boolean) }) }),
    }));
  };

  const addItem = (catIdx) => {
    setMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c, ci) =>
        ci !== catIdx ? c : { ...c, items: [...c.items, { id: `new-${Date.now()}`, name: { it: "", en: "", de: "" }, allergens: [] }] }),
    }));
  };

  const removeItem = (catIdx, itemIdx) => {
    setMenu((prev) => ({
      ...prev,
      categories: prev.categories.map((c, ci) =>
        ci !== catIdx ? c : { ...c, items: c.items.filter((_, ii) => ii !== itemIdx) }),
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.updateMenu(day, { title: menu.title, categories: menu.categories });
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  const dayShortLabels = ["L", "M", "M", "G", "V", "S", "D"];

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>{tt("menus")}</span>
        <div style={{ width: 40 }} />
      </div>

      <div style={S.dayTabs}>
        {[0, 1, 2, 3, 4, 5, 6].map((d) => {
          const active = d === day;
          return (
            <button key={d} data-testid={`day-tab-${d}`} onClick={() => setDay(d)}
              style={{ ...S.dayTab, ...(active ? S.dayTabActive : {}) }}>
              <span style={{ color: active ? "#fff" : COLORS.textMain, fontWeight: 700 }}>{dayShortLabels[d]}</span>
            </button>
          );
        })}
      </div>
      <div style={S.dayLabel}>{dayName(day, lang)}</div>

      {loading || !menu ? (
        <div style={S.center}><Spinner /></div>
      ) : (
        <div style={S.scroll}>
          {menu.categories.map((cat, ci) => (
            <div key={cat.key} style={S.catBlock}>
              <div style={S.catTitle}>{cat.title.it}</div>
              {cat.items.map((it, ii) => (
                <div key={`${ci}-${ii}`} style={S.itemEdit}>
                  <input data-testid={`item-it-${cat.key}-${ii}`} placeholder="Italiano" style={S.editInput} value={it.name.it} onChange={(e) => setItemField(ci, ii, "it", e.target.value)} />
                  <input data-testid={`item-en-${cat.key}-${ii}`} placeholder="English" style={S.editInput} value={it.name.en} onChange={(e) => setItemField(ci, ii, "en", e.target.value)} />
                  <input data-testid={`item-de-${cat.key}-${ii}`} placeholder="Deutsch" style={S.editInput} value={it.name.de} onChange={(e) => setItemField(ci, ii, "de", e.target.value)} />
                  <input data-testid={`item-allerg-${cat.key}-${ii}`} placeholder="Allergeni (es: G, L, U)" style={S.editInput} value={(it.allergens || []).join(", ")} onChange={(e) => setAllergens(ci, ii, e.target.value)} />
                  <button data-testid={`remove-item-${cat.key}-${ii}`} style={S.removeBtn} onClick={() => removeItem(ci, ii)}>
                    <Trash2 size={16} color={COLORS.error} /> <span style={S.removeBtnTxt}>{tt("remove")}</span>
                  </button>
                </div>
              ))}
              <button data-testid={`add-item-${cat.key}`} style={S.addBtn} onClick={() => addItem(ci)}>{tt("add_item")}</button>
            </div>
          ))}
          <div style={{ height: 100 }} />
        </div>
      )}

      <div style={S.saveWrap}>
        <div style={{ display: "flex", alignItems: "center", padding: SPACING.md, gap: SPACING.sm, maxWidth: 760, margin: "0 auto" }}>
          <Button testID="save-menu-btn" label={savedTick ? tt("saved") : tt("save")} onClick={save} loading={saving} fullWidth />
        </div>
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background, paddingBottom: 80 },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  header: { display: "flex", alignItems: "center", padding: SPACING.sm, borderBottom: `1px solid ${COLORS.border}` },
  iconBtn: { width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: FONTS.heading, fontSize: 18, fontWeight: 700, color: COLORS.textMain },
  dayTabs: { display: "flex", justifyContent: "space-around", padding: `${SPACING.sm}px ${SPACING.md}px 0`, maxWidth: 500, margin: "0 auto" },
  dayTab: { width: 38, height: 38, borderRadius: 19, display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.surface, border: `1px solid ${COLORS.border}`, cursor: "pointer" },
  dayTabActive: { background: COLORS.primary, borderColor: COLORS.primary },
  dayLabel: { textAlign: "center", color: COLORS.textMuted, marginTop: 4, fontSize: 13, fontWeight: 600 },
  scroll: { padding: SPACING.md, maxWidth: 760, margin: "0 auto" },
  catBlock: { marginTop: SPACING.lg },
  catTitle: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.primary, marginBottom: SPACING.sm },
  itemEdit: { background: COLORS.surface, padding: SPACING.sm, borderRadius: RADII.md, border: `1px solid ${COLORS.border}`, marginBottom: SPACING.sm, display: "flex", flexDirection: "column", gap: 6 },
  editInput: { ...inputStyle, background: COLORS.background, borderRadius: RADII.sm, padding: "10px 8px", fontSize: 13 },
  removeBtn: { display: "flex", alignItems: "center", gap: 4, marginLeft: "auto", background: "none", border: "none", cursor: "pointer" },
  removeBtnTxt: { color: COLORS.error, fontWeight: 600, fontSize: 12 },
  addBtn: { padding: "8px 12px", borderRadius: RADII.md, background: COLORS.primaryLight, color: COLORS.primary, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer" },
  saveWrap: { position: "fixed", left: 0, right: 0, bottom: 0, background: COLORS.surface, borderTop: `1px solid ${COLORS.border}` },
};
