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
- NOTE: agent cannot SSH to local IPs; all Pi setup done by guiding the user via Mac Terminal.

## Print bridge — production cutover & rendering fixes (2026-06-09, later)
- Bridge now points to PRODUCTION: api_base=https://table-to-kitchen-17.emergent.host/api
  token=cf5e53669e7a4900bffc456652b12946 (rotated; old tokens invalidated to kill phantom bridges).
- Printer changed to 192.168.1.11:9100 (updated in production settings via PUT /api/admin/settings).
- ROOT CAUSE of broken prints: the new printer (.11) does NOT support ESC/POS "GS !" size commands
  → it swallowed room number + dish rows. FIX: bridge.py render now uses "ESC !" (select print mode)
  for bold/double size + ASCII "-" instead of em-dash. Universally compatible.
- Reliable transfer: added GET /api/bridge/script (serves /app/bridge/bridge.py byte-exact) so the Pi
  downloads via curl (copy-paste was corrupting the file → wrong md5). Pi bridge.py md5 = 31d34ffa70324749c4727f68572e0cc2.
- New comanda layout (user-requested): TAVOLO big (line 1) > Camera small (line 2) > Ora > menu title >
  sections with extra spacing. Removed hotel-name header, "COMANDA", and "Buon servizio!".
- Other preview changes NOT yet deployed to prod (need a Deploy): bigger guest-home fonts,
  Emergent badge hidden, empty-order backend guard (POST /api/orders rejects 0 items).

## Code Quality cleanup (2026-06, fork)
- DONE P0: Removed hardcoded admin password from `backend/tests/backend_test.py` → now reads
  `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD` env vars (fallback to default admin@hotel.com/admin123).
- DONE P2: Removed ALL `eslint-disable react-hooks/exhaustive-deps` suppressions (11 frontend files).
  Effects now declare correct deps; loaders wrapped in `useCallback`; Orders.jsx & Summary.jsx use a
  `didInit` ref guard to stay mount-only (date pickers do NOT auto-reload — only Apply/Calcola does).
  Verified: CRA compiles with 0 warnings; frontend regression suite 100% (iteration_2.json), 0 pageerrors.
- DEFERRED (user declined for now, production-risk): migrate admin JWT from localStorage → httpOnly cookies (P1).
- BACKLOG (needs explicit consent, app is LIVE): refactor OrderPage.jsx (cyclomatic complexity ~130) into
  smaller components; refactor server.py `_build_print_payload` / `_generate_a6_pdf` complexity.

## Backlog / Next
- P0 (optional): user can redeploy production to publish: bigger menu fonts, hidden Emergent badge,
  empty-order guard, and the /api/bridge/script endpoint. Printing already works without it.
- P1: split server.py into routers; set production JWT_SECRET + ADMIN_*_SEED via deploy secrets.
- P2: RESEND_API_KEY for email-to-printer; Vite migration if non-Emergent host targeted.

## Aggiornamento menu giugno 2026 (fork, 2026-06-11)
- MERCOLEDI (day 2) e VENERDI (day 4): nuovi menu dai PDF utente, con allergeni + traduzioni IT/EN/DE.
  Applicati in PREVIEW (DB) e PUSHATI IN PRODUZIONE via PUT /api/admin/menus/{day} (live subito).
- GIOVEDI (day 3): "Cena tipica Elbana" formato mare_terra (Menu Mare / Menu Terra, contatori quantita,
  kids menu sotto). Applicato in PREVIEW. In PRODUZIONE serve REDEPLOY perche' MenuUpdate (server.py)
  ora accetta `variants_mode`/`variants` (prima li scartava). Dopo il deploy eseguire:
  `python3 /app/backend/menus_2026_06.py api https://table-to-kitchen-17.emergent.host 3`
- server.py: MenuUpdate + MenuVariant model; update_menu usa model_dump(exclude_none=True)
  (cosi' il salvataggio dall'editor admin non cancella le varianti mare/terra).
- Dati menu riutilizzabili in /app/backend/menus_2026_06.py (modalita' db e api).
- Verifiche: UI day3 contatori 3 mare + 1 terra OK, kids menu presente; comanda di stampa raggruppata
  per portata con quantita' corrette (_build_print_payload gia' supportava variants); day2 OK in UI.
- 2026-06-11: dopo redeploy utente, day 3 (Cena tipica Elbana mare/terra) PUSHATO IN PRODUZIONE e
  verificato via API pubblica. Tutti e 3 i menu (mer/gio/ven) ora LIVE.
- 2026-06-11: fix UX sessione scaduta — api.js: su 401 (token JWT admin scaduto, durata 24h)
  ora clearToken + redirect automatico a /admin/login invece di mostrare "Errore".
  Testato in preview (token finto -> redirect OK, login normale OK). DA DEPLOYARE per la produzione
  (non urgente: in produzione basta rifare il login).
- 2026-06-11 (sera): menu fisso giovedì — comande/report compatti. OrderPage ora invia UNA riga per
  variante (category_key "menu", name "Menu Mare"/"Menu Terra" x qty) invece dei 4 piatti espansi.
  server.py: sezione "menu"/"MENU" aggiunta per prima in orders_summary, _build_print_payload (order
  e summary) e _generate_a6_pdf. OrderDetail.jsx: categoria "menu" in testa. Piatti baby invariati.
  Testato e2e in preview (ordine 3 mare + 1 terra + 1 baby -> comanda, riepilogo web/stampa, PDF, dettaglio).
  RICHIEDE DEPLOY per la produzione (insieme al fix sessione scaduta gia' pronto).
- 2026-06-11: durata sessione admin estesa 24h -> 7 giorni (JWT_EXPIRE_HOURS = 24*7 in server.py,
  richiesta utente). Login flow invariato (Bearer/localStorage). Testato: token nuovo dura 7gg, /auth/me OK.
  Va live col prossimo deploy insieme a comande compatte giovedì + redirect 401.
- 2026-06-11: BUG FIX comanda — SHORT_OVERRIDES era keyed per item-id (ven-s2="Scaloppine" stantio
  dal vecchio menu venerdì): il Roast beef stampava "Scaloppina". Ora derive_short usa il NOME italiano
  del piatto (robusto ai cambi menu) + override aggiunti per menu giugno (Roast beef, Insalata tonno,
  Cuore caldo). Test backend aggiornato per formato mare_terra (29/29 pass). RICHIEDE DEPLOY.
- 2026-06-12: nomi brevi menu bambini in comanda/report (richiesta utente):
  "Piatto di prosciutto cotto e formaggio" -> "Cotto e Formaggio", "crudo" -> "Crudo e Formaggio",
  "Petto di pollo alla piastra" -> "Petto di Pollo". Implementazione: override per NOME in SHORT_OVERRIDES;
  derive_short per item kid-* default = nome completo; i 4 punti di render (print order, print summary,
  orders_summary, A6 PDF) ora usano short_it anche per i kids. Test: comanda+riepilogo+PDF ok, pytest 29/29.
  RICHIEDE DEPLOY (insieme a fix Roast beef, comande compatte giovedi', sessione 7gg, redirect 401).
- 2026-06-13: BUG fix + feature (richieste utente):
  a) input Numero camera e Numero tavolo /order: rimosso inputMode="numeric", ora type="text"
     con autoCapitalize="characters" -> accettano V1, V2, D21, Stenella, ecc.
  b) NUOVA pagina Admin Menu Bambini (/admin/kids-menu, pulsante Baby nell'header ordini):
     modifica nome IT/EN/DE + allergeni per ogni piatto, aggiungi/rimuovi piatti, salva.
     Sfrutta endpoint gia' esistenti GET /api/kids_menu e PUT /api/admin/kids_menu.
  c) HARDENING: KidsMenuUpdate.categories ora Field(..., min_length=1) per evitare wipe accidentale
     del menu con array vuoto. Errore di rete nel save() ora mostrato con alert().
  Testing agent iteration_3.json: 32/32 backend pytest, tutti i behavior frontend PASS. State DB pulito.
  RICHIEDE DEPLOY.
