/* The corridor in JavaScript: a translation of citylab/engine.py. Whole numbers only.
   The two must give identical results (tests/expected.json). Change both together. */
(function (root) {
  "use strict";
  const EFFECTS = ["none", "local_plan", "comm_loss", "late_clock", "false_zero", "flagged_silence",
    "flash", "stuck_main", "stuck_side", "conflict", "conflict_caught",
    "brief", "conflict_once", "stuck_red", "short_clearance", "wrong_plan", "restart"];
  const EAST = 0, WEST = 1, SIDE = 2;

  function noise(seed, stream, t) {
    let h = (seed ^ Math.imul(stream, 0x9E3779B1) ^ Math.imul(t, 0x85EBCA77)) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  // First in, first out, without moving the whole list.
  class Line {
    constructor() { this.a = []; this.h = 0; }
    get size() { return this.a.length - this.h; }
    get first() { return this.a[this.h]; }
    push(x) { this.a.push(x); }
    shift() { return this.a[this.h++]; }
  }

  function run(city, o, observer) {
    o = Object.assign({ scenario: "morning", effect: "none", node: 6, start: 1800, length: 900, seed: 1 }, o);
    if (!EFFECTS.includes(o.effect)) throw new Error("unknown effect: " + o.effect);
    const nodes = city.nodes, n = nodes.length, demand = city.scenarios[o.scenario];
    if (!demand) throw new Error("unknown scenario");
    if (!(o.node >= 0 && o.node < n)) throw new Error("unknown intersection");
    if (o.start < 0 || o.length < 0 || o.seed < 0) throw new Error("start, length and seed cannot be negative");
    const cycle = city.cycle, green = city.main_green, clear = city.clearance, sideFrom = green + clear;
    const end = o.start + o.length;
    const queues = nodes.map(() => [new Line(), new Line(), new Line()]);
    const peds = nodes.map(() => new Line());
    const travelling = nodes.map(() => [new Line(), new Line()]);
    const last = nodes.map(() => [-99, -99, -99]);
    const skip = nodes.map(() => false);
    const out = {
      main_delay: 0, side_delay: 0, ped_delay: 0, main_served: 0, side_served: 0, ped_served: 0,
      stops: 0, longest_side_wait: 0, longest_ped_wait: 0, blocked_seconds: 0, conflict_seconds: 0,
      released_in_conflict: 0, unprotected_crossings: 0, trips: 0, trip_seconds: 0, left_waiting: 0
    };

    function effectAt(i, t) {
      if (o.effect === "none" || o.length === 0) return ["none", false];
      let kind = o.effect;
      if (kind === "comm_loss") {
        if (nodes[i].system !== nodes[o.node].system) return ["none", false];
        kind = "local_plan";
      } else if (i !== o.node) return ["none", false];
      if (kind === "brief" || kind === "conflict_once") {             // one second only
        return [t !== o.start ? "none" : kind === "conflict_once" ? "conflict" : "stuck_red", false];
      }
      if (kind === "restart") return [o.start <= t && t < o.start + city.restart_seconds ? "stuck_red" : "none", false];
      const detector = kind === "false_zero" || kind === "flagged_silence";
      if (o.start <= t && t < end) {
        if (kind === "conflict") return [kind, false];
        if (kind === "conflict_caught") return [t === o.start ? "conflict" : "flash", false];
        return [kind, !detector && t < o.start + clear];
      }
      return ["none", !detector && end <= t && t < end + clear];
    }

    const FIXED = { flash: "F", stuck_main: "M", stuck_side: "S", stuck_red: "R", conflict: "X" };
    function lights(i, t) {
      const [kind, allRed] = effectAt(i, t);
      if (allRed) return "R";
      if (FIXED[kind]) return FIXED[kind];
      let shift = nodes[i].offset;
      if (kind === "local_plan") shift += city.local_offset_error;
      else if (kind === "late_clock") shift += city.late_clock_seconds;
      const c = (t + cycle - shift % cycle) % cycle;
      if (c < green) {
        skip[i] = false;
        return kind === "wrong_plan" && c >= green - city.lost_green_seconds ? "R" : "M";
      }
      if (c === green) {
        const count = kind === "false_zero" ? 0 : queues[i][SIDE].size;
        const always = kind === "local_plan" || kind === "flagged_silence";
        skip[i] = !always && count === 0 && peds[i].size === 0;
      }
      if (skip[i]) return "M";
      if (c < sideFrom || (c >= sideFrom + city.side_green && kind !== "short_clearance")) return "R";
      return c < sideFrom + city.walk ? "W" : "S";
    }

    for (let t = 0; t < city.duration; t++) {
      const measured = t >= city.warmup;
      const state = nodes.map((_, i) => lights(i, t));
      const join = (i, a, entered) => {
        const q = queues[i][a], going = a !== SIDE ? "MX" : "SWX";
        if (measured && (q.size || !going.includes(state[i]))) out.stops++;
        q.push([t, entered]);
      };
      if (noise(o.seed, 0, t) % 3600 < demand.east) join(0, EAST, t);
      if (noise(o.seed, 1, t) % 3600 < demand.west) join(n - 1, WEST, t);
      for (let i = 0; i < n; i++) {
        for (const a of [EAST, WEST]) {
          const road = travelling[i][a];
          while (road.size && road.first[0] <= t) join(i, a, road.shift()[1]);
        }
        if (noise(o.seed, 100 + i, t) % 3600 < demand.side) join(i, SIDE, t);
        if (noise(o.seed, 200 + i, t) % 3600 < demand.ped * nodes[i].ped_factor) peds[i].push(t);
      }
      for (let i = 0; i < n; i++) {
        const s = state[i], headway = s === "F" ? city.flash_headway : city.headway;
        for (const a of [EAST, WEST, SIDE]) {
          const q = queues[i][a];
          const open = s === "F" || s === "X" || (s === "M" && a !== SIDE) || ((s === "S" || s === "W") && a === SIDE);
          if (!open || !q.size || t - last[i][a] < headway) continue;
          const ahead = a === EAST ? i + 1 : i - 1;
          const inside = a !== SIDE && ahead >= 0 && ahead < n;
          if (inside && queues[ahead][a].size + travelling[ahead][a].size >= city.link_capacity) {
            if (measured) out.blocked_seconds++;
            continue;
          }
          const entered = q.shift()[1];
          last[i][a] = t;
          if (inside) travelling[ahead][a].push([t + city.link_seconds, entered]);
          if (measured) {
            out[a === SIDE ? "side_served" : "main_served"]++;
            if (s === "X") out.released_in_conflict++;
            if (a !== SIDE && !inside) { out.trips++; out.trip_seconds += t - entered; }
          }
        }
        const line = peds[i];
        while (line.size && (s === "W" || (s === "F" && t - line.first >= city.flash_ped_wait))) {
          line.shift();
          if (measured) { out.ped_served++; if (s === "F") out.unprotected_crossings++; }
        }
        if (measured) {
          const side = queues[i][SIDE];
          out.main_delay += queues[i][EAST].size + queues[i][WEST].size;
          out.side_delay += side.size;
          out.ped_delay += line.size;
          if (s === "X") out.conflict_seconds++;
          if (side.size) out.longest_side_wait = Math.max(out.longest_side_wait, t - side.first[0]);
          if (line.size) out.longest_ped_wait = Math.max(out.longest_ped_wait, t - line.first);
        }
      }
      if (observer) observer(t, state, queues.map((q, i) => [q[0].size, q[1].size, q[2].size, peds[i].size]));
    }
    for (const q of queues) for (const line of q) out.left_waiting += line.size;
    return out;
  }

  const api = { run, noise, EFFECTS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CityLab = api;
})(typeof window !== "undefined" ? window : globalThis);
