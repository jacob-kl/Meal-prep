import json
from pathlib import Path
import tempfile
import unittest
from scripts.pull_household import collect, private_reader
from tools.servings import plating


class PrivateInbox(unittest.TestCase):
    def test_local_planning_only(self):
        def get(route, image=False):
            if route == "/household":
                return {"rows": [
                    {"kind": "plan", "id": "plan/2027-W01/Jake", "person": "Jake",
                     "form": {"off": [0, 1], "guests": 2, "start": 0, "end": 5, "request": "Cabbage steaks"}},
                    {"kind": "plan", "id": "plan/2027-W02/Laine", "person": "Laine", "form": {"off": []}},
                    {"kind": "cooked", "id": "cooked/2026-W53/Jake_recipe", "result": "changed",
                     "notes": "Extra chile", "repeat": "yes", "name": "Pork"},
                    {"kind": "cooked", "id": "cooked/2026-W53/Laine_recipe", "result": ""},
                    {"kind": "schedule", "id": "schedule/2026-W53", "entries": [{"mode": "out"}]},
                    {"kind": "protein", "id": "protein/Jake", "grams": 198},
                    {"kind": "checkout", "id": "checkout/2026-W53", "paid": 201},
                    {"kind": "price", "id": "price/2026-W53/cc", "paid": 4.5, "regular": 6, "reward": 1},
                    {"kind": "extra", "id": "extra/2026-W53/test", "name": "private test item"},
                    {"kind": "favorite", "starred": True, "name": "Soup", "person": "Laine"},
                    {"kind": "favorite", "starred": False, "name": "Eggs", "person": "Jake"},
                    *[{"kind": "stock", "id": "stock/"+week+"/cc", "qty": qty, "name": "Cream cheese",
                       "unit": "g", "updated_at": "test"} for week, qty in
                      [("2026-W53", 45), ("2027-W01", 160), ("2027-W01", 0)]]]}
            if route == "/receipts/2026-W53":
                return {"receipts": [{"id": "a"*32}]}
            self.assertTrue(image)
            self.assertEqual(route, "/receipts/2026-W53/"+"a"*32)
            return b"test photo"

        with tempfile.TemporaryDirectory() as parent:
            folder, n = collect("2026-W53", get, parent=parent)
            self.assertEqual(n, 1)
            self.assertFalse(list(folder.glob("*.jpg")))
            data = json.loads((folder/"planning.json").read_text())
            self.assertEqual(data["planning_week"], "2027-W01")
            self.assertEqual(data["plans"]["Jake"]["end_meal"], "2027-01-05 Dinner")
            self.assertEqual(data["plans"]["Jake"]["other_days_off"], ["2027-01-04", "2027-01-05"])
            self.assertNotIn("Laine", data["plans"])
            self.assertEqual(data["jake_protein_g"], 198)
            self.assertEqual([n["notes"] for n in data["cooking_notes"]], ["Extra chile"])
            self.assertEqual(data["calendar"], [{"mode": "out"}])
            self.assertEqual(data["prices"][0]["reward"], 1)
            self.assertEqual(data["checkouts"][0]["paid"], 201)
            self.assertNotIn("private test item", str(data))
            self.assertEqual([r["qty"] for r in data["stock"]], [160])
            self.assertEqual(data["favorites"], {"Jake": [], "Laine": ["Soup"]})
            folder, n = collect("2026-W53", get, photos=True, parent=parent)
            self.assertEqual((folder/"receipt-1.jpg").read_bytes(), b"test photo")
            self.assertEqual(folder.stat().st_mode & 0o077, 0)
            for f in folder.iterdir():
                self.assertEqual(f.stat().st_mode & 0o077, 0)
            with self.assertRaises(ValueError):
                collect("2026-W53", lambda route: {"rows": [], "receipts": [{"id": "../escape"}]}, True, parent)
            self.assertEqual(len(list(Path(parent).iterdir())), 2)
            with self.assertRaises(ValueError):
                collect("2027-W53", get, parent=parent)

    def test_review_address(self):
        for url in ["http://example.test", "https://user@example.test", "https://example.test/?private"]:
            with self.assertRaises(ValueError):
                private_reader(url, "test")

    def test_quick_shares(self):
        self.assertEqual(plating(2, 1, "")["pair"], "Jake 2/3 · Laine 1/3")
        self.assertEqual(plating(4, 2, "")["pair"], "Jake 2/3 · Laine 1/3")
        self.assertEqual(plating(3, 2, "")["pair"], "Jake 60% · Laine 40%")
        self.assertEqual(plating(5, 3, "")["pair"], "Jake 5/8 · Laine 3/8")
