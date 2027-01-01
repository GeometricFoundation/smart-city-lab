"""From faults in a processor to effects on the street.

Reads an outcomes file (see faults/README.md): for each campaign, how many runs ended in each
effect. Runs every effect in the city and gives the mean change PER FAULT. It says nothing
about how often faults happen.
"""
import json
import re

from .engine import CITY, EFFECTS, run

FORMAT = "smart-city-outcomes/1"


def problems(data):
    """What is wrong with an outcomes file. An empty list means that it can be used."""
    bad = []
    if data.get("format") != FORMAT:
        bad.append("format must be " + FORMAT)
    kind = data.get("kind")
    source = data.get("source", {})
    if kind not in ("example", "draft", "simulated"):
        bad.append("kind must be 'example', 'draft' or 'simulated'")
    if kind == "draft" and not (source.get("command") and re.fullmatch(r"[0-9a-f]{64}", source.get("sha256", ""))):
        bad.append("a draft needs the command and the SHA-256 of the raw results")
    if kind == "simulated":
        if not re.fullmatch(r"[0-9a-f]{40}", source.get("commit", "")):
            bad.append("simulated outcomes need the full commit of the simulator")
        if not re.fullmatch(r"[0-9a-f]{64}", source.get("sha256", "")):
            bad.append("simulated outcomes need the SHA-256 of the raw results")
        if not source.get("repository") or not source.get("command"):
            bad.append("simulated outcomes need the repository and the command")
    if not data.get("campaigns"):
        bad.append("no campaigns")
    for k, c in enumerate(data.get("campaigns", [])):
        effects, runs = c.get("effects", {}), c.get("runs")
        unknown = set(effects) - set(EFFECTS)
        if unknown:
            bad.append(f"campaign {k}: unknown effects {sorted(unknown)}")
        counts = list(effects.values())
        if not all(type(x) is int and x >= 0 for x in counts) or type(runs) is not int or runs < 1:
            bad.append(f"campaign {k}: counts must be whole numbers, runs at least 1")
        elif sum(counts) != runs:
            bad.append(f"campaign {k}: the effects add up to {sum(counts)}, not to {runs} runs")
        for field in ("protection", "fault", "seed"):
            if field not in c:
                bad.append(f"campaign {k}: {field} is missing")
    return bad


def street(data, **where):
    """Mean change per fault for each campaign, against the same city without the fault."""
    bad = problems(data)
    if bad:
        raise ValueError("; ".join(bad))
    normal = run(effect="none", **where)
    needed = {e for c in data["campaigns"] for e, k in c["effects"].items() if k}
    change = {e: {m: v - normal[m] for m, v in run(effect=e, **where).items()} for e in needed}
    rows = []
    for c in data["campaigns"]:
        mean = {m: sum(k * change[e][m] for e, k in c["effects"].items() if k) / c["runs"] for m in normal}
        rows.append({"protection": c["protection"], "fault": c["fault"], "runs": c["runs"], "per_fault": mean})
    return rows


def show(path, **where):
    data = json.loads(open(path, encoding="utf-8").read())
    rows = street(data, **where)
    if data["kind"] == "example":
        print("EXAMPLE FILE: invented counts, not a result.\n")
    if data["kind"] == "draft":
        print("DRAFT: simulated, but the simulator is not public yet. Nobody else can repeat it.\n")
    print("Mean change per fault at", CITY["nodes"][where.get("node", 6)]["name"])
    for r in rows:
        print(f"\n{r['protection']} / {r['fault']} ({r['runs']} runs)")
        for m, v in r["per_fault"].items():
            print(f"  {m:24}{v:+12.1f}")
