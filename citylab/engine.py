"""Reference simulator of the invented corridor. Whole numbers only, one step per second.

web/engine.js is the same model in JavaScript. The two must give identical results
(tests/expected.json). Change both together.
"""
import json
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CITY = json.loads((ROOT / "city" / "city.json").read_text(encoding="utf-8"))
EFFECTS = ("none", "local_plan", "comm_loss", "late_clock", "false_zero", "flagged_silence",
           "flash", "stuck_main", "stuck_side", "conflict", "conflict_caught",
           "brief", "conflict_once", "stuck_red", "short_clearance", "wrong_plan", "restart")
M32 = 0xFFFFFFFF
EAST, WEST, SIDE = 0, 1, 2


def noise(seed, stream, t):
    """The same demand for the same seed, whatever the lights do."""
    h = (seed ^ (stream * 0x9E3779B1) ^ (t * 0x85EBCA77)) & M32
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & M32
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & M32
    return h ^ (h >> 16)


def run(scenario="morning", effect="none", node=6, start=1800, length=900, seed=1, city=CITY, observer=None):
    if effect not in EFFECTS:
        raise ValueError("unknown effect: " + str(effect))
    nodes, demand = city["nodes"], city["scenarios"][scenario]
    n = len(nodes)
    if not 0 <= node < n:
        raise ValueError("unknown intersection")
    if start < 0 or length < 0 or seed < 0:
        raise ValueError("start, length and seed cannot be negative")
    cycle, green, clear = city["cycle"], city["main_green"], city["clearance"]
    side_from = green + clear
    end = start + length
    queues = [[deque(), deque(), deque()] for _ in range(n)]      # (joined, entered)
    peds = [deque() for _ in range(n)]
    travelling = [[deque(), deque()] for _ in range(n)]           # (arrives, entered), towards node i
    last = [[-99, -99, -99] for _ in range(n)]
    skip = [False] * n
    out = dict.fromkeys((
        "main_delay", "side_delay", "ped_delay", "main_served", "side_served", "ped_served",
        "stops", "longest_side_wait", "longest_ped_wait", "blocked_seconds", "conflict_seconds",
        "released_in_conflict", "unprotected_crossings", "trips", "trip_seconds", "left_waiting"), 0)

    def effect_at(i, t):
        """(effect, all red) at one intersection."""
        if effect == "none" or length == 0:
            return "none", False
        if effect == "comm_loss":
            if nodes[i]["system"] != nodes[node]["system"]:
                return "none", False
            kind = "local_plan"
        elif i != node:
            return "none", False
        else:
            kind = effect
        if kind in ("brief", "conflict_once"):                     # one second only
            return ("none" if t != start else "conflict" if kind == "conflict_once" else "stuck_red"), False
        if kind == "restart":
            return ("stuck_red" if start <= t < start + city["restart_seconds"] else "none"), False
        detector = kind in ("false_zero", "flagged_silence")
        if start <= t < end:
            if kind == "conflict":
                return kind, False
            if kind == "conflict_caught":
                return ("conflict", False) if t == start else ("flash", False)
            return kind, (not detector and t < start + clear)
        return "none", (not detector and end <= t < end + clear)

    def lights(i, t):
        """M main green, S side green, W side green with walk, R all red, F flashing, X both green."""
        kind, all_red = effect_at(i, t)
        if all_red:
            return "R"
        fixed = {"flash": "F", "stuck_main": "M", "stuck_side": "S", "stuck_red": "R", "conflict": "X"}.get(kind)
        if fixed:
            return fixed
        shift = nodes[i]["offset"]
        if kind == "local_plan":
            shift += city["local_offset_error"]
        elif kind == "late_clock":
            shift += city["late_clock_seconds"]
        c = (t + cycle - shift % cycle) % cycle
        if c < green:
            skip[i] = False
            return "R" if kind == "wrong_plan" and c >= green - city["lost_green_seconds"] else "M"
        if c == green:
            count = 0 if kind == "false_zero" else len(queues[i][SIDE])
            always = kind in ("local_plan", "flagged_silence")
            skip[i] = not always and count == 0 and not peds[i]
        if skip[i]:
            return "M"
        if c < side_from or (c >= side_from + city["side_green"] and kind != "short_clearance"):
            return "R"
        return "W" if c < side_from + city["walk"] else "S"

    for t in range(city["duration"]):
        measured = t >= city["warmup"]
        state = [lights(i, t) for i in range(n)]

        def join(i, a, entered):
            q = queues[i][a]
            going = "MX" if a != SIDE else "SWX"
            if measured and (q or state[i] not in going):
                out["stops"] += 1
            q.append((t, entered))

        if noise(seed, 0, t) % 3600 < demand["east"]:
            join(0, EAST, t)
        if noise(seed, 1, t) % 3600 < demand["west"]:
            join(n - 1, WEST, t)
        for i in range(n):
            for a in (EAST, WEST):
                road = travelling[i][a]
                while road and road[0][0] <= t:
                    join(i, a, road.popleft()[1])
            if noise(seed, 100 + i, t) % 3600 < demand["side"]:
                join(i, SIDE, t)
            if noise(seed, 200 + i, t) % 3600 < demand["ped"] * nodes[i]["ped_factor"]:
                peds[i].append(t)

        for i in range(n):
            s = state[i]
            headway = city["flash_headway"] if s == "F" else city["headway"]
            for a in (EAST, WEST, SIDE):
                q = queues[i][a]
                if not (s in "FX" or (s == "M" and a != SIDE) or (s in "SW" and a == SIDE)):
                    continue
                if not q or t - last[i][a] < headway:
                    continue
                ahead = i + 1 if a == EAST else i - 1
                inside = a != SIDE and 0 <= ahead < n
                if inside and len(queues[ahead][a]) + len(travelling[ahead][a]) >= city["link_capacity"]:
                    if measured:
                        out["blocked_seconds"] += 1
                    continue
                joined, entered = q.popleft()
                last[i][a] = t
                if inside:
                    travelling[ahead][a].append((t + city["link_seconds"], entered))
                if measured:
                    out["side_served" if a == SIDE else "main_served"] += 1
                    if s == "X":
                        out["released_in_conflict"] += 1
                    if a != SIDE and not inside:
                        out["trips"] += 1
                        out["trip_seconds"] += t - entered
            line = peds[i]
            while line and (s == "W" or (s == "F" and t - line[0] >= city["flash_ped_wait"])):
                line.popleft()
                if measured:
                    out["ped_served"] += 1
                    out["unprotected_crossings"] += s == "F"
            if measured:
                out["main_delay"] += len(queues[i][EAST]) + len(queues[i][WEST])
                out["side_delay"] += len(queues[i][SIDE])
                out["ped_delay"] += len(line)
                out["conflict_seconds"] += s == "X"
                if queues[i][SIDE]:
                    out["longest_side_wait"] = max(out["longest_side_wait"], t - queues[i][SIDE][0][0])
                if line:
                    out["longest_ped_wait"] = max(out["longest_ped_wait"], t - line[0])
        if observer:
            observer(t, state, [[len(q) for q in queues[i]] + [len(peds[i])] for i in range(n)])
    out["left_waiting"] = sum(len(q) for i in range(n) for q in queues[i])
    return out
