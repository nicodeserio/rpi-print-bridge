import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Info, Eye, EyeOff, Copy } from "lucide-react";

import { api, getToken } from "@/api";
import { Button, Spinner, inputStyle } from "@/components/kit";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";

function StatusBadge({ status }) {
  const map = {
    pending: { bg: "#FFF3CD", fg: "#856404", label: "in attesa" },
    in_progress: { bg: "#D1ECF1", fg: "#0C5460", label: "in stampa" },
    printed: { bg: "#D4EDDA", fg: "#155724", label: "stampato" },
    failed: { bg: "#F8D7DA", fg: "#721C24", label: "errore" },
  };
  const it = map[status] || { bg: "#eee", fg: "#333", label: status };
  return <span style={{ padding: "4px 8px", borderRadius: 10, background: it.bg, color: it.fg, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{it.label}</span>;
}

export default function AdminPrinter() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [ip, setIp] = useState("");
  const [port, setPort] = useState("9100");
  const [copies, setCopies] = useState("2");
  const [enabled, setEnabled] = useState(false);
  const [bridgeToken, setBridgeToken] = useState("");
  const [status, setStatus] = useState(null);
  const [showToken, setShowToken] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = async () => {
    try {
      const s = await api.getSettings();
      setIp(s.printer_ip || "");
      setPort(String(s.printer_port || 9100));
      setCopies(String(s.printer_copies || 2));
      setEnabled(!!s.printer_enabled);
      setBridgeToken(s.bridge_token || "");
      const st = await api.printStatus().catch(() => null);
      setStatus(st);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    load();
    const t = setInterval(() => { api.printStatus().then(setStatus).catch(() => {}); }, 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(null), 4000); };

  const onSave = async () => {
    setSaving(true);
    try {
      await api.updateSettings({
        printer_ip: ip.trim(),
        printer_port: Math.max(1, Math.min(65535, parseInt(port, 10) || 9100)),
        printer_copies: Math.max(1, Math.min(5, parseInt(copies, 10) || 1)),
        printer_enabled: enabled,
      });
      flash("Impostazioni salvate. La stampante è ora configurata.");
    } catch (e) {
      flash("Errore: " + String(e?.message || e));
    } finally {
      setSaving(false);
    }
  };

  const onTest = async () => {
    setTesting(true);
    try {
      const r = await api.testPrint();
      flash(`Stampa di test in coda (id: ${r.job_id.slice(0, 8)}…). Controlla la stampante.`);
      await load();
    } catch (e) {
      flash("Errore: " + String(e?.message || e));
    } finally {
      setTesting(false);
    }
  };

  const onCopyToken = async () => {
    try { await navigator.clipboard.writeText(bridgeToken); flash("Token bridge copiato negli appunti."); } catch {}
  };

  if (loading) return <div style={S.center}><Spinner size={40} /></div>;

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button onClick={() => navigate(-1)} style={S.iconBtn}><ChevronLeft size={22} color={COLORS.textMain} /></button>
        <div style={{ flex: 1 }}>
          <div style={S.title}>Stampante</div>
          <div style={S.sub}>Configurazione stampa automatica</div>
        </div>
      </div>

      <div style={S.scroll}>
        {msg ? <div style={S.flash}>{msg}</div> : null}

        <div style={S.card}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <div style={S.cardTitle}>Stampa automatica</div>
              <div style={S.cardSub}>{enabled ? "Attiva — ogni comanda verrà stampata in cucina" : "Disattivata — nessuna stampa"}</div>
            </div>
            <label style={S.switch}>
              <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} style={{ display: "none" }} data-testid="printer-enabled-toggle" />
              <span style={{ ...S.switchTrack, background: enabled ? COLORS.primary : COLORS.border }}>
                <span style={{ ...S.switchThumb, transform: enabled ? "translateX(20px)" : "translateX(0)" }} />
              </span>
            </label>
          </div>
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>Stampante di rete</div>
          <div style={{ height: SPACING.sm }} />
          <div style={S.label}>IP statico</div>
          <input style={inputStyle} value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.9" autoCapitalize="none" data-testid="printer-ip-input" />
          <div style={{ height: SPACING.sm }} />
          <div style={{ display: "flex", gap: SPACING.md }}>
            <div style={{ flex: 1 }}>
              <div style={S.label}>Porta TCP</div>
              <input style={inputStyle} value={port} onChange={(e) => setPort(e.target.value)} inputMode="numeric" placeholder="9100" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={S.label}>Copie per comanda</div>
              <input style={inputStyle} value={copies} onChange={(e) => setCopies(e.target.value)} inputMode="numeric" placeholder="2" />
            </div>
          </div>
          <div style={S.hint}>Modelli supportati: Xprinter POS-80, Epson TM-U220, Epson TM-T20III, qualsiasi stampante ESC/POS in LAN.</div>
        </div>

        <Button testID="printer-save-btn" label={saving ? "Salvataggio…" : "Salva impostazioni"} onClick={onSave} loading={saving} fullWidth />
        <div style={{ height: SPACING.sm }} />
        <Button testID="printer-test-btn" label={testing ? "Invio…" : "🖨  Stampa di test"} onClick={onTest} loading={testing} fullWidth variant="ghost" />

        <div style={{ ...S.card, marginTop: SPACING.lg }}>
          <div style={S.cardTitle}>Stato coda stampa</div>
          <div style={{ display: "flex", marginTop: SPACING.sm, gap: SPACING.sm }}>
            <div style={{ ...S.kpi, background: "#FFF3CD" }}><div style={S.kpiVal}>{status?.pending ?? 0}</div><div style={S.kpiLbl}>In attesa</div></div>
            <div style={{ ...S.kpi, background: "#D1ECF1" }}><div style={S.kpiVal}>{status?.in_progress ?? 0}</div><div style={S.kpiLbl}>In stampa</div></div>
            <div style={{ ...S.kpi, background: "#F8D7DA" }}><div style={S.kpiVal}>{status?.failed ?? 0}</div><div style={S.kpiLbl}>Errore</div></div>
          </div>
          {status?.last_printed ? (
            <div style={S.kpiLastTxt}>Ultima stampa: {new Date(status.last_printed.printed_at).toLocaleString("it-IT")} ({status.last_printed.kind})</div>
          ) : <div style={S.kpiLastTxt}>Nessuna stampa ancora effettuata.</div>}
          {status?.last_failed ? <div style={{ ...S.kpiLastTxt, color: COLORS.error }}>Ultimo errore: {status.last_failed.last_error || "—"}</div> : null}
        </div>

        {status?.recent?.length ? (
          <div style={S.card}>
            <div style={S.cardTitle}>Ultimi 10 lavori</div>
            {status.recent.map((j) => (
              <div key={j.id} style={S.jobRow}>
                <div style={{ flex: 1 }}>
                  <div style={S.jobKind}>{j.kind} · {j.id.slice(0, 8)}</div>
                  <div style={S.jobTime}>{new Date(j.created_at).toLocaleString("it-IT")}{j.tries > 1 ? ` · tent. ${j.tries}` : ""}</div>
                  {j.last_error ? <div style={S.jobErr}>{j.last_error}</div> : null}
                </div>
                <StatusBadge status={j.status} />
              </div>
            ))}
          </div>
        ) : null}

        <div style={S.card}>
          <div style={S.cardTitle}>Token bridge</div>
          <div style={S.cardSub}>Inseriscilo nel file di configurazione del bridge sul PC del ristorante. Mantienilo segreto: chi lo possiede può ricevere le comande.</div>
          <div style={{ display: "flex", alignItems: "center", marginTop: SPACING.sm, gap: 4 }}>
            <div style={S.tokenBox}><span style={S.tokenTxt}>{showToken ? bridgeToken : "•".repeat(Math.min(32, bridgeToken.length))}</span></div>
            <button onClick={() => setShowToken((v) => !v)} style={S.tokenBtn}>{showToken ? <EyeOff size={18} color={COLORS.primary} /> : <Eye size={18} color={COLORS.primary} />}</button>
            <button onClick={onCopyToken} style={S.tokenBtn}><Copy size={18} color={COLORS.primary} /></button>
          </div>
        </div>

        <div style={{ ...S.card, background: COLORS.secondaryLight, borderColor: COLORS.secondary }}>
          <div style={{ display: "flex" }}>
            <Info size={22} color={COLORS.secondary} />
            <div style={{ flex: 1, marginLeft: SPACING.sm }}>
              <div style={{ ...S.cardTitle, color: COLORS.secondary }}>Come funziona</div>
              <div style={S.cardSub}>Il PC del ristorante avvia il "bridge" (cartella inclusa nel progetto). Ogni 3 secondi controlla se ci sono comande nuove e le stampa sulla Xprinter via LAN. Quando la stampante è spenta, gli ordini si accodano e partono al riavvio.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  center: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" },
  header: { display: "flex", alignItems: "center", padding: `${SPACING.sm}px ${SPACING.md}px`, borderBottom: `1px solid ${COLORS.border}`, gap: SPACING.sm },
  iconBtn: { width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  title: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, color: COLORS.textMain },
  sub: { fontSize: 12, color: COLORS.textMuted },
  scroll: { padding: SPACING.md, paddingBottom: 60, maxWidth: 640, margin: "0 auto" },
  flash: { background: COLORS.primaryLight, color: COLORS.primary, padding: SPACING.sm, borderRadius: RADII.md, marginBottom: SPACING.md, fontWeight: 600, fontSize: 13, textAlign: "center" },
  card: { background: COLORS.surface, borderRadius: RADII.lg, border: `1px solid ${COLORS.border}`, padding: SPACING.md, marginBottom: SPACING.md },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 16, fontWeight: 700, color: COLORS.textMain },
  cardSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  label: { fontSize: 12, fontWeight: 700, color: COLORS.textMuted, textTransform: "uppercase", marginBottom: 6 },
  hint: { fontSize: 11, color: COLORS.textMuted, marginTop: SPACING.sm, fontStyle: "italic" },
  kpi: { flex: 1, padding: SPACING.sm, borderRadius: RADII.md, textAlign: "center" },
  kpiVal: { fontSize: 24, fontWeight: 800, color: COLORS.textMain },
  kpiLbl: { fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: COLORS.textMuted, marginTop: 2 },
  kpiLastTxt: { fontSize: 12, color: COLORS.textMuted, marginTop: SPACING.sm },
  jobRow: { display: "flex", alignItems: "center", padding: "8px 0", borderTop: `1px solid ${COLORS.border}`, marginTop: SPACING.xs, gap: 8 },
  jobKind: { fontSize: 13, fontWeight: 700, color: COLORS.textMain, textTransform: "capitalize" },
  jobTime: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  jobErr: { fontSize: 11, color: COLORS.error, marginTop: 2 },
  tokenBox: { flex: 1, background: COLORS.background, borderRadius: RADII.md, padding: 10, border: `1px solid ${COLORS.border}`, overflow: "hidden" },
  tokenTxt: { fontFamily: "monospace", fontSize: 12, color: COLORS.textMain, wordBreak: "break-all" },
  tokenBtn: { width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  switch: { cursor: "pointer" },
  switchTrack: { display: "inline-block", width: 44, height: 24, borderRadius: 12, position: "relative", transition: "background 0.2s" },
  switchThumb: { position: "absolute", top: 2, left: 2, width: 20, height: 20, borderRadius: 10, background: "#fff", transition: "transform 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" },
};
