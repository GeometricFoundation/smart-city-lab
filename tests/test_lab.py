"""python -m unittest discover tests"""
import copy
import json
import sys
import unittest
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from citylab import bridge, check  # noqa: E402
from citylab.engine import CITY, run  # noqa: E402


def again(row):
    return run(**row["case"]) == row["result"]


class Engine(unittest.TestCase):
    def test_expected_results(self):
        rows = json.loads((ROOT / "tests" / "expected.json").read_text(encoding="utf-8"))
        with ProcessPoolExecutor(4) as pool:
            same = list(pool.map(again, rows))
        self.assertEqual([r["case"] for r, ok in zip(rows, same) if not ok], [])

    def test_lights_are_safe_unless_the_fault_is_a_conflict(self):
        """After a green, the other street waits for the clearance time, also when a fault begins or ends."""
        for effect in ("none", "local_plan", "comm_loss", "late_clock", "stuck_main", "stuck_side", "false_zero",
                       "stuck_red", "wrong_plan", "brief", "restart"):
            states = []
            run(effect=effect, node=3, start=1813, length=777, seed=2, observer=lambda t, s, q: states.append(s))
            for i in range(len(CITY["nodes"])):
                last = {"main": -99, "side": -99}
                for t, s in enumerate(states):
                    self.assertNotEqual(s[i], "X")
                    now = {"M": "main", "S": "side", "W": "side"}.get(s[i])
                    if now:
                        other = "side" if now == "main" else "main"
                        self.assertGreater(t - last[other], CITY["clearance"], (effect, i, t))
                        last[now] = t

    def test_nobody_is_lost(self):
        """Vehicles that come in are served, waiting or on the road: none made, none lost."""
        city = copy.deepcopy(CITY)
        city["warmup"] = 0
        city["scenarios"]["morning"].update(east=0, west=0)
        for effect in ("none", "stuck_main", "conflict"):
            arrived = []
            r = run(effect=effect, city=city, observer=lambda t, s, q: arrived.append(sum(x[2] for x in q)))
            demand = r["side_served"] + r["left_waiting"]
            if effect == "none":
                total = demand
            self.assertEqual(demand, total)
            self.assertEqual(r["left_waiting"], arrived[-1])

    def test_flagged_silence_serves_the_side_street(self):
        where = dict(scenario="midday", node=3, length=1800, seed=12)
        false, honest = run(effect="false_zero", **where), run(effect="flagged_silence", **where)
        self.assertGreater(false["side_delay"], honest["side_delay"])

    def test_monitor_cuts_the_conflict(self):
        self.assertEqual(run(effect="conflict")["conflict_seconds"], 900)
        self.assertEqual(run(effect="conflict_caught")["conflict_seconds"], 1)

    def test_effects_of_the_signal_program(self):
        """Faults that begin and end at the same point of the cycle, at an intersection with offset 0."""
        def lamps(effect, t):
            seen = []
            run(effect=effect, node=6, start=1800, length=900, observer=lambda now, s, q: seen.append(s[6]))
            return "".join(seen[t:t + 90])
        self.assertEqual(lamps("brief", 1800)[:3], "RMM")
        self.assertEqual(lamps("conflict_once", 1800)[:3], "XMM")
        self.assertEqual(lamps("restart", 1800)[:8], "RRRRRRMM")
        self.assertEqual(lamps("stuck_red", 1890), "R" * 90)
        self.assertEqual(lamps("wrong_plan", 1890), "M" * 34 + "R" * 21 + "W" * 15 + "S" * 15 + "R" * 5)
        self.assertEqual(lamps("short_clearance", 1890), "M" * 50 + "R" * 5 + "W" * 15 + "S" * 20)

    def test_bad_input_is_refused(self):
        for bad in (dict(effect="x"), dict(node=12), dict(node=-1), dict(start=-1)):
            with self.assertRaises(ValueError):
                run(**bad)


class Contributions(unittest.TestCase):
    def setUp(self):
        self.outcomes = json.loads((ROOT / "faults" / "outcomes.example.json").read_text(encoding="utf-8"))

    def test_outcomes(self):
        self.assertEqual(bridge.problems(self.outcomes), [])
        wrong = copy.deepcopy(self.outcomes)
        wrong["campaigns"][0]["runs"] = 6
        self.assertTrue(bridge.problems(wrong))
        fake = copy.deepcopy(self.outcomes)
        fake["kind"] = "simulated"                       # no commit, no digest: refused
        self.assertEqual(len(bridge.problems(fake)), 3)
        fake["kind"] = "draft"                           # no digest and no command: refused
        self.assertEqual(len(bridge.problems(fake)), 1)

    def test_mean_per_fault(self):
        data = copy.deepcopy(self.outcomes)
        data["campaigns"] = [dict(data["campaigns"][0], runs=2, effects={"none": 1, "conflict": 1})]
        self.assertEqual(bridge.street(data)[0]["per_fault"]["conflict_seconds"], 450)

    def test_author_cannot_review(self):
        said = []
        item = {"status": "verified", "review": {"by": "ann ", "date": "2027-01-01"}}
        check.check_review(item, ["Ann"], said.append)
        self.assertEqual(len(said), 1)
        check.check_review(item, ["Bob"], said.append)
        self.assertEqual(len(said), 1)


if __name__ == "__main__":
    unittest.main()
