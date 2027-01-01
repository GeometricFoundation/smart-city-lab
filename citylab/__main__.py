"""Commands: run, outcomes, measure, build, check. Use --help after any of them."""
import argparse
import json
import sys
from pathlib import Path

from .bridge import show
from .check import check_all, measure, web_data
from .engine import CITY, EFFECTS, ROOT, run


def where(p):
    p.add_argument("--scenario", default="morning", choices=CITY["scenarios"])
    p.add_argument("--node", type=int, default=7, help="intersection, from 1 to %d" % len(CITY["nodes"]))
    p.add_argument("--start", type=int, default=1800, help="second at which the fault begins")
    p.add_argument("--length", type=int, default=900, help="seconds that it lasts")
    p.add_argument("--seed", type=int, default=1)


def place(a):
    return dict(scenario=a.scenario, node=a.node - 1, start=a.start, length=a.length, seed=a.seed)


def main():
    parser = argparse.ArgumentParser(prog="citylab", description="An invented corridor. All results are simulated.")
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("run", help="one fault, beside the same hour without it")
    p.add_argument("--effect", default="stuck_main", choices=EFFECTS)
    where(p)
    p = sub.add_parser("outcomes", help="effects on the street of a file of processor outcomes")
    p.add_argument("file")
    where(p)
    p = sub.add_parser("measure", help="run a proposal and write its result")
    p.add_argument("folder")
    sub.add_parser("build", help="write web/data.js")
    p = sub.add_parser("check", help="check every contribution")
    p.add_argument("--quick", action="store_true", help="do not run the proposals again")
    a = parser.parse_args()

    if a.command == "run":
        normal, fault = run(**place(a)), run(effect=a.effect, **place(a))
        print(f"{a.effect} at {CITY['nodes'][a.node - 1]['name']}, simulated\n")
        print(f"{'':24}{'normal':>12}{'with fault':>12}")
        for m in normal:
            print(f"{m:24}{normal[m]:12}{fault[m]:12}")
    elif a.command == "outcomes":
        show(a.file, **place(a))
    elif a.command == "measure":
        path = Path(a.folder) / "proposal.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        data["result"] = measure(data["experiment"])
        path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
        print("written:", path)
    elif a.command == "build":
        (ROOT / "web" / "data.js").write_text(web_data(), encoding="utf-8", newline="\n")
        print("written: web/data.js")
    else:
        bad, names = check_all(rerun=not a.quick)
        print("\n".join(bad) if bad else "Everything is in order.")
        if not names:
            print("Note: the list of names to avoid was not given, so names were not checked.")
        if bad:
            sys.exit(1)


if __name__ == "__main__":
    main()
