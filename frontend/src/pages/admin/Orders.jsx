import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Printer, BarChart3, BookOpen, Baby, QrCode, Settings as SettingsIcon, LogOut, Search, ChevronRight, UtensilsCrossed } from "lucide-react";

import { api, clearToken, getToken } from "@/api";
import { DateField, todayISO } from "@/components/DateField";
import { dayName } from "@/i18n";
import { useLang } from "@/lang-context";
import { COLORS, FONTS, RADII, SPACING } from "@/theme";
import { Spinner, useT, inputStyle } from "@/components/kit";
import RoomsStatusBanner from "@/components/RoomsStatusBanner";

export default function AdminOrders() {
  const navigate = useNavigate();
  const tt = useT();
  const { lang } = useLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(todayISO());
  const [table, setTable] = useState("");
  const [status, setStatus] = useState(null);

  const load = useCallback(async () => {
    try {
      const [res, st] = await Promise.all([
        api.listOrders({ date: date || undefined, table: table || undefined }),
        api.roomsStatus(date || todayISO()).catch(() => null),
      ]);
      setOrders(res.orders || []);
      setStatus(st);
    } catch (e) {
      if (String(e?.message).toLowerCase().includes("token") || String(e?.message).includes("401")) {
        navigate("/admin/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [date, table, navigate]);

  const didInit = useRef(false);
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    if (!getToken()) { navigate("/admin/login", { replace: true }); return; }
    setLoading(true);
    load();
  }, [load, navigate]);

  const logout = () => { clearToken(); navigate("/admin/login", { replace: true }); };

  const formatTime = (iso) => {
    try { return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
  };

  const navBtns = [
    { id: "preview", testid: "nav-preview-btn", Icon: Eye, to: "/admin/preview" },
    { id: "printer", testid: "nav-printer-btn", Icon: Printer, to: "/admin/printer" },
    { id: "summary", testid: "nav-summary-btn", Icon: BarChart3, to: "/admin/summary" },
    { id: "menus", testid: "nav-menus-btn", Icon: BookOpen, to: "/admin/menus" },
    { id: "kids", testid: "nav-kids-menu-btn", Icon: Baby, to: "/admin/kids-menu" },
    { id: "qr", testid: "nav-qr-btn", Icon: QrCode, to: "/admin/qr" },
    { id: "settings", testid: "nav-settings-btn", Icon: SettingsIcon, to: "/admin/settings" },
  ];

  return (
    <div style={S.root}>
      <div style={S.header}>
        <div>
          <div style={S.headerTitle}>{tt("orders")}</div>
          <div style={S.headerSub}>Hotel Delfino</div>
        </div>
        <div style={S.headerRight}>
          {navBtns.map(({ id, testid, Icon, to }) => (
            <button key={id} data-testid={testid} onClick={() => navigate(to)} style={S.headerBtn}>
              <Icon size={20} color={COLORS.primary} />
            </button>
          ))}
          <button data-testid="logout-btn" onClick={logout} style={S.headerBtn}><LogOut size={20} color={COLORS.error} /></button>
        </div>
      </div>

      <div style={S.filters}>
        <DateField testID="filter-date" value={date} onChange={setDate} label={tt("filter_date")} style={{ flex: 1.4 }} />
        <div style={{ flex: 1 }}>
          <div style={S.filterLabel}>{tt("filter_table")}</div>
          <input data-testid="filter-table" value={table} onChange={(e) => setTable(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="—" inputMode="numeric" style={{ ...inputStyle, padding: "10px 12px", fontSize: 13, minHeight: 44 }} />
        </div>
        <button data-testid="apply-filter-btn" style={S.applyBtn} onClick={load}><Search size={18} color="#fff" /></button>
      </div>

      {loading ? (
        <div style={S.center}><Spinner size={40} /></div>
      ) : (
        <div style={S.list} data-testid="orders-list">
          {status ? <RoomsStatusBanner status={status} /> : null}
          {orders.length === 0 ? (
            <div style={S.empty}>
              <UtensilsCrossed size={48} color={COLORS.textMuted} />
              <div style={S.emptyTxt}>{tt("no_orders")}</div>
            </div>
          ) : orders.map((item) => (
            <button key={item.id} data-testid={`order-card-${item.id}`} style={S.card} onClick={() => navigate(`/admin/order/${item.id}`)}>
              <div style={S.cardLeft}>
                <div style={S.cardTableLabel}>{tt("table")}</div>
                <div style={S.cardTable}>{item.table_number || "—"}</div>
              </div>
              <div style={S.cardBody}>
                <div style={S.cardRoom}>{tt("room")}: <b>{item.room_number}</b></div>
                <div style={S.cardMeta}>{dayName(item.day_of_week, lang)} · {item.items.length} {item.items.length === 1 ? "piatto" : "piatti"}</div>
                <div style={S.cardTime}>{formatTime(item.created_at)}</div>
              </div>
              <div style={S.cardRight}>
                <span style={{ ...S.statusPill, ...(item.status === "sent" ? S.statusSent : S.statusNew) }}>
                  <span style={{ color: item.status === "sent" ? "#fff" : COLORS.primary, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>
                    {item.status === "sent" ? tt("status_sent") : tt("status_new")}
                  </span>
                </span>
                <ChevronRight size={20} color={COLORS.textMuted} style={{ marginTop: 6 }} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: COLORS.background },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${SPACING.sm}px ${SPACING.md}px`, borderBottom: `1px solid ${COLORS.border}`, flexWrap: "wrap", gap: 8 },
  headerTitle: { fontFamily: FONTS.heading, fontSize: 24, fontWeight: 700, color: COLORS.textMain },
  headerSub: { fontSize: 12, color: COLORS.textMuted },
  headerRight: { display: "flex", gap: SPACING.xs, flexWrap: "wrap" },
  headerBtn: { width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: RADII.md, background: COLORS.primaryLight, border: "none", cursor: "pointer" },
  filters: { display: "flex", alignItems: "flex-end", padding: `${SPACING.sm}px ${SPACING.md}px`, gap: SPACING.sm, maxWidth: 900, margin: "0 auto", width: "100%", boxSizing: "border-box" },
  filterLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: 700, textTransform: "uppercase", marginBottom: 4 },
  applyBtn: { width: 42, height: 42, borderRadius: RADII.md, background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", border: "none", cursor: "pointer" },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  list: { padding: SPACING.md, paddingBottom: 80, maxWidth: 900, margin: "0 auto" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: SPACING.xl, gap: SPACING.sm },
  emptyTxt: { color: COLORS.textMuted, fontSize: 14 },
  card: { display: "flex", width: "100%", textAlign: "left", background: COLORS.surface, borderRadius: RADII.lg, padding: SPACING.md, marginBottom: SPACING.sm, border: `1px solid ${COLORS.border}`, alignItems: "center", cursor: "pointer", transition: "box-shadow 0.2s, transform 0.08s" },
  cardLeft: { width: 60, height: 60, borderRadius: RADII.md, background: COLORS.primary, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", marginRight: SPACING.md, flexShrink: 0 },
  cardTableLabel: { color: "rgba(255,255,255,0.7)", fontSize: 10, fontWeight: 600, textTransform: "uppercase" },
  cardTable: { color: "#fff", fontFamily: FONTS.heading, fontSize: 22, fontWeight: 700 },
  cardBody: { flex: 1 },
  cardRoom: { fontSize: 14, color: COLORS.textMain, fontWeight: 500 },
  cardMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  cardTime: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  cardRight: { display: "flex", flexDirection: "column", alignItems: "flex-end" },
  statusPill: { padding: "4px 10px", borderRadius: RADII.full, border: `1px solid ${COLORS.primary}` },
  statusNew: { background: COLORS.primaryLight },
  statusSent: { background: COLORS.primary, borderColor: COLORS.primary },
};
