import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Check } from "lucide-react";

import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, useT } from "@/components/kit";

export default function SuccessPage() {
  const navigate = useNavigate();
  const tt = useT();
  const params = new URLSearchParams(useLocation().search);
  const id = params.get("id");
  const table = params.get("table");
  const room = params.get("room");

  return (
    <div style={S.root}>
      <div style={S.container} className="delfino-fade-in">
        <div style={S.checkCircle} className="delfino-pop" data-testid="success-check">
          <Check size={56} color="#fff" strokeWidth={3} />
        </div>
        <div style={S.title}>{tt("confirm_title")}</div>
        <div style={S.subtitle}>{tt("confirm_subtitle")}</div>
        <div style={S.summaryBox}>
          <div style={S.row}>
            <span style={S.rowLabel}>{tt("table_number")}</span>
            <span style={S.rowValue} data-testid="success-table">{table || "-"}</span>
          </div>
          <div style={S.row}>
            <span style={S.rowLabel}>{tt("room_number")}</span>
            <span style={S.rowValue} data-testid="success-room">{room || "-"}</span>
          </div>
          {id ? (
            <div style={S.row}>
              <span style={S.rowLabel}>ID</span>
              <span style={{ ...S.rowValue, fontSize: 11 }} data-testid="success-id">{String(id).slice(0, 8).toUpperCase()}</span>
            </div>
          ) : null}
        </div>
        <Button testID="back-home-btn" label={tt("back_home")} onClick={() => navigate("/")} fullWidth />
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  container: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: SPACING.xl, gap: SPACING.md, maxWidth: 460, margin: "0 auto" },
  checkCircle: { width: 100, height: 100, borderRadius: 50, background: COLORS.success, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: SPACING.md },
  title: { fontFamily: FONTS.heading, fontSize: 28, fontWeight: 700, color: COLORS.textMain, textAlign: "center" },
  subtitle: { fontSize: 15, color: COLORS.textMuted, textAlign: "center", marginBottom: SPACING.lg },
  summaryBox: { alignSelf: "stretch", background: COLORS.surface, borderRadius: RADII.lg, border: `1px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.lg },
  row: { display: "flex", justifyContent: "space-between", padding: "6px 0" },
  rowLabel: { color: COLORS.textMuted, fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 },
  rowValue: { color: COLORS.textMain, fontSize: 15, fontWeight: 700 },
};
