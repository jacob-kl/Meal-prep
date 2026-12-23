"""Exercise the draft gate on the current modern historical fixture, never live data."""
import copy
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch

from tools import weekly_planner as planner


class WeeklyPlannerTests(unittest.TestCase):
    def setUp(self):
        self.week = planner.read(planner.ROOT / "weeks/2026-W52/week.json")
        self.nutrition = planner.read(planner.ROOT / "data/nutrition.json")

    def test_rollover(self):
        self.assertEqual(planner.week_dates("2026-W53")[-1], "2027-01-03")
        with self.assertRaises(ValueError):
            planner.week_dates("2027-W53")
        with self.assertRaises(ValueError):
            planner.week_dates("../../invalid")

    def test_modern_fixture_audit(self):
        self.assertEqual(planner.audit(self.week, self.nutrition, "2026-W52"), (27, 49))

    def test_audit_rejects_corrupt_values(self):
        for field, value in [("workingMinutes", 10000), ("totalMinutes", 0)]:
            w = copy.deepcopy(self.week)
            w["dinners"][0]["timing"][field] = value
            with self.assertRaisesRegex(ValueError, "invalid timing"):
                planner.audit(w, self.nutrition, "2026-W52")
        w = copy.deepcopy(self.week)
        w["dinners"][0]["serving"] = {}
        with self.assertRaisesRegex(ValueError, "missing serving instructions"):
            planner.audit(w, self.nutrition, "2026-W52")
        w = copy.deepcopy(self.week)
        w["dinners"][0]["jake"]["cal"] += 50
        with self.assertRaisesRegex(ValueError, "cal mismatch"):
            planner.audit(w, self.nutrition, "2026-W52")
        w = copy.deepcopy(self.week)
        w["shoppingItems"][0]["recipeQuantity"] += 10
        with self.assertRaisesRegex(ValueError, "Shopping quantity mismatch"):
            planner.audit(w, self.nutrition, "2026-W52")
        w = copy.deepcopy(self.week)
        w["jakeLunchDays"].append(4)
        with self.assertRaisesRegex(ValueError, "blank days"):
            planner.audit(w, self.nutrition, "2026-W52")

    def test_gate_and_exact_install(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "data").mkdir()
            shutil.copyfile(planner.ROOT / "data/nutrition.json", root / "data/nutrition.json")
            folder = planner.draft_dir("2026-W52", root)
            folder.mkdir(parents=True)
            original = (planner.ROOT / "weeks/2026-W52/week.json").read_bytes()
            (folder / "week.json").write_bytes(original)
            # Unit-test gate without making TeX a mandatory unit-test dependency.
            def render_stub(source, output):
                output.write_bytes(source.encode())
            with patch.object(planner, "render_pdf", side_effect=render_stub):
                review = planner.preview("2026-W52", root)
                with self.assertRaises(FileNotFoundError):
                    planner.install("2026-W52", root)
                with self.assertRaisesRegex(ValueError, "Token"):
                    planner.approve("2026-W52", "bad", root)
                planner.approve("2026-W52", review["token"], root)
                (folder / "week.json").write_bytes(original + b"\n")
                with self.assertRaisesRegex(ValueError, "changed"):
                    planner.install("2026-W52", root)
                review = planner.preview("2026-W52", root)
                self.assertFalse((folder / "approval.json").exists())
                planner.approve("2026-W52", review["token"], root)
                (folder / "shopping.pdf").write_bytes(b"changed")
                with self.assertRaisesRegex(ValueError, "changed"):
                    planner.install("2026-W52", root)
                review = planner.preview("2026-W52", root)
                planner.approve("2026-W52", review["token"], root)
                dest = planner.install("2026-W52", root)
                self.assertEqual(dest.read_bytes(), original + b"\n")
                self.assertEqual(planner.install("2026-W52", root), dest)
                dest.write_bytes(b"do not overwrite")
                with self.assertRaisesRegex(ValueError, "Refusing"):
                    planner.install("2026-W52", root)

    def test_shopping_pdf_source_has_no_meal_use_labels(self):
        menu, shopping = planner.documents(self.week)
        self.assertIn("Working:", menu)
        self.assertIn("Serving (approximate)", menu)
        self.assertIn("Christmas Day", menu)
        self.assertNotIn("Sat D", shopping)
        self.assertNotIn("Laine minis", shopping)
        self.assertNotIn("Estimated $", shopping)


if __name__ == "__main__":
    unittest.main()
