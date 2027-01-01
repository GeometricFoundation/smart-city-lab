"""Checks every contribution. Used by people before a pull request and by GitHub after it."""
import json
import os
import re
from datetime import date

from .bridge import problems
from .engine import CITY, EFFECTS, ROOT, run

STATUS = ("evidence_required", "partial", "hold", "fail", "verified", "eligible")
CLASSES = ("documented", "reasonable_inference", "not_specified")
LAYERS = ("physical", "business", "application", "data", "infrastructure", "decision_flow")
TEN = ("id", "topic", "claim", "evidence_class", "source_owner", "received", "confidence",
       "confidentiality", "status", "provenance_flag")
TEXT = (".md", ".json", ".py", ".js", ".html", ".css", ".yml", ".cff", ".txt")


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def web_data():
    """City and effects as a script, so that the page also opens with a double click."""
    body = {"city": CITY, "effects": load(ROOT / "faults" / "effects.json")}
    return "// Made by 'python -m citylab build'. Do not edit.\nvar LAB = " + json.dumps(body, indent=1) + ";\n"


def measure(experiment):
    """Sums over all seeds: the numbers that a proposal must reproduce."""
    where = {k: experiment[k] for k in ("scenario", "node", "start", "length")}
    result = {}
    for side in ("reference", "compared"):
        total = {}
        for seed in experiment["seeds"]:
            for m, v in run(effect=experiment[side], seed=seed, **where).items():
                total[m] = max(total.get(m, 0), v) if m.startswith("longest") else total.get(m, 0) + v
        result[side] = total
    return result


def is_date(text):
    try:
        date.fromisoformat(text)
        return True
    except (TypeError, ValueError):
        return False


def check_review(item, authors, say):
    if item.get("status") not in STATUS:
        say("status must be one of " + ", ".join(STATUS))
    if item.get("status") in ("verified", "eligible"):
        review = item.get("review") or {}
        if not review.get("by") or not is_date(review.get("date")):
            say("verified needs a review with a name and a date")
        elif review["by"].strip().lower() in [a.strip().lower() for a in authors]:
            say("the reviewer cannot be one of the authors")


def check_record(r, say):
    missing = [f for f in TEN if f not in r]
    if missing:
        say("missing fields: " + ", ".join(missing))
        return
    if r["evidence_class"] not in CLASSES:
        say("evidence_class must be one of " + ", ".join(CLASSES))
    if not is_date(r["received"]):
        say("received must be a date, year-month-day")
    if type(r["confidence"]) not in (int, float) or not 0 <= r["confidence"] <= 1:
        say("confidence must be between 0 and 1")
    if r["confidentiality"] != "public":
        say("only public evidence can be stored here")
    if type(r["provenance_flag"]) is not bool:
        say("provenance_flag must be true or false")
    check_review(r, [r["source_owner"]], say)


def check_proposal(p, folder, rerun, say):
    for f in ("id", "title", "authors", "question", "claim", "could_fail_if", "layer", "status", "experiment", "result"):
        if not p.get(f):
            say("missing: " + f)
            return
    if not folder.name.startswith(p["id"] + "-"):
        say("the folder name must start with the id")
    if p["layer"] not in LAYERS:
        say("layer must be one of " + ", ".join(LAYERS))
    check_review(p, p["authors"], say)
    x = p["experiment"]
    if x.get("scenario") not in CITY["scenarios"] or x.get("reference") not in EFFECTS or x.get("compared") not in EFFECTS:
        say("unknown scenario or effect")
        return
    if not isinstance(x.get("seeds"), list) or not 1 <= len(x["seeds"]) <= 30:
        say("give between 1 and 30 seeds")
        return
    if rerun and measure(x) != p["result"]:
        say("the result does not match a new run; use: python -m citylab measure proposals/" + folder.name)


def files():
    for path in sorted(ROOT.rglob("*")):
        parts = path.relative_to(ROOT).parts
        if path.is_file() and ".git" not in parts and "__pycache__" not in parts:
            yield path


def blocked_words():
    """Names that must not be published, kept OUTSIDE the repository, one per line.

    The environment variable CITYLAB_BLOCKED gives the path of the file."""
    path = os.environ.get("CITYLAB_BLOCKED")
    if not path:
        return None
    with open(path, encoding="utf-8") as f:
        return [w.strip() for w in f if w.strip()]


def check_all(rerun=True):
    bad = []

    def at(path):
        return lambda text: bad.append(f"{path.relative_to(ROOT).as_posix()}: {text}")

    def each(pattern, test):
        for path in sorted(ROOT.glob(pattern)):
            try:
                test(load(path), at(path), path)
            except Exception as e:                       # one broken file must not hide the others
                at(path)(f"cannot be read: {type(e).__name__}: {e}")

    each("evidence/records/*.json", lambda d, say, p: check_record(d, say))
    each("proposals/[0-9]*/proposal.json", lambda d, say, p: check_proposal(d, p.parent, rerun, say))
    each("faults/outcomes*.json", lambda d, say, p: [say(x) for x in problems(d)])

    def holds(d, say, p):
        for h in d:
            need = [f for f in ("id", "blocks", "why", "released_by", "working", "closes", "open") if f not in h]
            if need:
                say(f"{h.get('id', '?')}: missing {', '.join(need)}")
            elif h["working"].lower() == h["closes"].lower():
                say(f"{h['id']}: who works on a hold cannot be who closes it")
            elif not h["open"] and not h.get("evidence"):
                say(f"{h['id']}: a hold is closed only by written evidence")

    def risks(d, say, p):
        for r in d:
            for f in ("id", "event", "likelihood", "severity", "mitigation", "owner"):
                if not r.get(f):
                    say(f"{r.get('id', '?')}: missing {f}")

    each("gates/holds.json", holds)
    each("gates/risks.json", risks)

    effects = load(ROOT / "faults" / "effects.json")
    if [e["id"] for e in effects] != list(EFFECTS):
        bad.append("faults/effects.json: not the same effects as the simulator")
    data = ROOT / "web" / "data.js"
    if not data.exists() or data.read_text(encoding="utf-8") != web_data():
        bad.append("web/data.js: out of date, use: python -m citylab build")

    words = blocked_words()
    for path in files():
        if path.suffix not in TEXT:
            continue
        text = path.read_text(encoding="utf-8")
        name = path.relative_to(ROOT).as_posix()
        for target in re.findall(r"\]\((?!https?:|#|mailto:)([^)#\s]+)", text) if path.suffix == ".md" else ():
            if not (path.parent / target).exists():
                bad.append(f"{name}: broken link to {target}")
        for w in words or ():
            if re.search(r"(?<!\w)" + re.escape(w) + r"(?!\w)", name + "\n" + text, re.I):
                bad.append(f"{name}: contains a blocked name")
    return bad, words is not None
