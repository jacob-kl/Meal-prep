import unittest

from tools.shared_batch import mixed_batch


class MixedBatchTest(unittest.TestCase):
    def test_planned_split_drives_all_macros(self):
        totals = dict(cal=813, protein=62, fat=49, carbs=12, totalCarbs=20, fiber=8)
        recipe = mixed_batch(dict(totals, netCarbs=True), 57, "Stir before weighing.")
        self.assertEqual(recipe["serving"]["jakePercent"], 57)
        for person, fraction in (("jake", .57), ("laine", .43)):
            self.assertIs(recipe[person]["netCarbs"], True)
            for key, value in totals.items():
                self.assertAlmostEqual(recipe[person][key], value * fraction)

    def test_invalid_shares(self):
        for share in (-1, 0, 100, 101):
            with self.assertRaises(ValueError):
                mixed_batch({}, share, "Slice into equal squares.")
