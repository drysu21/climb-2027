/* The 2027 Climb: rendering, routing and saving. No build step, no dependencies. */
(function () {
  "use strict";
  const P = window.PLAN, S = window.Schedule;
  const $ = (s, r) => (r || document).querySelector(s);
  const view = $("#view"), sceneEl = $("#scene");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");
  const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ICON = { am: "🌅", social: "👋", gym: "🏋️", comm: "🎙️", events: "🎟️", dsa: "🧩", careerOps: "💼", product: "🛠️", youtube: "🎬", distribution: "📣", moneyReview: "🧾",
    marketing: "🪄", consumer: "🛍️", behavior: "👥", neuro: "🧠", business: "📈", sales: "🤝", ai: "🤖", strategy: "♟️", backup: "🛂", line: "✍️", exam: "📚" };

  /* ---------- Saved state (this device only) ---------- */
  const KEY = "climb27";
  const blank = () => ({ ticks: {}, lines: {}, cal: [], ms: {}, people: [], backupOn: false, name: "", scene: "auto" });
  const CAL_TYPES = { exam: "Exam days (plan pauses)", light: "Light days (plan pauses)", term: "Term dates (label only)", holiday: "Holiday (label only)", event: "Event (label only)" };
  const SCENES = ["auto", "dawn", "day", "dusk", "night"];
  const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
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
    return o;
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
    const h = Number(qs.get("hour")), hour = qs.has("hour") && h >= 0 && h <= 23 ? Math.floor(h) : d.getHours();
    const first = P.year + "-01-01", last = P.year + "-12-31";
    return {
      date, hour, time: d.toTimeString().slice(0, 5),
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
    sceneEl.innerHTML = `
<svg class="mountain" id="mtn" viewBox="0 60 1200 600" preserveAspectRatio="xMidYMax meet">
  <defs><linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--lit1)"/><stop offset="1" style="stop-color:var(--lit2)"/></linearGradient></defs>
  <g class="s-stars">${stars}</g>
  <g id="orb"></g>
  <g class="s-cloud"><ellipse cx="392" cy="214" rx="46" ry="13"/><ellipse cx="364" cy="206" rx="24" ry="13"/><ellipse cx="412" cy="203" rx="20" ry="11"/>
    <ellipse cx="1000" cy="232" rx="54" ry="14"/><ellipse cx="972" cy="222" rx="26" ry="14"/><ellipse cx="1024" cy="220" rx="22" ry="12"/>
    <ellipse cx="96" cy="168" rx="50" ry="13"/><ellipse cx="72" cy="159" rx="24" ry="12"/></g>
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
  <g transform="translate(448 550)"><path d="M-15 0 0-21 15 0Z" fill="#ff8f7a"/><path d="M-4 0 0-8 4 0Z" fill="#7a3b4d"/></g>
  <path id="route" class="route" d="M470 546C500 530 540 536 528 506S478 478 512 456 566 452 548 420 506 396 540 372 582 366 566 336 540 306 568 286 598 272 586 240 574 202 590 174 598 150 600 132"/>
  <path id="climbed" class="climbed" d="M470 546C500 530 540 536 528 506S478 478 512 456 566 452 548 420 506 396 540 372 582 366 566 336 540 306 568 286 598 272 586 240 574 202 590 174 598 150 600 132"/>
  <g id="camps"></g>
  <g id="pace" class="pace"><circle r="9"/></g>
  <g id="climber" class="climber"><circle class="halo" r="19"/><circle class="core" r="12"/><text y="4.5"></text></g>
</svg>`;
    const mq = window.matchMedia("(min-width: 1000px)");
    const fit = () => $("#mtn").setAttribute("viewBox", mq.matches ? "-250 60 1200 600" : "300 15 600 600");
    mq.addEventListener("change", fit); fit();
  }
  let lastFrac = null;
  function updateScene(animate) {
    const now = clock();
    const scene = store.scene !== "auto" ? store.scene : now.hour >= 5 && now.hour < 10 ? "dawn" : now.hour < 16 ? "day" : now.hour < 19 ? "dusk" : "night";
    document.body.dataset.scene = scene;
    $('meta[name="theme-color"]').content = { dawn: "#b9c6f4", day: "#86b2ee", dusk: "#5e53b0", night: "#0b0f36" }[scene];
    const m = Y.byDate[now.key].moon;
    $("#orb").innerHTML = scene === "night"
      ? `<g transform="translate(820 172)"><circle r="26" fill="#fff" opacity=".12"/>${moonPath(m.f, 26)}</g>`
      : `<g transform="translate(${scene === "dusk" ? "836 238" : "820 172"})"><circle r="48" class="s-orb" opacity=".28"/><circle r="27" class="s-orb"/></g>`;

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
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) return set(to);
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
  function card(t, date) {
    const g = goalOf(t.track), tr = P.TRACKS[t.track];
    if (t.input) {
      const v = store.lines[t.id] || "";
      return `<div class="card line g-${g}${v.trim() ? " filled" : ""}"><span class="ico">${ICON[t.track]}</span><span class="tag">${tr.short}</span><span class="mark"></span>
        <span class="title">${esc(t.t)}</span>${t.hint ? `<span class="detail">${esc(t.hint)}</span>` : ""}
        <input type="text" data-line="${esc(t.id)}" value="${esc(v)}" placeholder="${esc(t.d)}" aria-label="${esc(t.t)}" enterkeyhint="done" maxlength="400">${resLine(t.res)}</div>`;
    }
    const people = t.track === "social" || t.track === "events" ? `<span class="res"><a href="#/people">Open the People page</a></span>` : "";
    return `<label class="card g-${g}${t.secondary ? " secondary" : ""}"><span class="ico">${ICON[t.track]}</span><span class="tag">${tr.short}${t.secondary ? ", secondary" : ""}</span>
      <input type="checkbox" data-tick="${esc(t.id)}"${store.ticks[t.id] ? " checked" : ""}>
      <span class="title">${esc(t.t)}</span><span class="detail">${esc(t.d)}</span>${resLine(t.res)}${people}</label>`;
  }
  const dateLabel = (d) => `${d.dayName} ${d.dom} ${d.monthName}`;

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
  <div class="focus"><span class="glyph">${d.glyph}</span><span class="what">${d.planet} day: ${d.paused ? "college comes first" : focusName.toLowerCase()}</span><span class="why">${esc(d.why)}</span></div>
  ${notes.join("")}
  <div class="cards">${d.tasks.map((t) => card(t, d.date)).join("")}</div>
  <div class="btn-row">
    ${ownLight ? `<button class="btn" data-act="light" data-date="${d.date}">Make this a normal day again</button>`
      : d.paused ? "" : `<button class="btn" data-act="light" data-date="${d.date}">Make this a light day</button>`}
  </div>
  ${d.paused ? "" : `<p class="small muted" style="margin:10px 4px 0">Tired, ill or busy? A light day keeps only gym, a short speaking rep and the evening review. Everything else slides to the next normal day, with no penalty.</p>`}
  <div class="daynav">
    <a href="${prev ? "#/day/" + prev.date : "#"}" aria-disabled="${!prev}">${prev ? "‹ " + dateLabel(prev) : ""}</a>
    <a href="${next ? "#/day/" + next.date : "#"}" aria-disabled="${!next}">${next ? dateLabel(next) + " ›" : ""}</a>
  </div>
</section>`;
    view.dataset.day = d.date; view.dataset.home = isHome ? "1" : "";
    liveDay();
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
      if (g.id === "money") extra = `<details class="more"><summary>Your 20 income ideas, in the order this plan takes them</summary><ol class="ladder">${P.LADDER.map((l, i) =>
        `<li class="${l.study ? "study" : ""}"><span class="rank">${i + 1}</span><span><b>${esc(l.idea)}</b> <span class="when">${esc(l.when)}</span></span><span class="how">${esc(l.how)}</span></li>`).join("")}</ol></details>`;
      if (g.id === "backup") extra = `<label class="switch"><input type="checkbox" id="backupOn"${store.backupOn ? " checked" : ""}> Backup path is ${store.backupOn ? "on" : "off"}</label>
        <p class="small muted" style="margin-top:6px">Off: one small task on the first Sunday of each month until the 5 September gate. On: sixteen weekly tasks from 12 September covering the GRE, an English test, the statement of purpose and applications.</p>`;
      if (g.id === "social") { const ps = peopleStats(); extra = `<p class="small" style="margin-top:12px"><b>${ps.met}</b> ${ps.met === 1 ? "person" : "people"} logged, <b>${ps.fu}</b> followed up, <b>${ps.due}</b> waiting. <a href="#/people">Open the People page</a></p>`; }
      return `<section class="glass block goal g-${g.id}">
  <div class="goal-head"><h2><span class="dot"></span>${esc(g.name)}</h2><span class="pct">${gs.done} of ${gs.total}, ${gs.pct}%</span></div>
  <p>${esc(g.blurb)}</p><div class="bar"><i style="width:${gs.pct}%"></i></div>
  <ul class="sub">${tracks.map((k) => { const b = stats.byTrack[k]; return `<li><span>${P.TRACKS[k].name}${P.TRACKS[k].spike ? '<span class="spike">deep</span>' : ""}</span><span class="n">${b.done} of ${b.total}</span><div class="bar"><i style="width:${(b.done / b.total) * 100}%"></i></div></li>`; }).join("")}</ul>
  ${extra}${tracks.map(syll).join("")}
</section>`;
    }).join("");
    view.innerHTML = `<div class="page"><header><h1>Tracks</h1><p class="lede">The nine goals and where each one stands. Bars count ticked boxes across the whole year.</p></header>${goals}</div>`;
  }

  /* ---------- Year ---------- */
  function renderYear() {
    const now = clock();
    const months = S.MONTHS.map((name, m) => {
      const days = Y.days.filter((d) => d.month === m);
      const lead = (days[0].dow + 6) % 7; // Monday first
      const cells = days.map((d) => {
        const p = stats.perDay[d.date], f = p.done / p.total;
        const cls = ["cell", d.paused ? "paused" : "", d.marks.length && !d.paused ? "marked" : "", f === 1 ? "full" : "", !now.before && d.date === now.key ? "today" : ""].join(" ");
        return `<a class="${cls}" href="#/day/${d.date}" style="${f ? `background-color:rgba(47,181,150,${(0.2 + f * 0.8).toFixed(2)})` : ""}" aria-label="${dateLabel(d)}, ${p.done} of ${p.total} done">${d.dom}</a>`;
      }).join("");
      return `<div class="month"><h3>${name}</h3><div class="grid7">${["M", "T", "W", "T", "F", "S", "S"].map((w) => `<span class="wd">${w}</span>`).join("")}${"<span></span>".repeat(lead)}${cells}</div></div>`;
    }).join("");
    const entries = store.cal.slice().sort((a, b) => a.from.localeCompare(b.from)).map((e) =>
      `<li><span><b>${esc(e.label)}</b><br><span class="small muted">${esc(e.from === e.to ? e.from : e.from + " to " + e.to)}, ${CAL_TYPES[e.type].toLowerCase()}</span></span><button data-act="del" data-id="${esc(e.id)}">Remove</button></li>`).join("");
    view.innerHTML = `<div class="page">
<header><h1>The year</h1><p class="lede">${stats.daysFull} of ${Y.total} days fully ticked. Tap any day to open its page.</p></header>
<section class="glass block"><div class="months">${months}</div>
  <div class="key"><span><i style="background:rgba(47,181,150,.45)"></i>partly done</span><span><i style="background:rgb(47,181,150)"></i>all done</span><span><i class="cell paused"></i>exam or light day</span><span><i style="box-shadow:inset 0 -3px 0 #d2478a"></i>calendar note</span></div></section>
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
  <p class="muted">Ticks are saved in this browser on this device only. Your phone and laptop do not share them yet. Save a backup file now and then, and load it on the other device to move progress across.</p>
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

  /* ---------- Router ---------- */
  function render(animate) {
    compute();
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const tab = ["year", "people", "plan", "tracks", "library"].includes(parts[0]) ? parts[0] : "day";
    document.querySelectorAll(".menu a").forEach((a) => {
      if (a.dataset.tab === tab && (tab !== "day" || parts[0] !== "day")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (tab === "year") renderYear();
    else if (tab === "people") renderPeople();
    else if (tab === "plan") renderPlan();
    else if (tab === "tracks") renderTracks();
    else if (tab === "library") renderLibrary();
    else renderDay(parts[0] === "day" && isDate(parts[1]) && Y.byDate[parts[1]] ? parts[1] : null);
    updateScene(animate);
  }
  const refresh = () => { rebuild(); render(false); };

  /* ---------- Events ---------- */
  view.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.tick) {
      if (t.checked) store.ticks[t.dataset.tick] = 1; else delete store.ticks[t.dataset.tick];
      save(); compute(); liveDay(); updateScene(true);
    } else if (t.dataset.ms) {
      if (t.checked) store.ms[t.dataset.ms] = 1; else delete store.ms[t.dataset.ms];
      save(); renderPlan();
    } else if (t.dataset.fu) {
      const x = store.people.find((q) => q.id === t.dataset.fu);
      if (x) { x.fu = t.checked; save(); renderPeople(); }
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
    if (t.dataset.line) {
      const id = t.dataset.line, on = !!t.value.trim();
      store.lines[id] = t.value;
      if (on) store.ticks[id] = 1; else delete store.ticks[id];
      t.closest(".card").classList.toggle("filled", on);
      save(); compute(); liveDay(); updateScene(true);
    } else if (t.id === "name") { store.name = t.value; save(); updateScene(false); }
  });
  view.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "light") {
      const id = "light:" + b.dataset.date, had = store.cal.some((x) => x.id === id);
      store.cal = store.cal.filter((x) => x.id !== id);
      if (!had) store.cal.push({ id, label: "Light day", type: "light", from: b.dataset.date, to: b.dataset.date });
      save(); refresh();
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
    if (e.target.id === "personform") {
      e.preventDefault();
      const f = new FormData(e.target), name = String(f.get("name")).trim();
      if (!name) return;
      store.people.push({ id: "p" + Date.now(), name, where: String(f.get("where")).trim(), date: f.get("date"), kind: f.get("kind"), note: String(f.get("note")).trim(), fu: false });
      save(); renderPeople();
      return;
    }
    if (e.target.id !== "calform") return;
    e.preventDefault();
    const f = new FormData(e.target), from = f.get("from"), to = f.get("to");
    if (to < from) return alert("The end date is before the start date.");
    store.cal.push({ id: "c" + Date.now(), label: String(f.get("label")).trim(), type: f.get("type"), from, to });
    save(); refresh();
  });
  window.addEventListener("hashchange", () => { render(false); window.scrollTo(0, 0); });

  rebuild(); compute(); buildScene(); render(true);
  setInterval(() => { if (view.dataset.home && $("#hero")) { updateScene(false); liveDay(); } }, 60000); // keep the clock and scene current
})();
