/* The 2027 Climb: rendering, routing and saving. No build step, no dependencies. */
(function () {
  "use strict";
  const P = window.PLAN, S = window.Schedule, L = window.Living, K = window.Desk;
  const $ = (s, r) => (r || document).querySelector(s);
  const view = $("#view"), sceneEl = $("#scene");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");
  const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ICON = { am: "🌅", social: "👋", gym: "🏋️", comm: "🎙️", events: "🎟️", dsa: "🧩", careerOps: "💼", product: "🛠️", youtube: "🎬", distribution: "📣", moneyReview: "🧾",
    marketing: "🪄", consumer: "🛍️", behavior: "👥", neuro: "🧠", business: "📈", sales: "🤝", ai: "🤖", strategy: "♟️", backup: "🛂", line: "✍️", exam: "📚" };

  /* ---------- Saved state (this device only) ---------- */
  const KEY = "climb27";
  const blank = () => Object.assign({ ticks: {}, lines: {}, cal: [], ms: {}, people: [], backupOn: false, name: "", scene: "auto" }, L.blank(), K.blank());
  const CAL_TYPES = { exam: "Exam days (plan pauses)", light: "Light days (plan pauses)", term: "Term dates (label only)", holiday: "Holiday (label only)", event: "Event (label only)" };
  const SCENES = ["auto", "dawn", "day", "dusk", "night"];
  const isDate = L.isDate;
  // Saved data and backup files are untrusted input: keep only well-formed values.
  function tidy(data) {
    const o = Object.assign(blank(), data);
    for (const k of ["ticks", "lines", "ms"]) if (!o[k] || typeof o[k] !== "object") o[k] = {};
    if (!SCENES.includes(o.scene)) o.scene = "auto";
    o.name = typeof o.name === "string" ? o.name.slice(0, 30) : "";
    o.backupOn = o.backupOn === true;
    o.cal = (Array.isArray(o.cal) ? o.cal : []).filter((e) => e && isDate(e.from) && isDate(e.to) &&
      Object.prototype.hasOwnProperty.call(CAL_TYPES, e.type) && typeof e.label === "string" && typeof e.id === "string");
    o.people = (Array.isArray(o.people) ? o.people : []).filter((x) => x && typeof x.id === "string" && typeof x.name === "string" && isDate(x.date));
    return Object.assign(o, L.tidy(o), K.tidy(o));
  }
  let store = blank();
  try { store = tidy(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* unreadable save: start clean */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { alert("Could not save on this device. Storage may be full or blocked."); } };

  let Y, stats;
  function rebuild() { Y = S.buildYear(P, { calendar: store.cal, backupOn: store.backupOn }); }

  /* ---------- Clock (add ?date=2027-03-15&hour=7 to the address to preview another day) ---------- */
  const qs = new URLSearchParams(location.search);
  function clock() {
    const d = new Date();
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const date = isDate(qs.get("date")) ? qs.get("date") : local;
    const h = Number(qs.get("hour")), fake = qs.has("hour") && h >= 0 && h < 24, hour = fake ? Math.floor(h) : d.getHours();
    const first = P.year + "-01-01", last = P.year + "-12-31";
    return {
      date, hour, min: fake ? h * 60 : hour * 60 + d.getMinutes(), time: d.toTimeString().slice(0, 5),
      key: date < first ? first : date > last ? last : date,
      before: date < first ? Math.round((S.parse(first) - S.parse(date)) / S.DAY) : 0,
      after: date > last,
    };
  }

  /* ---------- Progress ---------- */
  function compute() {
    const now = clock();
    const s = { total: 0, done: 0, byTrack: {}, perDay: {}, dueBefore: 0, daysFull: 0 };
    Y.days.forEach((d) => {
      let dd = 0;
      d.tasks.forEach((t) => {
        const on = !!store.ticks[t.id];
        s.total++; if (on) { s.done++; dd++; }
        const b = s.byTrack[t.track] || (s.byTrack[t.track] = { total: 0, done: 0 });
        b.total++; if (on) b.done++;
      });
      s.perDay[d.date] = { done: dd, total: d.tasks.length };
      if (dd === d.tasks.length) s.daysFull++;
      if (!now.before && d.date < now.key) s.dueBefore += d.tasks.length;
    });
    // Streak: days with at least half the boxes ticked, counted back from today.
    // One missed day does not break it; two in a row do. Today only counts once it is done.
    s.streak = 0;
    const ok = (k) => { const p = s.perDay[Y.days[k].date]; return p.done * 2 >= p.total; };
    s.thinYesterday = false;
    if (!now.before) {
      let i = Y.byDate[now.key].n - 1, gap = 0;
      s.thinYesterday = i > 0 && !ok(i - 1);
      if (!ok(i)) i--;
      for (; i >= 0 && gap < 2; i--) { if (ok(i)) { s.streak++; gap = 0; } else gap++; }
    }
    s.frac = s.total ? s.done / s.total : 0;
    s.pace = s.total ? s.dueBefore / s.total : 0;
    s.alt = s.frac * P.summitMetres;
    s.perTick = P.summitMetres / s.total;
    stats = s;
    return s;
  }
  const goalOf = (track) => P.TRACKS[track].goals[0];
  function goalStats(gid) {
    let total = 0, done = 0;
    Object.keys(P.TRACKS).forEach((k) => {
      if (P.TRACKS[k].goals.includes(gid) && stats.byTrack[k]) { total += stats.byTrack[k].total; done += stats.byTrack[k].done; }
    });
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  /* ---------- The mountain ---------- */
  const TREE = "M0-34 11-12H5L14 6H-14L-5-12H-11Z";
  const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function moonPath(f, r) {
    const k = Math.cos(2 * Math.PI * f), rx = Math.abs(k) * r;
    return `<path transform="${f < 0.5 ? "" : "scale(-1,1)"}" d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}Z" class="s-orb"/>`;
  }
  function buildScene() {
    const r = rnd(27);
    let stars = "", trees = "";
    for (let i = 0; i < 80; i++) stars += `<circle cx="${(-300 + r() * 1800).toFixed(0)}" cy="${(60 + r() * 290).toFixed(0)}" r="${(0.6 + r() * 1.1).toFixed(1)}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    [[-330, 556, 1.3], [-250, 552, .9], [-160, 558, 1.2], [-70, 550, 1], [20, 556, 1.4], [78, 549, .8], [128, 554, 1.1], [196, 548, .9], [250, 553, 1.25], [302, 549, .8], [352, 552, 1],
     [706, 552, .9], [752, 548, 1.2], [812, 553, .85], [866, 549, 1.3], [930, 554, 1], [990, 549, .8], [1046, 553, 1.2], [1110, 550, .9], [1180, 556, 1.35], [1270, 552, 1], [1350, 557, 1.2], [1450, 552, .9]]
      .forEach(([x, y, s], i) => { trees += `<g transform="translate(${x} ${y}) scale(${s})"><path class="${i % 3 ? "s-tree" : "s-tree2"}" d="${TREE}"/><rect class="s-tree2" x="-1.6" y="6" width="3.2" height="7"/></g>`; });
    const layer = 'class="mountain" viewBox="0 60 1200 600" preserveAspectRatio="xMidYMax meet"';
    sceneEl.innerHTML = `
<svg ${layer}><g class="s-stars">${stars}</g>
  <g id="sun" class="orb"><circle r="48" class="s-orb" opacity=".28"/><circle r="27" class="s-orb"/></g><g id="moon" class="orb"></g></svg>
<svg ${layer}><g class="s-cloud"><ellipse cx="392" cy="214" rx="46" ry="13"/><ellipse cx="364" cy="206" rx="24" ry="13"/><ellipse cx="412" cy="203" rx="20" ry="11"/>
    <ellipse cx="1000" cy="232" rx="54" ry="14"/><ellipse cx="972" cy="222" rx="26" ry="14"/><ellipse cx="1024" cy="220" rx="22" ry="12"/>
    <ellipse cx="96" cy="168" rx="50" ry="13"/><ellipse cx="72" cy="159" rx="24" ry="12"/></g></svg>
<svg ${layer}>
  <defs><linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--lit1)"/><stop offset="1" style="stop-color:var(--lit2)"/></linearGradient></defs>
  <path class="s-far" d="M-400 700V400L-300 350-220 390-120 320-30 380 60 300 150 370 240 330 330 390 420 350 520 400 700 400 780 360 860 310 950 380 1040 300 1130 370 1220 320 1310 390 1400 330 1500 380 1600 340V700Z"/>
  <path class="s-mid" d="M-420 700-300 440-220 360-150 430-60 520 0 700ZM20 700 110 470 160 420 215 330 250 280 290 340 330 400 380 470 450 700ZM760 700 830 470 880 400 930 320 965 270 1000 330 1050 410 1110 480 1190 700ZM1210 700 1290 480 1370 380 1440 450 1530 540 1600 700Z"/>
  <path class="s-shade" opacity=".55" d="M250 280 290 340 330 400 380 470 450 700H270L262 400ZM965 270 1000 330 1050 410 1110 480 1190 700H985L975 420ZM-220 360-150 430-60 520 0 700H-205ZM1370 380 1440 450 1530 540 1600 700H1385Z"/>
  <path class="s-snow2" d="M250 280 232 306 244 312 252 300 262 316 270 310ZM965 270 947 296 958 303 966 291 976 306 985 299Z"/>
  <path fill="url(#lit)" d="M330 700 385 480 430 430 470 360 505 300 540 235 570 175 600 130 606 200 596 270 612 340 604 420 622 700Z"/>
  <path class="s-shade" d="M600 130 628 180 655 225 690 290 730 345 775 410 820 470 870 700H622L604 420 612 340 596 270 606 200Z"/>
  <path class="s-facet" d="M505 300 540 235 566 300 530 352ZM430 430 470 360 500 420 455 480ZM540 440 580 380 596 450 560 500Z"/>
  <path class="s-snow" d="M600 130 570 175 553 210 567 224 578 204 590 230 600 208 606 200Z"/>
  <path class="s-snow2" d="M600 130 628 180 647 212 634 226 623 206 613 228 606 200Z"/>
  <path class="s-g1" d="M-400 700V548C-200 528 60 552 330 540S700 556 880 540 1350 528 1600 548V700Z"/>
  ${trees}
  <path class="s-g2" d="M-400 700V584C-150 572 150 592 420 580S820 594 1000 580 1400 572 1600 586V700Z"/>
  <g transform="translate(448 550)"><path d="M-15 0 0-21 15 0Z" fill="#ff8f7a"/><path d="M-4 0 0-8 4 0Z" fill="#7a4a36"/></g>
  <path id="route" class="route" d="M470 546C500 530 540 536 528 506S478 478 512 456 566 452 548 420 506 396 540 372 582 366 566 336 540 306 568 286 598 272 586 240 574 202 590 174 598 150 600 132"/>
  <path id="climbed" class="climbed" d="M470 546C500 530 540 536 528 506S478 478 512 456 566 452 548 420 506 396 540 372 582 366 566 336 540 306 568 286 598 272 586 240 574 202 590 174 598 150 600 132"/>
  <g id="camps"></g>
  <g id="pace" class="pace"><circle r="9"/></g>
  <g id="climber" class="climber"><circle class="halo" r="19"/><circle class="core" r="12"/><text y="4.5"></text></g>
</svg>`;
    const mq = window.matchMedia("(min-width: 1000px)");
    const fit = () => sceneEl.querySelectorAll("svg").forEach((v) => v.setAttribute("viewBox", mq.matches ? "-250 60 1200 600" : "300 15 600 600"));
    mq.addEventListener("change", fit); fit();
  }
  // The four scenes in style.css are the key colours; between them the sky is mixed minute by minute.
  // Text on the sky is not mixed: halfway between dark and white would be unreadable, so it switches (see Living.ink).
  const SKY_VARS = ["sky", "far", "mid", "lit1", "lit2", "shade", "snow", "snow2", "g1", "g2", "tree", "tree2", "cloud", "orb", "base", "glass", "stars"].map((v) => "--" + v);
  const PAL = {};
  SCENES.slice(1).forEach((k) => {
    const el = document.createElement("div");
    el.dataset.scene = k; document.body.append(el);
    const cs = getComputedStyle(el); PAL[k] = {};
    SKY_VARS.forEach((v) => { PAL[k][v] = cs.getPropertyValue(v).trim(); });
    el.remove();
  });
  function paintSky(now) {
    const min = store.scene === "auto" ? now.min : L.SCENE_MIN[store.scene];
    const p = L.phase(min), o = L.orb(min), b = document.body;
    b.dataset.scene = p.scene;
    SKY_VARS.forEach((v) => { if (p.t) b.style.setProperty(v, L.mix(PAL[p.a][v], PAL[p.b][v], p.t)); else b.style.removeProperty(v); });
    const sky = L.mix(PAL[p.a]["--sky"], PAL[p.b]["--sky"], p.t), ink = L.ink(sky);
    [["--on-sky", ink.color], ["--on-sky-soft", ink.color], ["--on-sky-glow", ink.glow]].forEach(([v, c]) => { if (p.t) b.style.setProperty(v, c); else b.style.removeProperty(v); });
    $('meta[name="theme-color"]').content = sky.match(/rgba\([^)]+\)/)[0];
    $("#moon").innerHTML = `<circle r="26" fill="#fff" opacity=".12"/>${moonPath(Y.byDate[now.key].moon.f, 26)}`;
    [["#sun", o.sun], ["#moon", !o.sun]].forEach(([id, on]) => {
      $(id).style.opacity = on ? 1 : 0;
      if (on) $(id).style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)`;
    });
  }
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastFrac = null;
  function updateScene(animate) {
    const now = clock();
    paintSky(now);

    const route = $("#route"), len = route.getTotalLength();
    const at = (f) => route.getPointAtLength(len * Math.max(0, Math.min(1, f)));
    const marks = P.CAMPS.map((c) => ({ f: (Y.byDate[c.from].n - 1) / Y.total, label: c.name })).concat([{ f: 1, label: "" }]);
    $("#camps").innerHTML = marks.map((k, i) => {
      const p = at(k.f);
      return `<g class="camp-mark${stats.frac >= k.f && stats.done ? " reached" : ""}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><line y2="-17"/><path d="M0-17 12-12.5 0-8Z"/>${i && k.label ? `<text x="15" y="-9">${k.label}</text>` : ""}</g>`;
    }).join("");
    const pp = at(stats.pace);
    $("#pace").setAttribute("transform", `translate(${pp.x} ${pp.y})`);
    $("#pace").style.display = !now.before && Math.abs(stats.pace - stats.frac) > 0.004 ? "" : "none";
    $("#climber text").textContent = (store.name || "C").trim().charAt(0).toUpperCase();

    const set = (f) => {
      const p = at(f);
      $("#climber").setAttribute("transform", `translate(${p.x} ${p.y})`);
      $("#climbed").setAttribute("stroke-dasharray", `${len * f} ${len}`);
    };
    const from = lastFrac == null ? 0 : lastFrac, to = stats.frac;
    lastFrac = to;
    if (!animate || calm() || from === to) return set(to);
    const t0 = performance.now(), dur = 900;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      set(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Small pieces ---------- */
  const resLine = (id) => {
    const r = id && P.LIB[id];
    if (!r) return "";
    const name = r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.t)}</a>` : `<b>${esc(r.t)}</b>`;
    return `<span class="res">${r.k}: ${name}, ${esc(r.by)}</span>`;
  };
  function card(t, date, note) {
    const g = goalOf(t.track), tr = P.TRACKS[t.track];
    if (t.input) {
      const v = store.lines[t.id] || "";
      return `<div class="card line g-${g}${v.trim() ? " filled" : ""}"><span class="ico">${ICON[t.track]}</span><span class="tag">${tr.short}</span><span class="mark"></span>
        <span class="title">${esc(t.t)}</span>${t.hint ? `<span class="detail">${esc(t.hint)}</span>` : ""}
        <input type="text" data-line="${esc(t.id)}" value="${esc(v)}" placeholder="${esc(t.d)}" aria-label="${esc(t.t)}" enterkeyhint="done" maxlength="400">${resLine(t.res)}${t.track === "line" ? moodHtml(date) : ""}</div>`;
    }
    const people = t.track === "social" || t.track === "events" ? `<span class="res"><a href="#/people">Open the People page</a></span>`
      : t.track === "moneyReview" ? `<span class="res"><a href="#/tracks">Open the money jar</a></span>` : "";
    return `<label class="card g-${g}${t.secondary ? " secondary" : ""}"><span class="ico">${ICON[t.track]}</span><span class="tag">${tr.short}${t.secondary ? ", secondary" : ""}</span>
      <input type="checkbox" data-tick="${esc(t.id)}"${store.ticks[t.id] ? " checked" : ""}>
      <span class="title">${esc(t.t)}</span><span class="detail">${esc(t.d)}</span>${resLine(t.res)}${people}${note ? `<span class="res"><b>${note}</b></span>` : ""}</label>`;
  }
  const dateLabel = (d) => `${d.dayName} ${d.dom} ${d.monthName}`;
  const isoLabel = (iso) => (Y.byDate[iso] ? dateLabel(Y.byDate[iso]) : iso);
  const some = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;

  /* ---------- Quick capture and Sunday reset ---------- */
  let touched = new Set(); // thoughts sorted since the page was drawn: they stay listed so a slip can be changed
  const captureHtml = () => `<div class="capture"><form id="capture"><input type="text" name="text" placeholder="Catch a thought, sort it later" aria-label="Catch a thought" maxlength="200" enterkeyhint="done" autocomplete="off"><button class="btn" type="submit">Keep</button></form>
    <p class="small muted" id="capmsg" role="status"></p>${thoughtsHtml()}</div>`;
  // The reset always looks back from the latest Sunday, so it can be done late.
  function resetDay() { const now = clock(), t = Y.byDate[now.key], i = t.n - 1 - t.dow; return now.before || i < 0 ? null : Y.days[i]; }
  // One row for a task or a thought: tick it, let it go, or give it a day.
  function sortRow(kind, id, text, small, to, gone, done) {
    const days = Y.days.slice(Y.byDate[clock().key].n - 1).slice(0, 8), listed = days.some((x) => x.date === to);
    return `<li${listed || gone ? ' class="set"' : ""}><label><input type="checkbox" data-${kind === "task" ? "tick" : "th"}="${esc(id)}"${done ? " checked" : ""}><span><b>${esc(text)}</b><span class="small muted">${small}</span></span></label>
      <span class="choose"><button type="button" class="btn pick" data-act="letgo" data-kind="${kind}" data-id="${esc(id)}" aria-pressed="${!!gone}">Let go</button><select data-pick="${kind}" data-id="${esc(id)}" aria-label="Pick a day for: ${esc(text)}"><option value="" disabled${listed ? "" : " selected"}>Pick a day</option>${days.map((x, i) =>
        `<option value="${x.date}"${x.date === to ? " selected" : ""}>${i ? `${x.dayName} ${x.dom}` : clock().before ? "Day 1" : "Today"}${x.paused ? " (light day)" : ""}</option>`).join("")}</select></span></li>`;
  }
  function thoughtRows() {
    const today = clock().key, open = L.inbox(store.thoughts, today);
    return store.thoughts.filter((x) => open.includes(x) || touched.has(x.id)).map((x) =>
      sortRow("thought", x.id, x.text, x.to && x.to < today ? `Was planned for ${isoLabel(x.to)}` : `Caught on ${isoLabel(x.date)}`, x.to, x.gone, x.done)).join("");
  }
  function thoughtsHtml() { // the reset page lists them itself
    const n = L.inbox(store.thoughts, clock().key).length, rows = /^#\/reset/.test(location.hash) ? "" : thoughtRows();
    return `<div id="thoughts">${rows ? `<details class="more"><summary>${n ? some(n, "thought") + " to sort" : "All thoughts sorted"}</summary><ul class="entries sort">${rows}</ul></details>` : ""}</div>`;
  }
  const openRows = (d) => L.resetRows(Y.days, store.moves, store.ticks, d.date).filter((r) => !r.decided);
  function resetNote(d) {
    const rd = resetDay();
    if (!rd || d.date !== rd.date) return `<div id="resetnote"></div>`;
    const n = openRows(d).length, k = L.inbox(store.thoughts, clock().key).length;
    return `<p class="note" id="resetnote"><b>Sunday reset.</b> ${n || k ? `${[n && some(n, "unfinished task"), k && some(k, "thought")].filter(Boolean).join(" and ")} to sort. <a href="#/reset">Go to the reset</a>` : "Nothing left to sort. The new week starts clear."}</p>`;
  }
  function resetHtml() {
    const d = resetDay();
    if (!d) return `<div id="reset"><section class="glass block"><p class="muted">The first reset is on Sunday 3 January. Until then, just start climbing.</p></section></div>`;
    const week = Y.days.slice(Math.max(0, d.n - 8), d.n - 1), sum = (k) => week.reduce((n, x) => n + stats.perDay[x.date][k], 0);
    const lines = week.map((x) => [x, (store.lines[x.date + ":line"] || "").trim()]).filter((x) => x[1]);
    const rows = L.resetRows(Y.days, store.moves, store.ticks, d.date), left = rows.filter((r) => !r.decided).length, th = thoughtRows(), weekly = D.weekRoutines();
    return `<div id="reset"><section class="glass block"><h2>${isoLabel(week[0].date)} to ${isoLabel(week[week.length - 1].date)}</h2>
      <p class="rweek"><b>${sum("done")}</b> of ${sum("total")} boxes ticked, about ${fmt(sum("done") * stats.perTick)} m of climbing.</p>${D.weekHabits(d.date)}
      ${lines.length ? `<details class="more"><summary>Read back your evening reviews</summary><ul class="entries">${lines.map(([x, v]) => `<li><span><b>${x.dayName}</b><br>${esc(v)}</span></li>`).join("")}</ul></details>` : ""}</section>
      <section class="glass block"><h2>Unfinished work</h2>
      ${rows.length ? `<p class="small muted">Did it but forgot the box? Tick it. Otherwise let it go or give it a day. Gym, speaking and reviews are not listed, because they come round again by themselves.</p>
      ${left > 1 ? `<div class="btn-row"><button type="button" class="btn" data-act="letrest">Let ${left === rows.length ? "all" : "the other"} ${left} go</button></div>` : ""}
      <ul class="entries sort">${rows.map((r) => sortRow("task", r.t.id, r.t.t, `${P.TRACKS[r.t.track].short}, ${isoLabel(r.from)}${r.to ? `, moved to ${isoLabel(r.to)}` : ""}`, r.to, r.decided && !r.to)).join("")}</ul>` : `<p class="small muted">Nothing left over.</p>`}</section>
      <section class="glass block"><h2>Thoughts you caught</h2>
      ${th ? `<ul class="entries sort">${th}</ul>` : `<p class="small muted">None waiting. Use the box at the top whenever something pops up.</p>`}</section>
      ${weekly ? `<h2 class="onsky">This week's routines</h2><div class="tiles">${weekly}</div>` : ""}</div>`;
  }
  function moveNote(t, d) {
    const m = L.moveOf(store.moves, t.id, d.date);
    return !m ? "" : m.to ? `Moved to ${isoLabel(m.to)}` : "Let go. It still counts if you do it.";
  }
  function alsoHtml(d) { // tasks and thoughts that were given this day
    const cards = L.movedTo(Y.days, store.moves, d.date).map((r) => card(r.t, d.date, `Moved from ${isoLabel(r.from)}`)).concat(
      store.thoughts.filter((x) => x.to === d.date && !x.gone).map((x) => `<label class="card g-mind"><span class="ico">💭</span><span class="tag">Your thought</span>
        <input type="checkbox" data-th="${esc(x.id)}"${x.done ? " checked" : ""}><span class="title">${esc(x.text)}</span></label>`));
    return `<div id="also">${cards.length ? `<h3>Also on this day</h3><div class="cards">${cards.join("")}</div>` : ""}</div>`;
  }
  function drawSort(focus) { // redraws only the lists, so the capture box keeps the keyboard open
    const d = Y.byDate[view.dataset.day], was = $("#thoughts details"), open = was && was.open;
    [["#thoughts", thoughtsHtml], ["#resetnote", resetNote], ["#also", alsoHtml], ["#reset", resetHtml]].forEach(([s, f]) => { const el = $(s); if (el) el.outerHTML = f(d); });
    if (!$("#reset")) D.redraw(); // the week and projects show thoughts too
    if (open && $("#thoughts details")) $("#thoughts details").open = true;
    if (focus && $(focus)) $(focus).focus({ preventScroll: true });
  }
  function decide(kind, id, to) { // to = a date, or "" for let go
    if (kind === "thought") {
      const x = store.thoughts.find((q) => q.id === id);
      if (!x) return;
      x.to = to; x.gone = !to; touched.add(id);
    } else {
      const own = Y.days.find((d) => d.tasks.some((t) => t.id === id));
      if (own) store.moves[id] = { from: own.date, to, at: resetDay().date };
    }
  }

  /* ---------- Mood, quick logs and focus trees (drawn under the daily cards) ---------- */
  const LOG_ICON = { water: "💧", sleep: "😴", pages: "📖", walk: "🚶" };
  function moodHtml(date) {
    const v = store.moods[date];
    return `<div class="mood" id="mood"><span class="ask" id="moodq">How was the day overall?</span><div class="moods" role="group" aria-labelledby="moodq">${L.MOODS.map((name, i) =>
      i ? `<button type="button" class="m${i}" data-act="mood" data-date="${date}" data-v="${i}" aria-pressed="${v === i}"><span class="face" aria-hidden="true">${L.MOOD_ICON[i]}</span>${name}</button>` : "").join("")}</div>
      ${v && L.heavySpell(store.moods, date) ? `<p class="small">Several hard days close together. That is worth telling someone you trust, or a counsellor or doctor. In India, Tele MANAS (<a href="tel:14416">14416</a>) is a free government helpline, open day and night.</p>`
        : v ? `<p class="small"><a href="#/year">See your year in pixels</a></p>` : ""}</div>`;
  }
  function logHtml(date, k) {
    const c = L.LOGS[k], v = (store.logs[date] || {})[k] || 0, avg = L.weekAvg(store.logs, k, date);
    return `<div class="log l-${k}" id="log-${k}"><i class="fill" style="transform:scaleY(${Math.min(1, v / c.mark)})"></i>
      <button type="button" class="add" data-act="log" data-k="${k}" data-dir="1" data-date="${date}" aria-label="${c.add}. Now ${v} ${v === 1 ? c.one : c.unit}"><span class="face" aria-hidden="true">${LOG_ICON[k]}</span><b>${v}</b><span class="unit">${v === 1 ? c.one : c.unit}</span><span class="avg">${avg ? `7-day average ${avg}` : ""}</span></button>
      <button type="button" class="less" data-act="log" data-k="${k}" data-dir="-1" data-date="${date}" aria-label="Take some off ${c.unit}"${v ? "" : " hidden"}>−</button></div>`;
  }
  function liveLog(date, k) { // updates in place so the level slides instead of jumping
    const tmp = document.createElement("div"), el = $("#log-" + k);
    tmp.innerHTML = logHtml(date, k);
    $(".fill", el).style.transform = $(".fill", tmp).style.transform;
    $(".add", el).innerHTML = $(".add", tmp).innerHTML;
    $(".add", el).setAttribute("aria-label", $(".add", tmp).getAttribute("aria-label"));
    $(".less", el).hidden = $(".less", tmp).hidden;
  }

  let focusMin = 25, focusMsg = "", focusLoop = 0;
  const treeSvg = (cls) => `<svg class="tree ${cls}" viewBox="-40 -70 80 78" aria-hidden="true"><ellipse class="t-soil" cy="2" rx="26" ry="5"/>${L.TREE}</svg>`;
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  function focusHtml() {
    const t = store.timer, tot = L.focusTotals(store.focus);
    return `<section class="fbox" id="focusbox">${treeSvg(t ? "growing" : "ghost")}<div>
      <h3>Focus timer</h3><p class="ftime" id="ftime" role="timer">${mmss((t ? t.min : focusMin) * 60000)}</p>
      ${t ? `<div class="btn-row"><button type="button" class="btn" data-act="fstop">Stop early</button></div><p class="small muted">Put the phone down. The clock keeps counting if the screen locks.</p>`
        : `<div class="btn-row">${[15, 25, 50].map((m) => `<button type="button" class="btn pick" data-act="fpick" data-m="${m}" aria-pressed="${m === focusMin}">${m} min</button>`).join("")}<button type="button" class="btn primary" data-act="fstart">Start</button></div>
           <p class="small muted" role="status">${focusMsg || (tot.trees ? `Your forest: ${tot.trees} tree${tot.trees > 1 ? "s" : ""}, ${L.hm(tot.min)} of focus. <a href="#/year">See it</a>` : "Each session you finish plants a tree in your forest.")}</p>`}</div></section>`;
  }
  function drawFocus() { const el = $("#focusbox"); if (el) { el.outerHTML = focusHtml(); stepFocus(); } }
  function plant(t, min) {
    (store.focus[t.date] = store.focus[t.date] || []).push(min);
    focusMsg = `${L.hm(min)} of focus. One more tree in your forest. <a href="#/year">See it</a>`;
  }
  function stepFocus() { // driven by the start time, so a reload or a locked phone loses nothing
    const t = store.timer;
    clearInterval(focusLoop);
    if (!t) return;
    const gone = Math.max(0, Date.now() - t.at), all = t.min * 60000;
    if (gone >= all) { plant(t, t.min); store.timer = null; save(); return drawFocus(); }
    focusLoop = setInterval(stepFocus, 1000);
    if (!$("#ftime")) return;
    $("#ftime").textContent = mmss(all - gone);
    const g = L.grow(gone / all);
    document.querySelectorAll("#focusbox [data-g]").forEach((el) => { el.style.transform = `scale(${g[el.dataset.g].toFixed(3)})`; });
  }

  /* ---------- Money jar ---------- */
  function jarHtml(had) { // had: coins already in the jar before this draw; only newer ones drop in
    const j = store.jar, total = L.jarTotal(j), n = L.coinsFor(total, j.goal), full = total >= j.goal;
    const coins = L.COINS.slice(0, n).map((c, i) => `<g transform="translate(${c.x} ${c.y}) rotate(${c.r})"><g${had != null && i >= had ? ` class="drop" style="animation-delay:${Math.min(i - had, 12) * 40}ms"` : ""}><ellipse class="coin" rx="7.6" ry="5.6"/><ellipse class="coin2" rx="4.6" ry="3"/></g></g>`).join("");
    const opts = L.JAR_STEPS.concat(L.JAR_STEPS.includes(j.goal) ? [] : [j.goal]).map((g) => `<option value="${g}"${g === j.goal ? " selected" : ""}>${L.inr(g)}</option>`).join("");
    const rows = j.adds.slice().sort((a, b) => b.date.localeCompare(a.date)).map((a) => `<li><span><b>${L.inr(a.amt)}</b> ${esc(a.note)}<br><span class="small muted">${a.date}</span></span><button type="button" data-act="deljar" data-id="${esc(a.id)}">Remove</button></li>`).join("");
    return `<div class="jar" id="jar"><svg viewBox="0 0 120 142" role="img" aria-label="${L.inr(total)} of ${L.inr(j.goal)}"><path class="glassware" d="M30 20H90V27C100 31 105 38 105 48V122C105 132 99 137 90 137H30C21 137 15 132 15 122V48C15 38 20 31 30 27Z"/>${coins}<path class="shine" d="M24 50V112"/><rect class="lid" x="27" y="8" width="66" height="13" rx="4"/></svg>
      <div><h3>Money jar</h3><p class="jtotal"><b>${L.inr(total)}</b> of ${L.inr(j.goal)}</p>
      ${full ? `<p class="small">Jar full. <button type="button" class="btn" data-act="nextjar">Start a ${L.inr(L.nextGoal(total))} jar</button></p>` : `<p class="small muted">Money you earned online, before you spend it. ${total ? "" : "The first rupee puts in the first coin."}</p>`}</div>
      <form class="form" id="jarform"><label>Rupees earned<input type="text" name="amt" inputmode="numeric" pattern="[0-9]{1,8}" title="Whole rupees, digits only" placeholder="199" required autocomplete="off"></label><label>From<input type="text" name="note" placeholder="Prompt pack" maxlength="60"></label>
        <div class="wide btn-row"><button class="btn primary" type="submit">Add to the jar</button></div></form>
      <details class="more"><summary>Jar size and what went in</summary><label class="small muted">Jar size<select id="jargoal">${opts}</select></label><ul class="entries">${rows}</ul></details></div>`;
  }

  /* ---------- Today and any other day ---------- */
  function heroHtml(d, isHome) {
    const now = clock(), s = stats, pd = s.perDay[d.date];
    const pills = [];
    if (isHome) {
      pills.push(`<span class="pill">🔥 ${s.streak} day streak</span>`);
      pills.push(`<span class="pill">⛰️ ${fmt(s.alt)} m <span class="muted">of ${fmt(P.summitMetres)}</span></span>`);
    }
    pills.push(`<span class="pill">${pd.done} of ${pd.total} done</span>`);
    if (isHome) pills.push(`<button class="pill" data-act="scene" title="Change the scene">Scene: ${esc(store.scene)}</button>`);
    else pills.push(`<a class="pill" href="#/">Back to today</a>`);

    let top, h1, sub;
    if (isHome) {
      const real = qs.get("date") ? S.parse(now.date) : Date.now() - new Date().getTimezoneOffset() * 60000;
      const rd = new Date(real);
      top = `${WD[rd.getUTCDay()]} ${rd.getUTCDate()} ${S.MONTHS[rd.getUTCMonth()]}, ${now.time}`;
      h1 = `Good ${now.hour < 5 ? "night" : now.hour < 12 ? "morning" : now.hour < 17 ? "afternoon" : "evening"},<br>${esc(store.name || "climber")}`;
      if (now.before) sub = `The climb starts on Friday 1 January, <b>${now.before} day${now.before > 1 ? "s" : ""} from now</b>. Day 1 is below if you want to read ahead.`;
      else {
        const gap = Math.round((s.done - s.dueBefore) * s.perTick);
        sub = `<b>Day ${d.n} of ${Y.total}</b>, ${d.camp.name}. You are at ${fmt(s.alt)} m` +
          (!s.dueBefore ? "." : gap >= 0 ? `, ${fmt(gap)} m ahead of the pace line.` : `. The pace line is ${fmt(-gap)} m higher. Nothing is owed; just do today.`);
      }
    } else {
      top = `Day ${d.n} of ${Y.total}, ${d.camp.name}`;
      h1 = `${d.dayName}<br>${d.dom} ${d.monthName}`;
      sub = `${d.moon.name}. ${d.season.glyph} ${d.season.sign} season.`;
    }
    return `<p class="date">${top}</p><h1>${h1}</h1><p class="sub">${sub}</p><div class="pills">${pills.join("")}</div>`;
  }
  function renderDay(key) {
    const now = clock();
    const d = Y.byDate[key] || Y.byDate[now.key];
    const isHome = !key;
    const focusName = P.TRACKS[d.focus].name;
    const notes = [];
    if (d.paused) notes.push(`<p class="note warn"><b>${esc(d.paused.label || "Light day")}.</b> The plan is paused today and picks up where it stopped. Nothing is lost.</p>`);
    d.marks.filter((m) => m !== d.paused).forEach((m) => notes.push(`<p class="note"><b>${esc(m.label)}</b> is on your college calendar today.</p>`));
    if (isHome && stats.thinYesterday && !d.paused) notes.push(`<p class="note"><b>Yesterday was a thin day.</b> Nothing carries over and nothing is owed. One miss does not break your streak. Start with the first box.</p>`);
    if (d.sky) notes.push(`<p class="note">${esc(d.sky)}</p>`);
    if (d.seasonStart) notes.push(`<p class="note"><b>${d.season.glyph} ${d.season.sign} season${d.n === 1 ? "" : " begins"}.</b> ${esc(d.season.note)} <span class="small">A theme for fun, not a forecast.</span></p>`);
    const ownLight = store.cal.find((e) => e.id === "light:" + d.date);
    const prev = Y.days[d.n - 2], next = Y.days[d.n];
    view.innerHTML = `
<section class="hero" id="hero">${heroHtml(d, isHome)}</section>
<section class="sheet glass">
  <div class="sheet-head"><h2>${isHome && !now.before ? "Today's climb" : "Day " + d.n}</h2><span class="count" id="count"></span></div>
  ${captureHtml()}
  <div class="focus"><span class="glyph">${d.glyph}</span><span class="what">${d.planet} day: ${d.paused ? "college comes first" : focusName.toLowerCase()}</span><span class="why">${esc(d.why)}</span></div>
  ${notes.join("")}
  ${resetNote(d)}
  <div class="cards">${d.tasks.map((t) => card(t, d.date, moveNote(t, d))).join("")}</div>
  ${alsoHtml(d)}
  <div class="btn-row">
    ${ownLight ? `<button class="btn" data-act="light" data-date="${d.date}">Make this a normal day again</button>`
      : d.paused ? "" : `<button class="btn" data-act="light" data-date="${d.date}">Make this a light day</button>`}
  </div>
  ${d.paused ? "" : `<p class="small muted" style="margin:10px 4px 0">Tired, ill or busy? A light day keeps only gym, a short speaking rep and the evening review. Everything else slides to the next normal day, with no penalty.</p>`}
  ${D.sideHtml(d)}
  <section class="extras"><h3>Quick log</h3><p class="small muted">Tap to add. Optional, and separate from your ticks.</p>
    <div class="logs">${Object.keys(L.LOGS).map((k) => logHtml(d.date, k)).join("")}</div></section>
  ${isHome ? focusHtml() : (store.focus[d.date] || []).length ? `<p class="note"><b>${L.hm(store.focus[d.date].reduce((a, b) => a + b, 0))} of focus</b> on this day.</p>` : ""}
  <div class="daynav">
    <a href="${prev ? "#/day/" + prev.date : "#"}" aria-disabled="${!prev}">${prev ? "‹ " + dateLabel(prev) : ""}</a>
    <a href="${next ? "#/day/" + next.date : "#"}" aria-disabled="${!next}">${next ? dateLabel(next) + " ›" : ""}</a>
  </div>
</section>`;
    view.dataset.day = d.date; view.dataset.home = isHome ? "1" : "";
    liveDay(); stepFocus();
  }
  function liveDay() {
    const d = Y.byDate[view.dataset.day];
    if (!d || !$("#hero")) return;
    $("#hero").innerHTML = heroHtml(d, !!view.dataset.home);
    const pd = stats.perDay[d.date];
    $("#count").textContent = pd.done === pd.total ? "All done. That is the day." : `each tick lifts you about ${Math.round(stats.perTick)} m`;
  }

  /* ---------- Plan ---------- */
  function renderPlan() {
    const now = clock();
    const camps = P.CAMPS.map((c) => {
      const here = !now.before && now.key >= c.from && now.key <= c.to;
      const done = c.milestones.filter((_, i) => store.ms[c.id + ":" + i]).length;
      const f = Y.byDate[c.from], t = Y.byDate[c.to];
      return `<details class="camp"${here || (now.before && c.id === "base") ? " open" : ""}${here ? " data-now" : ""}>
  <summary><span class="name">${c.name}: ${c.theme.toLowerCase()}</span><span class="when">${f.dom} ${f.monthName} to ${t.dom} ${t.monthName}</span><span class="count">${done} of ${c.milestones.length}</span></summary>
  <div class="inner"><p class="muted">${esc(c.about)}</p><ul class="ms" style="margin-top:10px">${c.milestones.map(([g, text], i) =>
    `<li class="g-${g}"><label><input type="checkbox" data-ms="${c.id}:${i}"${store.ms[c.id + ":" + i] ? " checked" : ""}><span><span class="g">${P.GOALS.find((x) => x.id === g).name}</span><span class="txt">${esc(text)}</span></span></label></li>`).join("")}</ul></div>
</details>`;
    }).join("");
    const rhythm = [1, 2, 3, 4, 5, 6, 0].map((i) => {
      const r = P.RHYTHM[i];
      const focus = P.TRACKS[r.focus].name + (r.alt ? " and " + P.TRACKS[r.alt].name.toLowerCase() + ", alternating" : "");
      return `<li><span class="glyph">${r.glyph}</span><span class="what">${r.day}, ${r.planet}: ${focus}</span><span class="why">${esc(r.why)}</span></li>`;
    }).join("");
    view.innerHTML = `<div class="page">
<header><h1>The plan</h1><p class="lede">Six camps from base to summit. Every day has the same shape: a morning intention, gym, a speaking rep, a people rep, three work blocks and an evening review. Only the content changes.</p></header>
<section class="glass block"><h2>Camps and milestones</h2><p class="muted">Tick a milestone when it is true. These are the checks that the daily boxes are adding up to something.</p><div style="margin-top:12px">${camps}</div></section>
<section class="glass block"><h2>The week</h2><p class="muted">One planet and one focus track per weekday. DSA runs Monday to Friday, money work runs every day, Saturday is career work and events, Sunday is review.</p><ul class="rhythm" style="margin-top:12px">${rhythm}</ul></section>
<section class="glass block talk"><h2>Straight talk</h2>${P.HONEST.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join("")}</section>
</div>`;
  }

  /* ---------- Tracks ---------- */
  function renderTracks() {
    const syll = (k) => P.SYLLABUS[k] ? `<details class="more"><summary>${P.TRACKS[k].name}: what is in it</summary><ul class="syll">${P.SYLLABUS[k].map((m) =>
      `<li><span><span class="topic">${esc(m.topic)}</span>${esc(m.what)}</span><span class="n">${m.n} session${m.n > 1 ? "s" : ""}</span></li>`).join("")}</ul></details>` : "";
    const goals = P.GOALS.map((g) => {
      const gs = goalStats(g.id);
      const tracks = Object.keys(P.TRACKS).filter((k) => P.TRACKS[k].goals.includes(g.id) && stats.byTrack[k]);
      let extra = "";
      if (g.id === "money") extra = jarHtml() + `<details class="more"><summary>Your 20 income ideas, in the order this plan takes them</summary><ol class="ladder">${P.LADDER.map((l, i) =>
        `<li class="${l.study ? "study" : ""}"><span class="rank">${i + 1}</span><span><b>${esc(l.idea)}</b> <span class="when">${esc(l.when)}</span></span><span class="how">${esc(l.how)}</span></li>`).join("")}</ol></details>`;
      if (g.id === "backup") extra = `<label class="switch"><input type="checkbox" id="backupOn"${store.backupOn ? " checked" : ""}> Backup path is ${store.backupOn ? "on" : "off"}</label>
        <p class="small muted" style="margin-top:6px">Off: one small task on the first Sunday of each month until the 5 September gate. On: sixteen weekly tasks from 12 September covering the GRE, an English test, the statement of purpose and applications.</p>`;
      if (g.id === "social") { const ps = peopleStats(); extra = `<p class="small" style="margin-top:12px"><b>${ps.met}</b> ${ps.met === 1 ? "person" : "people"} logged, <b>${ps.fu}</b> followed up, <b>${ps.due}</b> waiting. <a href="#/people">Open the People page</a></p>`; }
      return `<section class="glass block goal g-${g.id}" id="goal-${g.id}">
  <div class="goal-head"><h2><span class="dot"></span>${esc(g.name)}</h2><span class="pct">${gs.done} of ${gs.total}, ${gs.pct}%</span></div>
  <p>${esc(g.blurb)}</p><div class="bar"><i style="width:${gs.pct}%"></i></div>
  <ul class="sub">${tracks.map((k) => { const b = stats.byTrack[k]; return `<li><span>${P.TRACKS[k].name}${P.TRACKS[k].spike ? '<span class="spike">deep</span>' : ""}</span><span class="n">${b.done} of ${b.total}</span><div class="bar"><i style="width:${(b.done / b.total) * 100}%"></i></div></li>`; }).join("")}</ul>
  ${extra}${tracks.map(syll).join("")}
</section>`;
    }).join("");
    view.innerHTML = `<div class="page"><header><h1>Tracks</h1><p class="lede">The nine goals and where each one stands. Every goal is its own mountain, and each box you tick moves you up it.</p></header>
<section class="glass block"><h2>Your range</h2><div class="peaks">${P.GOALS.map((g, i) => {
      const gs = goalStats(g.id), f = gs.total ? gs.done / gs.total : 0, k = L.PEAKS[i % L.PEAKS.length], c = L.peakAt(k, f);
      return `<button type="button" class="peak g-${g.id}" data-act="goto" data-id="goal-${g.id}"><svg viewBox="0 0 100 88" aria-hidden="true"><path class="p-rock" d="${k.d}"/><path class="p-snow" d="${k.snow}"/><path class="p-way" d="M${k.foot} ${k.top}"/><path class="p-done" d="M${k.foot} ${c.x} ${c.y}"/><circle class="p-dot" cx="${c.x}" cy="${c.y}" r="5"/></svg><b>${esc(g.name)}</b><span>${fmt(gs.done)} of ${fmt(gs.total)}</span></button>`;
    }).join("")}</div></section>${goals}</div>`;
  }

  /* ---------- Year ---------- */
  function forestHtml() {
    const all = Object.keys(store.focus).sort().flatMap((k) => store.focus[k]), tot = L.focusTotals(store.focus);
    if (!all.length) return `<p class="muted">Empty for now. Finish a focus session on the Today page and the first tree goes in here.</p>`;
    const show = all.slice(-160), cols = 16, rows = Math.ceil(show.length / cols); // shortcut: draws the newest 160 trees, page by month if the forest outgrows that
    const trees = show.map((m, i) => {
      const row = Math.floor(i / cols), s = 0.5 + Math.min(m, 50) / 100;
      return `<use href="#ftree" transform="translate(${22 + (i % cols) * 36 + (row % 2) * 16} ${72 + row * 34}) scale(${s})"/>`;
    }).join("");
    return `<p class="muted">${tot.trees} tree${tot.trees > 1 ? "s" : ""} from ${L.hm(tot.min)} of focus.${all.length > show.length ? " Showing the newest 160." : ""} Longer sessions grow taller trees.</p>
      <svg class="forest" viewBox="0 0 616 ${82 + (rows - 1) * 34}" role="img" aria-label="${tot.trees} trees"><defs><g id="ftree">${L.TREE}</g></defs>${trees}</svg>`;
  }
  function renderYear() {
    const now = clock();
    const months = S.MONTHS.map((name, m) => {
      const days = Y.days.filter((d) => d.month === m);
      const lead = (days[0].dow + 6) % 7; // Monday first
      const cells = days.map((d) => {
        const p = stats.perDay[d.date], f = p.done / p.total;
        const cls = ["cell", d.paused ? "paused" : "", d.marks.length && !d.paused ? "marked" : "", f === 1 ? "full" : "", !now.before && d.date === now.key ? "today" : ""].join(" ");
        return `<a class="${cls}" href="#/day/${d.date}" style="${f ? `background-color:rgba(47,143,107,${(0.2 + f * 0.8).toFixed(2)})` : ""}" aria-label="${dateLabel(d)}, ${p.done} of ${p.total} done">${d.dom}</a>`;
      }).join("");
      return `<div class="month"><h3>${name}</h3><div class="grid7">${["M", "T", "W", "T", "F", "S", "S"].map((w) => `<span class="wd">${w}</span>`).join("")}${"<span></span>".repeat(lead)}${cells}</div></div>`;
    }).join("");
    const entries = store.cal.slice().sort((a, b) => a.from.localeCompare(b.from)).map((e) =>
      `<li><span><b>${esc(e.label)}</b><br><span class="small muted">${esc(e.from === e.to ? e.from : e.from + " to " + e.to)}, ${CAL_TYPES[e.type].toLowerCase()}</span></span><button data-act="del" data-id="${esc(e.id)}">Remove</button></li>`).join("");
    view.innerHTML = `<div class="page">
<header><h1>The year</h1><p class="lede">${stats.daysFull} of ${Y.total} days fully ticked. Tap any day to open its page.</p></header>
<section class="glass block"><div class="months">${months}</div>
  <div class="key"><span><i style="background:rgba(47,143,107,.45)"></i>partly done</span><span><i style="background:rgb(47,143,107)"></i>all done</span><span><i class="cell paused"></i>exam or light day</span><span><i style="box-shadow:inset 0 -3px 0 var(--flame)"></i>calendar note</span></div></section>
<section class="glass block"><h2>What lands when</h2><p class="muted">Camps, plan projects, targets, challenges, dreams and calendar dates, gathered from the rest of the planner.</p>${D.monthsBoard()}</section>
<section class="glass block"><h2>The year in pixels</h2>
  <p class="muted" id="pxread" role="status">${Object.keys(store.moods).length ? "One colour a day, from the evening review. Tap a pixel to read it." : "One colour a day. Pick how the day went in the evening review and it lands here."}</p>
  <div class="pixels">${S.MONTHS.map((name, m) => `<span class="mo">${name.slice(0, 3)}</span>${Array.from({ length: 31 }, (_, i) => {
      const d = Y.byDate[`${P.year}-${String(m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`], v = d && store.moods[d.date];
      return d ? `<i class="${v ? "m" + v : ""}" data-px="${d.date}"></i>` : "<u></u>";
    }).join("")}`).join("")}</div>
  <div class="key">${L.MOODS.map((name, i) => i ? `<span><i class="m${i}"></i>${name} ${Object.values(store.moods).filter((v) => v === i).length}</span>` : "").join("")}</div></section>
<section class="glass block"><h2>Your forest</h2>${forestHtml()}</section>
<section class="glass block"><h2>College calendar</h2>
  <p class="muted">${store.cal.length ? "Exam and light days pause the plan; the work slides to the next normal day instead of piling up." : "Nothing added yet. Your college academic calendar is expected around 7 to 10 January. When it lands, add exam weeks here and the plan slides around them. Term dates and holidays show as notes on their days."}</p>
  <ul class="entries" style="margin-top:8px">${entries}</ul>
  <form class="form" id="calform">
    <label class="wide">What is it?<input type="text" name="label" placeholder="Cycle test 1" required maxlength="60"></label>
    <label class="wide">Kind<select name="type">${Object.entries(CAL_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
    <label>From<input type="date" name="from" min="${P.year}-01-01" max="${P.year}-12-31" required></label>
    <label>To<input type="date" name="to" min="${P.year}-01-01" max="${P.year}-12-31" required></label>
    <div class="wide btn-row"><button class="btn primary" type="submit">Add to calendar</button></div>
  </form></section>
<section class="glass block"><h2>Your data</h2>
  <p class="muted">Everything you tick, write and log is saved in this browser on this device only. Your phone and laptop do not share them yet. Save a backup file now and then, and load it on the other device to move progress across.</p>
  <label class="small muted" style="display:block;margin-top:12px;font-weight:600">Your name on the mountain<input type="text" id="name" value="${esc(store.name)}" maxlength="30" autocapitalize="words"></label>
  <div class="btn-row"><button class="btn" data-act="export">Save a backup file</button><label class="btn">Load a backup file<input type="file" id="import" accept="application/json" hidden></label></div></section>
</div>`;
  }

  /* ---------- People: who you met and whether you followed up ---------- */
  const KINDS = { friend: "Friend", group: "Club or event", career: "Senior or career contact" };
  function peopleStats() {
    const fu = store.people.filter((x) => x.fu).length;
    return { met: store.people.length, fu, due: store.people.length - fu };
  }
  function renderPeople() {
    const ps = peopleStats(), today = clock().date;
    const rows = store.people.slice().sort((a, b) => (a.fu - b.fu) || b.date.localeCompare(a.date)).map((x) => `<li${x.fu ? ' class="done"' : ""}>
  <span><b>${esc(x.name)}</b> <span class="kind">${KINDS[x.kind] || KINDS.friend}</span><br>
    <span class="small muted">${esc(x.where || "Somewhere")}, ${esc(x.date)}${x.note ? ". " + esc(x.note) : ""}</span></span>
  <span class="acts"><label><input type="checkbox" data-fu="${esc(x.id)}"${x.fu ? " checked" : ""}> Followed up</label><button data-act="delperson" data-id="${esc(x.id)}">Remove</button></span></li>`).join("");
    view.innerHTML = `<div class="page">
<header><h1>People</h1><p class="lede">Everyone you meet this year, and whether you followed up. It counts your actions, not their replies.</p></header>
<section class="glass block g-social"><h2>Add someone</h2>
  <p class="muted">A first name is enough. Add them the same day, while you still remember what they said.</p>
  <form class="form" id="personform">
    <label class="wide">Name<input type="text" name="name" placeholder="Arjun" required maxlength="40" autocapitalize="words"></label>
    <label>Where you met<input type="text" name="where" placeholder="GDG meetup" maxlength="60"></label>
    <label>When<input type="date" name="date" value="${esc(today)}" required></label>
    <label class="wide">Who are they to you?<select name="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
    <label class="wide">One thing they said<input type="text" name="note" placeholder="Building a robotics project, wants testers" maxlength="140"></label>
    <div class="wide btn-row"><button class="btn primary" type="submit">Add person</button></div>
  </form></section>
<section class="glass block"><h2>Your people</h2>
  <p class="muted">${ps.met ? `${ps.met} logged, ${ps.fu} followed up, ${ps.due} waiting for a message from you.` : "Nobody here yet. The first people rep that asks for a name will send you here."}</p>
  <ul class="entries people" style="margin-top:8px">${rows}</ul>
  <p class="small muted" style="margin-top:12px">A follow-up is any small message: what you enjoyed, a link, a question about what they told you. Senior and career contacts are the people to ask about internships and referrals later. This list is saved only in this browser and in your backup file.</p></section>
</div>`;
  }

  /* ---------- Library ---------- */
  function renderLibrary() {
    const groups = P.LIB_ORDER.map((tr) => {
      const items = Object.values(P.LIB).filter((r) => r.tr === tr);
      return `<section class="glass block g-${goalOf(tr)}"><h2 style="display:flex;align-items:center"><span class="dot"></span>${P.TRACKS[tr].lib || P.TRACKS[tr].name}</h2><ul class="lib" style="margin-top:8px">${items.map((r) =>
        `<li><span class="t">${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.t)}</a>` : esc(r.t)}</span><span class="by">${esc(r.by)}</span><span class="kind">${r.k}</span>${r.note ? `<span class="lnote">${esc(r.note)}</span>` : ""}</li>`).join("")}</ul></section>`;
    }).join("");
    view.innerHTML = `<div class="page"><header><h1>Library</h1><p class="lede">${Object.keys(P.LIB).length} books, courses, channels and sites the plan draws on. Book titles and authors were checked against Open Library on 30 December 2026, and links were opened the same day. A few sites block automated checks, so open those once yourself. Borrow before you buy.</p></header>${groups}</div>`;
  }

  /* ---------- The desk pages and the sidebar ---------- */
  const D = window.Pages({ P, S, L, K, $, view, esc, fmt, some, clock, save, isoLabel, store: () => store, Y: () => Y });
  D.pages.reset = { title: "Reset", lede: "Look back at the week, clear your head, start light. Skip it and nothing is owed.", body: resetHtml };
  const NAV = [
    ["Every day", [["day", "Today", "M3 19 9.5 7l4 7 2-3L21 19Z"], ["week", "Week", "M4 6h16v14H4ZM4 10.5h16M8 3.5v4M16 3.5v4"], ["habits", "Habits", "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 17l2.5 2.5L20.5 15"], ["routines", "Routines", "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"]]],
    ["Getting it done", [["projects", "Projects", "M3 6h6l2 2.5h10V19H3Z"], ["notes", "Notes", "M6 3h9l4 4v14H6ZM9.5 11h6M9.5 15h6"], ["reset", "Reset", "M5 4.5v5h5M5.6 9.5A7.5 7.5 0 1 1 4.5 13"]]],
    ["The climb", [["plan", "Plan", "M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5ZM9 4v13.5M15 6.5V20"], ["tracks", "Tracks", "M5 20v-9M12 20V4M19 20v-6"], ["targets", "Targets", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"], ["challenges", "Challenges", "M6 21V4h12l-2.5 4L18 12H6"], ["year", "Year", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5.5l3.5 2"]]],
    ["Your life", [["wheel", "Life wheel", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18M3 12h18"], ["dreams", "Dreams", "m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6L3.4 9.8l6-.8Z"], ["people", "People", "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.2 3.2 0 0 1 0 6.2M18 14.5c1.9.9 3 2.9 3 5.5"], ["library", "Library", "M4 4h4v16H4ZM8 4h4v16H8ZM13.5 5.2l3.8-1 3.9 14.8-3.8 1Z"]]],
  ];
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const navLink = ([tab, name, d]) => `<a href="#/${tab === "day" ? "" : tab}" data-tab="${tab}" title="${name}">${icon(d)}<span>${name}</span></a>`;
  $("#menu").innerHTML = `<div class="brand"><b>2027</b><span>the climb</span><button type="button" class="slimmer" data-menu="slim" aria-label="Shrink or widen the sidebar">${icon("M14.5 6l-6 6 6 6")}</button></div>${NAV.map(([g, items]) => `<p>${g}</p>${items.map(navLink).join("")}`).join("")}`;
  $("#tabbar").innerHTML = [NAV[0][1][0], NAV[0][1][1], NAV[0][1][2], NAV[2][1][0]].map(navLink).join("") + `<button type="button" data-menu="open" aria-expanded="false" aria-controls="menu">${icon("M4 7h16M4 12h16M4 17h16")}<span>Menu</span></button>`;
  function openMenu(on) { // phones only: the same sidebar slides in over the page
    if (on === document.body.classList.contains("menu-open")) return;
    document.body.classList.toggle("menu-open", on); view.inert = on;
    const b = $('[data-menu="open"]'); b.setAttribute("aria-expanded", on);
    if (on) $("#menu a").focus({ preventScroll: true }); else b.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const m = e.target.closest("[data-menu]");
    if (m && m.dataset.menu === "slim") { store.slim = !store.slim; save(); document.body.classList.toggle("slim", store.slim); }
    else if (m) openMenu(m.dataset.menu === "open" && !document.body.classList.contains("menu-open"));
    else if (e.target.closest("#menu a, #tabbar a")) openMenu(false);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });

  /* ---------- Router ---------- */
  function render(animate) {
    compute(); touched = new Set();
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const desk = Object.keys(D.pages).includes(parts[0]);
    const tab = desk || ["year", "people", "plan", "tracks", "library"].includes(parts[0]) ? parts[0] : "day";
    document.querySelectorAll("[data-tab]").forEach((a) => {
      if (a.dataset.tab === tab && (tab !== "day" || parts[0] !== "day")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (desk) D.show(tab, parts[1]);
    else if (tab === "year") renderYear();
    else if (tab === "people") renderPeople();
    else if (tab === "plan") renderPlan();
    else if (tab === "tracks") renderTracks();
    else if (tab === "library") renderLibrary();
    else renderDay(parts[0] === "day" && isDate(parts[1]) && Y.byDate[parts[1]] ? parts[1] : null);
    if (tab !== "day") $(".page > header").insertAdjacentHTML("afterend", captureHtml());
    updateScene(animate);
  }
  const refresh = () => { rebuild(); render(false); };

  /* ---------- Events ---------- */
  view.addEventListener("change", (e) => {
    const t = e.target;
    if (D.change(t)) return;
    if (t.dataset.tick) {
      if (t.checked) store.ticks[t.dataset.tick] = 1; else delete store.ticks[t.dataset.tick];
      save(); compute(); liveDay(); updateScene(true);
      if ($("#resetnote")) $("#resetnote").outerHTML = resetNote(Y.byDate[view.dataset.day]);
      if ($("#wk")) D.redraw(`[data-tick="${t.dataset.tick}"]`);
    } else if (t.dataset.th) {
      const x = store.thoughts.find((q) => q.id === t.dataset.th);
      if (x) { x.done = t.checked; touched.add(x.id); if (x.step) D.setStep(x.step, x.done, x); save(); if ($("#wk")) D.redraw(`[data-th="${x.id}"]`); }
    } else if (t.dataset.pick) {
      decide(t.dataset.pick, t.dataset.id, t.value); save(); drawSort(`select[data-id="${t.dataset.id}"]`);
    } else if (t.dataset.ms) {
      if (t.checked) store.ms[t.dataset.ms] = 1; else delete store.ms[t.dataset.ms];
      save(); renderPlan();
    } else if (t.dataset.fu) {
      const x = store.people.find((q) => q.id === t.dataset.fu);
      if (x) { x.fu = t.checked; save(); renderPeople(); }
    } else if (t.id === "jargoal") {
      store.jar.goal = Number(t.value); save(); $("#jar").outerHTML = jarHtml();
    } else if (t.id === "backupOn") {
      store.backupOn = t.checked; save(); refresh();
    } else if (t.id === "import" && t.files[0]) {
      t.files[0].text().then((txt) => {
        const data = JSON.parse(txt);
        if (!data || typeof data.ticks !== "object") throw new Error("not a backup");
        if (!confirm("Replace everything saved on this device with this backup?")) return;
        store = tidy(data);
        save(); refresh();
      }).catch(() => alert("That file is not a backup from this site."));
    }
  });
  view.addEventListener("input", (e) => {
    const t = e.target;
    if (D.input(t)) return;
    if (t.dataset.line) {
      const id = t.dataset.line, on = !!t.value.trim();
      store.lines[id] = t.value;
      if (on) store.ticks[id] = 1; else delete store.ticks[id];
      t.closest(".card").classList.toggle("filled", on);
      save(); compute(); liveDay(); updateScene(true);
    } else if (t.id === "name") { store.name = t.value; save(); updateScene(false); }
  });
  view.addEventListener("click", (e) => {
    const px = e.target.dataset.px;
    if (px) $("#pxread").innerHTML = `${dateLabel(Y.byDate[px])}: <b>${store.moods[px] ? L.MOODS[store.moods[px]] : "no colour yet"}</b>. <a href="#/day/${px}">Open the day</a>`;
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (D.click(act, b)) return;
    if (act === "light") {
      const id = "light:" + b.dataset.date, had = store.cal.some((x) => x.id === id);
      store.cal = store.cal.filter((x) => x.id !== id);
      if (!had) store.cal.push({ id, label: "Light day", type: "light", from: b.dataset.date, to: b.dataset.date });
      save(); refresh();
    } else if (act === "mood") {
      const v = Number(b.dataset.v), date = b.dataset.date;
      if (store.moods[date] === v) delete store.moods[date]; else store.moods[date] = v;
      save(); $("#mood").outerHTML = moodHtml(date); $(`#mood [data-v="${v}"]`).focus({ preventScroll: true });
    } else if (act === "log") {
      const { date, k, dir } = b.dataset, day = store.logs[date] || (store.logs[date] = {}), v = L.bump(day, k, Number(dir));
      if (v) day[k] = v; else delete day[k];
      if (!Object.keys(day).length) delete store.logs[date];
      save(); liveLog(date, k);
    } else if (act === "fpick") {
      focusMin = Number(b.dataset.m); focusMsg = ""; drawFocus();
    } else if (act === "fstart") {
      focusMsg = ""; store.timer = { at: Date.now(), min: focusMin, date: clock().key }; save(); drawFocus();
    } else if (act === "fstop") {
      const t = store.timer, min = t ? Math.floor((Date.now() - t.at) / 60000) : 0;
      if (t && min >= 5) plant(t, Math.min(min, t.min)); else focusMsg = "Under five minutes, so nothing was planted. Start again when you are ready.";
      store.timer = null; save(); drawFocus();
    } else if (act === "letgo") {
      decide(b.dataset.kind, b.dataset.id, ""); save(); drawSort(`[data-act="letgo"][data-id="${b.dataset.id}"]`);
    } else if (act === "letrest") {
      openRows(resetDay()).forEach((r) => decide("task", r.t.id, "")); save(); drawSort();
    } else if (act === "goto") {
      $("#" + b.dataset.id).scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
    } else if (act === "nextjar") {
      store.jar.goal = L.nextGoal(L.jarTotal(store.jar)); save(); $("#jar").outerHTML = jarHtml();
    } else if (act === "deljar") {
      const a = store.jar.adds.find((x) => x.id === b.dataset.id);
      if (a && confirm(`Take ${L.inr(a.amt)} out of the jar?`)) { store.jar.adds = store.jar.adds.filter((x) => x !== a); save(); $("#jar").outerHTML = jarHtml(); $("#jar details").open = true; }
    } else if (act === "scene") {
      store.scene = SCENES[(SCENES.indexOf(store.scene) + 1) % SCENES.length];
      save(); updateScene(false); liveDay();
    } else if (act === "del") {
      store.cal = store.cal.filter((x) => x.id !== b.dataset.id); save(); refresh();
    } else if (act === "delperson") {
      const x = store.people.find((q) => q.id === b.dataset.id);
      if (x && confirm(`Remove ${x.name} from your People page? This cannot be undone.`)) { store.people = store.people.filter((q) => q !== x); save(); renderPeople(); }
    } else if (act === "export") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(store, null, 2)], { type: "application/json" }));
      a.download = "climb-2027-backup.json"; a.click(); URL.revokeObjectURL(a.href);
    }
  });
  view.addEventListener("submit", (e) => {
    if (e.target.dataset.add) { e.preventDefault(); D.submit(e.target); return; }
    if (e.target.id === "capture") {
      e.preventDefault();
      const text = e.target.elements.text.value.trim();
      if (!text) return;
      store.thoughts.push({ id: "t" + Date.now(), text, date: clock().date, to: "", done: false });
      save(); e.target.reset(); drawSort();
      $("#capmsg").textContent = "Kept. Sort it any time, or on Sunday.";
      return;
    }
    if (e.target.id === "personform") {
      e.preventDefault();
      const f = new FormData(e.target), name = String(f.get("name")).trim();
      if (!name) return;
      store.people.push({ id: "p" + Date.now(), name, where: String(f.get("where")).trim(), date: f.get("date"), kind: f.get("kind"), note: String(f.get("note")).trim(), fu: false });
      save(); renderPeople();
      return;
    }
    if (e.target.id === "jarform") {
      e.preventDefault();
      const f = new FormData(e.target), amt = parseInt(f.get("amt"), 10), had = L.coinsFor(L.jarTotal(store.jar), store.jar.goal);
      if (!(amt > 0)) return;
      store.jar.adds.push({ id: "j" + Date.now(), date: clock().date, amt, note: String(f.get("note")).trim() });
      save(); $("#jar").outerHTML = jarHtml(had);
      return;
    }
    if (e.target.id !== "calform") return;
    e.preventDefault();
    const f = new FormData(e.target), from = f.get("from"), to = f.get("to");
    if (to < from) return alert("The end date is before the start date.");
    store.cal.push({ id: "c" + Date.now(), label: String(f.get("label")).trim(), type: f.get("type"), from, to });
    save(); refresh();
  });
  window.addEventListener("hashchange", () => { openMenu(false); render(false); window.scrollTo(0, 0); });

  document.body.classList.toggle("slim", store.slim); rebuild(); compute(); buildScene(); render(true); stepFocus();
  // Keep the sky and clock current, and turn the Today page over at midnight unless someone is typing.
  function pulse() {
    if (document.hidden) return;
    if (view.dataset.home && $("#hero")) {
      if (view.dataset.day !== clock().key && !/^(INPUT|SELECT)$/.test(document.activeElement.tagName)) return render(false);
      liveDay();
    }
    updateScene(false);
  }
  setInterval(pulse, 60000);
  document.addEventListener("visibilitychange", pulse);
  // Clouds sit still once the page covers them: moving anything under frosted glass costs battery.
  const settle = () => sceneEl.classList.toggle("still", window.scrollY > window.innerHeight * 0.4);
  window.addEventListener("scroll", settle, { passive: true });
})();
