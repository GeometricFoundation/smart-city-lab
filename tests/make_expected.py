"""Writes the results that both simulators must give: python tests/make_expected.py

Run it only after a wanted change of the model, and say so in the pull request."""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from citylab.engine import EFFECTS, run  # noqa: E402

CASES = [dict(scenario=s, effect=e, node=n, start=1800, length=900, seed=k + 1)
         for k, e in enumerate(EFFECTS[:11]) for s, n in (("morning", 6), ("midday", 2), ("quiet", 10))]
NEW = ("brief", "conflict_once", "stuck_red", "short_clearance", "wrong_plan", "restart")
CASES += [dict(scenario="morning", effect="comm_loss", node=0, start=0, length=5400, seed=99),
          dict(scenario="morning", effect="stuck_side", node=11, start=1000, length=3000, seed=4294967295),
          dict(scenario="midday", effect="false_zero", node=3, start=1213, length=2001, seed=12),
          dict(scenario="morning", effect="flash", node=0, start=2000, length=0, seed=5)]
CASES += [dict(scenario=s, effect=e, node=n, start=1800 + 17 * k, length=900, seed=21 + k)
          for k, e in enumerate(NEW) for s, n in (("morning", 6), ("midday", 2), ("quiet", 10))]


def one(case):
    return {"case": case, "result": run(**case)}


if __name__ == "__main__":
    with ProcessPoolExecutor(4) as pool:
        rows = list(pool.map(one, CASES))
    text = "[\n" + ",\n".join(json.dumps(r) for r in rows) + "\n]\n"
    (ROOT / "tests" / "expected.json").write_text(text, encoding="utf-8", newline="\n")
    (ROOT / "tests" / "expected.js").write_text("var EXPECTED = " + text.rstrip() + ";\n", encoding="utf-8", newline="\n")
    print(len(rows), "cases written")
