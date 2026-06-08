import React from "react";
import { Loader2 } from "lucide-react";

import { LANGUAGES, t } from "@/i18n";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII } from "@/theme";

export function useT() {
  const { lang } = useLang();
  return (key) => t(key, lang);
}

export function pickLocale(obj, lang) {
  if (!obj) return "";
  return obj[lang] || obj.it || "";
}

export function LangSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div style={{ display: "flex", gap: 4 }} data-testid="lang-switcher">
      {LANGUAGES.map((l) => {
        const active = l.code === lang;
        return (
          <button
            key={l.code}
            data-testid={`lang-btn-${l.code}`}
            onClick={() => setLang(l.code)}
            style={{
              padding: "6px 10px",
              borderRadius: RADII.full,
              border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
              background: active ? COLORS.primary : COLORS.surface,
              color: active ? "#fff" : COLORS.textMuted,
              fontWeight: 600,
              fontSize: 12,
              cursor: "pointer",
              transition: "background-color 0.2s, color 0.2s, border-color 0.2s",
            }}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}

export function AllergenBadge({ code }) {
  return (
    <span
      data-testid={`allergen-${code}`}
      style={{
        background: COLORS.secondaryLight,
        border: `1px solid ${COLORS.secondary}`,
        borderRadius: RADII.sm,
        padding: "2px 6px",
        marginRight: 4,
        marginTop: 4,
        fontSize: 10,
        color: COLORS.secondary,
        fontWeight: 700,
        display: "inline-block",
      }}
    >
      {code}
    </span>
  );
}

export function Button({ onClick, label, children, variant = "primary", loading, disabled, testID, fullWidth, style }) {
  const isDisabled = disabled || loading;
  const base = {
    padding: "14px 20px",
    borderRadius: RADII.md,
    minHeight: 48,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontWeight: 700,
    fontSize: 15,
    cursor: isDisabled ? "not-allowed" : "pointer",
    width: fullWidth ? "100%" : undefined,
    opacity: isDisabled ? 0.5 : 1,
    transition: "transform 0.08s ease, opacity 0.2s, background-color 0.2s",
    border: "none",
    fontFamily: FONTS.body,
  };
  const variants = {
    primary: { background: COLORS.primary, color: "#fff" },
    secondary: { background: "transparent", border: `1px solid ${COLORS.primary}`, color: COLORS.primary },
    danger: { background: COLORS.error, color: "#fff" },
    ghost: { background: "transparent", color: COLORS.primary },
  };
  return (
    <button
      data-testid={testID}
      onClick={onClick}
      disabled={isDisabled}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseDown={(e) => { if (!isDisabled) e.currentTarget.style.transform = "scale(0.98)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {loading ? <Loader2 size={18} className="delfino-spin" /> : (children || label)}
    </button>
  );
}

export function Field({ label, children, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: COLORS.textMuted,
          marginBottom: 6,
          textTransform: "uppercase",
          letterSpacing: 0.5,
        }}
      >
        {label}
        {required ? " *" : ""}
      </div>
      {children}
    </div>
  );
}

export function Spinner({ size = 28 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Loader2 size={size} className="delfino-spin" color={COLORS.primary} />
    </div>
  );
}

export const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  background: COLORS.surface,
  borderRadius: RADII.md,
  border: `1px solid ${COLORS.border}`,
  padding: "12px 16px",
  fontSize: 15,
  color: COLORS.textMain,
  fontFamily: FONTS.body,
  outline: "none",
};
