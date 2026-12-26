"""Regression checks for one-gate-at-a-time feedback exploration."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from verify_logic import Sim


class GateOrder(unittest.TestCase):
    def test_a_stable_answer_does_not_cancel_an_oscillating_path(self):
        # A = NAND(P,B), B = NAND(P,A), C = NAND(P,A,C).
        # After P rises, changing A first settles. Changing B first leaves C toggling.
        sim = Sim({"A": ("structures", "NAND2"), "B": ("structures", "NAND2"),
                   "C": ("structures", "NAND3")}, {
            "P": [("A", "A"), ("B", "A"), ("C", "A")],
            "A": [("A", "Y"), ("B", "B"), ("C", "B")],
            "B": [("B", "Y"), ("A", "B")],
            "C": [("C", "Y"), ("C", "C")]})
        sim.apply({"P": 0})
        with self.assertRaisesRegex(AssertionError, "cycle"):
            sim.apply_any_order({"P": 1})

    def test_orders_may_rejoin(self):
        sim = Sim({"A": ("structures", "NOT"), "B": ("structures", "NOT")}, {
            "P": [("A", "I"), ("B", "I")], "A": [("A", "O")], "B": [("B", "O")]})
        sim.apply({"P": 0})
        sim.apply_any_order({"P": 1})
        self.assertEqual((sim.get("A"), sim.get("B")), (0, 0))


if __name__ == "__main__":
    unittest.main()
