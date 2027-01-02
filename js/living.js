/* The living parts: sky, mood, quick logs, focus trees, money jar, goal peaks, quick capture, Sunday reset.
   Pure functions only (no page access), so test/check.js can run them in Node. app.js does the wiring. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Living = factory();
})(this, function () {
  "use strict";
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
  const isId = (v) => typeof v === "string" && /^[\w-]{1,40}$/.test(v);
  const num = (v, lo, hi) => typeof v === "number" && isFinite(v) && v >= lo && v <= hi;
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

  /* ---------- Saved data ---------- */
  const MOODS = [null, "Rough", "Low", "Okay", "Good", "Great"];
  const MOOD_ICON = [null, "⛈️", "🌧️", "☁️", "🌤️", "☀️"];
  // step = one tap, first = value of the very first tap, mark = where the tile looks full (a mark, not a rule)
  const LOGS = {
    water: { unit: "glasses of water", one: "glass of water", step: 1, first: 1, mark: 8, max: 30, add: "Add a glass of water" },
    sleep: { unit: "hours slept", one: "hour slept", step: 0.5, first: 7, mark: 8, max: 16, add: "Add half an hour of sleep" },
    pages: { unit: "pages read", one: "page read", step: 5, first: 5, mark: 20, max: 1000, add: "Add five pages read" },
    walk: { unit: "minutes walked", one: "minute walked", step: 10, first: 10, mark: 30, max: 600, add: "Add ten minutes walked" },
  };
  const JAR_STEPS = [1000, 5000, 10000, 25000, 50000, 100000]; // 5,000 and 10,000 match the camp milestones

  const blank = () => ({ moods: {}, logs: {}, focus: {}, timer: null, jar: { goal: JAR_STEPS[0], adds: [] }, thoughts: [], moves: {} });
  const dated = (o, keep) => {
    const out = {};
    if (o && typeof o === "object") Object.keys(o).forEach((k) => { if (isDate(k)) { const v = keep(o[k]); if (v != null) out[k] = v; } });
    return out;
  };
  // Older saves and backup files have none of these keys; anything malformed is dropped, never shown.
  function tidy(d) {
    const o = blank();
    d = d || {};
    o.moods = dated(d.moods, (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : null));
    o.logs = dated(d.logs, (v) => {
      const r = {};
      if (v && typeof v === "object") Object.keys(LOGS).forEach((k) => { if (num(v[k], 0.5, LOGS[k].max)) r[k] = v[k]; });
      return Object.keys(r).length ? r : null;
    });
    o.focus = dated(d.focus, (v) => {
      const r = Array.isArray(v) ? v.filter((m) => num(m, 1, 120)) : [];
      return r.length ? r : null;
    });
    const t = d.timer;
    if (t && num(t.at, 1, 1e14) && num(t.min, 1, 120) && isDate(t.date)) o.timer = { at: t.at, min: t.min, date: t.date };
    if (d.jar && typeof d.jar === "object") {
      if (num(d.jar.goal, 1, 1e8)) o.jar.goal = d.jar.goal;
      if (Array.isArray(d.jar.adds)) o.jar.adds = d.jar.adds
        .filter((a) => a && typeof a.id === "string" && isDate(a.date) && num(a.amt, 1, 1e8))
        .map((a) => ({ id: a.id, date: a.date, amt: a.amt, note: typeof a.note === "string" ? a.note.slice(0, 60) : "" }));
    }
    // Thoughts that were let go, or done without ever getting a day, are cleared here on the next load.
    if (Array.isArray(d.thoughts)) o.thoughts = d.thoughts
      .filter((x) => x && isId(x.id) && typeof x.text === "string" && x.text.trim() && isDate(x.date) && !x.gone && !(x.done && !x.to))
      .map((x) => Object.assign({ id: x.id, text: x.text.slice(0, 200), date: x.date, to: isDate(x.to) ? x.to : "", done: x.done === true }, isId(x.step) ? { step: x.step } : {})); // step: the project step it came from
    if (d.moves && typeof d.moves === "object") Object.keys(d.moves).forEach((k) => {
      const m = d.moves[k];
      if (/^[a-zA-Z]+:[mw]?\d+$/.test(k) && m && isDate(m.from) && isDate(m.at) && (m.to === "" || isDate(m.to))) o.moves[k] = { from: m.from, to: m.to, at: m.at };
    });
    return o;
  }

  function bump(day, key, dir) {
    const L = LOGS[key], was = (day && day[key]) || 0;
    return clamp(dir > 0 && !was ? L.first : was + dir * L.step, 0, L.max);
  }
  // Average over the days that were logged in the seven ending on `date`; null when there are fewer than two.
  function weekAvg(logs, key, date) {
    const end = Date.parse(date), v = [];
    for (let i = 0; i < 7; i++) { const d = logs[new Date(end - i * 86400000).toISOString().slice(0, 10)]; if (d && d[key]) v.push(d[key]); }
    return v.length < 2 ? null : Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 2) / 2;
  }
  // True when three or more of the last five moods, all within ten days of `date`, were rough or low.
  function heavySpell(moods, date) {
    const end = Date.parse(date), v = [];
    for (let i = 0; i < 10 && v.length < 5; i++) { const m = moods[new Date(end - i * 86400000).toISOString().slice(0, 10)]; if (m) v.push(m); }
    return v.filter((m) => m <= 2).length >= 3;
  }

  /* ---------- Quick capture and Sunday reset ---------- */
  // thoughts: { id, text, date, to, done }. `to` is the day it was given; a day that passed undone brings it back to the inbox.
  const inbox = (thoughts, today) => thoughts.filter((x) => !x.done && !x.gone && (!x.to || x.to < today));
  // moves: task id -> { from, to, at }. from = the task's own day, to = its new day ("" = let go), at = the Sunday it was decided.
  // A calendar change can slide a task to another day; `from` no longer matches then and the old decision is ignored.
  const moveOf = (moves, id, from) => (moves[id] && moves[id].from === from ? moves[id] : null);
  // Unticked work from the seven days before a Sunday. Tasks tied to a date (gym, reviews) come round again, so only queued ones wait.
  function resetRows(days, moves, ticks, sunday) {
    const start = new Date(Date.parse(sunday) - 7 * 86400000).toISOString().slice(0, 10), rows = [];
    days.forEach((d) => { if (d.date < sunday) d.tasks.forEach((t) => {
      if (isDate(t.id.slice(0, 10)) || ticks[t.id]) return;
      const m = moveOf(moves, t.id, d.date), decided = !!m && m.at === sunday, due = m ? m.to : d.date;
      if (decided || (due >= start && due < sunday)) rows.push({ t, from: d.date, decided, to: decided ? m.to : "" });
    }); });
    return rows;
  }
  const movedTo = (days, moves, date) => days.flatMap((d) => d.tasks.filter((t) => { const m = moveOf(moves, t.id, d.date); return m && m.to === date; }).map((t) => ({ t, from: d.date })));

  const jarTotal = (jar) => jar.adds.reduce((n, a) => n + a.amt, 0);
  const nextGoal = (total) => JAR_STEPS.find((g) => g > total) || Math.ceil((total + 1) / 100000) * 100000;
  function focusTotals(focus) {
    const all = Object.values(focus).flat();
    return { trees: all.length, min: all.reduce((a, b) => a + b, 0) };
  }
  const hm = (m) => { m = Math.round(m); return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""); };

  /* ---------- Sky: a colour and a sun position for every minute of the day ---------- */
  const SKY = [[0, "night"], [300, "night"], [375, "dawn"], [510, "dawn"], [600, "day"], [960, "day"], [1050, "dusk"], [1110, "dusk"], [1170, "night"], [1440, "night"]];
  const SCENE_MIN = { dawn: 435, day: 780, dusk: 1080, night: 1320 }; // where a hand-picked scene sits
  function phase(min) {
    let i = 0;
    while (i < SKY.length - 2 && min >= SKY[i + 1][0]) i++;
    const a = SKY[i], b = SKY[i + 1], t = a[1] === b[1] ? 0 : (min - a[0]) / (b[0] - a[0]);
    return { a: a[1], b: b[1], t, scene: t < 0.5 ? a[1] : b[1] };
  }
  // Mixes two CSS values of the same shape: hex or rgba colours and gradients made of them.
  const plain = (s) => s.replace(/#([0-9a-f]{6})\b/gi, (_, h) => `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4), 16)}, 1)`);
  function mix(a, b, t) {
    const to = plain(b).match(/\d*\.?\d+/g) || [];
    let i = 0;
    return plain(a).replace(/\d*\.?\d+/g, (n) => { const x = +n, y = +to[i++]; return String(Math.round((x + (y - x) * t) * 1000) / 1000); });
  }
  // Ink for text on open sky: whichever of dark or white reads better over the part of the sky the text covers.
  const DARK = "#18211c", LIGHT = "#ffffff";
  const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  function ink(sky) {
    const st = [...plain(sky).matchAll(/rgba\(([^)]+)\) ([\d.]+)%/g)].map((m) => ({ c: m[1].split(",").map(Number), y: +m[2] }));
    const at = (y) => { let i = 0; while (i < st.length - 2 && y > st[i + 1].y) i++; const a = st[i], b = st[i + 1], t = (y - a.y) / (b.y - a.y); return [0, 1, 2].map((j) => a.c[j] + (b.c[j] - a.c[j]) * t); };
    const ls = [5, 15, 25, 35, 42].map((y) => lum(at(y)));
    const dark = (Math.min(...ls) + 0.05) / (lum([24, 33, 28]) + 0.05), light = 1.05 / (Math.max(...ls) + 0.05);
    return dark > light ? { color: DARK, glow: "rgba(255, 255, 255, .55)", ratio: dark } : { color: LIGHT, glow: "rgba(13, 22, 18, .5)", ratio: light };
  }
  // Sun 6:00 to 18:30 across the whole sky; moon 18:30 to 6:00 on the right, clear of the greeting.
  function orb(min) {
    const sun = min >= 360 && min < 1110;
    const f = sun ? (min - 360) / 750 : ((min + 1440 - 1110) % 1440) / 690, up = Math.sin(Math.PI * f);
    return sun ? { sun, x: 340 + 530 * f, y: 440 - 310 * up } : { sun, x: 690 + 180 * f, y: 330 - 175 * up };
  }

  /* ---------- Drawings ---------- */
  // Blossom tree. grow(0..1) returns the scale of each part, so the timer only sets transforms.
  const TREE = `<path data-g="0" class="t-trunk" d="M-3.4 0C-2.6-14-3-24-1.4-36L1.6-36C2.6-24 2.8-14 4 0Z"/><path data-g="0" class="t-trunk" d="M0-20 11-31 12.6-29.4 1-15ZM-.6-25-11-35-12.4-33.2-.6-20Z"/>
<circle data-g="1" class="t-leaf2" cx="13" cy="-36" r="12"/><circle data-g="2" class="t-leaf2" cx="-13" cy="-39" r="13"/><circle data-g="3" class="t-leaf" cx="0" cy="-50" r="16"/>
<g data-g="4" class="t-petal"><circle cx="-6" cy="-55" r="2.2"/><circle cx="6" cy="-46" r="2.2"/><circle cx="-15" cy="-41" r="2"/><circle cx="15" cy="-38" r="2"/><circle cx="3" cy="-60" r="1.8"/></g>`;
  const GROW = [[0, 0.35], [0.25, 0.3], [0.4, 0.3], [0.55, 0.35], [0.88, 0.12]];
  const grow = (g) => GROW.map(([from, len]) => clamp((g - from) / len, 0, 1));

  // Sixty coins, packed from the bottom of the jar up. The order is fixed so the same total always looks the same.
  const COINS = Array.from({ length: 60 }, (_, i) => {
    const row = Math.floor(i / 6), k = (i % 6) * 5 % 6; // 0 5 4 3 2 1: neighbours land apart
    return { x: 29 + k * 12.4 + (row % 2 ? 3 : -2), y: 124 - row * 9.6, r: ((i * 37) % 17) - 8 };
  });
  const coinsFor = (total, goal) => (total <= 0 ? 0 : clamp(Math.floor((total / goal) * 60), 1, 60));

  // Goal peaks: three silhouettes. `at(f)` is a point on the left slope, used for the climber dot.
  const PEAKS = [
    { d: "M4 84 50 10 62 30 70 26 96 84Z", foot: [4, 84], top: [50, 10], snow: "M50 10 39.6 26.7 46 24 51 30 57 25 59 25Z" },
    { d: "M4 84 44 16 56 30 66 22 96 84Z", foot: [4, 84], top: [44, 16], snow: "M44 16 34.6 32 41 29 46 34 51 28 53 26.5Z" },
    { d: "M4 84 56 8 96 84Z", foot: [4, 84], top: [56, 8], snow: "M56 8 45 24 51.500 22 57 28 62 22 64.400 24Z" },
  ];
  const peakAt = (p, f) => ({ x: p.foot[0] + (p.top[0] - p.foot[0]) * f, y: p.foot[1] + (p.top[1] - p.foot[1]) * f });

  return { blank, tidy, isDate, inr, hm, MOODS, MOOD_ICON, LOGS, bump, weekAvg, heavySpell, jarTotal, nextGoal, focusTotals, JAR_STEPS, inbox, moveOf, resetRows, movedTo,
    SCENE_MIN, phase, mix, ink, orb, TREE, grow, COINS, coinsFor, PEAKS, peakAt, clamp };
});
