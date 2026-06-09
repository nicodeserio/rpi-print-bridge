# Hotel Delfino — PRD & Build Log

## Original problem statement
Recreate the existing "Hotel Delfino" restaurant ordering app (project EMT-529029 "dining-command-app"),
delivered via ZIP. Guests scan a table QR, view the day's menu in IT/EN/DE, order, and the kitchen
receives the comanda. Requirement: keep identical functionality + IT/EN/DE translations; reuse the
FastAPI+MongoDB backend as-is reading all secrets from env vars; convert the Expo Router frontend into
a pure web app (React + react-router-dom) for a stable URL; keep the Python ESC/POS print bridge identical
(user runs it on their own Mac/Raspberry). Printable A6 PDF ticket; admin login via email+password (JWT).

## Architecture
- Backend: FastAPI + MongoDB (Motor). JWT (HS256) admin auth, bcrypt passwords. Auto-seeds admin user,
  7 daily menus (WEEK_MENUS), kids menu, settings. A6 PDF docket via reportlab. QR via qrcode.
  LAN print-queue (print_jobs) polled by external bridge (/api/print/next, /api/print/{id}/ack).
  Optional Resend email (RESEND_API_KEY empty by default).
- Frontend: React (CRA + craco, port 3000) + react-router-dom. NOTE: delivered on the platform-standard
  CRA toolchain rather than Vite, to keep supervisor/deploy working — functionally identical pure web SPA.
  Inline-styled components ported 1:1 from the Expo UI. Fonts: Playfair Display + Manrope.
- Bridge: /app/bridge (untouched Python ESC/POS poller) — run by the user, not part of the web app.

## Routes (frontend)
/ (guest home, ?day= preview), /order (?day=), /success, /admin/login, /admin (orders),
/admin/order/:id, /admin/menus, /admin/preview, /admin/printer, /admin/qr, /admin/settings, /admin/summary

## Implemented (2026-06-08)
- Full guest ordering flow (room required, table optional, qty steppers, per-secondo INS/CONT sides,
  kids menu, allergen legend, confirm modal, success page).
- IT/EN/DE language switch persisted in localStorage.
- Admin: orders list + rooms-status banner (ordered/missing/unknown), order detail with ticket preview,
  reprint-to-kitchen, A6 PDF download, email-to-printer; menu editor (7 days), week preview, printer
  config + test print + bridge token, QR code page, settings, daily summary + print.
- Backend reused unchanged; env secrets wired (JWT_SECRET, ADMIN_*_SEED, RESEND_API_KEY, EMAIL_FROM).
- Tested: backend 29/29 pytest pass (100%); frontend e2e 95% (only LOW cosmetic notes).

## Credentials
Admin: admin@hotel.com / admin123 (seeded). See /app/memory/test_credentials.md.

## Backlog / Next
- P1: Optional — split server.py into routers; set production JWT_SECRET via deploy secrets.
- P2: Configure RESEND_API_KEY if email-to-printer is desired (currently returns 400 by design).
- P2: Optionally migrate build to Vite if a non-Emergent host is targeted.
- Bridge setup: user copies /app/bridge to restaurant PC, pastes bridge token + API base, runs bridge.

## Hardware / Print bridge deployment (2026-06-09)
- DONE: Print bridge deployed on a dedicated Raspberry Pi 5 (Debian trixie, Pi `192.168.1.99`),
  running 24/7 via systemd service `hotel-bridge.service` (enabled + active running).
  bridge.py + bridge.ini live in `/home/hoteldelfino/hotel-bridge/`.
  Config: api_base=https://rpi-print-bridge.preview.emergentagent.com/api, token=cac17028619f40c29753473cc1f8e76a,
  printer Xprinter POS-80 at 192.168.1.9:9100. Verified end-to-end: test + order print OK.
- Useful: `journalctl -u hotel-bridge -f` (logs), `sudo systemctl restart hotel-bridge`.
- NOTE: agent cannot SSH to local IPs; all Pi setup done by guiding the user via Mac Terminal
  (bridge.py transferred as base64 to avoid ESC/POS byte corruption on paste).
