import json
import tempfile
import unittest
from pathlib import Path

from scripts.households import editable, planner_key, pull


class PlannerTest(unittest.TestCase):
    def test_same_surname_and_prefix_separate_drafts_and_feedback(self):
        ids = ['a' * 31 + c for c in 'ab']
        def fetch(path):
            if path == 'homes':
                return {'homes': [{'surname': 'Jones', 'home': h, 'original': False, 'enabled': True}
                                  for h in ids] + [{'original': True}, {'original': False, 'enabled': False}]}
            home, action = path.split('/', 1)
            if action == 'review':
                return {'home': home, 'members': [{'id': 'm1', 'name': 'Sam'}],
                        'weeks': [{'week': '2026-W53', 'revision': 'r'}],
                        'records': [{'record': {'rating': 10 if home == ids[0] else 0, 'meal': 'Bread',
                                                'week': '2026-W53', 'notes': 'Feedback', 'rater': 'm1'}}]}
            self.assertEqual(action, 'week/2026-W53')
            return {'revision': 'r', 'week': {'id': '2026-W53', 'meals': [
                {'methods': [{'timing': {'totalMinutes': 4}, 'parallel': {'timing': {'totalMinutes': 2}}}]}]}}
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            pull(fetch, root)
            first, second = sorted(root.iterdir())
            draft = first / 'drafts' / 'draft.json'
            draft.write_text('work in progress')
            pull(fetch, root)
            self.assertEqual(draft.read_text(), 'work in progress')
            for folder, home, category in [(first, ids[0], 'highRatings'), (second, ids[1], 'lowRatings')]:
                report = folder / 'planning.json'
                self.assertEqual(report.stat().st_mode & 0o077, 0)
                self.assertEqual(len(json.loads(report.read_text())['byMember']['m1'][category]), 1)
                menu = json.loads((folder / 'published' / '2026-W53.json').read_text())
                self.assertEqual(menu['home'], home)
                self.assertEqual(menu['meals'][0]['methods'][0]['parallel']['totalMinutes'], 2)
            draft_link = second / 'planning.json'
            draft_link.unlink()
            draft_link.symlink_to(draft)
            with self.assertRaises(ValueError):
                pull(fetch, root)
            self.assertEqual(draft.read_text(), 'work in progress')

    def test_batch_methods_round_trip(self):
        saved = {'meals': [], 'mealPrep': [{'methods': [
            {'timing': {'workingMinutes': 12, 'totalMinutes': 35},
             'parallel': {'timing': {'totalMinutes': 29}}}]}]}
        dish = editable(saved, 'test')['mealPrep'][0]
        self.assertEqual(dish['methods'][0], {'workingMinutes': 12, 'totalMinutes': 35,
                                             'parallel': {'totalMinutes': 29}})

    def test_private_planner_key_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            file = Path(tmp) / 'config.json'
            file.write_text(json.dumps({'SHIRE_ADMIN': 'A' * 64, 'SHIRE_PEPPER': 'B' * 64}))
            file.chmod(0o600)
            self.assertEqual(planner_key(file), 'A' * 64)
            file.chmod(0o644)
            with self.assertRaises(ValueError):
                planner_key(file)
