(function () {
  "use strict";
  const city = LAB.city, effects = LAB.effects, START = 1800, STEP = 5;
  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const clock = t => {
    const s = 7 * 3600 + t;
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, "0")).join(":");
  };
  let now = {}, timer = null;

  // Controls
  const option = (select, value, text) => {
    const o = document.createElement("option");
    o.value = value; o.textContent = text; select.appendChild(o);
  };
  effects.filter(e => e.id !== "none").forEach(e => option($("effect"), e.id, e.title));
  city.nodes.forEach((n, i) => option($("node"), i, (i + 1) + ". " + n.name));
  for (const k in city.scenarios) option($("scenario"), k, city.scenarios[k].title);

  const fields = ["effect", "node", "scenario", "length", "seed"];
  function fromLink() {
    const q = new URLSearchParams(location.hash.slice(1));
    const start = { effect: "false_zero", node: "3", scenario: "midday", length: "1800", seed: "12" };
    for (const f of fields) {
      const el = $(f), v = q.get(f);
      const ok = v !== null && (f === "seed" ? /^[1-9]\d{0,3}$/.test(v) : [...el.options].some(o => o.value === v));
      el.value = ok ? v : start[f];
    }
  }
  function chosen() {
    let seed = Math.round(Number($("seed").value));
    if (!(seed >= 1 && seed <= 9999)) seed = 1;
    return { scenario: $("scenario").value, effect: $("effect").value, node: Number($("node").value), start: START, length: Number($("length").value), seed };
  }

  // Map
  const X = i => 50 + i * 89, Y = 122;
  const shapes = [];
  function drawMap() {
    const map = $("map");
    svg("rect", { x: 0, y: Y - 15, width: 1080, height: 30, class: "road" }, map);
    const middle = (X(5) + X(6)) / 2;
    svg("line", { x1: middle, x2: middle, y1: 14, y2: 236, stroke: "var(--axis)", "stroke-dasharray": "4 4" }, map);
    svg("text", { x: middle - 46, y: 20 }, map, "System A");
    svg("text", { x: middle + 46, y: 20 }, map, "System B");
    city.nodes.forEach((n, i) => {
      const g = svg("g", { class: "node", tabindex: 0, role: "button", "aria-label": "Break " + n.name }, map);
      svg("rect", { x: X(i) - 40, y: 30, width: 80, height: 205, fill: "transparent" }, g);
      svg("rect", { x: X(i) - 11, y: 48, width: 22, height: 148, class: "road" }, g);
      const lamp = svg("rect", { x: X(i) - 14, y: Y - 14, width: 28, height: 28, rx: 4 }, g);
      svg("rect", { x: X(i) - 18, y: Y - 18, width: 36, height: 36, rx: 7, class: "ring" }, g);
      const letter = svg("text", { x: X(i), y: Y + 5, class: "letter" }, g);
      const east = svg("rect", { y: Y + 3, height: 8, class: "queue" }, g);
      const west = svg("rect", { y: Y - 11, height: 8, class: "queue" }, g);
      const side = svg("rect", { x: X(i) - 4, width: 8, class: "queue" }, g);
      const walkers = svg("text", { x: X(i), y: 42 }, g);
      const words = n.name.split(" ");
      svg("text", { x: X(i), y: 212 }, g, words[0]);
      svg("text", { x: X(i), y: 227 }, g, words[1]);
      const pick = () => { $("node").value = i; update(); };
      g.addEventListener("click", pick);
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      shapes.push({ g, lamp, letter, east, west, side, walkers });
    });
  }
  const LETTER = { M: "↔", S: "↕", W: "↕", R: "–", F: "!", X: "X" };
  function drawMoment() {
    const k = Math.min(now.frames.length - 1, Math.floor(Number($("time").value) / STEP)), f = now.frames[k];
    f.state.forEach((s, i) => {
      const p = shapes[i], q = f.queues[i], along = v => Math.min(28, v * 1.4);
      p.lamp.setAttribute("class", s); p.letter.textContent = LETTER[s];
      p.g.classList.toggle("chosen", i === now.o.node);
      p.east.setAttribute("x", X(i) - 18 - along(q[0])); p.east.setAttribute("width", along(q[0]));
      p.west.setAttribute("x", X(i) + 18); p.west.setAttribute("width", along(q[1]));
      const up = Math.min(52, q[2] * 2); p.side.setAttribute("y", Y + 20); p.side.setAttribute("height", up);
      p.walkers.textContent = q[3] ? q[3] + " on foot" : "";
    });
    const t = k * STEP, broken = t >= START && t < START + now.o.length;
    $("clock").textContent = clock(t) + (broken ? "  fault" : "");
    const mark = document.querySelector("#chart .moment");
    if (mark) { mark.setAttribute("x1", now.x(t)); mark.setAttribute("x2", now.x(t)); }
  }

  // Chart
  function drawChart() {
    const box = $("chart"), W = Math.max(340, box.clientWidth || 1040), H = 230, L = 44, R = 12, T = 12, B = 28;
    box.textContent = "";
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "People and vehicles waiting over time, with and without the fault. The table below gives the numbers." }, box);
    const top = Math.max(...now.fault, ...now.normal, 10), unit = [5, 10, 20, 50, 100, 200, 500, 1000].find(u => top / u <= 5) || 2000;
    const high = Math.ceil(top / unit) * unit;
    const x = t => L + (W - L - R) * t / city.duration, y = v => H - B - (H - T - B) * v / high;
    now.x = x;
    svg("rect", { x: x(START), y: T, width: x(START + now.o.length) - x(START), height: H - T - B, fill: "var(--grid)", opacity: .6 }, s);
    svg("text", { x: x(START) + 4, y: T + 13 }, s, "fault");
    for (let v = 0; v <= high; v += unit) {
      svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: v ? "var(--grid)" : "var(--axis)" }, s);
      svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, s, v);
    }
    for (let t = 0; t <= city.duration; t += W < 600 ? 1800 : 900)
      svg("text", { x: x(t), y: H - 8, "text-anchor": t === 0 ? "start" : t === city.duration ? "end" : "middle" }, s, clock(t).slice(0, 5));
    const path = a => a.map((v, k) => (k ? "L" : "M") + x(k * STEP).toFixed(1) + " " + y(v).toFixed(1)).join("");
    svg("path", { d: path(now.normal), fill: "none", stroke: "var(--two)", "stroke-width": 2 }, s);
    svg("path", { d: path(now.fault), fill: "none", stroke: "var(--one)", "stroke-width": 2 }, s);
    svg("line", { class: "moment", y1: T, y2: H - B, stroke: "var(--ink2)" }, s);
    const area = svg("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent" }, s);
    area.addEventListener("pointermove", e => {
      const r = s.getBoundingClientRect(), t = ((e.clientX - r.left) * W / r.width - L) / (W - L - R) * city.duration;
      const k = Math.max(0, Math.min(now.fault.length - 1, Math.round(t / STEP))), tip = $("tip");
      tip.textContent = `${clock(k * STEP)}: ${now.fault[k]} waiting with the fault, ${now.normal[k]} without`;
      tip.hidden = false;
      tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 12)) + "px";
      tip.style.top = e.clientY - 40 + "px";
    });
    area.addEventListener("pointerleave", () => { $("tip").hidden = true; });
    area.addEventListener("click", e => {
      const r = s.getBoundingClientRect(), t = ((e.clientX - r.left) * W / r.width - L) / (W - L - R) * city.duration;
      $("time").value = t; drawMoment();
    });
  }

  // Numbers
  const per = (a, b) => b ? a / b : 0;
  const ROWS = [
    ["Mean wait on the avenue, per crossing", r => per(r.main_delay, r.main_served), "s", "Who pays for it on the side streets"],
    ["Mean wait on the side streets", r => per(r.side_delay, r.side_served), "s", "The one person who waited much longer"],
    ["Longest wait on a side street", r => r.longest_side_wait, "s", "Whether it happened once or always"],
    ["Mean wait on foot", r => per(r.ped_delay, r.ped_served), "s", "People who gave up or took a risk"],
    ["Longest wait on foot", r => r.longest_ped_wait, "s", "How many waited that long"],
    ["Stops of vehicles", r => r.stops, "", "How long each stop was"],
    ["Mean time along the avenue", r => per(r.trip_seconds, r.trips), "s", "Everybody who is not on the avenue"],
    ["Seconds with an exit blocked by a queue", r => r.blocked_seconds, "s", "Where the queue began"],
    ["Seconds with both greens", r => r.conflict_seconds, "s", "Nothing: this is danger, not delay"],
    ["Crossings on foot without a signal", r => r.unprotected_crossings, "", "How close the vehicles were"]
  ];
  const show = (v, u) => (u === "s" && v < 100 ? v.toFixed(1) : Math.round(v).toLocaleString("en")) + (u ? " " + u : "");
  function drawTable() {
    const body = $("table").tBodies[0];
    body.textContent = "";
    for (const [name, get, unit, hides] of ROWS) {
      const a = show(get(now.rn), unit), b = show(get(now.rf), unit), tr = body.insertRow();
      if (a !== b) tr.className = "changed";
      for (const text of [name, a, b, hides]) tr.insertCell().textContent = text;
    }
  }
  function verdict(rn, rf) {
    const avenue = r => per(r.main_delay, r.main_served).toFixed(1);
    if (rf.conflict_seconds > 1)
      return `Both streets had green for ${rf.conflict_seconds} seconds, and ${rf.released_in_conflict} vehicles entered. The mean wait on the avenue went from ${avenue(rn)} to ${avenue(rf)} seconds: it does not show the danger.`;
    if (rf.conflict_seconds === 1)
      return `The monitor cut the conflict to one second. After that ${rf.unprotected_crossings} people crossed without a signal.`;
    const all = r => r.main_delay + r.side_delay + r.ped_delay, d = all(rf) - all(rn);
    if (JSON.stringify(rn) === JSON.stringify(rf)) return "Nothing changed on the street. Would anyone know that there is a fault?";
    const hours = Math.abs(d) / 3600, size = hours >= 1 ? hours.toFixed(1) + " hours" : Math.round(Math.abs(d) / 60) + " minutes";
    const worst = [["on a side street", "longest_side_wait"], ["on foot", "longest_ped_wait"]].map(([w, k]) => [w, rn[k], rf[k]]).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]))[0];
    const tail = worst[2] > worst[1] ? `The longest wait ${worst[0]} went from ${worst[1]} to ${worst[2]} seconds.` : "The longest waits did not grow.";
    return `Added together, people and vehicles waited ${size} ${d >= 0 ? "more" : "less"} than without the fault. ${tail}`;
  }

  function update() {
    const o = chosen(), effect = effects.find(e => e.id === o.effect);
    const gather = opt => {
      const frames = [], total = [];
      const r = CityLab.run(city, opt, (t, state, queues) => {
        if (t % STEP) return;
        frames.push({ state, queues });
        total.push(queues.reduce((a, q) => a + q[0] + q[1] + q[2] + q[3], 0));
      });
      return { r, frames, total };
    };
    const f = gather(o), n = gather({ ...o, effect: "none" });
    const CYCLE = city.cycle / STEP;                     // mean over the last cycle, or the lights hide the trend
    const smooth = a => a.map((_, k) => { const p = a.slice(Math.max(0, k - CYCLE + 1), k + 1); return Math.round(p.reduce((x, y) => x + y) / p.length); });
    now = { o, frames: f.frames, fault: smooth(f.total), normal: smooth(n.total), rf: f.r, rn: n.r };
    $("about").textContent = `${effect.controller} ${effect.street} ${effect.question}`;
    $("verdict").textContent = verdict(n.r, f.r);
    $("range").textContent = ""; $("said").textContent = "";
    drawTable(); drawChart(); drawMoment();
    const address = "#" + new URLSearchParams(fields.map(k => [k, String(o[k])]));
    try { history.replaceState(null, "", address); } catch { /* some browsers refuse it for a page opened from the disk */ }
  }

  function stop() { clearInterval(timer); timer = null; $("play").textContent = "Play"; }
  $("play").addEventListener("click", () => {
    if (timer) return stop();
    if (Number($("time").value) >= Number($("time").max)) $("time").value = START - 120;
    $("play").textContent = "Pause";
    timer = setInterval(() => {
      const t = Number($("time").value) + STEP;
      $("time").value = t; drawMoment();
      if (t >= Number($("time").max)) stop();
    }, 90);
  });
  $("time").addEventListener("input", drawMoment);
  $("controls").addEventListener("change", update);
  $("controls").addEventListener("submit", e => e.preventDefault());

  $("repeat").addEventListener("click", () => {
    const more = [];
    for (let k = 0; k < 10; k++) {
      const o = { ...now.o, seed: now.o.seed + k };
      const a = CityLab.run(city, { ...o, effect: "none" }), b = CityLab.run(city, o);
      more.push((b.main_delay + b.side_delay + b.ped_delay - a.main_delay - a.side_delay - a.ped_delay) / 3600);
    }
    more.sort((a, b) => a - b);
    $("range").textContent = `Ten runs with different demand: extra waiting from ${more[0].toFixed(1)} to ${more[9].toFixed(1)} hours in total, ${(more.reduce((a, b) => a + b) / 10).toFixed(1)} on average. One run alone can mislead.`;
  });
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); $("said").textContent = what + " copied."; }
    catch { $("said").textContent = "The browser did not allow the copy."; }
  };
  $("link").addEventListener("click", () => copy(location.href, "Link"));
  $("proposal").addEventListener("click", () => {
    const o = now.o, seeds = Array.from({ length: 10 }, (_, k) => o.seed + k);
    copy(JSON.stringify({
      id: "0000", title: "", authors: [""], question: "", claim: "", could_fail_if: "",
      layer: effects.find(e => e.id === o.effect).layer, status: "evidence_required",
      experiment: { scenario: o.scenario, node: o.node, start: o.start, length: o.length, reference: "none", compared: o.effect, seeds }
    }, null, 2), "Proposal");
  });

  let width = 0;
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; if (now.o) { drawChart(); drawMoment(); } } });
  addEventListener("hashchange", () => { fromLink(); update(); });
  $("time").max = city.duration - STEP; $("time").value = START + 600;
  fromLink(); drawMap(); update();
})();
