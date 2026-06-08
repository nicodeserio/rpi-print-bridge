// Minimal i18n helpers for IT/EN/DE. Strings live in this file.
export const LANGUAGES = [
  { code: "it", label: "IT", flag: "🇮🇹" },
  { code: "en", label: "EN", flag: "🇬🇧" },
  { code: "de", label: "DE", flag: "🇩🇪" },
];

const D = {
  todays_menu: { it: "Menu di oggi", en: "Today's menu", de: "Heutiges Menü" },
  start_order: { it: "Inizia l'ordine", en: "Start order", de: "Bestellung starten" },
  table_number: { it: "Numero tavolo", en: "Table number", de: "Tischnummer" },
  room_number: { it: "Numero camera", en: "Room number", de: "Zimmernummer" },
  notes: { it: "Note (allergie, intolleranze)", en: "Notes (allergies)", de: "Anmerkungen" },
  notes_placeholder: { it: "Es. senza glutine, allergia ai crostacei…", en: "E.g. gluten-free, shellfish allergy…", de: "z. B. glutenfrei, Schalentier-Allergie…" },
  submit_order: { it: "Invia comanda", en: "Submit order", de: "Bestellung absenden" },
  back: { it: "Indietro", en: "Back", de: "Zurück" },
  next: { it: "Avanti", en: "Next", de: "Weiter" },
  allergens: { it: "Allergeni", en: "Allergens", de: "Allergene" },
  confirm_title: { it: "Comanda inviata!", en: "Order sent!", de: "Bestellung gesendet!" },
  confirm_subtitle: { it: "La caposala riceverà la tua scelta.", en: "The head waiter will receive your selection.", de: "Die Servicekraft erhält Ihre Auswahl." },
  back_home: { it: "Torna al menu", en: "Back to menu", de: "Zurück zum Menü" },
  scan_qr: { it: "Inquadra il QR al tavolo per visualizzare il menu", en: "Scan the table QR code to view the menu", de: "QR-Code am Tisch scannen, um das Menü anzuzeigen" },
  staff_access: { it: "Accesso staff", en: "Staff access", de: "Personalzugang" },
  email: { it: "Email", en: "Email", de: "E-Mail" },
  password: { it: "Password", en: "Password", de: "Passwort" },
  sign_in: { it: "Accedi", en: "Sign in", de: "Anmelden" },
  orders: { it: "Comande", en: "Orders", de: "Bestellungen" },
  menus: { it: "Menu", en: "Menus", de: "Menüs" },
  qr_code: { it: "QR Code", en: "QR Code", de: "QR-Code" },
  settings: { it: "Impostazioni", en: "Settings", de: "Einstellungen" },
  logout: { it: "Esci", en: "Logout", de: "Abmelden" },
  filter_date: { it: "Filtra per data", en: "Filter by date", de: "Nach Datum filtern" },
  filter_table: { it: "Tavolo", en: "Table", de: "Tisch" },
  no_orders: { it: "Nessuna comanda trovata", en: "No orders found", de: "Keine Bestellungen gefunden" },
  table: { it: "Tavolo", en: "Table", de: "Tisch" },
  room: { it: "Camera", en: "Room", de: "Zimmer" },
  download_pdf: { it: "Scarica/Stampa A6", en: "Download/Print A6", de: "A6 herunterladen/drucken" },
  email_printer: { it: "Invia alla stampante", en: "Send to printer", de: "An Drucker senden" },
  share: { it: "Condividi", en: "Share", de: "Teilen" },
  printer_email: { it: "Email stampante", en: "Printer email", de: "Drucker-E-Mail" },
  guest_app_url: { it: "URL app ospite (QR)", en: "Guest app URL (QR)", de: "Gast-App-URL (QR)" },
  hotel_name: { it: "Nome struttura", en: "Hotel name", de: "Hotelname" },
  save: { it: "Salva", en: "Save", de: "Speichern" },
  saved: { it: "Salvato", en: "Saved", de: "Gespeichert" },
  edit_menu_for: { it: "Modifica menu di", en: "Edit menu for", de: "Menü bearbeiten für" },
  please_select: { it: "Seleziona almeno una pietanza", en: "Please select at least one dish", de: "Bitte mindestens ein Gericht auswählen" },
  please_table: { it: "Inserisci il numero del tavolo", en: "Enter the table number", de: "Tischnummer eingeben" },
  please_room: { it: "Inserisci il numero della camera", en: "Enter the room number", de: "Zimmernummer eingeben" },
  login_error: { it: "Email o password errati", en: "Wrong email or password", de: "E-Mail oder Passwort falsch" },
  status_new: { it: "Nuova", en: "New", de: "Neu" },
  status_sent: { it: "Inviata", en: "Sent", de: "Gesendet" },
  email_sent_ok: { it: "Email inviata correttamente", en: "Email sent successfully", de: "E-Mail erfolgreich gesendet" },
  add_item: { it: "+ Aggiungi piatto", en: "+ Add dish", de: "+ Gericht hinzufügen" },
  remove: { it: "Rimuovi", en: "Remove", de: "Entfernen" },
  print_qr: { it: "Stampa o esponi questo QR sui tavoli", en: "Print or display this QR on tables", de: "Diesen QR-Code an den Tischen ausstellen" },
  copy_url: { it: "Copia URL", en: "Copy URL", de: "URL kopieren" },
  copied: { it: "Copiato!", en: "Copied!", de: "Kopiert!" },
};

export function t(key, lang) {
  return (D[key] && D[key][lang]) || (D[key] && D[key].it) || String(key);
}

export const DAY_NAMES = [
  { it: "Lunedì", en: "Monday", de: "Montag" },
  { it: "Martedì", en: "Tuesday", de: "Dienstag" },
  { it: "Mercoledì", en: "Wednesday", de: "Mittwoch" },
  { it: "Giovedì", en: "Thursday", de: "Donnerstag" },
  { it: "Venerdì", en: "Friday", de: "Freitag" },
  { it: "Sabato", en: "Saturday", de: "Samstag" },
  { it: "Domenica", en: "Sunday", de: "Sonntag" },
];

export function dayName(dow, lang) {
  return (DAY_NAMES[dow] && DAY_NAMES[dow][lang]) || "";
}
