import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

import { api, getToken, pdfUrl } from "@/api";
import { dayName } from "@/i18n";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Button, Spinner, useT, inputStyle } from "@/components/kit";

const CATEGORY_LABEL = {
  antipasto: "Antipasto",
  primi: "Primi",
  secondi: "Secondi",
  dolce: "Dolce",
  kids_primi: "Bambini · Primi",
  kids_secondi: "Bambini · Secondi",
  kids_freddi: "Bambini · Piatti Freddi",
};

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tt = useT();
  const { lang } = useLang();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [printerEmail, setPrinterEmail] = useState("");
  const [emailing, setEmailing] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    (async () => {
      try {
        const [o, s] = await Promise.all([api.getOrder(String(id)), api.getSettings()]);
        setOrder(o);
        setPrinterEmail(s?.printer_email || "");
      } catch (e) {
        setToast(e?.message || "Errore");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const openPdf = () => {
    const tok = getToken();
    if (!tok) return;
    window.open(pdfUrl(String(id), tok), "_blank");
  };

  const emailNow = async () => {
    setEmailing(true);
    setToast(null);
    try {
      const res = await api.emailOrder(String(id), printerEmail.trim() || undefined);
      setToast(tt("email_sent_ok") + ` (${res.to})`);
      const o = await api.getOrder(String(id));
      setOrder(o);
    } catch (e) {
      setToast(e?.message || "Errore invio");
    } finally {
      setEmailing(false);
    }
  };

  const reprintNow = async () => {
    setToast(null);
    try {
      await api.reprintOrder(String(id));
      setToast("Ristampa in coda. La stampante riceverà la comanda a breve.");
    } catch (e) {
      setToast(e?.message || "Errore ristampa");
    }
  };

  if (loading) return <div style={S.center}><Spinner size={40} /></div>;
  if (!order) return <div style={S.center}><span>Ordine non trovato</span></div>;

  const byCat = {};
  for (const it of order.items) {
    byCat[it.category_key] = byCat[it.category_key] || [];
    byCat[it.category_key].push(it);
  }
  const dateStr = new Date(order.created_at).toLocaleString();

  return (
    <div style={S.root}>
      <div style={S.header}>
        <button onClick={() => navigate(-1)} data-testid="back-btn" style={S.iconBtn}><ChevronLeft size={24} color={COLORS.textMain} /></button>
        <span style={S.headerTitle}>Comanda #{String(id).slice(0, 8).toUpperCase()}</span>
        <div style={{ width: 40 }} />
      </div>

      <div style={S.scroll}>
        <div style={S.ticket} data-testid="ticket-preview">
          <div style={S.ticketHeader}>
            <span style={S.ticketHotel}>Hotel Delfino</span>
            <span style={S.ticketCode}>#{String(id).slice(0, 8).toUpperCase()}</span>
          </div>
          <div style={S.ticketTableRow}>
            <div>
              <div style={S.ticketSmall}>{tt("table")}</div>
              <div style={S.ticketBig}>{order.table_number || "—"}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={S.ticketSmall}>{tt("room")}</div>
              <div style={S.ticketBig}>{order.room_number}</div>
            </div>
          </div>
          <div style={S.ticketMeta}>{dateStr}</div>
          <div style={S.ticketMeta}>{dayName(order.day_of_week, lang)} · {order.menu_title_it}</div>
          <div style={S.ticketDivider} />

          {["antipasto", "primi", "secondi", "contorni", "dolce", "kids_primi", "kids_secondi", "kids_freddi"].map((k) =>
            byCat[k] ? (
              <div key={k} style={{ marginBottom: SPACING.sm }}>
                <div style={S.ticketCat}>{CATEGORY_LABEL[k]?.toUpperCase()}</div>
                {byCat[k].map((it) => (
                  <div key={`${it.item_id}-${it.side || "x"}`} style={S.ticketLine}>
                    <span style={S.ticketItem}>{(it.short_it || it.name_it)} × {it.quantity || 1}{it.side === "INS" ? " + INS" : it.side === "CONT" ? " + CONT" : ""}</span>
                  </div>
                ))}
              </div>
            ) : null,
          )}

          {order.notes ? (
            <div style={S.notesBox}>
              <div style={S.ticketCat}>NOTE</div>
              <div style={S.ticketItem}>{order.notes}</div>
            </div>
          ) : null}

          {order.emailed_at ? <div style={S.sentTag}>✓ Inviata alla stampante</div> : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: SPACING.sm, marginTop: SPACING.md }}>
          <Button testID="reprint-btn" label="🖨  Ristampa in cucina" onClick={reprintNow} fullWidth />
          <Button testID="download-pdf-btn" label={tt("download_pdf")} onClick={openPdf} variant="secondary" fullWidth />
        </div>

        <div style={S.emailBlock}>
          <div style={S.emailLabel}>{tt("printer_email")}</div>
          <input data-testid="printer-email-input" style={inputStyle} value={printerEmail} onChange={(e) => setPrinterEmail(e.target.value)}
            placeholder="stampante@hotel.it" type="email" autoCapitalize="none" />
          <div style={{ marginTop: SPACING.sm }}>
            <Button testID="email-order-btn" label={tt("email_printer")} onClick={emailNow} loading={emailing} variant="secondary" fullWidth />
          </div>
        </div>

        {toast ? <div style={S.toast} data-testid="toast">{toast}</div> : null}
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  center: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.background },
  header: { display: "flex", alignItems: "center", padding: SPACING.sm, borderBottom: `1px solid ${COLORS.border}` },
  iconBtn: { width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", cursor: "pointer" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: FONTS.heading, fontSize: 16, fontWeight: 700, color: COLORS.textMain },
  scroll: { padding: SPACING.md, paddingBottom: 40, maxWidth: 560, margin: "0 auto" },
  ticket: { background: COLORS.surface, borderRadius: RADII.lg, padding: SPACING.md, border: `1px dashed ${COLORS.border}` },
  ticketHeader: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  ticketHotel: { fontFamily: FONTS.heading, fontSize: 18, fontWeight: 700, color: COLORS.primary },
  ticketCode: { fontSize: 12, fontWeight: 700, color: COLORS.textMuted, letterSpacing: 1 },
  ticketTableRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: SPACING.sm },
  ticketSmall: { fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  ticketBig: { fontFamily: FONTS.heading, fontSize: 28, fontWeight: 700, color: COLORS.textMain },
  ticketMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  ticketDivider: { height: 1, background: COLORS.border, margin: `${SPACING.sm}px 0` },
  ticketCat: { fontSize: 11, fontWeight: 800, color: COLORS.primary, letterSpacing: 1, marginBottom: 4 },
  ticketLine: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 },
  ticketItem: { fontSize: 14, color: COLORS.textMain, lineHeight: 1.3, flex: 1, paddingRight: 8 },
  notesBox: { marginTop: SPACING.sm, padding: SPACING.sm, background: COLORS.secondaryLight, borderRadius: RADII.md },
  sentTag: { marginTop: SPACING.sm, fontSize: 12, color: COLORS.success, fontWeight: 700 },
  emailBlock: { marginTop: SPACING.lg, padding: SPACING.md, background: COLORS.surface, borderRadius: RADII.lg, border: `1px solid ${COLORS.border}` },
  emailLabel: { fontSize: 12, fontWeight: 700, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  toast: { marginTop: SPACING.md, textAlign: "center", color: COLORS.success, fontWeight: 600 },
};
