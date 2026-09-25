import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, Minus, Plus, Trash2, Smile, Eye, Fish, Leaf, AlertTriangle } from "lucide-react";

import { api } from "@/api";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { AllergenBadge, Button, Field, LangSwitcher, Spinner, pickLocale, useT, inputStyle } from "@/components/kit";

export default function OrderPage() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const tt = useT();
  const [params] = useSearchParams();
  const dayParam = params.get("day");
  const previewDay = dayParam != null ? Math.max(0, Math.min(6, Number(dayParam))) : null;

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allergenLegend, setAllergenLegend] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [secondi, setSecondi] = useState({});
  const [variantCounts, setVariantCounts] = useState({});
  const [table, setTable] = useState("");
  const [room, setRoom] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const m = previewDay != null ? await api.getMenuByDay(previewDay) : await api.todayMenu();
        setMenu(m);
        if (m?.variants_mode === "mare_terra" && Array.isArray(m.variants) && m.variants.length > 0) {
          const init = {};
          m.variants.forEach((v) => { init[v.key] = 0; });
          setVariantCounts(init);
        }
      } finally {
        setLoading(false);
      }
      try {
        const al = await api.getAllergens();
        setAllergenLegend(al.allergens || []);
      } catch {}
    })();
  }, [previewDay]);

  const changeVariantCount = (key, delta) => {
    setVariantCounts((prev) => ({ ...prev, [key]: Math.max(0, Math.min(20, (prev[key] || 0) + delta)) }));
  };

  const sideOptions = useMemo(() => {
    if (!menu) return { ins: null, cont: null };
    if (menu.variants_mode === "mare_terra") return { ins: null, cont: null };
    const cats = menu.categories || [];
    const c = cats.find((x) => x.key === "contorni");
    if (!c) return { ins: null, cont: null };
    let ins = null;
    let cont = null;
    for (const it of c.items) {
      const n = (it.name?.it || "").toLowerCase();
      if (!ins && n.includes("insalata")) ins = it;
      else if (!cont) cont = it;
    }
    return { ins, cont };
  }, [menu]);

  const changeQty = (catKey, itemId, delta) => {
    setQuantities((prev) => {
      const cat = { ...(prev[catKey] || {}) };
      const next = Math.max(0, Math.min(99, (cat[itemId] || 0) + delta));
      if (next === 0) delete cat[itemId];
      else cat[itemId] = next;
      return { ...prev, [catKey]: cat };
    });
  };

  const changeSecondoTotal = (itemId, delta) => {
    setSecondi((prev) => {
      const cur = prev[itemId] || { INS: 0, CONT: 0, NONE: 0 };
      const total = cur.INS + cur.CONT + cur.NONE;
      const newTotal = Math.max(0, Math.min(99, total + delta));
      if (newTotal === 0) {
        const { [itemId]: _drop, ...rest } = prev;
        return rest;
      }
      let none = newTotal - cur.INS - cur.CONT;
      if (none < 0) {
        let cont = cur.CONT;
        let ins = cur.INS;
        let extra = -none;
        const removeCont = Math.min(cont, extra);
        cont -= removeCont;
        extra -= removeCont;
        ins = Math.max(0, ins - extra);
        return { ...prev, [itemId]: { INS: ins, CONT: cont, NONE: 0 } };
      }
      return { ...prev, [itemId]: { INS: cur.INS, CONT: cur.CONT, NONE: none } };
    });
  };

  const bumpSide = (itemId, variant, delta) => {
    setSecondi((prev) => {
      const cur = prev[itemId];
      if (!cur) return prev;
      const next = { ...cur };
      if (delta > 0) {
        if (next.NONE === 0) return prev;
        next[variant] += 1;
        next.NONE -= 1;
      } else {
        if (next[variant] === 0) return prev;
        next[variant] -= 1;
        next.NONE += 1;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const clearAll = () => {
    setQuantities({});
    setSecondi({});
    setVariantCounts((prev) => {
      const next = {};
      Object.keys(prev).forEach((k) => { next[k] = 0; });
      return next;
    });
  };

  const totals = useMemo(() => {
    let dishes = 0;
    Object.entries(quantities).forEach(([catKey, m]) => {
      if (catKey === "secondi" || catKey === "contorni") return;
      Object.values(m).forEach((q) => { dishes += q; });
    });
    Object.values(secondi).forEach((v) => { dishes += v.INS + v.CONT + v.NONE; });
    if (menu?.variants_mode === "mare_terra") {
      dishes += Object.values(variantCounts).reduce((s, n) => s + (n || 0), 0);
    }
    return { dishes };
  }, [quantities, secondi, menu, variantCounts]);

  const computedItems = useMemo(() => {
    if (!menu) return [];
    const out = [];
    const isMareTerra = menu.variants_mode === "mare_terra";
    if (isMareTerra) {
      for (const v of (menu.variants || [])) {
        const qty = variantCounts[v.key] || 0;
        if (qty <= 0) continue;
        const label = v.label?.it || v.key;
        out.push({ item_id: `variant-${v.key}`, category_key: "menu", name_it: label, short_it: label, quantity: qty });
      }
      for (const cat of (menu.kids_menu?.categories || [])) {
        const cQ = quantities[cat.key] || {};
        Object.entries(cQ).forEach(([id, qty]) => {
          const found = cat.items.find((i) => i.id === id);
          if (found && qty > 0) {
            out.push({ item_id: id, category_key: cat.key, name_it: found.name.it, short_it: found.short_it || found.name.it.split(" ")[0], quantity: qty });
          }
        });
      }
      return out;
    }
    const adultCats = menu.categories;
    const allCats = [...adultCats, ...(menu.kids_menu?.categories || [])];
    allCats.forEach((cat) => {
      if (cat.key === "secondi" || cat.key === "contorni") return;
      const cQ = quantities[cat.key] || {};
      Object.entries(cQ).forEach(([id, qty]) => {
        const found = cat.items.find((i) => i.id === id);
        if (found && qty > 0) {
          out.push({ item_id: id, category_key: cat.key, name_it: found.name.it, short_it: found.short_it || found.name.it.split(" ")[0], quantity: qty });
        }
      });
    });
    const secondiCat = menu.categories.find((c) => c.key === "secondi");
    if (secondiCat) {
      for (const [itemId, splits] of Object.entries(secondi)) {
        const found = secondiCat.items.find((i) => i.id === itemId);
        if (!found) continue;
        for (const v of ["INS", "CONT", "NONE"]) {
          const q = splits[v];
          if (!q || q <= 0) continue;
          const payload = { item_id: itemId, category_key: "secondi", name_it: found.name.it, short_it: found.short_it || found.name.it.split(" ")[0], quantity: q };
          if (v === "INS" && sideOptions.ins) { payload.side = "INS"; payload.side_name_it = sideOptions.ins.name.it; }
          else if (v === "CONT" && sideOptions.cont) { payload.side = "CONT"; payload.side_name_it = sideOptions.cont.name.it; }
          out.push(payload);
        }
      }
    }
    return out;
  }, [menu, quantities, secondi, sideOptions, variantCounts]);

  const openConfirm = () => {
    setErrorMsg(null);
    if (previewDay != null) { setErrorMsg("Modalità anteprima: invio disabilitato"); setAlertVisible(true); return; }
    if (!room.trim()) { setErrorMsg(tt("please_room")); setAlertVisible(true); return; }
    if (totals.dishes === 0) { setErrorMsg(tt("please_select")); setAlertVisible(true); return; }
    setConfirmOpen(true);
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const created = await api.createOrder({
        table_number: table.trim(),
        room_number: room.trim(),
        items: computedItems,
        language: lang,
      });
      setConfirmOpen(false);
      navigate(`/success?id=${created.id}&table=${encodeURIComponent(table.trim())}&room=${encodeURIComponent(room.trim())}`, { replace: true });
    } catch (e) {
      setErrorMsg(e?.message ?? "Error");
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !menu) {
    return <div style={S.centered}><Spinner size={40} /></div>;
  }

  const QtyControls = ({ value, onMinus, onPlus, minusDisabled, plusDisabled, small, kids, testIdBase }) => {
    const color = kids ? COLORS.secondary : COLORS.primary;
    const btn = small ? S.qtyBtnSmall : S.qtyBtn;
    return (
      <div style={S.qtyControls}>
        <button data-testid={`qty-minus-${testIdBase}`} onClick={onMinus} disabled={minusDisabled}
          style={{ ...btn, borderColor: minusDisabled ? COLORS.border : color, background: minusDisabled ? COLORS.background : COLORS.surface, cursor: minusDisabled ? "default" : "pointer" }}>
          <Minus size={small ? 14 : 18} color={minusDisabled ? COLORS.textMuted : color} />
        </button>
        <span data-testid={`qty-value-${testIdBase}`} style={{ ...(small ? S.qtyValueSmall : S.qtyValue), color: value > 0 ? color : COLORS.textMuted, fontSize: value > 0 && !small ? 18 : (small ? 14 : 16) }}>{value}</span>
        <button data-testid={`qty-plus-${testIdBase}`} onClick={onPlus} disabled={plusDisabled}
          style={{ ...btn, borderColor: plusDisabled ? COLORS.border : color, background: plusDisabled ? COLORS.background : COLORS.surface, cursor: plusDisabled ? "default" : "pointer" }}>
          <Plus size={small ? 14 : 18} color={plusDisabled ? COLORS.textMuted : color} />
        </button>
      </div>
    );
  };

  const renderItem = (cat, it, opts = {}) => {
    if (cat.key === "secondi") {
      const splits = secondi[it.id] || { INS: 0, CONT: 0, NONE: 0 };
      const total = splits.INS + splits.CONT + splits.NONE;
      const isOn = total > 0;
      return (
        <div key={it.id} style={{ ...S.item, ...(isOn ? S.itemOn : {}) }} data-testid={`dish-${it.id}`}>
          <div style={S.itemRow}>
            <div style={{ flex: 1, paddingRight: SPACING.sm }}>
              <div style={S.itemTitle}>{pickLocale(it.name, lang)}</div>
              {it.allergens?.length ? <div style={S.allergRow}>{it.allergens.map((a) => <AllergenBadge key={a} code={a} />)}</div> : null}
            </div>
            <QtyControls value={total} testIdBase={it.id}
              onMinus={() => changeSecondoTotal(it.id, -1)} minusDisabled={total === 0}
              onPlus={() => changeSecondoTotal(it.id, +1)} />
          </div>
          {isOn ? (
            <div style={{ marginTop: SPACING.sm }}>
              {["INS", "CONT"].map((variant) => {
                if (variant === "INS" && !sideOptions.ins) return null;
                if (variant === "CONT" && !sideOptions.cont) return null;
                const label = variant === "INS"
                  ? `+ ${sideOptions.ins ? pickLocale(sideOptions.ins.name, lang) : "Insalata"}`
                  : `+ ${sideOptions.cont ? pickLocale(sideOptions.cont.name, lang) : "Contorno"}`;
                const q = splits[variant];
                const canAdd = splits.NONE > 0;
                return (
                  <div key={variant} style={S.variantRow} data-testid={`secondo-${it.id}-${variant}`}>
                    <span style={S.variantLabel}>{label}</span>
                    <QtyControls small value={q} testIdBase={`${it.id}-${variant}`}
                      onMinus={() => bumpSide(it.id, variant, -1)} minusDisabled={q === 0}
                      onPlus={() => bumpSide(it.id, variant, +1)} plusDisabled={!canAdd} />
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      );
    }

    const qty = quantities[cat.key]?.[it.id] || 0;
    const isOn = qty > 0;
    return (
      <div key={it.id} style={{ ...S.item, ...(isOn ? (opts.kids ? S.itemOnKids : S.itemOn) : {}) }} data-testid={`dish-${it.id}`}>
        <div style={S.itemRow}>
          <div style={{ flex: 1, paddingRight: SPACING.sm }}>
            <div style={S.itemTitle}>{pickLocale(it.name, lang)}</div>
            {it.allergens?.length ? <div style={S.allergRow}>{it.allergens.map((a) => <AllergenBadge key={a} code={a} />)}</div> : null}
          </div>
          <QtyControls value={qty} kids={opts.kids} testIdBase={it.id}
            onMinus={() => changeQty(cat.key, it.id, -1)} minusDisabled={qty === 0}
            onPlus={() => changeQty(cat.key, it.id, +1)} />
        </div>
      </div>
    );
  };

  const isMareTerra = menu.variants_mode === "mare_terra";
  const visibleCats = isMareTerra ? [] : menu.categories.filter((c) => c.key !== "contorni");

  const SECTION_LABEL_IT = { antipasto: "Antipasto", primi: "Primi", secondi: "Secondi", dolce: "Dolce" };
  const SECTION_ORDER = ["antipasto", "primi", "secondi", "dolce"];
  const KIDS_TO_ADULT = { kids_primi: "primi", kids_secondi: "secondi", kids_freddi: "secondi" };

  return (
    <div style={S.root}>
      {previewDay != null ? (
        <div style={S.previewBanner}>
          <Eye size={14} color="#fff" />
          <span style={S.previewBannerTxt}>ANTEPRIMA · l'invio è disabilitato</span>
          <button onClick={() => navigate("/admin/preview")} style={S.previewBannerBtn}>Chiudi</button>
        </div>
      ) : null}

      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>{tt("start_order")}</span>
        <LangSwitcher />
      </div>

      <div style={S.scroll}>
        <div style={S.tableRow}>
          <div style={{ flex: 1 }}>
            <Field label={tt("room_number")} required>
              <input data-testid="input-room" type="text" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
                style={{ ...inputStyle, ...S.inputHighlight, ...(errorMsg && !room.trim() ? S.inputError : {}) }}
                value={room} onChange={(e) => { setRoom(e.target.value); if (errorMsg) setErrorMsg(null); }} placeholder="es. 204, D5, V2" />
            </Field>
          </div>
          <div style={{ width: SPACING.md }} />
          <div style={{ flex: 1 }}>
            <Field label={`${tt("table_number")} (opz.)`}>
              <input data-testid="input-table" type="text" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} style={inputStyle} value={table} onChange={(e) => setTable(e.target.value)} placeholder="—" />
            </Field>
          </div>
        </div>

        {totals.dishes > 0 ? (
          <button data-testid="clear-all-btn" onClick={clearAll} style={S.clearBtn}>
            <Trash2 size={14} color={COLORS.error} />
            <span style={S.clearBtnTxt}>Svuota tutto</span>
          </button>
        ) : null}

        {isMareTerra && menu.variants?.length ? (
          <div style={{ marginTop: SPACING.lg }}>
            <div style={S.variantHint}>Scegli quanti menu Mare e/o Terra</div>
            {menu.variants.map((v) => {
              const count = variantCounts[v.key] || 0;
              const active = count > 0;
              return (
                <div key={v.key} data-testid={`variant-${v.key}`} style={{ ...S.variantCard, ...(active ? S.variantCardActive : {}) }}>
                  <div style={S.variantCardHead}>
                    {v.icon === "fish" ? <Fish size={24} color={active ? COLORS.primary : COLORS.textMuted} /> : <Leaf size={24} color={active ? COLORS.primary : COLORS.textMuted} />}
                    <span style={{ ...S.variantCardTitle, color: active ? COLORS.primary : COLORS.textMain }}>{pickLocale(v.label, lang)}</span>
                  </div>
                  <div style={{ marginTop: SPACING.sm }}>
                    {v.categories.map((cat) => (
                      <div key={cat.key} style={{ marginBottom: 6 }}>
                        <div style={S.variantCatTitle}>{pickLocale(cat.title, lang).toUpperCase()}</div>
                        {cat.items.map((it) => <div key={it.id} style={S.variantItemTxt}>· {pickLocale(it.name, lang)}</div>)}
                      </div>
                    ))}
                  </div>
                  <div style={S.variantQtyRow}>
                    <span style={S.variantQtyLabel}>Quanti menu?</span>
                    <QtyControls value={count} testIdBase={`variant-${v.key}`}
                      onMinus={() => changeVariantCount(v.key, -1)} minusDisabled={count === 0}
                      onPlus={() => changeVariantCount(v.key, 1)} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {visibleCats.map((cat) => (
          <div key={cat.key} style={S.catBlock}>
            <div style={S.catTitle}>{pickLocale(cat.title, lang)}</div>
            {cat.items.map((it) => renderItem(cat, it))}
          </div>
        ))}

        {menu.kids_menu ? (
          <div style={S.kidsBlock} data-testid="kids-menu-section">
            <div style={S.kidsHeader}>
              <Smile size={20} color={COLORS.secondary} />
              <span style={S.kidsTitle}>{pickLocale(menu.kids_menu.title, lang)}</span>
            </div>
            {menu.kids_menu.categories.map((cat) => (
              <div key={cat.key} style={{ marginBottom: SPACING.md }}>
                <div style={S.kidsCatTitle}>{pickLocale(cat.title, lang)}</div>
                {cat.items.map((it) => renderItem(cat, it, { kids: true }))}
              </div>
            ))}
          </div>
        ) : null}

        {errorMsg && !alertVisible ? <div style={S.err}>{errorMsg}</div> : null}

        {allergenLegend.length > 0 ? (
          <div style={S.legendBox}>
            <div style={S.legendTitle}>Legenda allergeni</div>
            <div style={S.legendGrid}>
              {allergenLegend.map((a) => (
                <div key={a.code} style={S.legendRow}>
                  <span style={S.legendBadge}>{a.code}</span>
                  <span style={S.legendLabel}>{a[lang] || a.it}</span>
                </div>
              ))}
            </div>
            <div style={S.legendNote}>* Alcuni prodotti potrebbero essere stati congelati all'origine o all'arrivo.</div>
          </div>
        ) : null}
      </div>

      <div style={S.submitWrap}>
        <div style={S.submitInner}>
          <span style={S.countTxt} data-testid="selected-count">{totals.dishes} {totals.dishes === 1 ? "piatto" : "piatti"}</span>
          <div style={{ flex: 1, marginLeft: SPACING.md }}>
            <Button testID="submit-order-btn" label={tt("submit_order")} onClick={openConfirm} fullWidth />
          </div>
        </div>
      </div>

      {alertVisible ? (
        <div style={S.alertOverlay} onClick={() => setAlertVisible(false)}>
          <div style={S.alertCard} className="delfino-pop" data-testid="alert-modal" onClick={(e) => e.stopPropagation()}>
            <div style={S.alertIconWrap}><AlertTriangle size={36} color="#fff" /></div>
            <div style={S.alertTitle}>Attenzione</div>
            <div style={S.alertMsg}>{errorMsg}</div>
            <button data-testid="alert-ok-btn" onClick={() => setAlertVisible(false)} style={S.alertBtn}>Ho capito</button>
          </div>
        </div>
      ) : null}

      {confirmOpen ? (
        <div style={S.modalOverlay} onClick={() => setConfirmOpen(false)}>
          <div style={S.modalCard} data-testid="confirm-summary" onClick={(e) => e.stopPropagation()}>
            <div style={S.modalTitle}>Conferma comanda</div>
            <div style={S.modalSub}>Camera {room}{table ? ` · Tavolo ${table}` : ""}</div>
            <div style={{ maxHeight: 380, overflowY: "auto", marginTop: SPACING.md }}>
              {SECTION_ORDER.map((sec) => {
                const lines = computedItems.filter((i) => (KIDS_TO_ADULT[i.category_key] ?? i.category_key) === sec);
                if (lines.length === 0) return null;
                return (
                  <div key={sec} style={{ marginBottom: SPACING.sm }}>
                    <div style={S.modalSection}>{SECTION_LABEL_IT[sec].toUpperCase()}</div>
                    {lines.map((l, idx) => (
                      <div key={`${l.item_id}-${l.side || "x"}-${idx}`} style={S.modalLine}>
                        <span style={S.modalLineTxt}>{l.short_it} × {l.quantity}{l.side === "INS" ? " + INS" : l.side === "CONT" ? " + CONT" : ""}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: SPACING.sm, marginTop: SPACING.md }}>
              <div style={{ flex: 1 }}><Button testID="confirm-cancel-btn" label="Modifica" variant="secondary" onClick={() => setConfirmOpen(false)} fullWidth /></div>
              <div style={{ flex: 1 }}><Button testID="confirm-send-btn" label="Conferma" onClick={submit} loading={submitting} fullWidth /></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background, paddingBottom: 90 },
  centered: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.background },
  header: { display: "flex", alignItems: "center", padding: `${SPACING.sm}px ${SPACING.md}px`, borderBottom: `1px solid ${COLORS.border}`, gap: SPACING.sm, position: "sticky", top: 0, background: COLORS.background, zIndex: 5 },
  iconBtn: { width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  headerTitle: { flex: 1, fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.textMain },
  scroll: { maxWidth: 720, margin: "0 auto", padding: `0 ${SPACING.lg}px`, paddingBottom: 40 },
  tableRow: { display: "flex", paddingTop: SPACING.md },
  inputHighlight: { background: "#FFF7C2", borderColor: "#E5C24A", borderWidth: 2, fontWeight: 700, fontSize: 17 },
  inputError: { borderColor: COLORS.error, background: "#FFE6E6" },
  catBlock: { marginTop: SPACING.lg },
  catTitle: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.primary, marginBottom: SPACING.sm },
  item: { background: COLORS.surface, borderRadius: RADII.md, border: `1px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.sm, transition: "background-color 0.2s, border-color 0.2s" },
  itemRow: { display: "flex", alignItems: "center" },
  itemOn: { borderColor: COLORS.primary, background: COLORS.primaryLight },
  itemOnKids: { borderColor: COLORS.secondary, background: "#fff" },
  itemTitle: { fontSize: 15, color: COLORS.textMain, fontWeight: 500 },
  allergRow: { display: "flex", flexWrap: "wrap", marginTop: 4 },
  qtyControls: { display: "flex", alignItems: "center", gap: 8 },
  qtyBtn: { width: 34, height: 34, borderRadius: 17, border: `1.5px solid ${COLORS.primary}`, background: COLORS.surface, display: "flex", alignItems: "center", justifyContent: "center" },
  qtyBtnSmall: { width: 26, height: 26, borderRadius: 13, border: `1.2px solid ${COLORS.primary}`, background: COLORS.surface, display: "flex", alignItems: "center", justifyContent: "center" },
  qtyValue: { minWidth: 22, textAlign: "center", fontWeight: 700, fontSize: 16, color: COLORS.textMuted },
  qtyValueSmall: { minWidth: 20, textAlign: "center", fontWeight: 700, fontSize: 14, color: COLORS.textMuted },
  variantRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderTop: `1px dashed ${COLORS.border}` },
  variantLabel: { flex: 1, fontSize: 14, color: COLORS.textMain, fontWeight: 500, paddingRight: SPACING.sm },
  kidsBlock: { marginTop: SPACING.xl, padding: SPACING.md, borderRadius: RADII.lg, background: COLORS.secondaryLight, border: `1px solid ${COLORS.secondary}` },
  kidsHeader: { display: "flex", alignItems: "center", gap: 8, marginBottom: SPACING.sm },
  kidsTitle: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.secondary },
  kidsCatTitle: { fontSize: 13, fontWeight: 800, color: COLORS.secondary, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6, marginTop: SPACING.xs },
  err: { color: COLORS.error, marginTop: SPACING.sm, textAlign: "center", fontWeight: 600 },
  submitWrap: { position: "fixed", left: 0, right: 0, bottom: 0, background: COLORS.surface, borderTop: `1px solid ${COLORS.border}` },
  submitInner: { display: "flex", alignItems: "center", padding: SPACING.md, maxWidth: 720, margin: "0 auto" },
  countTxt: { fontSize: 13, fontWeight: 700, color: COLORS.textMuted, whiteSpace: "nowrap" },
  clearBtn: { display: "flex", alignItems: "center", gap: 6, marginLeft: "auto", marginTop: SPACING.sm, padding: "6px 10px", borderRadius: RADII.full, border: `1px solid ${COLORS.error}`, background: "#fff", cursor: "pointer" },
  clearBtnTxt: { color: COLORS.error, fontSize: 12, fontWeight: 700 },
  variantHint: { fontSize: 12, color: COLORS.primary, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, textAlign: "center" },
  variantCard: { background: COLORS.surface, borderRadius: RADII.lg, border: `2px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.sm },
  variantCardActive: { borderColor: COLORS.primary, background: COLORS.primaryLight },
  variantCardHead: { display: "flex", alignItems: "center", gap: 10 },
  variantCardTitle: { flex: 1, fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700 },
  variantCatTitle: { fontSize: 11, fontWeight: 800, color: COLORS.secondary, letterSpacing: 1, marginTop: 4 },
  variantItemTxt: { fontSize: 14, color: COLORS.textMain, marginLeft: 6, marginTop: 2 },
  variantQtyRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: SPACING.md, paddingTop: SPACING.sm, borderTop: `1px dashed ${COLORS.primary}` },
  variantQtyLabel: { fontSize: 14, fontWeight: 700, color: COLORS.primary },
  legendBox: { marginTop: SPACING.xl, padding: SPACING.md, borderRadius: RADII.md, background: COLORS.secondaryLight, border: `1px solid ${COLORS.secondary}` },
  legendTitle: { fontFamily: FONTS.heading, fontSize: 15, fontWeight: 800, color: COLORS.textMain, marginBottom: SPACING.sm, textAlign: "center", textTransform: "uppercase", letterSpacing: 1 },
  legendGrid: { display: "flex", flexWrap: "wrap" },
  legendRow: { display: "flex", alignItems: "center", width: "50%", padding: "4px 8px 4px 0", boxSizing: "border-box" },
  legendBadge: { minWidth: 28, padding: "2px 6px", borderRadius: 6, background: COLORS.secondary, marginRight: 8, textAlign: "center", color: "#fff", fontSize: 11, fontWeight: 800 },
  legendLabel: { fontSize: 12, color: COLORS.textMain, flex: 1, fontWeight: 500 },
  legendNote: { marginTop: SPACING.sm, fontSize: 11, fontStyle: "italic", color: COLORS.textMuted, textAlign: "center" },
  previewBanner: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: COLORS.secondary, padding: `6px ${SPACING.md}px` },
  previewBannerTxt: { color: "#fff", fontSize: 11, fontWeight: 800, letterSpacing: 1, flex: 1, textAlign: "center" },
  previewBannerBtn: { padding: "4px 10px", borderRadius: 12, border: "1px solid #fff", background: "transparent", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" },
  alertOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: SPACING.lg, zIndex: 50 },
  alertCard: { width: "100%", maxWidth: 360, background: COLORS.surface, borderRadius: 20, padding: SPACING.lg, display: "flex", flexDirection: "column", alignItems: "center", borderTop: `6px solid ${COLORS.error}`, boxShadow: "0 8px 24px rgba(0,0,0,0.25)" },
  alertIconWrap: { width: 64, height: 64, borderRadius: 32, background: COLORS.error, display: "flex", alignItems: "center", justifyContent: "center", marginTop: -8 },
  alertTitle: { fontFamily: FONTS.heading, fontSize: 22, fontWeight: 800, color: COLORS.textMain, marginTop: SPACING.md },
  alertMsg: { fontSize: 15, color: COLORS.textMain, textAlign: "center", marginTop: SPACING.sm, lineHeight: 1.5 },
  alertBtn: { marginTop: SPACING.lg, background: COLORS.error, color: "#fff", padding: "14px 36px", borderRadius: RADII.full, minWidth: 200, border: "none", fontWeight: 800, fontSize: 16, letterSpacing: 0.5, cursor: "pointer" },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 50 },
  modalCard: { background: COLORS.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, paddingBottom: SPACING.xl, width: "100%", maxWidth: 720 },
  modalTitle: { fontFamily: FONTS.heading, fontSize: 22, fontWeight: 700, color: COLORS.textMain },
  modalSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  modalSection: { fontSize: 11, fontWeight: 800, color: COLORS.primary, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  modalLine: { padding: "4px 0", borderBottom: `1px solid ${COLORS.border}` },
  modalLineTxt: { fontSize: 15, color: COLORS.textMain, fontWeight: 500 },
};
