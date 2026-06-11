"""Menu update — giugno 2026.

Mercoledì (2) e Venerdì (4) dai PDF forniti; Giovedì (3) = Cena tipica Elbana (Mare/Terra).

Uso:
  python3 menus_2026_06.py db                      # applica direttamente al DB locale (preview)
  python3 menus_2026_06.py api <base_url> [days]   # applica via API admin (es. produzione)
      es: python3 menus_2026_06.py api https://table-to-kitchen-17.emergent.host 2,4
"""
import os
import sys

MERCOLEDI = {
    "title": {"it": "Cena del mercoledì", "en": "Wednesday dinner", "de": "Mittwoch Abendessen"},
    "categories": [
        {"key": "antipasto", "title": {"it": "Antipasto", "en": "Starter", "de": "Vorspeise"}, "items": [
            {"id": "mer-a1", "name": {"it": "Sformatino di verdure fresche su fonduta di pecorino Toscano", "en": "Fresh vegetable flan on Tuscan pecorino fondue", "de": "Gemüseflan auf toskanischem Pecorino-Fondue"}, "allergens": ["L", "U"]},
        ]},
        {"key": "primi", "title": {"it": "Primi", "en": "First courses", "de": "Erste Gänge"}, "items": [
            {"id": "mer-p1", "name": {"it": "Paccheri pescespada* e melanzane", "en": "Paccheri with swordfish* and aubergine", "de": "Paccheri mit Schwertfisch* und Auberginen"}, "allergens": ["G", "P", "L"]},
            {"id": "mer-p2", "name": {"it": "Rigatoni all'amatriciana", "en": "Rigatoni all'amatriciana", "de": "Rigatoni all'amatriciana"}, "allergens": ["G", "L"]},
            {"id": "mer-p3", "name": {"it": "Zuppa di legumi con crostini", "en": "Legume soup with croutons", "de": "Hülsenfrüchtesuppe mit Croutons"}, "allergens": ["G", "L"]},
        ]},
        {"key": "secondi", "title": {"it": "Secondi", "en": "Main courses", "de": "Hauptgerichte"}, "items": [
            {"id": "mer-s1", "name": {"it": "Branzino alla griglia", "en": "Grilled sea bass", "de": "Gegrillter Wolfsbarsch"}, "allergens": ["P"]},
            {"id": "mer-s2", "name": {"it": "Saltimbocca alla romana", "en": "Saltimbocca Roman style", "de": "Saltimbocca nach römischer Art"}, "allergens": ["G", "L"]},
            {"id": "mer-s3", "name": {"it": "Caprese", "en": "Caprese (tomato and mozzarella)", "de": "Caprese (Tomate und Mozzarella)"}, "allergens": ["L"]},
        ]},
        {"key": "contorni", "title": {"it": "Contorni", "en": "Sides", "de": "Beilagen"}, "items": [
            {"id": "mer-c1", "name": {"it": "Insalata mista", "en": "Mixed salad", "de": "Gemischter Salat"}, "allergens": []},
            {"id": "mer-c2", "name": {"it": "Verdure grigliate", "en": "Grilled vegetables", "de": "Gegrilltes Gemüse"}, "allergens": []},
        ]},
        {"key": "dolce", "title": {"it": "Dolce o Frutta Fresca", "en": "Dessert or Fresh Fruit", "de": "Dessert oder frisches Obst"}, "items": [
            {"id": "mer-d1", "name": {"it": "Cuore caldo al cioccolato", "en": "Warm chocolate lava cake", "de": "Warmer Schokoladenkuchen mit flüssigem Kern"}, "allergens": ["G", "L", "U"]},
            {"id": "mer-d2", "name": {"it": "Frutta fresca", "en": "Fresh fruit", "de": "Frisches Obst"}, "allergens": []},
        ]},
    ],
}

VENERDI = {
    "title": {"it": "Cena del venerdì", "en": "Friday dinner", "de": "Freitag Abendessen"},
    "categories": [
        {"key": "antipasto", "title": {"it": "Antipasto", "en": "Starter", "de": "Vorspeise"}, "items": [
            {"id": "ven-a1", "name": {"it": "Merluzzo alla marinese", "en": "Cod 'alla marinese'", "de": "Kabeljau nach Marinese-Art"}, "allergens": ["P", "Sf"]},
        ]},
        {"key": "primi", "title": {"it": "Primi", "en": "First courses", "de": "Erste Gänge"}, "items": [
            {"id": "ven-p1", "name": {"it": "Risotto alla marinara", "en": "Seafood risotto", "de": "Meeresfrüchte-Risotto"}, "allergens": ["C", "M", "P", "Sf"]},
            {"id": "ven-p2", "name": {"it": "Rigatoni alla Norma", "en": "Rigatoni alla Norma", "de": "Rigatoni alla Norma"}, "allergens": ["G", "L"]},
            {"id": "ven-p3", "name": {"it": "Crema di porri e patate", "en": "Leek and potato cream soup", "de": "Lauch-Kartoffel-Cremesuppe"}, "allergens": ["L"]},
        ]},
        {"key": "secondi", "title": {"it": "Secondi", "en": "Main courses", "de": "Hauptgerichte"}, "items": [
            {"id": "ven-s1", "name": {"it": "Gamberoni alla griglia", "en": "Grilled king prawns", "de": "Gegrillte Riesengarnelen"}, "allergens": ["C"]},
            {"id": "ven-s2", "name": {"it": "Roast beef all'inglese", "en": "English-style roast beef", "de": "Roastbeef nach englischer Art"}, "allergens": ["G", "Sf"]},
            {"id": "ven-s3", "name": {"it": "Insalata tonno, fagioli e cipolla di Tropea", "en": "Tuna, bean and Tropea onion salad", "de": "Salat mit Thunfisch, Bohnen und Tropea-Zwiebeln"}, "allergens": ["P", "Sf"]},
        ]},
        {"key": "contorni", "title": {"it": "Contorni", "en": "Sides", "de": "Beilagen"}, "items": [
            {"id": "ven-c1", "name": {"it": "Insalata mista", "en": "Mixed salad", "de": "Gemischter Salat"}, "allergens": []},
            {"id": "ven-c2", "name": {"it": "Spinaci al naturale con sale ed olio", "en": "Spinach with salt and oil", "de": "Spinat mit Salz und Öl"}, "allergens": []},
        ]},
        {"key": "dolce", "title": {"it": "Dolce o Frutta Fresca", "en": "Dessert or Fresh Fruit", "de": "Dessert oder frisches Obst"}, "items": [
            {"id": "ven-d1", "name": {"it": "Torta di ricotta e pere", "en": "Ricotta and pear cake", "de": "Ricotta-Birnen-Kuchen"}, "allergens": ["G", "L", "U"]},
            {"id": "ven-d2", "name": {"it": "Frutta fresca", "en": "Fresh fruit", "de": "Frisches Obst"}, "allergens": []},
        ]},
    ],
}

GIOVEDI = {
    "title": {"it": "Cena tipica Elbana", "en": "Typical Elban Dinner", "de": "Typisch elbanisches Abendessen"},
    "categories": [],
    "variants_mode": "mare_terra",
    "variants": [
        {
            "key": "mare", "icon": "fish",
            "label": {"it": "Menu Mare", "en": "Sea Menu", "de": "Menü Meer"},
            "categories": [
                {"key": "antipasto", "title": {"it": "Antipasto", "en": "Starter", "de": "Vorspeise"}, "items": [
                    {"id": "gio-mare-a1", "name": {"it": "Misto di mare", "en": "Mixed seafood appetizer", "de": "Gemischte Meeresfrüchte-Vorspeise"}, "allergens": ["P", "C", "M", "Sf"]},
                ]},
                {"key": "primi", "title": {"it": "Primo", "en": "First course", "de": "Erster Gang"}, "items": [
                    {"id": "gio-mare-p1", "name": {"it": "Pennette al sugo di Ricciola", "en": "Pennette with amberjack sauce", "de": "Pennette mit Bernsteinmakrelen-Sugo"}, "allergens": ["G", "P"]},
                ]},
                {"key": "secondi", "title": {"it": "Secondo", "en": "Main course", "de": "Hauptgericht"}, "items": [
                    {"id": "gio-mare-s1", "name": {"it": "Cernia in bellavista con caponata di verdure", "en": "Grouper 'in bellavista' with vegetable caponata", "de": "Zackenbarsch 'Bellavista' mit Gemüse-Caponata"}, "allergens": ["P", "Sf"]},
                ]},
                {"key": "dolce", "title": {"it": "Dessert", "en": "Dessert", "de": "Dessert"}, "items": [
                    {"id": "gio-mare-d1", "name": {"it": "Torta della nonna rivisitata", "en": "Revisited 'Torta della Nonna'", "de": "Neu interpretierte 'Torta della Nonna'"}, "allergens": ["G", "L", "U", "Fg"]},
                ]},
            ],
        },
        {
            "key": "terra", "icon": "leaf",
            "label": {"it": "Menu Terra", "en": "Land Menu", "de": "Menü Land"},
            "categories": [
                {"key": "antipasto", "title": {"it": "Antipasto", "en": "Starter", "de": "Vorspeise"}, "items": [
                    {"id": "gio-terra-a1", "name": {"it": "Crostone con fegatini e prosciutto", "en": "Crostone with chicken liver pâté and ham", "de": "Crostone mit Geflügelleber und Schinken"}, "allergens": ["G"]},
                ]},
                {"key": "primi", "title": {"it": "Primo", "en": "First course", "de": "Erster Gang"}, "items": [
                    {"id": "gio-terra-p1", "name": {"it": "Pennette alla boscaiola", "en": "Pennette alla boscaiola", "de": "Pennette nach Boscaiola-Art"}, "allergens": ["G", "L"]},
                ]},
                {"key": "secondi", "title": {"it": "Secondo", "en": "Main course", "de": "Hauptgericht"}, "items": [
                    {"id": "gio-terra-s1", "name": {"it": "Sella di vitello porchettata con patate", "en": "Porchetta-style veal saddle with potatoes", "de": "Kalbsrücken nach Porchetta-Art mit Kartoffeln"}, "allergens": []},
                ]},
                {"key": "dolce", "title": {"it": "Dessert", "en": "Dessert", "de": "Dessert"}, "items": [
                    {"id": "gio-terra-d1", "name": {"it": "Torta della nonna rivisitata", "en": "Revisited 'Torta della Nonna'", "de": "Neu interpretierte 'Torta della Nonna'"}, "allergens": ["G", "L", "U", "Fg"]},
                ]},
            ],
        },
    ],
}

MENUS = {2: MERCOLEDI, 3: GIOVEDI, 4: VENERDI}


def apply_db():
    from datetime import datetime, timezone
    from pymongo import MongoClient
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
    db = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
    for day, data in MENUS.items():
        payload = dict(data)
        payload["updated_at"] = datetime.now(timezone.utc).isoformat()
        if "variants_mode" not in payload:
            db.menus.update_one({"day_of_week": day}, {"$unset": {"variants_mode": "", "variants": ""}})
        db.menus.update_one({"day_of_week": day}, {"$set": payload}, upsert=True)
        print(f"DB: aggiornato giorno {day} — {data['title']['it']}")


def apply_api(base_url: str, days):
    import requests
    email = os.environ.get("MENU_ADMIN_EMAIL", "admin@hotel.com")
    password = os.environ.get("MENU_ADMIN_PASSWORD", "admin123")
    r = requests.post(f"{base_url}/api/auth/login", json={"email": email, "password": password}, timeout=20)
    r.raise_for_status()
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    for day in days:
        data = MENUS[day]
        r = requests.put(f"{base_url}/api/admin/menus/{day}", json=data, headers=headers, timeout=20)
        r.raise_for_status()
        out = r.json()
        ok_variants = ("variants" in out) if data.get("variants_mode") else True
        print(f"API {base_url}: giorno {day} aggiornato — {out['title']['it']} (variants ok: {ok_variants})")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "db"
    if mode == "db":
        apply_db()
    elif mode == "api":
        base = sys.argv[2].rstrip("/")
        days = [int(d) for d in (sys.argv[3] if len(sys.argv) > 3 else "2,3,4").split(",")]
        apply_api(base, days)
    else:
        raise SystemExit("modo non valido: usa 'db' oppure 'api <base_url> [days]'")
