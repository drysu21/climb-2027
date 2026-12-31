/* The desk: hours, habits, routines, projects, notes, targets, challenges, dreams and the life wheel.
   Data rules and sums only (no page access), so test/check.js can run them in Node. pages.js draws them. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Desk = factory();
})(this, function () {
  "use strict";
  const DAY = 86400000;
  const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
  const isId = (v) => typeof v === "string" && /^[\w-]{1,40}$/.test(v);
  const shift = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
  const gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

  const EVERY = { morning: "Every morning", evening: "Every evening", week: "Every week", month: "Every month" };
  const DREAMS = { travel: "Travel", adventure: "Adventure", learn: "Learn", experience: "Experience" };
  const FEEL = [null, "Hard", "Meh", "Okay", "Good", "Great"];
  const MATTERS = [null, "A little", "Quite a bit", "A lot"];
  const AREAS = { money: "Money", career: "Career", poly: "Learning", mkt: "Marketing", comm: "Speaking", social: "People", health: "Health", mind: "Mind" };

  /* ---------- Saved data ---------- */
  const blank = () => ({ habits: [], routines: [], rlog: {}, projects: [], notes: [], blocks: [], targets: [], dares: [], dreams: [], wheel: {}, slim: false });
  // Saves and backup files are untrusted: every list keeps only entries with a safe id and a name, cut to size.
  function tidy(d) {
    const o = blank();
    d = d || {};
    const list = (v, name, len, keep) => (Array.isArray(v) ? v : []).filter((x) => x && isId(x.id) && str(x[name], len).trim())
      .map((x) => { const k = keep(x); return k && Object.assign({ id: x.id, [name]: str(x[name], len) }, k); }).filter(Boolean);
    const area = (v) => (Object.prototype.hasOwnProperty.call(AREAS, v) ? v : "money");
    const ids = (v) => [...new Set((Array.isArray(v) ? v : []).filter(isId))];
    const byDate = (v, ok) => { const r = {}; if (v && typeof v === "object") Object.keys(v).forEach((k) => { if (ok(k)) { const a = ids(v[k]); if (a.length) r[k] = a; } }); return r; };

    o.habits = list(d.habits, "name", 40, (x) => ({ marks: [...new Set((Array.isArray(x.marks) ? x.marks : []).filter(isDate))].sort() }));
    o.routines = list(d.routines, "name", 40, (x) => (EVERY.hasOwnProperty(x.every) ? { every: x.every, steps: list(x.steps, "text", 80, () => ({})) } : null));
    o.rlog = byDate(d.rlog, (k) => isDate(k) || (/^\d{4}-\d{2}$/.test(k) && isDate(k + "-01")));
    o.projects = list(d.projects, "name", 60, (x) => ({ area: area(x.area), about: str(x.about, 200), steps: list(x.steps, "text", 100, (s) => ({ done: s.done === true })) }));
    o.notes = (Array.isArray(d.notes) ? d.notes : []).filter((x) => x && isId(x.id)).map((x) => ({ id: x.id, title: str(x.title, 80), body: str(x.body, 20000), pin: x.pin === true, at: isDate(x.at) ? x.at : "2027-01-01" }));
    o.blocks = list(d.blocks, "title", 80, (x) => {
      const days = [...new Set((Array.isArray(x.days) ? x.days : []).filter((n) => whole(n, 0, 6)))];
      return whole(x.from, 0, 1439) && whole(x.to, 1, 1440) && x.to > x.from && (days.length || isDate(x.date))
        ? { from: x.from, to: x.to, days, date: days.length ? "" : x.date, ref: /^[\w:-]{1,60}$/.test(str(x.ref, 61)) ? x.ref : "" } : null;
    });
    o.targets = list(d.targets, "name", 60, (x) => (whole(x.goal, 1, 1e8) && isDate(x.start) && isDate(x.by) && x.by > x.start
      ? { unit: str(x.unit, 20), goal: x.goal, start: x.start, by: x.by, area: area(x.area), adds: (Array.isArray(x.adds) ? x.adds : []).filter((a) => a && isDate(a.date) && whole(a.n, -1e8, 1e8) && a.n).map((a) => ({ date: a.date, n: a.n })) } : null));
    o.dares = list(d.dares, "name", 50, (x) => { const items = list(x.items, "text", 60, () => ({})); return isDate(x.start) && whole(x.len, 1, 366) && items.length ? { start: x.start, len: x.len, items, log: byDate(x.log, isDate) } : null; });
    o.dreams = list(d.dreams, "text", 100, (x) => ({ kind: DREAMS.hasOwnProperty(x.kind) ? x.kind : "experience", done: isDate(x.done) ? x.done : "" }));
    Object.keys(AREAS).forEach((k) => {
      const w = d.wheel && d.wheel[k];
      if (w && typeof w === "object") o.wheel[k] = { now: whole(w.now, 1, 5) ? w.now : 0, matters: whole(w.matters, 1, 3) ? w.matters : 0, note: str(w.note, 300) };
    });
    o.slim = d.slim === true;
    return o;
  }

  /* ---------- Hours ---------- */
  const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const mins = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ""); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
  const blocksOn = (blocks, date) => { const dow = new Date(date + "T00:00:00Z").getUTCDay(); return blocks.filter((b) => (b.days.length ? b.days.includes(dow) : b.date === date)).sort((a, b) => a.from - b.from || b.to - a.to); };
  // Blocks that overlap share the width: each gets a column, and every block in the same pile knows how many columns there are.
  function lanes(sorted) {
    const out = []; let pile = [], ends = [], last = -1;
    const close = () => { pile.forEach((p) => { p.cols = ends.length; }); pile = []; ends = []; };
    sorted.forEach((b) => {
      if (b.from >= last) close();
      let col = ends.findIndex((e) => e <= b.from);
      if (col < 0) col = ends.length;
      ends[col] = b.to; last = Math.max(pile.length ? last : 0, b.to);
      const p = { b, col, cols: 1 }; pile.push(p); out.push(p);
    });
    close();
    return out;
  }

  /* ---------- Habits and routines ---------- */
  const monday = (date) => shift(date, -((new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7));
  const period = (every, date) => (every === "week" ? monday(date) : every === "month" ? date.slice(0, 7) : date);
  const WD = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
  // Plain words for the four weeks up to `today`. Says nothing clever until there is enough to go on.
  function rhythm(has, today, first) {
    const span = Math.min(28, gap(first, today) + 1), week = [0, 0, 0, 0, 0, 0, 0]; let n = 0;
    for (let i = 0; i < span; i++) { const d = shift(today, -i); if (has(d)) { n++; week[new Date(d + "T00:00:00Z").getUTCDay()]++; } }
    if (span < 14 || n < 4) return n ? `${n} day${n === 1 ? "" : "s"} so far` : "No days yet";
    const per = Math.round((n / span) * 7), top = Math.max(...week), best = week.indexOf(top);
    if (per >= 7) return "Nearly every day";
    return `About ${Math.max(1, per)} a week${top >= 3 && top >= (n / 7) * 1.5 ? `, mostly on ${WD[best]}` : ""}`;
  }

  /* ---------- Targets and challenges ---------- */
  function progress(t, today) {
    const total = Math.max(0, t.adds.reduce((n, a) => n + a.n, 0)), past = Math.max(0, gap(t.start, today)), all = gap(t.start, t.by);
    const due = t.goal * Math.min(1, past / all), months = {};
    t.adds.forEach((a) => { const k = a.date.slice(0, 7); months[k] = (months[k] || 0) + a.n; });
    const word = total >= t.goal ? "Done" : past < 7 && !total ? "Just started" : total >= due * 1.1 ? "Ahead" : total >= due * 0.85 ? "On track" : "Catching up";
    // An honest guess at the finish, only after two weeks of real numbers.
    const likely = total > 0 && total < t.goal && past >= 14 ? shift(today, Math.min(3650, Math.ceil((t.goal - total) / (total / past)))) : "";
    const wins = []; let sum = 0, q = 1;
    t.adds.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((a) => { sum += a.n; while (q <= 5 && sum >= (t.goal * q) / 5) { wins.push({ date: a.date, at: Math.ceil((t.goal * q) / 5) }); q++; } });
    return { total, pct: Math.min(100, Math.round((total / t.goal) * 100)), word, likely, months, wins };
  }
  function dareAt(c, today) {
    const n = gap(c.start, today) + 1, end = shift(c.start, c.len - 1);
    const full = Object.keys(c.log).filter((k) => k >= c.start && k <= end && c.items.every((i) => c.log[k].includes(i.id))).length;
    return { n: Math.max(0, Math.min(c.len, n)), end, state: n < 1 ? "soon" : n > c.len ? "over" : "on", full };
  }

  return { blank, tidy, isDate, isId, shift, gap, EVERY, DREAMS, FEEL, MATTERS, AREAS, hhmm, mins, blocksOn, lanes, monday, period, rhythm, progress, dareAt };
});
