import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

import { api, getToken } from "@/api";
import { DateField, todayISO } from "@/components/DateField";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Spinner } from "@/components/kit";
import RoomsStatusBanner from "@/components/RoomsStatusBanner";

export default function AdminSummary() {
  const navigate = useNavigate();
  const [date, setDate] = useState(todayISO());
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      const [s, st] = await Promise.all([
        api.dailySummary(date),
        api.roomsStatus(date).catch(() => null),
      ]);
      setSummary(s);
      setStatus(st);
    } catch (e) {
      setErr(e?.message || "Errore");
    } finally {
      setLoading(false);
    }
  }, [date]);

  const didInit = useRef(false);
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    load();
  }, [load, navigate]);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(null), 4000); };

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>Riepilogo del giorno</span>
        <div style={{ width: 40 }} />
      </div>

      <div style={S.toolbar}>
        <div style={{ flex: 1, minWidth: 150 }}>
          <DateField testID="summary-date" value={date} onChange={setDate} label="Data" />
        </div>
        <div style={{ width: 120, alignSelf: "flex-end" }}>
          <Button testID="summary-load-btn" label="Calcola" onClick={load} loading={loading} fullWidth />
        </div>
        <div style={{ width: 130, alignSelf: "flex-end" }}>
          <Button testID="summary-print-kitchen-btn" label="🖨 In cucina" onClick={async () => {
            try { await api.printSummary(date); flash("Riepilogo inviato in stampa."); }
            catch (e) { flash("Errore: " + String(e?.message || e)); }
          }} fullWidth />
        </div>
        <div style={{ width: 110, alignSelf: "flex-end" }}>
          <Button testID="summary-print-btn" label="Stampa PC" variant="secondary" onClick={() => window.print()} fullWidth />
        </div>
      </div>

      <div style={S.scroll}>
        {msg ? <div style={S.flash}>{msg}</div> : null}
        {err ? <div style={S.err}>{err}</div> : null}
        {loading && !summary ? <div style={S.center}><Spinner /></div> : null}

        {status ? <RoomsStatusBanner status={status} /> : null}

        {summary ? (
          <div data-testid="summary-content">
            {summary.sections.length === 0 ? <div style={S.empty}>Nessuna comanda per questa data</div> : null}
            {summary.sections.map((sec) => (
              <div key={sec.key} style={S.section} data-testid={`section-${sec.key}`}>
                <div style={S.sectionTitle}>{sec.label.toUpperCase()}</div>
                {sec.items.map((it) => (
                  <div key={it.name} style={S.row}>
                    <span style={S.rowName}>{it.name}</span>
                    <span style={S.rowRight}>
                      {it.ins > 0 ? <span style={S.sideTag}>+ INS × {it.ins}</span> : null}
                      {it.cont > 0 ? <span style={S.sideTag}>+ CONT × {it.cont}</span> : null}
                      <span style={S.rowQty}>× {it.quantity}</span>
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  header: { display: "flex", alignItems: "center", padding: SPACING.sm, borderBottom: `1px solid ${COLORS.border}` },
  iconBtn: { width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: FONTS.heading, fontSize: 18, fontWeight: 700, color: COLORS.textMain },
  toolbar: { display: "flex", padding: `${SPACING.md}px ${SPACING.md}px 0`, gap: SPACING.sm, flexWrap: "wrap", maxWidth: 900, margin: "0 auto", width: "100%", boxSizing: "border-box" },
  scroll: { padding: SPACING.md, paddingBottom: 80, maxWidth: 900, margin: "0 auto" },
  flash: { background: COLORS.primaryLight, color: COLORS.primary, padding: SPACING.sm, borderRadius: RADII.md, marginBottom: SPACING.md, fontWeight: 600, fontSize: 13, textAlign: "center" },
  err: { color: COLORS.error, marginBottom: SPACING.sm, textAlign: "center", fontWeight: 600 },
  center: { textAlign: "center", padding: SPACING.xl },
  empty: { textAlign: "center", color: COLORS.textMuted, marginTop: SPACING.xl },
  section: { background: COLORS.surface, borderRadius: RADII.lg, border: `1px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.md },
  sectionTitle: { fontSize: 12, fontWeight: 800, color: COLORS.primary, letterSpacing: 1, marginBottom: SPACING.sm },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${COLORS.border}` },
  rowName: { flex: 1, fontSize: 15, color: COLORS.textMain },
  rowRight: { display: "flex", alignItems: "center", gap: 8 },
  sideTag: { fontSize: 11, color: COLORS.secondary, fontWeight: 700, padding: "2px 8px", borderRadius: 8, background: COLORS.secondaryLight },
  rowQty: { fontSize: 18, fontWeight: 700, color: COLORS.primary, minWidth: 40, textAlign: "right" },
};
