/* Turns the plan into 365 dated days.
   Dated things (morning intention, gym, speaking rep, people rep, evening review, planet, season) stay on their date.
   Queued things (DSA, money, study) are handed out in order, and exam or light days hand out nothing,
   so the load slides past them instead of piling up. Tick ids follow the queue item, not the date,
   which is why progress survives a calendar change. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Schedule = factory();
})(this, function () {
  "use strict";
  const DAY = 86400000;
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MOON = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];

  const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const parse = (s) => Date.parse(s + "T00:00:00Z");

  // Mean lunar cycle from a known new moon (6 Jan 2000, 18:14 UTC). Good to within about a day.
  function moon(ms) {
    const f = ((((ms + DAY / 2 - Date.UTC(2000, 0, 6, 18, 14)) / DAY) % 29.530588853) + 29.530588853) % 29.530588853 / 29.530588853;
    return { f, name: MOON[Math.floor(f * 8 + 0.5) % 8] };
  }

  function buildYear(plan, opts) {
    opts = opts || {};
    const cal = opts.calendar || [];
    const start = Date.UTC(plan.year, 0, 1);
    const total = (Date.UTC(plan.year + 1, 0, 1) - start) / DAY;
    const next = {}; // queue name -> next index
    const days = [];
    let satFlip = 0, backupWeek = 0, monIdx = 0;

    for (let i = 0; i < total; i++) {
      const ms = start + i * DAY, date = iso(ms), d = new Date(ms);
      const dow = d.getUTCDay(), month = d.getUTCMonth(), dom = d.getUTCDate();
      const r = plan.RHYTHM[dow];
      const campIdx = plan.CAMPS.findIndex((c) => date >= c.from && date <= c.to);
      const md = date.slice(5);
      let season = plan.SEASONS[0];
      plan.SEASONS.forEach((s) => { if (md >= s.from) season = s; });

      const marks = cal.filter((e) => date >= e.from && date <= e.to);
      const paused = marks.find((e) => e.type === "exam" || e.type === "light");
      const tasks = [];
      const add = (id, track, t, dt, res, extra) => tasks.push(Object.assign({ id, track, t, d: dt, res: res || null }, extra));
      let focus = r.focus;

      if (paused) {
        add(date + ":gym", "gym", plan.GYM_LIGHT[0], plan.GYM_LIGHT[1]);
        add(date + ":speak", "comm", plan.SPEAK_LIGHT[0], plan.SPEAK_LIGHT[1]);
        add(date + ":exam", "exam", plan.EXAM_TASK[0], plan.EXAM_TASK[1]);
        focus = "exam";
      } else {
        // Rewire thread: every normal day opens with an intention and this month's thinking tool.
        const tool = plan.REWIRE_TOOLS[month];
        add(date + ":am", "am", plan.AM_TASK[0], plan.AM_TASK[1], tool.res, { input: true, hint: `This month's tool: ${tool.name.toLowerCase()}. ${tool.how}` });
        add(date + ":gym", "gym", plan.GYM[dow][0], plan.GYM[dow][1]);

        // Speaking rep: second and fourth Saturday are event days.
        const satNo = dow === 6 ? Math.ceil(dom / 7) : 0;
        const event = satNo === 2 || satNo === 4;
        if (event) add(date + ":speak", "events", plan.EVENT_REP[0], plan.EVENT_REP[1], "luma");
        else {
          const s = plan.SPEAK[dow], m = plan.SPEAK_MIN[campIdx];
          const text = s.levels ? s.levels[campIdx] : s.by(m, plan.PROMPTS[monIdx % plan.PROMPTS.length]);
          add(date + ":speak", "comm", s.name, text);
        }
        if (dow === 1) monIdx++;

        // People rep: harder each camp. On event days it is logging who you met and following up.
        const soc = event ? plan.SOCIAL_EVENT : plan.SOCIAL[campIdx][dow];
        add(date + ":social", "social", soc[0], soc[1], soc[2]);

        r.slots.forEach((slot) => {
          if (plan.SUNDAY[slot]) {
            return add(date + ":" + slot, slot === "dsaReview" ? "dsa" : "moneyReview", plan.SUNDAY[slot][0], plan.SUNDAY[slot][1]);
          }
          let q = slot;
          if (dow === 6 && slot === r.focus) { q = satFlip % 2 ? r.alt : r.focus; satFlip++; focus = q; }
          const n = next[q] || 0, u = plan.QUEUES[q][n];
          next[q] = n + 1;
          if (u) add(q + ":" + n, u.track, u.t, u.d, u.res);
          else add(q + ":" + n, q, "Review and go deeper: " + plan.TRACKS[q].name.toLowerCase(), "This queue is finished. Redo your weakest item from it, or keep going in the resource you liked most.");
        });
      }

      // Backup path, always on a Sunday so it never crowds a weekday. It keeps its date even on a light day.
      if (dow === 0) {
        const b = dom <= 7 ? plan.BACKUP_MONTHLY[month] : null;
        if (b) add("backup:m" + month, "backup", b[0], b[1], b[2], { secondary: true });
        else if (month >= 8) {
          // Every Sunday after the 5 September gate. The counter runs whether the path is on or off,
          // so switching it on later never reshuffles the weeks.
          const w = plan.BACKUP_WEEKLY[backupWeek];
          if (w && opts.backupOn) add("backup:w" + backupWeek, "backup", w[0], w[1], w[2], { secondary: true });
          backupWeek++;
        }
      }

      // The evening review closes every day, light days included. Sunday's is the weekly reflection.
      const eve = dow === 0 ? [plan.WEEK_TASK, plan.WEEK_HINT] : [plan.LINE_TASK, plan.LINE_HINT];
      add(date + ":line", "line", eve[0][0], eve[0][1], null, { input: true, hint: eve[1] });

      days.push({
        date, n: i + 1, dow, dom, month, monthName: MONTHS[month], dayName: r.day,
        camp: plan.CAMPS[campIdx], campIdx, planet: r.planet, glyph: r.glyph, why: r.why,
        focus, season, seasonStart: md === season.from, sky: plan.SKY_NOTES[date] || null,
        moon: moon(ms), paused: paused || null, marks, tasks,
      });
    }
    return { days, byDate: Object.fromEntries(days.map((x) => [x.date, x])), total };
  }

  return { buildYear, iso, parse, MONTHS, DAY };
});
