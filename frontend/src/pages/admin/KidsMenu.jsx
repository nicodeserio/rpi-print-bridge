import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Trash2 } from "lucide-react";

import { api, getToken } from "@/api";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Spinner, useT, inputStyle } from "@/components/kit";

const CATEGORY_LABELS = {
  kids_primi: "Primi",
  kids_secondi: "Secondi",
  kids_freddi: "Piatti Freddi",
};

export default function AdminKidsMenu() {
  const navigate = useNavigate();
  const tt = useT();
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const m = await api.getKidsMenu();
      setMenu(m);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    load();
  }, [load, navigate]);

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
        ci !== catIdx ? c : { ...c, items: [...c.items, { id: `kid-new-${Date.now()}`, name: { it: "", en: "", de: "" }, allergens: [] }] }),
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
      await api.updateKidsMenu({ title: menu.title, categories: menu.categories });
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 1800);
    } catch (e) {
      alert("Errore nel salvataggio: " + (e?.message || "riprova"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={S.root} data-testid="admin-kids-menu-page">
      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>Menu Bambini</span>
        <div style={{ width: 40 }} />
      </div>

      {loading || !menu ? (
        <div style={S.center}><Spinner /></div>
      ) : (
        <div style={S.scroll}>
          <div style={S.help}>Modifica nome, traduzioni e allergeni. Le modifiche sono valide tutti i giorni della settimana.</div>
          {menu.categories.map((cat, ci) => (
            <div key={cat.key} style={S.catBlock}>
              <div style={S.catTitle}>{CATEGORY_LABELS[cat.key] || cat.title?.it || cat.key}</div>
              {cat.items.map((it, ii) => (
                <div key={`${ci}-${ii}`} style={S.itemEdit}>
                  <input data-testid={`kid-item-it-${cat.key}-${ii}`} placeholder="Italiano" style={S.editInput} value={it.name.it} onChange={(e) => setItemField(ci, ii, "it", e.target.value)} />
                  <input data-testid={`kid-item-en-${cat.key}-${ii}`} placeholder="English" style={S.editInput} value={it.name.en} onChange={(e) => setItemField(ci, ii, "en", e.target.value)} />
                  <input data-testid={`kid-item-de-${cat.key}-${ii}`} placeholder="Deutsch" style={S.editInput} value={it.name.de} onChange={(e) => setItemField(ci, ii, "de", e.target.value)} />
                  <input data-testid={`kid-item-allerg-${cat.key}-${ii}`} placeholder="Allergeni (es: G, L, U)" style={S.editInput} value={(it.allergens || []).join(", ")} onChange={(e) => setAllergens(ci, ii, e.target.value)} />
                  <button data-testid={`kid-remove-item-${cat.key}-${ii}`} style={S.removeBtn} onClick={() => removeItem(ci, ii)}>
                    <Trash2 size={16} color={COLORS.error} /> <span style={S.removeBtnTxt}>{tt("remove")}</span>
                  </button>
                </div>
              ))}
              <button data-testid={`kid-add-item-${cat.key}`} style={S.addBtn} onClick={() => addItem(ci)}>{tt("add_item")}</button>
            </div>
          ))}
          <div style={{ height: 100 }} />
        </div>
      )}

      <div style={S.saveWrap}>
        <div style={{ display: "flex", alignItems: "center", padding: SPACING.md, gap: SPACING.sm, maxWidth: 760, margin: "0 auto" }}>
          <Button testID="save-kids-menu-btn" label={savedTick ? tt("saved") : tt("save")} onClick={save} loading={saving} fullWidth />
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
  scroll: { padding: SPACING.md, maxWidth: 760, margin: "0 auto" },
  help: { fontSize: 13, color: COLORS.textMuted, marginBottom: SPACING.md },
  catBlock: { marginTop: SPACING.lg },
  catTitle: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.primary, marginBottom: SPACING.sm },
  itemEdit: { background: COLORS.surface, padding: SPACING.sm, borderRadius: RADII.md, border: `1px solid ${COLORS.border}`, marginBottom: SPACING.sm, display: "flex", flexDirection: "column", gap: 6 },
  editInput: { ...inputStyle, background: COLORS.background, borderRadius: RADII.sm, padding: "10px 8px", fontSize: 13 },
  removeBtn: { display: "flex", alignItems: "center", gap: 4, marginLeft: "auto", background: "none", border: "none", cursor: "pointer" },
  removeBtnTxt: { color: COLORS.error, fontWeight: 600, fontSize: 12 },
  addBtn: { padding: "8px 12px", borderRadius: RADII.md, background: COLORS.primaryLight, color: COLORS.primary, fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer" },
  saveWrap: { position: "fixed", left: 0, right: 0, bottom: 0, background: COLORS.surface, borderTop: `1px solid ${COLORS.border}` },
};
