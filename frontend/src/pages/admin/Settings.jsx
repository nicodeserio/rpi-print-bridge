import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

import { api, getToken } from "@/api";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Field, Spinner, useT, inputStyle } from "@/components/kit";

export default function AdminSettings() {
  const navigate = useNavigate();
  const tt = useT();
  const [hotelName, setHotelName] = useState("");
  const [printerEmail, setPrinterEmail] = useState("");
  const [guestUrl, setGuestUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    (async () => {
      const s = await api.getSettings();
      setHotelName(s?.hotel_name || "");
      setPrinterEmail(s?.printer_email || "");
      setGuestUrl(s?.guest_app_url || "");
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.updateSettings({ hotel_name: hotelName, printer_email: printerEmail, guest_app_url: guestUrl });
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={S.center}><Spinner size={40} /></div>;

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button data-testid="back-btn" onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>{tt("settings")}</span>
        <div style={{ width: 40 }} />
      </div>
      <div style={S.scroll}>
        <Field label={tt("hotel_name")}>
          <input data-testid="setting-hotel" style={inputStyle} value={hotelName} onChange={(e) => setHotelName(e.target.value)} />
        </Field>
        <Field label={tt("printer_email")}>
          <input data-testid="setting-printer" style={inputStyle} value={printerEmail} onChange={(e) => setPrinterEmail(e.target.value)} type="email" autoCapitalize="none" placeholder="stampante@hotel.it" />
        </Field>
        <Field label={tt("guest_app_url")}>
          <input data-testid="setting-url" style={inputStyle} value={guestUrl} onChange={(e) => setGuestUrl(e.target.value)} autoCapitalize="none" placeholder="https://…" />
        </Field>
        <div style={{ marginTop: SPACING.md }}>
          <Button testID="save-settings-btn" label={savedTick ? tt("saved") : tt("save")} onClick={save} loading={saving} fullWidth />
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
  scroll: { padding: SPACING.md, maxWidth: 560, margin: "0 auto" },
};
