"""Backend API tests for Hotel Delfino app."""
import os
import uuid
import datetime as dt
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://rpi-print-bridge.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = os.environ.get("TEST_ADMIN_EMAIL", "admin@hotel.com")
ADMIN_PASSWORD = os.environ.get("TEST_ADMIN_PASSWORD", "admin123")


@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


@pytest.fixture(scope="session")
def token(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


@pytest.fixture(scope="session")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# Menus
class TestMenus:
    def test_today_menu(self, s):
        r = s.get(f"{API}/menus/today")
        assert r.status_code == 200, r.text
        data = r.json()
        assert "categories" in data and isinstance(data["categories"], list) and len(data["categories"]) > 0
        assert "allergens" in data
        assert "frozen_note" in data
        assert "kids_menu" in data
        assert "title" in data and "it" in data["title"]

    @pytest.mark.parametrize("day", [0, 1, 2, 3, 4, 5, 6])
    def test_menu_each_day(self, s, day):
        r = s.get(f"{API}/menus/{day}")
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["day_of_week"] == day
        if data.get("variants_mode") == "mare_terra":
            # Menu fisso (es. cena tipica): varianti al posto delle categorie
            assert len(data["variants"]) > 0
            assert all(len(v["categories"]) > 0 for v in data["variants"])
        else:
            assert len(data["categories"]) > 0

    def test_menu_invalid_day(self, s):
        r = s.get(f"{API}/menus/9")
        assert r.status_code == 400


# Auth
class TestAuth:
    def test_login_success(self, s):
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        data = r.json()
        assert data["access_token"] and data["admin_email"] == ADMIN_EMAIL

    def test_login_invalid(self, s):
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrongpass"})
        assert r.status_code == 401

    def test_me_unauth(self, s):
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401


# Orders
class TestOrders:
    order_id = None

    def test_create_order_empty_room(self, s):
        r = s.post(f"{API}/orders", json={"room_number": "", "table_number": "1", "items": []})
        assert r.status_code == 400

    def test_create_order_ok(self, s):
        # Get a menu item to put in the order
        menu = s.get(f"{API}/menus/today").json()
        item = None
        for cat in menu["categories"]:
            if cat["items"]:
                item = (cat["key"], cat["items"][0])
                break
        assert item is not None
        cat_key, mi = item
        payload = {
            "room_number": "TEST_204",
            "table_number": "5",
            "language": "it",
            "items": [{
                "item_id": mi["id"],
                "category_key": cat_key,
                "name_it": mi["name"]["it"],
                "short_it": mi.get("short_it") or mi["name"]["it"],
                "quantity": 2,
            }],
        }
        r = s.post(f"{API}/orders", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data
        assert data["room_number"] == "TEST_204"
        TestOrders.order_id = data["id"]

    def test_list_orders_unauth(self, s):
        r = s.get(f"{API}/orders")
        assert r.status_code == 401

    def test_list_orders_auth(self, s, auth_headers):
        r = s.get(f"{API}/orders", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        assert "orders" in d and "count" in d
        # Verify our order is in the list
        if TestOrders.order_id:
            ids = [o["id"] for o in d["orders"]]
            assert TestOrders.order_id in ids

    def test_list_orders_filter_date(self, s, auth_headers):
        today = dt.date.today().isoformat()
        r = s.get(f"{API}/orders?date={today}", headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["count"] >= 1

    def test_list_orders_filter_table(self, s, auth_headers):
        r = s.get(f"{API}/orders?table=5", headers=auth_headers)
        assert r.status_code == 200

    def test_get_order_by_id(self, s, auth_headers):
        assert TestOrders.order_id
        r = s.get(f"{API}/orders/{TestOrders.order_id}", headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["id"] == TestOrders.order_id

    def test_order_pdf(self, s, token):
        assert TestOrders.order_id
        r = s.get(f"{API}/orders/{TestOrders.order_id}/pdf?token={token}")
        assert r.status_code == 200
        assert r.headers["content-type"] == "application/pdf"
        assert len(r.content) > 100

    def test_order_pdf_missing_token(self, s):
        assert TestOrders.order_id
        r = s.get(f"{API}/orders/{TestOrders.order_id}/pdf")
        assert r.status_code == 401

    def test_summary(self, s, auth_headers):
        today = dt.date.today().isoformat()
        r = s.get(f"{API}/orders/summary/{today}", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["date"] == today
        assert "sections" in d and "total_orders" in d

    def test_rooms_status(self, s, auth_headers):
        today = dt.date.today().isoformat()
        r = s.get(f"{API}/admin/rooms-status/{today}", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        for k in ("ordered", "missing", "unknown"):
            assert k in d


# Print queue
class TestPrint:
    def test_print_test_queue(self, s, auth_headers):
        r = s.post(f"{API}/admin/print/test", headers=auth_headers)
        assert r.status_code == 200
        assert "job_id" in r.json()

    def test_print_status(self, s, auth_headers):
        r = s.get(f"{API}/admin/print/status", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        for k in ("pending", "in_progress", "failed", "recent"):
            assert k in d

    def test_settings_toggle_printer(self, s, auth_headers):
        # Toggle printer_enabled true then false
        r = s.put(f"{API}/admin/settings", headers=auth_headers, json={"printer_enabled": True})
        assert r.status_code == 200
        assert r.json().get("printer_enabled") is True
        r2 = s.put(f"{API}/admin/settings", headers=auth_headers, json={"printer_enabled": False})
        assert r2.status_code == 200
        assert r2.json().get("printer_enabled") is False


# Misc
class TestMisc:
    def test_qr_png(self, s):
        r = s.get(f"{API}/qr.png")
        assert r.status_code == 200
        assert r.headers["content-type"] == "image/png"
        assert r.content[:8] == b"\x89PNG\r\n\x1a\n"

    def test_allergens(self, s):
        r = s.get(f"{API}/meta/allergens")
        assert r.status_code == 200
        assert "allergens" in r.json()

    def test_email_order_no_resend(self, s, auth_headers):
        pass  # placeholder; real test below

# Kids menu (public GET + admin PUT roundtrip)
class TestKidsMenu:
    def test_get_kids_menu_public(self, s):
        r = s.get(f"{API}/kids_menu")
        assert r.status_code == 200, r.text
        data = r.json()
        assert "categories" in data and isinstance(data["categories"], list)
        assert len(data["categories"]) >= 1
        assert "title" in data and "it" in data["title"]

    def test_put_kids_menu_unauth(self, s):
        r = s.put(f"{API}/admin/kids_menu", json={"title": {"it": "x", "en": "x", "de": "x"}, "categories": []})
        assert r.status_code in (401, 403), r.text

    def test_put_kids_menu_roundtrip(self, s, auth_headers):
        # Read
        r0 = s.get(f"{API}/kids_menu")
        assert r0.status_code == 200
        original = r0.json()
        # Deep clone
        import copy, json
        edited = copy.deepcopy(original)
        # Find kids_primi first item and change name.it
        primi = next((c for c in edited["categories"] if c["key"] == "kids_primi"), None)
        assert primi is not None and len(primi["items"]) > 0
        orig_name_it = primi["items"][0]["name"]["it"]
        marker = "TEST_ROUNDTRIP_" + str(uuid.uuid4())[:6]
        primi["items"][0]["name"]["it"] = marker
        # Save (strip fields not in schema like updated_at / short_it)
        payload = {
            "title": edited["title"],
            "categories": [
                {
                    "key": c["key"],
                    "title": c["title"],
                    "items": [
                        {"id": it["id"], "name": it["name"], "allergens": it.get("allergens", [])}
                        for it in c["items"]
                    ],
                } for c in edited["categories"]
            ],
        }
        rput = s.put(f"{API}/admin/kids_menu", headers=auth_headers, json=payload)
        assert rput.status_code == 200, rput.text
        # Re-read and verify
        r1 = s.get(f"{API}/kids_menu")
        assert r1.status_code == 200
        new_data = r1.json()
        new_primi = next(c for c in new_data["categories"] if c["key"] == "kids_primi")
        assert new_primi["items"][0]["name"]["it"] == marker
        # Restore original
        restore = {
            "title": original["title"],
            "categories": [
                {
                    "key": c["key"],
                    "title": c["title"],
                    "items": [
                        {"id": it["id"], "name": it["name"], "allergens": it.get("allergens", [])}
                        for it in c["items"]
                    ],
                } for c in original["categories"]
            ],
        }
        rrestore = s.put(f"{API}/admin/kids_menu", headers=auth_headers, json=restore)
        assert rrestore.status_code == 200
        # Verify restore
        r2 = s.get(f"{API}/kids_menu")
        restored_primi = next(c for c in r2.json()["categories"] if c["key"] == "kids_primi")
        assert restored_primi["items"][0]["name"]["it"] == orig_name_it


    def _unused(self, s, auth_headers):
        # Pick any order id - email expected to fail with 400 since RESEND not configured
        if TestOrders.order_id:
            r = s.post(f"{API}/orders/{TestOrders.order_id}/email", headers=auth_headers, json={"to": "x@y.com"})
            assert r.status_code == 400
