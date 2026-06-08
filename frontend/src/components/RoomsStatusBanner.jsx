import React from "react";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

import { COLORS, RADII, SPACING } from "@/theme";

export default function RoomsStatusBanner({ status }) {
  return (
    <div style={B.wrap} data-testid="rooms-status-banner">
      <div style={B.summaryRow}>
        <span style={{ ...B.pillBase, background: "#16a34a" }}><CheckCircle2 size={14} color="#fff" /> Ordinato: {status.ordered_count}</span>
        <span style={{ ...B.pillBase, background: "#dc2626" }}><XCircle size={14} color="#fff" /> Mancano: {status.missing_count}</span>
        {status.unknown_count > 0 ? (
          <span style={{ ...B.pillBase, background: "#d97706" }}><AlertTriangle size={14} color="#fff" /> Sconosciute: {status.unknown_count}</span>
        ) : null}
      </div>

      <div style={B.sectionTitle}>✅ Hanno ordinato ({status.ordered_count})</div>
      <div style={B.chipsWrap}>
        {status.ordered.length === 0 ? <span style={B.emptyTxt}>—</span> : status.ordered.map((r) => (
          <span key={`o-${r}`} style={B.chipOrdered}>{r}</span>
        ))}
      </div>

      <div style={{ ...B.sectionTitle, marginTop: SPACING.sm }}>❌ Non hanno ordinato ({status.missing_count})</div>
      <div style={B.chipsWrap}>
        {status.missing.length === 0 ? <span style={B.emptyTxt}>—</span> : status.missing.map((r) => (
          <span key={`m-${r}`} style={B.chipMissing}>{r}</span>
        ))}
      </div>

      {status.unknown.length > 0 ? (
        <>
          <div style={{ ...B.sectionTitle, marginTop: SPACING.sm, color: COLORS.warning }}>⚠️ Camere sconosciute ({status.unknown_count})</div>
          <div style={B.chipsWrap}>
            {status.unknown.map((r, idx) => (
              <span key={`u-${idx}`} style={B.chipUnknown}><AlertTriangle size={12} color={COLORS.warning} /> {r}</span>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

const B = {
  wrap: { background: COLORS.surface, borderRadius: RADII.lg, border: `1px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.md },
  summaryRow: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: SPACING.sm },
  pillBase: { display: "inline-flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 999, color: "#fff", fontWeight: 800, fontSize: 12 },
  sectionTitle: { fontSize: 12, fontWeight: 800, color: COLORS.textMain, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 },
  chipsWrap: { display: "flex", flexWrap: "wrap", gap: 6 },
  chipOrdered: { background: "#dcfce7", border: "1px solid #86efac", padding: "4px 10px", borderRadius: 8, color: "#166534", fontWeight: 700, fontSize: 13 },
  chipMissing: { background: "#fee2e2", border: "1px solid #fca5a5", padding: "4px 10px", borderRadius: 8, color: "#991b1b", fontWeight: 700, fontSize: 13 },
  chipUnknown: { background: "#fef3c7", border: "1px solid #fcd34d", padding: "4px 10px", borderRadius: 8, color: "#92400e", fontWeight: 700, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 4 },
  emptyTxt: { color: COLORS.textMuted, fontSize: 13, fontStyle: "italic", padding: "0 4px" },
};
