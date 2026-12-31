/* The desk pages: week, habits, routines, projects, notes, targets, challenges, dreams, life wheel.
   app.js owns saving, routing and the mountain, and passes in what these pages need as `x`. */
window.Pages = function (x) {
  "use strict";
  const { P, S, L, K, $, view, esc, fmt, some, clock, save, isoLabel } = x;
  const st = () => x.store(), Y = () => x.Y(), today = () => clock().key;
  let cur = null, arg = "", count = 0;
  const uid = () => "u" + Date.now().toString(36) + (count++).toString(36);
  const lines = (v, max) => String(v).split("\n").map((t) => t.trim()).filter(Boolean).slice(0, 30).map((t) => ({ id: uid(), text: t.slice(0, max) }));
  const short = (iso) => `${+iso.slice(8)} ${S.MONTHS[+iso.slice(5, 7) - 1]}${iso.slice(0, 4) === String(P.year) ? "" : " " + iso.slice(0, 4)}`;

  /* ---------- Shared pieces ---------- */
  const options = (map, sel) => Object.entries(map).map(([k, v]) => `<option value="${k}"${k === sel ? " selected" : ""}>${v}</option>`).join("");
  const adder = (label, kind, fields, button, open) => `<details class="more adder" data-k="add-${kind}"${open ? " open" : ""}><summary>${label}</summary><form class="form" data-add="${kind}">${fields}<div class="wide btn-row"><button class="btn primary" type="submit">${button}</button></div></form></details>`;
  const text = (name, label, ph, max, cls) => `<label class="${cls || "wide"}">${label}<input type="text" name="${name}" placeholder="${esc(ph)}" maxlength="${max}" required autocomplete="off"></label>`;
  const area = (name, label, ph) => `<label class="wide">${label}<textarea name="${name}" rows="4" placeholder="${esc(ph)}" required></textarea></label>`;
  const date = (name, label, val) => `<label>${label}<input type="date" name="${name}" value="${val}" required></label>`;
  const drop = (kind, id, name) => `<button type="button" class="textlink danger" data-act="drop" data-kind="${kind}" data-id="${esc(id)}" data-name="${esc(name)}">Delete</button>`;
  const starters = (kind, list) => list.length ? `<div class="starters"><span class="small muted">Or start with one of these:</span>${list.map(([i, name]) => `<button type="button" class="btn" data-act="starter" data-kind="${kind}" data-i="${i}">${esc(name)}</button>`).join("")}</div>` : "";
  const bar = (f) => `<div class="bar"><i style="width:${Math.round(f * 100)}%"></i></div>`;

  // Ideas drawn from this plan, offered as one tap. Nothing is added until it is tapped.
  const START = {
    habits: ["No reels before noon", "Phone out of the bedroom", "Stretch for ten minutes", "No-spend day"],
    routines: [
      { name: "Morning", every: "morning", steps: ["Make the bed", "Glass of water", "Write the morning intention", "Look at today's three work blocks"] },
      { name: "Evening", every: "evening", steps: ["Tidy the desk", "Pack the bag for tomorrow", "Evening review", "Phone on charge outside the room"] },
      { name: "Sunday tidy", every: "week", steps: ["Laundry", "Clean the room", "Clear downloads and desktop", "Sunday reset"] },
      { name: "Money check", every: "month", steps: ["Cancel subscriptions you do not use", "Update the money ledger", "Save a backup file of this planner"] },
    ],
    targets: [
      { name: "Internship applications", unit: "sent", goal: 50, by: "2027-06-30", area: "career" },
      { name: "ProofReel users", unit: "users", goal: 10, by: "2027-06-30", area: "money" },
      { name: "Template kit sales", unit: "sales", goal: 10, by: "2027-06-30", area: "money" },
    ],
    dares: [
      { name: "Seven days without scrolling before noon", len: 7, items: ["No reels or feeds before 12"] },
      { name: "Thirty days of showing up", len: 30, items: ["Post one thing", "Reply to one person"] },
      { name: "Thirty steady days", len: 30, items: ["Two litres of water", "Walk for 30 minutes", "Read ten pages", "Asleep by 11"] },
    ],
  };
  const unused = (kind) => START[kind].map((s, i) => [i, s.name || s]).filter(([, n]) => !st()[kind].some((q) => q.name === n));

  /* ---------- Week: hours ---------- */
  const H = 44; // pixels per hour
  let wday = null, hourFrom = 5;
  const own = (id) => Y().days.find((d) => d.tasks.some((t) => t.id === id));
  const isDone = (ref) => { if (!ref) return false; if (!ref.startsWith("th:")) return !!st().ticks[ref]; const t = st().thoughts.find((q) => "th:" + q.id === ref); return !!t && t.done; };
  function todo(d) { // work that waits for this day; gym, speaking and reviews live on the day page
    const s = st(), chip = (t) => ({ ref: t.id, name: t.t, g: P.TRACKS[t.track].goals[0] });
    return d.tasks.filter((t) => !K.isDate(t.id.slice(0, 10)) && !L.moveOf(s.moves, t.id, d.date)).map(chip)
      .concat(L.movedTo(Y().days, s.moves, d.date).map((r) => chip(r.t)))
      .concat(s.thoughts.filter((t) => t.to === d.date && !t.gone).map((t) => ({ ref: "th:" + t.id, name: t.text, g: "mind" })));
  }
  function place(ref, to) { // give a task or thought another day
    const s = st();
    if (ref.startsWith("th:")) { const t = s.thoughts.find((q) => "th:" + q.id === ref); if (t) t.to = to; return; }
    const d = own(ref);
    if (!d || !Y().byDate[to]) return;
    if (d.date === to) delete s.moves[ref]; else s.moves[ref] = { from: d.date, to, at: today() };
  }
  function weekBody() {
    const s = st(), mon = K.monday(K.isDate(arg) && Y().byDate[arg] ? arg : today()), days = Array.from({ length: 7 }, (_, i) => K.shift(mon, i));
    const now = clock(), here = days.indexOf(now.date), on = wday != null ? wday : here >= 0 ? here : days.findIndex((d) => Y().byDate[d]);
    const per = days.map((d) => K.lanes(K.blocksOn(s.blocks, d))), all = per.flat().map((p) => p.b);
    hourFrom = Math.min(5, ...all.map((b) => Math.floor(b.from / 60)));
    const hours = Array.from({ length: 24 - hourFrom }, (_, i) => hourFrom + i), wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const prev = K.shift(mon, -7), next = K.shift(mon, 7), cls = (i) => (i === on ? " on" : "") + (days[i] === now.date ? " now" : "");
    const link = (d, t, label) => { const k = Y().byDate[d] ? d : Y().byDate[K.shift(d, 6)] ? K.shift(d, 6) : ""; return k ? `<a class="btn" href="#/week/${k}" aria-label="${label}">${t}</a>` : `<span class="btn off">${t}</span>`; };
    return `<section class="glass block" id="wk">
      <div class="wkbar">${link(prev, "‹", "Week before")}<b>${short(days[0])} to ${short(days[6])}</b>${link(next, "›", "Week after")}<button type="button" class="btn primary" data-act="blk">Add hours</button></div>
      <div class="wkdays">${wd.map((n, i) => `<button type="button" class="btn pick" data-act="wday" data-i="${i}" aria-pressed="${i === on}">${n}<b>${+days[i].slice(8)}</b></button>`).join("")}</div>
      <div class="wkgrid"><span class="corner"></span>${wd.map((n, i) => `<div class="wh${cls(i)}">${Y().byDate[days[i]] ? `<a href="#/day/${days[i]}">${n} <b>${+days[i].slice(8)}</b></a>` : `${n} ${+days[i].slice(8)}`}</div>`).join("")}
        <span class="small muted">To do</span>${days.map((d, i) => `<div class="wt${cls(i)}" data-date="${d}">${Y().byDate[d] ? todo(Y().byDate[d]).map((c) =>
          `<div class="chip g-${c.g}" data-drag="chip" data-ref="${esc(c.ref)}" data-name="${esc(c.name)}" data-date="${d}"><input type="checkbox" ${c.ref.startsWith("th:") ? `data-th="${esc(c.ref.slice(3))}"` : `data-tick="${esc(c.ref)}"`}${isDone(c.ref) ? " checked" : ""} aria-label="Done: ${esc(c.name)}"><button type="button" data-act="blk" data-ref="${esc(c.ref)}" data-name="${esc(c.name)}" data-date="${d}" title="${esc(c.name)}">${esc(c.name)}</button></div>`).join("") : ""}</div>`).join("")}
        <div class="wa">${hours.map((h) => `<span style="height:${H}px">${K.hhmm(h * 60)}</span>`).join("")}</div>${days.map((d, i) => `<div class="wc${cls(i)}" data-date="${d}" style="height:${hours.length * H}px;background-size:100% ${H}px">${per[i].map(({ b, col, cols }) =>
          `<button type="button" class="blk${b.ref ? " one" : ""}${isDone(b.ref) ? " done" : ""}" data-act="blk" data-drag="blk" data-id="${esc(b.id)}" data-date="${d}" style="top:${((b.from / 60) - hourFrom) * H}px;height:${Math.max(20, ((b.to - b.from) / 60) * H - 2)}px;left:${(col / cols) * 100}%;width:${100 / cols}%"><b>${esc(b.title)}</b><span>${K.hhmm(b.from)} to ${K.hhmm(b.to % 1440)}</span></button>`).join("")}${d === now.date && now.min >= hourFrom * 60 ? `<i class="nowline" style="top:${(now.min / 60 - hourFrom) * H}px"></i>` : ""}</div>`).join("")}</div>
      <p class="small muted hint">${s.blocks.length ? "Tap anything to change its time." : "Start with the hours you cannot move: college, travel, gym. Tick the days and they repeat every week."}<span class="mouse"> Or drag: a task onto an hour or another day, a block to a new time.</span></p></section>`;
  }
  const weekTail = () => `<dialog id="blkdlg" aria-labelledby="blkh"><form class="form" data-add="blk"><h2 class="wide" id="blkh"></h2><input type="hidden" name="id"><input type="hidden" name="ref">
      ${text("title", "What", "College", 80)}<label>From<input type="time" name="from" required></label><label>To<input type="time" name="to" required></label>
      <fieldset class="wide"><legend>Repeat every</legend>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((n, i) => `<label class="tog"><input type="checkbox" name="days" value="${(i + 1) % 7}"><span>${n}</span></label>`).join("")}</fieldset>
      <label class="wide">Or just once, on<input type="date" name="date"></label><p class="wide small danger" id="blkerr" role="alert"></p>
      <div class="wide btn-row"><button class="btn primary" type="submit">Save</button><button class="btn" type="button" data-act="blkclose">Cancel</button><button class="textlink danger" type="button" data-act="blkdrop">Delete</button></div></form></dialog>`;
  function openBlock(b, isNew) {
    const f = $("#blkdlg form"), e = f.elements;
    $("#blkh").textContent = isNew ? "Add hours" : "Change hours"; $("#blkerr").textContent = "";
    e.id.value = b.id || ""; e.ref.value = b.ref || ""; e.title.value = b.title || ""; e.from.value = K.hhmm(b.from); e.to.value = K.hhmm(Math.min(b.to, 1439)); e.date.value = b.date || "";
    f.querySelectorAll('[name="days"]').forEach((c) => { c.checked = b.days.includes(+c.value); });
    $('[data-act="blkdrop"]', f).hidden = !!isNew;
    $("#blkdlg").showModal();
  }

  // Dragging is a mouse and pen shortcut. Fingers scroll, and tapping opens the same choices in a form.
  let drag = null, dragged = false;
  view.addEventListener("pointerdown", (e) => {
    dragged = false;
    const el = e.pointerType !== "touch" && !e.button && e.target.tagName !== "INPUT" && e.target.closest("[data-drag]");
    if (el) { const r = el.getBoundingClientRect(); drag = { el, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, ghost: null }; }
  });
  function target(e) {
    const c = [...document.querySelectorAll("#wk .wc")].find((q) => { const r = q.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX < r.right; });
    if (!c) return null;
    const r = c.getBoundingClientRect(), blk = drag.el.dataset.drag === "blk";
    if (e.clientY < r.top) return blk ? null : { date: c.dataset.date, min: null, el: $(`#wk .wt[data-date="${c.dataset.date}"]`) };
    return { date: c.dataset.date, el: c, min: hourFrom * 60 + Math.round(((e.clientY - (blk ? drag.dy : 0) - r.top) / H) * 4) * 15 };
  }
  const unmark = () => document.querySelectorAll("#wk .over").forEach((q) => q.classList.remove("over"));
  const endDrag = () => { if (drag && drag.ghost) { drag.ghost.remove(); drag.el.classList.remove("lifted"); } document.body.classList.remove("dragging"); unmark(); drag = null; };
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.ghost = drag.el.cloneNode(true); drag.ghost.classList.add("ghosted"); drag.ghost.style.cssText = `width:${drag.w}px;height:${drag.el.offsetHeight}px`;
      document.body.append(drag.ghost); drag.el.classList.add("lifted"); document.body.classList.add("dragging");
    }
    drag.ghost.style.transform = `translate(${e.clientX - drag.dx}px, ${e.clientY - drag.dy}px)`;
    const t = target(e); unmark(); if (t && t.el) t.el.classList.add("over");
  });
  window.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const d = drag, t = d.ghost ? target(e) : null; dragged = !!d.ghost; setTimeout(() => { dragged = false; }); // only swallows the click this drop causes
    endDrag();
    if (!t) return;
    const s = st(), data = d.el.dataset;
    if (data.drag === "blk") {
      const b = s.blocks.find((q) => q.id === data.id); if (!b) return;
      const len = b.to - b.from; b.from = Math.max(0, Math.min(1440 - len, t.min)); b.to = b.from + len;
      if (!b.days.length) { b.date = t.date; if (b.ref) place(b.ref, t.date); }
    } else {
      if (t.date !== data.date) place(data.ref, t.date);
      let b = s.blocks.find((q) => q.ref === data.ref);
      if (t.min != null) {
        if (!b) s.blocks.push(b = { id: uid(), title: data.name.slice(0, 80), days: [], ref: data.ref, from: 0, to: 60 });
        const len = b.to - b.from; b.date = t.date; b.from = Math.max(0, Math.min(1440 - len, t.min)); b.to = b.from + len;
      } else if (b) b.date = t.date;
    }
    save(); redraw();
  });
  window.addEventListener("pointercancel", endDrag);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && drag) { dragged = true; endDrag(); } });

  /* ---------- Habits ---------- */
  let hsel = "";
  function habits() { // the first five fill themselves from ticks and the quick log
    const s = st(), log = (k) => (d) => ((s.logs[d] || {})[k] || 0) >= L.LOGS[k].mark;
    return [["gym", "Gym", (d) => !!s.ticks[d + ":gym"]], ["review", "Evening review", (d) => !!s.ticks[d + ":line"]], ["water", "Eight glasses of water", log("water")], ["walk", "Walk for 30 minutes", log("walk")], ["pages", "Read 20 pages", log("pages")]]
      .map(([id, name, has]) => ({ id, name, has, auto: true })).concat(s.habits.map((h) => { const m = new Set(h.marks); return { id: h.id, name: h.name, has: (d) => m.has(d) }; }));
  }
  function habitGrid(days, near) { // `near` = the seven days a phone has room for
    const t = today(), before = clock().before;
    const cells = (h) => days.map((d) => {
      const on = h.has(d), later = d > t || before, cls = `hc${on ? " is" : ""}${near.includes(d) ? " near" : ""}${later ? " later" : ""}`, label = `${h.name}, ${short(d)}: ${on ? "done" : "not done"}`;
      return later ? `<i class="${cls}"></i>` : h.auto ? `<a class="${cls}" href="#/day/${d}" aria-label="${esc(label)}"></a>` : `<button type="button" class="${cls}" data-act="habit" data-id="${esc(h.id)}" data-date="${d}" aria-pressed="${on}" aria-label="${esc(label)}"></button>`;
    }).join("");
    return `<div class="hgrid" style="--n:${days.length}"><span></span>${days.map((d) => `<span class="hd${near.includes(d) ? " near" : ""}${d === t ? " now" : ""}">${+d.slice(8)}</span>`).join("")}<span class="ht"></span>
      ${habits().map((h) => `<span class="hn">${esc(h.name)}</span>${cells(h)}<span class="ht">${days.filter((d) => h.has(d)).length}</span>`).join("")}</div>`;
  }
  function habitsBody() {
    const t = today(), n = Y().byDate[t].n, from = Math.max(0, n - 30), days = Y().days.slice(from, from + 30).map((d) => d.date), near = Y().days.slice(Math.max(0, n - 7), Math.max(0, n - 7) + 7).map((d) => d.date);
    const all = habits(), h = all.find((q) => q.id === hsel) || all[0], first = Y().days[0].date;
    const lead = (Y().days[0].dow + 6) % 7, hit = Y().days.filter((d) => h.has(d.date)).length;
    const bars = S.MONTHS.map((name, m) => { const ds = Y().days.filter((d) => d.month === m && d.date <= t), k = ds.filter((d) => h.has(d.date)).length; return `<div${ds.length ? "" : ' class="later"'} title="${name}: ${some(k, "day")}"><i><b style="height:${ds.length ? (k / ds.length) * 100 : 0}%"></b></i><span>${name[0]}</span></div>`; }).join("");
    return `<section class="glass block"><h2>Recent days</h2><p class="muted small">Tap a day when you did it. A gap is only a gap. The first five fill themselves from your ticks and quick log.</p>${habitGrid(days, near)}
      ${adder("Add a habit", "habit", text("name", "Habit", "Stretch for ten minutes", 40), "Add habit")}${starters("habits", unused("habits"))}</section>
    <section class="glass block"><h2>One habit, all year</h2><div class="chips">${all.map((q) => `<button type="button" class="btn pick" data-act="hsel" data-id="${esc(q.id)}" aria-pressed="${q === h}">${esc(q.name)}</button>`).join("")}</div>
      <p class="rweek"><b>${hit}</b> ${hit === 1 ? "day" : "days"} in ${P.year}. ${clock().before ? "" : K.rhythm(h.has, t, first) + "."}</p>
      <div class="heat" role="img" aria-label="${esc(h.name)}: ${some(hit, "day")} this year">${"<u></u>".repeat(lead)}${Y().days.map((d) => `<i class="${h.has(d.date) ? "is" : d.date > t ? "later" : ""}"></i>`).join("")}</div>
      <div class="mbars">${bars}</div>${h.auto ? "" : `<p>${drop("habits", h.id, h.name)}</p>`}</section>`;
  }

  /* ---------- Routines ---------- */
  const stepDone = (r, s, d) => (st().rlog[K.period(r.every, d)] || []).includes(s.id);
  function routineCard(r) {
    const t = today(), done = r.steps.filter((s) => stepDone(r, s, t)).length, mon = K.monday(t);
    return `<section class="tile g-mind"><div class="thead"><h3>${esc(r.name)}</h3><span class="small muted">${done} of ${r.steps.length}</span></div><p class="small muted">${K.EVERY[r.every]}</p>${bar(r.steps.length ? done / r.steps.length : 0)}
      <ul class="checks">${r.steps.map((s) => `<li><label><input type="checkbox" data-rs="${esc(s.id)}" data-rid="${esc(r.id)}"${stepDone(r, s, t) ? " checked" : ""}><span>${esc(s.text)}</span></label></li>`).join("")}</ul>
      ${r.every === "morning" || r.every === "evening" ? `<div class="strip" aria-label="This week">${["M", "T", "W", "T", "F", "S", "S"].map((w, i) => { const d = K.shift(mon, i), k = r.steps.filter((s) => stepDone(r, s, d)).length; return `<span class="${d > t ? "later" : k && k === r.steps.length ? "is" : k ? "part" : ""}">${w}<small>${d > t ? "" : k + "/" + r.steps.length}</small></span>`; }).join("")}</div>` : ""}
      <details class="more" data-k="r-${esc(r.id)}"><summary>Change steps</summary><ul class="entries">${r.steps.map((s) => `<li><span>${esc(s.text)}</span><button type="button" data-act="delstep" data-kind="routines" data-id="${esc(r.id)}" data-s="${esc(s.id)}">Remove</button></li>`).join("")}</ul>
      <form class="inline" data-add="step" data-kind="routines" data-id="${esc(r.id)}"><input type="text" name="text" placeholder="New step" aria-label="New step" maxlength="80" required autocomplete="off"><button class="btn" type="submit">Add</button></form>${drop("routines", r.id, r.name)}</details></section>`;
  }
  const routinesBody = () => `<div class="tiles">${Object.keys(K.EVERY).flatMap((k) => st().routines.filter((r) => r.every === k)).map(routineCard).join("")}</div>
    <section class="glass block"><h2>New routine</h2>${adder("Write your own", "routine", text("name", "Name", "Exam morning", 40, "wide") + `<label class="wide">How often<select name="every">${options(K.EVERY)}</select></label>` + area("steps", "Steps, one on each line", "Fill the water bottle\nPack the calculator"), "Add routine")}${starters("routines", unused("routines"))}</section>`;

  /* ---------- Projects ---------- */
  function sprints() { // money projects already in the plan, counted from the daily ticks
    const out = [];
    Y().days.forEach((d) => d.tasks.forEach((t) => {
      if (!t.id.startsWith("product:")) return;
      const u = P.QUEUES.product[+t.id.slice(8)]; if (!u || !u.sprint) return;
      let p = out.find((q) => q.name === u.sprint); if (!p) out.push(p = { name: u.sprint, n: 0, done: 0, from: d.date, next: null });
      p.n++; p.to = d.date; if (st().ticks[t.id]) p.done++; else if (!p.next) p.next = { t: t.t, date: d.date };
    }));
    return out;
  }
  const badge = (done, n) => `<span class="badge ${n && done === n ? "ok" : done ? "mid" : ""}">${n && done === n ? "Finished" : done ? "In progress" : "Not started"}</span>`;
  function projectsBody() {
    const plan = sprints(), live = plan.filter((p) => p.done < p.n);
    const planCard = (p) => `<section class="tile g-money"><div class="thead"><h3>${esc(p.name)}</h3>${badge(p.done, p.n)}</div><p class="small muted">${short(p.from)} to ${short(p.to)}</p>${bar(p.done / p.n)}<p class="small">${p.done} of ${p.n} steps</p>${p.next ? `<p class="small"><b>Next:</b> <a href="#/day/${p.next.date}">${esc(p.next.t)}</a>, ${short(p.next.date)}</p>` : ""}</section>`;
    return `${st().projects.length ? `<div class="tiles">${st().projects.map((p) => {
      const done = p.steps.filter((s) => s.done).length, next = p.steps.find((s) => !s.done), sent = next && st().thoughts.some((t) => t.step === next.id && t.to === today() && !t.gone);
      return `<section class="tile g-${p.area}"><div class="thead"><h3>${esc(p.name)}</h3>${badge(done, p.steps.length)}</div><p class="small muted">${K.AREAS[p.area]}${p.about ? ". " + esc(p.about) : ""}</p>${bar(p.steps.length ? done / p.steps.length : 0)}
        <ul class="checks">${p.steps.map((s) => `<li><label><input type="checkbox" data-ps="${esc(s.id)}"${s.done ? " checked" : ""}><span>${esc(s.text)}</span></label></li>`).join("")}</ul>
        ${next ? `<button type="button" class="btn" data-act="steptoday" data-s="${esc(next.id)}"${sent ? " disabled" : ""}>${sent ? "Next step is on today's page" : "Put the next step on today"}</button>` : ""}
        <details class="more" data-k="p-${esc(p.id)}"><summary>Change steps</summary><ul class="entries">${p.steps.map((s) => `<li><span>${esc(s.text)}</span><button type="button" data-act="delstep" data-kind="projects" data-id="${esc(p.id)}" data-s="${esc(s.id)}">Remove</button></li>`).join("")}</ul>
        <form class="inline" data-add="step" data-kind="projects" data-id="${esc(p.id)}"><input type="text" name="text" placeholder="New step" aria-label="New step" maxlength="100" required autocomplete="off"><button class="btn" type="submit">Add</button></form>${drop("projects", p.id, p.name)}</details></section>`;
    }).join("")}</div>` : ""}
    <section class="glass block"><h2>New project</h2><p class="muted small">Anything with more than one step: a club event, a portfolio, a room to sort out.</p>${adder("Start a project", "project", text("name", "Name", "Portfolio site", 60) + `<label>Part of life<select name="area">${options(K.AREAS)}</select></label><label>Why it matters<input type="text" name="about" placeholder="Something to show recruiters" maxlength="200"></label>` + area("steps", "Steps, one on each line", "Pick three projects\nWrite one page each\nPublish"), "Add project", !st().projects.length)}</section>
    <h2 class="onsky">Already in your plan</h2><div class="tiles">${live.slice(0, 3).map(planCard).join("")}</div>${plan.length > 3 ? `<details class="glass block more" data-k="allplan"><summary>All ${plan.length} plan projects</summary><div class="tiles">${plan.filter((p) => !live.slice(0, 3).includes(p)).map(planCard).join("")}</div></details>` : ""}`;
  }
  function setStep(id, done, from) { // one step, two places: its project and the day it was sent to
    st().projects.forEach((p) => p.steps.forEach((s) => { if (s.id === id) s.done = done; }));
    st().thoughts.forEach((t) => { if (t.step === id && t !== from && !t.gone) t.done = done; });
  }

  /* ---------- Notes ---------- */
  let q = "";
  function noteList() {
    const w = q.trim().toLowerCase(), list = st().notes.filter((n) => !w || (n.title + "\n" + n.body).toLowerCase().includes(w)).sort((a, b) => b.pin - a.pin || b.at.localeCompare(a.at));
    return `<div id="nlist">${list.map((n) => `<a href="#/notes/${esc(n.id)}"${n.id === arg ? ' aria-current="true"' : ""}><b>${n.pin ? "📌 " : ""}${esc(n.title || "Untitled")}</b><span>${esc(n.body.slice(0, 90)) || "Empty"}</span></a>`).join("") || `<p class="small muted">${w ? "Nothing matches." : "No notes yet."}</p>`}</div>`;
  }
  function notesBody() {
    const n = st().notes.find((k) => k.id === arg);
    return `<section class="glass block notes${n ? " open" : ""}"><div class="nside"><div class="btn-row"><button type="button" class="btn primary" data-act="newnote">New note</button></div><input type="text" id="nq" value="${esc(q)}" placeholder="Search notes" aria-label="Search notes" autocomplete="off">${noteList()}</div>
      <div class="nmain">${n ? `<a class="btn back" href="#/notes">‹ All notes</a><input type="text" class="ntitle" data-note="title" value="${esc(n.title)}" placeholder="Title" aria-label="Title" maxlength="80"><textarea data-note="body" aria-label="Note" placeholder="Write here. It saves as you type." maxlength="20000">${esc(n.body)}</textarea>
        <div class="btn-row"><button type="button" class="btn" data-act="pin">${n.pin ? "Unpin" : "Pin to the top"}</button><span class="small muted">Changed ${short(n.at)}</span>${drop("notes", n.id, n.title || "this note")}</div>` : `<p class="muted">Pick a note, or start a new one. Lists, video ideas, things people said: anything you want to keep.</p>`}</div></section>`;
  }

  /* ---------- Targets ---------- */
  function targetsBody() {
    const t = today(), s = st(), ps = s.targets.map((g) => ({ g, p: K.progress(g, t) }));
    const wins = ps.flatMap(({ g, p }) => p.wins.map((w) => ({ date: w.date, a: `${fmt(w.at)} ${g.unit}`, b: g.name }))).concat(s.dreams.filter((d) => d.done).map((d) => ({ date: d.done, a: d.text, b: "Dream" }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    return `${ps.length ? `<div class="tiles two">${ps.map(({ g, p }) => {
      const m0 = +g.start.slice(5, 7) - 1, yr = +g.start.slice(0, 4), n = Math.max(1, Math.min(12, (+g.by.slice(0, 4) - yr) * 12 + +g.by.slice(5, 7) - m0)), keys = Array.from({ length: n }, (_, i) => new Date(Date.UTC(yr, m0 + i, 1)).toISOString().slice(0, 7)), top = Math.max(1, ...keys.map((k) => p.months[k] || 0));
      return `<section class="tile g-${g.area}"><div class="thead"><h3>${esc(g.name)}</h3><span class="badge ${{ Done: "ok", Ahead: "ok", "Catching up": "warm" }[p.word] || "mid"}">${p.word}</span></div><p class="rweek"><b>${fmt(p.total)}</b> of ${fmt(g.goal)} ${esc(g.unit)}, by ${short(g.by)}</p>
        <div class="fifths">${[0, 1, 2, 3, 4].map((i) => `<div><i style="width:${Math.max(0, Math.min(1, (p.total / g.goal) * 5 - i)) * 100}%"></i></div>`).join("")}</div>
        <div class="mbars">${keys.map((k) => { const v = p.months[k] || 0; return `<div title="${v}"${k > t.slice(0, 7) ? ' class="later"' : ""}><i><b style="height:${Math.max(0, v / top) * 100}%"></b></i><span>${S.MONTHS[+k.slice(5) - 1][0]}</span></div>`; }).join("")}</div>
        ${p.likely ? `<p class="small muted">At this pace: around ${Y().byDate[p.likely] ? short(p.likely) : "after this year"}.</p>` : ""}
        <form class="inline" data-add="amount" data-id="${esc(g.id)}"><input type="text" name="n" inputmode="numeric" pattern="[0-9]{1,8}" title="Digits only" placeholder="How many more" aria-label="How many more ${esc(g.unit)}" required autocomplete="off"><button class="btn primary" type="submit">Add</button></form>
        <p>${g.adds.length ? `<button type="button" class="textlink" data-act="unadd" data-id="${esc(g.id)}">Undo the last add</button> ` : ""}${drop("targets", g.id, g.name)}</p></section>`;
    }).join("")}</div>` : ""}
    ${wins.length ? `<section class="glass block"><h2>Recent wins</h2><ul class="entries">${wins.map((w) => `<li><span><b>${esc(w.a)}</b><br><span class="small muted">${esc(w.b)}</span></span><span class="small muted">${short(w.date)}</span></li>`).join("")}</ul></section>` : ""}
    <section class="glass block"><h2>New target</h2><p class="muted small">Something you can count, with a date. Three to five at once is plenty. Money goes in the <a href="#/tracks">money jar</a>.</p>${adder("Set a target", "target", text("name", "What are you counting towards?", "Videos published", 60) + `<label>How many<input type="text" name="goal" inputmode="numeric" pattern="[0-9]{1,8}" title="Digits only" placeholder="52" required autocomplete="off"></label>` + text("unit", "Of what", "videos", 20, " ") + date("by", "By", P.year + "-12-31") + `<label>Part of life<select name="area">${options(K.AREAS)}</select></label>`, "Add target", !ps.length)}${starters("targets", unused("targets"))}</section>`;
  }

  /* ---------- Challenges ---------- */
  const pickDay = {}; // challenge id -> the day whose boxes are showing
  function daresBody() {
    const t = today();
    return `${st().dares.length ? `<div class="tiles two">${st().dares.map((c) => {
      const a = K.dareAt(c, t), last = t < a.end ? t : a.end, d = pickDay[c.id] && pickDay[c.id] <= last ? pickDay[c.id] : last, log = c.log[d] || [];
      return `<section class="tile g-health"><div class="thead"><h3>${esc(c.name)}</h3><span class="badge ${a.state === "on" ? "mid" : a.state === "over" ? "ok" : ""}">${a.state === "soon" ? "Starts " + short(c.start) : a.state === "over" ? "Finished" : `Day ${a.n} of ${c.len}`}</span></div><p class="small muted">${some(a.full, "full day")}. Ends ${short(a.end)}.</p>
        <div class="days">${Array.from({ length: c.len }, (_, i) => { const k = K.shift(c.start, i), n = (c.log[k] || []).length, cls = n === c.items.length ? "is" : n ? "part" : ""; return k > t ? `<i class="later">${i + 1}</i>` : `<button type="button" class="${cls}" data-act="dday" data-id="${esc(c.id)}" data-date="${k}" aria-pressed="${k === d}" aria-label="Day ${i + 1}: ${n} of ${c.items.length} done">${i + 1}</button>`; }).join("")}</div>
        ${a.state === "soon" ? "" : `<p class="small"><b>${d === t ? "Today" : short(d)}</b></p><ul class="checks">${c.items.map((i) => `<li><label><input type="checkbox" data-ci="${esc(i.id)}" data-cid="${esc(c.id)}" data-date="${d}"${log.includes(i.id) ? " checked" : ""}><span>${esc(i.text)}</span></label></li>`).join("")}</ul>`}${drop("dares", c.id, c.name)}</section>`;
    }).join("")}</div>` : ""}
    <section class="glass block"><h2>New challenge</h2><p class="muted small">A small thing every day for a week or a month. Miss a day and carry on with the next one.</p>${adder("Make your own", "dare", text("name", "Name", "Ten days of early starts", 50) + date("start", "Starts", t) + `<label>How many days<input type="text" name="len" inputmode="numeric" pattern="[0-9]{1,3}" title="1 to 366" placeholder="10" required autocomplete="off"></label>` + area("items", "What you do each day, one on each line", "Up by 6:30\nNo snooze"), "Start challenge")}${starters("dares", unused("dares"))}</section>`;
  }

  /* ---------- Dreams ---------- */
  let kind = "";
  function dreamsBody() {
    const list = st().dreams.filter((d) => !kind || d.kind === kind).sort((a, b) => !!a.done - !!b.done), icon = { travel: "🧭", adventure: "🧗", learn: "🎨", experience: "✨" };
    return `<section class="glass block">${st().dreams.length ? `<div class="chips">${[["", "All"], ...Object.entries(K.DREAMS)].map(([k, v]) => `<button type="button" class="btn pick" data-act="dkind" data-id="${k}" aria-pressed="${k === kind}">${v}</button>`).join("")}</div>
      <div class="tiles dreams">${list.map((d) => `<section class="tile k-${d.kind}${d.done ? " got" : ""}"><span class="dicon" aria-hidden="true">${icon[d.kind]}</span><label><input type="checkbox" data-dream="${esc(d.id)}"${d.done ? " checked" : ""}><b>${esc(d.text)}</b></label><p class="small muted">${K.DREAMS[d.kind]}${d.done ? ", done " + short(d.done) : ""}</p>${d.done ? "" : `<button type="button" class="textlink" data-act="todream" data-id="${esc(d.id)}">Make it a project</button> `}${drop("dreams", d.id, d.text)}</section>`).join("")}</div>` : `<p class="muted">Big ones and small ones, not only for ${P.year}. Write the first one.</p>`}
      ${adder("Add a dream", "dream", text("text", "Dream", "See the northern lights", 100) + `<label class="wide">Kind<select name="kind">${options(K.DREAMS)}</select></label>`, "Add dream", !st().dreams.length)}</section>`;
  }

  /* ---------- Life wheel ---------- */
  let spoke = "money";
  function wheelBody() {
    const keys = Object.keys(K.AREAS), w = (k) => st().wheel[k] || { now: 0, matters: 0, note: "" }, step = (2 * Math.PI) / keys.length;
    const pt = (r, a) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
    const wedge = (r0, r1, a, b) => `M${pt(r0, a)}L${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`;
    const gaps = keys.filter((k) => w(k).now && w(k).now <= 2 && w(k).matters === 3), v = w(spoke), rated = keys.filter((k) => w(k).now).length;
    const pick = (field, names) => `<div class="feel" role="group" aria-label="${field === "now" ? "How is it right now?" : "How much does it matter this year?"}">${names.map((n, i) => i ? `<button type="button" class="btn pick" data-act="rate" data-f="${field}" data-v="${i}" aria-pressed="${v[field] === i}">${n}</button>` : "").join("")}</div>`;
    return `<section class="glass block wheel"><div><svg viewBox="-150 -150 300 300" aria-hidden="true">${keys.map((k, i) => { const a = i * step + 0.03, b = (i + 1) * step - 0.03, mid = (i + 0.5) * step, z = w(k); return `<g class="g-${k}${k === spoke ? " on" : ""}" data-act="spoke" data-id="${k}"><path class="w0" d="${wedge(24, 104, a, b)}"/>${z.now ? `<path class="w1" d="${wedge(24, 24 + z.now * 16, a, b)}"/>` : ""}${z.matters ? `<path class="w2" stroke-width="${z.matters * 2.2}" d="M${pt(112, a)}A112 112 0 0 1 ${pt(112, b)}"/>` : ""}<text x="${(132 * Math.sin(mid)).toFixed(1)}" y="${(-128 * Math.cos(mid) + 4).toFixed(1)}">${K.AREAS[k]}</text></g>`; }).join("")}</svg>
      <p class="small muted">Colour is how it is now. The outer line is how much it matters.</p></div>
      <div class="g-${spoke}"><div class="chips">${keys.map((k) => `<button type="button" class="btn pick" data-act="spoke" data-id="${k}" aria-pressed="${k === spoke}">${K.AREAS[k]}</button>`).join("")}</div>
      <h2>${K.AREAS[spoke]}</h2><p class="small"><b>How is it right now?</b></p>${pick("now", K.FEEL)}<p class="small"><b>How much does it matter this year?</b></p>${pick("matters", K.MATTERS)}
      <label class="small"><b>What is not working?</b><textarea data-wheel rows="3" maxlength="300" placeholder="One honest line is enough">${esc(v.note)}</textarea></label></div></section>
      <section class="glass block"><h2>What it says</h2><p class="muted">${gaps.length ? `The gap worth closing first: ${gaps.map((k) => K.AREAS[k].toLowerCase()).join(", ")}. It matters a lot and feels hard right now. Pick one small step and <a href="#/projects">make it a project</a>.` : rated < keys.length ? `${rated} of ${keys.length} rated. Go with your first answer; you can change it any month.` : "Nothing that matters a lot is feeling hard right now. Look again next month."}</p></section>`;
  }

  /* ---------- Pieces other pages use ---------- */
  function monthsBoard() { // what lands in which month, gathered from the rest of the planner
    const s = st(), by = S.MONTHS.map(() => []), put = (iso, cls, t, href) => { if (iso.slice(0, 4) === String(P.year)) by[+iso.slice(5, 7) - 1].push({ iso, cls, t, href }); };
    P.CAMPS.forEach((c) => put(c.from, "g-mind", `${c.name}: ${c.theme.toLowerCase()}`, "#/plan"));
    s.targets.forEach((t) => put(t.by, "g-" + t.area, `${t.name}: ${fmt(t.goal)}`, "#/targets"));
    s.dares.forEach((c) => put(K.dareAt(c, c.start).end, "g-health", c.name, "#/challenges"));
    s.dreams.filter((d) => d.done).forEach((d) => put(d.done, "g-mkt", d.text, "#/dreams"));
    s.cal.filter((e) => !e.id.startsWith("light:")).forEach((e) => put(e.from, "g-career", e.label, "#/day/" + e.from));
    sprints().forEach((p) => put(p.to, "g-money", p.name, "#/projects"));
    return `<div class="board">${S.MONTHS.map((m, i) => `<div${today().slice(5, 7) === String(i + 1).padStart(2, "0") ? ' class="now"' : ""}><h3>${m}</h3>${by[i].sort((a, b) => a.iso.localeCompare(b.iso)).map((c) => `<a class="${c.cls}" href="${esc(c.href)}">${esc(c.t)}</a>`).join("")}</div>`).join("")}</div>`;
  }
  function sideHtml(d) { // Today page: the desk at a glance, under the ticks
    const s = st(), t = d.date, hrs = K.blocksOn(s.blocks, t), pills = [];
    const rs = s.routines.filter((r) => r.steps.length && (r.every === "morning" || r.every === "evening"));
    rs.forEach((r) => pills.push([`#/routines`, r.name, r.steps.filter((q2) => stepDone(r, q2, t)).length, r.steps.length]));
    if (s.habits.length) pills.push(["#/habits", "Habits", s.habits.filter((h) => h.marks.includes(t)).length, s.habits.length]);
    s.dares.filter((c) => K.dareAt(c, t).state === "on").forEach((c) => pills.push(["#/challenges", c.name, (c.log[t] || []).length, c.items.length]));
    if (!hrs.length && !pills.length) return "";
    return `<section class="extras"><h3>Alongside</h3>${pills.length ? `<div class="pills">${pills.map(([h, n, a, b]) => `<a class="pill" href="${h}">${a === b ? "✓ " : ""}${esc(n)} <span class="muted">${a} of ${b}</span></a>`).join("")}</div>` : ""}
      ${hrs.length ? `<ul class="hours">${hrs.map((b) => `<li${isDone(b.ref) ? ' class="done"' : ""}><span>${K.hhmm(b.from)}</span>${esc(b.title)}</li>`).join("")}</ul><p class="small"><a href="#/week">Open the week</a></p>` : ""}</section>`;
  }
  const weekHabits = (sunday) => { const days = Array.from({ length: 7 }, (_, i) => K.shift(sunday, i - 7)).filter((d) => Y().byDate[d]); return habitGrid(days, days); };
  const weekRoutines = () => st().routines.filter((r) => r.every === "week").map(routineCard).join("");

  const pages = {
    week: { title: "Week", lede: "Your hours, with the work that waits for each day on top.", body: weekBody, tail: weekTail, wide: true },
    habits: { title: "Habits", lede: "Small things you want to see often. No streak to lose.", body: habitsBody },
    routines: { title: "Routines", lede: "Checklists that clear themselves, so you never think about what comes next.", body: routinesBody },
    projects: { title: "Projects", lede: "Bigger things, broken into steps you can finish in one sitting.", body: projectsBody },
    notes: { title: "Notes", lede: "Anything you want to keep, saved on this device.", body: notesBody },
    targets: { title: "Targets", lede: "Numbers you are climbing towards, and an honest look at the pace.", body: targetsBody },
    challenges: { title: "Challenges", lede: "One small thing, every day, for a while.", body: daresBody },
    dreams: { title: "Dreams", lede: "Things to do in this life. Tick them off when they happen.", body: dreamsBody },
    wheel: { title: "Life wheel", lede: "Eight parts of life: how each one is, and how much it matters this year.", body: wheelBody },
  };

  function show(name, a) {
    if (cur !== pages[name]) wday = null;
    cur = pages[name]; arg = a || "";
    view.innerHTML = `<div class="page${cur.wide ? " wide" : ""}"><header><h1>${cur.title}</h1><p class="lede">${cur.lede}</p></header><div id="pg">${cur.body()}</div>${cur.tail ? cur.tail() : ""}</div>`;
  }
  function redraw(focus) { // same page, new numbers: opened drawers stay open and the keyboard keeps its place
    const pg = $("#pg"); if (!pg) return;
    const open = [...pg.querySelectorAll("details[open][data-k]")].map((d) => d.dataset.k).filter((k) => !k.startsWith("add-"));
    pg.innerHTML = cur.body();
    pg.querySelectorAll("details[data-k]").forEach((d) => { if (open.includes(d.dataset.k)) d.open = true; });
    const el = focus && $(focus, pg); if (el) el.focus({ preventScroll: true });
  }
  const done = (focus) => { save(); redraw(focus); return true; };
  const find = (k, id) => st()[k].find((v) => v.id === id);

  /* ---------- Events: each returns true when it was theirs ---------- */
  function click(act, b) {
    const s = st(), v = b.dataset;
    if (dragged && v.drag) { dragged = false; return true; }
    if (act === "blk") {
      const have = v.id ? find("blocks", v.id) : v.ref && s.blocks.find((q2) => q2.ref === v.ref);
      openBlock(have || { title: v.name || "", ref: v.ref || "", date: v.date || "", days: [], from: 1080, to: 1140 }, !have); return true;
    }
    if (act === "blkclose") { $("#blkdlg").close(); return true; }
    if (act === "blkdrop") { const id = $("#blkdlg form").elements.id.value; s.blocks = s.blocks.filter((q2) => q2.id !== id); $("#blkdlg").close(); return done(); }
    if (act === "wday") { wday = +v.i; redraw(`[data-act="wday"][data-i="${v.i}"]`); return true; }
    if (act === "habit") { const h = find("habits", v.id); if (!h) return true; h.marks = h.marks.includes(v.date) ? h.marks.filter((d) => d !== v.date) : h.marks.concat(v.date).sort(); return done(`[data-act="habit"][data-id="${v.id}"][data-date="${v.date}"]`); }
    if (act === "hsel") { hsel = v.id; redraw(`[data-act="hsel"][data-id="${v.id}"]`); return true; }
    if (act === "dkind") { kind = v.id; redraw(`[data-act="dkind"][data-id="${v.id}"]`); return true; }
    if (act === "spoke") { spoke = v.id; redraw(`button[data-act="spoke"][data-id="${v.id}"]`); return true; }
    if (act === "rate") { const w = s.wheel[spoke] || (s.wheel[spoke] = { now: 0, matters: 0, note: "" }); w[v.f] = +v.v; return done(`[data-f="${v.f}"][data-v="${v.v}"]`); }
    if (act === "dday") { pickDay[v.id] = v.date; redraw(`[data-act="dday"][data-id="${v.id}"][data-date="${v.date}"]`); return true; }
    if (act === "starter") {
      const o = START[v.kind][+v.i], id = uid();
      if (v.kind === "habits") s.habits.push({ id, name: o, marks: [] });
      if (v.kind === "routines") s.routines.push({ id, name: o.name, every: o.every, steps: lines(o.steps.join("\n"), 80) });
      if (v.kind === "targets") s.targets.push(Object.assign({ id, start: today(), adds: [] }, o));
      if (v.kind === "dares") s.dares.push({ id, name: o.name, start: today(), len: o.len, items: lines(o.items.join("\n"), 60), log: {} });
      return done();
    }
    if (act === "delstep") { const o = find(v.kind, v.id); if (o) o.steps = o.steps.filter((q2) => q2.id !== v.s); return done(); }
    if (act === "steptoday") {
      const step = s.projects.flatMap((p) => p.steps).find((q2) => q2.id === v.s), t = s.thoughts.find((q2) => q2.step === v.s && !q2.gone && !q2.done);
      if (t) t.to = today(); else if (step) s.thoughts.push({ id: uid(), text: step.text, date: today(), to: today(), done: false, step: step.id });
      return done();
    }
    if (act === "unadd") { const t = find("targets", v.id); if (t) t.adds.pop(); return done(); }
    if (act === "todream") { const d = find("dreams", v.id); if (d) { s.projects.unshift({ id: uid(), name: d.text.slice(0, 60), area: d.kind === "learn" ? "poly" : "mind", about: "From your dreams", steps: [] }); save(); location.hash = "#/projects"; } return true; }
    if (act === "newnote") { let n = s.notes.find((q2) => !q2.title.trim() && !q2.body.trim()); if (!n) { n = { id: uid(), title: "", body: "", pin: false, at: today() }; s.notes.push(n); save(); } location.hash = "#/notes/" + n.id; return true; }
    if (act === "pin") { const n = find("notes", arg); if (n) n.pin = !n.pin; return done('[data-act="pin"]'); }
    if (act === "drop") {
      if (!confirm(`Delete "${v.name}"? This cannot be undone.`)) return true;
      s[v.kind] = s[v.kind].filter((q2) => q2.id !== v.id); save();
      if (v.kind === "notes") location.hash = "#/notes"; else redraw();
      return true;
    }
    return false;
  }
  function change(t) {
    const s = st(), v = t.dataset;
    if (v.rs) {
      const r = find("routines", v.rid), k = r && K.period(r.every, today()); if (!r) return true;
      const a = (s.rlog[k] || []).filter((i) => i !== v.rs); if (t.checked) a.push(v.rs);
      if (a.length) s.rlog[k] = a; else delete s.rlog[k];
      return done(`[data-rs="${v.rs}"]`);
    }
    if (v.ps) { setStep(v.ps, t.checked); return done(`[data-ps="${v.ps}"]`); }
    if (v.ci) {
      const c = find("dares", v.cid); if (!c) return true;
      const a = (c.log[v.date] || []).filter((i) => i !== v.ci); if (t.checked) a.push(v.ci);
      if (a.length) c.log[v.date] = a; else delete c.log[v.date];
      return done(`[data-ci="${v.ci}"]`);
    }
    if (v.dream) { const d = find("dreams", v.dream); if (d) d.done = t.checked ? today() : ""; return done(`[data-dream="${v.dream}"]`); }
    return false;
  }
  function input(t) {
    if (t.id === "nq") { q = t.value; $("#nlist").outerHTML = noteList(); return true; }
    if (t.dataset.note) { const n = find("notes", arg); if (n) { n[t.dataset.note] = t.value; n.at = today(); save(); $("#nlist").outerHTML = noteList(); } return true; }
    if ("wheel" in t.dataset) { const w = st().wheel[spoke] || (st().wheel[spoke] = { now: 0, matters: 0, note: "" }); w.note = t.value; save(); return true; }
    return false;
  }
  function submit(form) {
    const kindOf = form.dataset.add; if (!kindOf) return false;
    const s = st(), f = new FormData(form), get = (k) => String(f.get(k) || "").trim(), id = uid();
    if (kindOf === "blk") {
      const from = K.mins(get("from")), to = K.mins(get("to")) || 1440, days = f.getAll("days").map(Number), err = (m) => { $("#blkerr").textContent = m; return true; };
      if (!get("title")) return err("Give it a name.");
      if (to <= from) return err("The end time is before the start time.");
      if (!days.length && !K.isDate(get("date"))) return err("Pick the days it repeats on, or one date.");
      const b = { id: get("id") || id, title: get("title"), from, to, days, date: days.length ? "" : get("date"), ref: days.length ? "" : get("ref") }, i = s.blocks.findIndex((q2) => q2.id === b.id);
      if (i < 0) s.blocks.push(b); else s.blocks[i] = b;
      if (b.ref) place(b.ref, b.date);
      $("#blkdlg").close(); return done();
    }
    if (kindOf === "step") { const o = find(form.dataset.kind, form.dataset.id); if (o && get("text")) o.steps.push({ id, text: get("text"), ...(form.dataset.kind === "projects" ? { done: false } : {}) }); return done(`form[data-add="step"][data-id="${form.dataset.id}"] input`); }
    if (kindOf === "amount") { const t = find("targets", form.dataset.id), n = parseInt(get("n"), 10); if (t && n > 0) t.adds.push({ date: today(), n }); return done(`form[data-add="amount"][data-id="${form.dataset.id}"] input`); }
    const name = get("name") || get("text"); if (!name) return true;
    if (kindOf === "habit") s.habits.push({ id, name, marks: [] });
    if (kindOf === "routine") s.routines.push({ id, name, every: get("every"), steps: lines(get("steps"), 80) });
    if (kindOf === "project") s.projects.unshift({ id, name, area: get("area"), about: get("about"), steps: lines(get("steps"), 100).map((q2) => Object.assign(q2, { done: false })) });
    if (kindOf === "dream") s.dreams.push({ id, text: name, kind: get("kind"), done: "" });
    if (kindOf === "target") {
      const goal = parseInt(get("goal"), 10); if (!(goal > 0)) return true;
      if (get("by") <= today()) { alert("Pick a date after today."); return true; }
      s.targets.push({ id, name, unit: get("unit"), goal, start: today(), by: get("by"), area: get("area"), adds: [] });
    }
    if (kindOf === "dare") {
      const len = parseInt(get("len"), 10), items = lines(get("items"), 60);
      if (!(len >= 1 && len <= 366) || !items.length) { alert("A challenge needs 1 to 366 days and at least one thing to do."); return true; }
      s.dares.push({ id, name, start: get("start"), len, items, log: {} });
    }
    return done();
  }
  return { pages, show, redraw, click, change, input, submit, setStep, monthsBoard, sideHtml, weekHabits, weekRoutines };
};
