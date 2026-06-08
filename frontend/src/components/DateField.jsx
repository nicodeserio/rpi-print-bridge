import React from "react";
import { Calendar } from "lucide-react";

import { COLORS, RADII } from "@/theme";

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function isoToDisplay(iso) {
  if (!iso || iso.length < 10) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

// Native date picker styled to look like the original field. Works on all
// modern browsers and keeps the ISO (YYYY-MM-DD) format the backend expects.
export function DateField({ value, onChange, testID, label, style }) {
  return (
    <div style={style}>
      {label ? (
        <div
          style={{
            fontSize: 11,
            color: COLORS.textMuted,
            fontWeight: 700,
            textTransform: "uppercase",
            marginBottom: 4,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: RADII.md,
          padding: "9px 12px",
          minHeight: 44,
          boxSizing: "border-box",
        }}
      >
        <Calendar size={18} color={COLORS.primary} />
        <input
          data-testid={testID}
          type="date"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 14,
            color: COLORS.textMain,
            fontWeight: 600,
            width: "100%",
          }}
        />
      </div>
    </div>
  );
}
