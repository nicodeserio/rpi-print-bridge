import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

import { api, getToken, qrUrl } from "@/api";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Spinner, useT } from "@/components/kit";

export default function AdminQR() {
  const navigate = useNavigate();
  const tt = useT();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    (async () => {
      const s = await api.getSettings();
      setSettings(s);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !settings) return <div style={S.center}><Spinner size={40} /></div>;

  const fallback = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");
  const target = settings.guest_app_url || fallback;
  const png = qrUrl(target);

  const copy = async () => {
    try { await navigator.clipboard.writeText(target); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>{tt("qr_code")}</span>
        <div style={{ width: 40 }} />
      </div>

      <div style={S.scroll}>
        <div style={S.intro}>{tt("print_qr")}</div>

        <div style={S.card} data-testid="qr-card">
          <img src={png} alt="QR" style={S.qrImage} />
          <div style={S.hotelName}>{settings.hotel_name}</div>
          <div style={S.scanLabel}>{tt("scan_qr")}</div>
        </div>

        <div style={S.urlBox}>
          <div style={S.urlLabel}>URL</div>
          <div style={S.urlValue} data-testid="qr-url">{target}</div>
          <div style={{ marginTop: SPACING.sm }}>
            <Button testID="copy-url-btn" label={copied ? tt("copied") : tt("copy_url")} onClick={copy} variant="secondary" fullWidth />
          </div>
        </div>
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  center: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" },
  header: { display: "flex", alignItems: "center", padding: SPACING.sm, borderBottom: `1px solid ${COLORS.border}` },
  iconBtn: { width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: FONTS.heading, fontSize: 18, fontWeight: 700, color: COLORS.textMain },
  scroll: { padding: SPACING.lg, display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 480, margin: "0 auto" },
  intro: { color: COLORS.textMuted, textAlign: "center", marginBottom: SPACING.md },
  card: { background: COLORS.surface, borderRadius: RADII.xl, padding: SPACING.lg, display: "flex", flexDirection: "column", alignItems: "center", border: `1px solid ${COLORS.border}`, boxShadow: "0 4px 16px rgba(0,0,0,0.05)", width: "100%", boxSizing: "border-box" },
  qrImage: { width: 240, height: 240, background: "#fff" },
  hotelName: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.primary, marginTop: SPACING.md },
  scanLabel: { color: COLORS.textMuted, fontSize: 12, marginTop: 4, textAlign: "center" },
  urlBox: { marginTop: SPACING.lg, alignSelf: "stretch", padding: SPACING.md, borderRadius: RADII.md, background: COLORS.surface, border: `1px solid ${COLORS.border}` },
  urlLabel: { fontSize: 11, fontWeight: 700, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  urlValue: { fontSize: 12, color: COLORS.textMain, marginTop: 4, wordBreak: "break-all" },
};
