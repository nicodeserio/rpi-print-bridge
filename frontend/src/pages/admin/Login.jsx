import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, UtensilsCrossed } from "lucide-react";

import { api, getToken, setToken } from "@/api";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Field, useT, inputStyle } from "@/components/kit";

export default function AdminLogin() {
  const navigate = useNavigate();
  const tt = useT();
  const [email, setEmail] = useState("admin@hotel.com");
  const [password, setPassword] = useState("admin123");
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) navigate("/admin", { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async () => {
    setErr(null);
    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      setToken(res.access_token);
      navigate("/admin", { replace: true });
    } catch (e) {
      setErr(tt("login_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.root}>
      <div style={S.headerBar}>
        <button data-testid="back-btn" onClick={() => navigate("/")} style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
      </div>
      <div style={S.center} className="delfino-fade-in">
        <div style={S.logoCircle}><UtensilsCrossed size={36} color={COLORS.primary} /></div>
        <div style={S.brand}>Hotel Delfino</div>
        <div style={S.subtitle}>{tt("staff_access")}</div>

        <div style={S.form}>
          <Field label={tt("email")} required>
            <input data-testid="login-email" style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)}
              autoCapitalize="none" type="email" onKeyDown={(e) => e.key === "Enter" && submit()} />
          </Field>
          <Field label={tt("password")} required>
            <input data-testid="login-password" style={inputStyle} value={password} onChange={(e) => setPassword(e.target.value)}
              type="password" onKeyDown={(e) => e.key === "Enter" && submit()} />
          </Field>
          {err ? <div style={S.err} data-testid="login-error">{err}</div> : null}
          <Button testID="login-submit-btn" label={tt("sign_in")} onClick={submit} loading={loading} fullWidth />
        </div>
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  headerBar: { padding: `${SPACING.xs}px ${SPACING.sm}px` },
  iconBtn: { width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  center: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: SPACING.xl, maxWidth: 420, margin: "0 auto", minHeight: "70vh" },
  logoCircle: { width: 88, height: 88, borderRadius: 44, background: COLORS.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: SPACING.md },
  brand: { fontFamily: FONTS.heading, fontSize: 30, fontWeight: 700, color: COLORS.textMain },
  subtitle: { color: COLORS.textMuted, marginTop: 4, marginBottom: SPACING.xl, fontSize: 14 },
  form: { alignSelf: "stretch" },
  err: { color: COLORS.error, marginBottom: SPACING.sm, textAlign: "center", fontWeight: 600 },
};
