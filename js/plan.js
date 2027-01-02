/* The 2027 plan as data. Edit this file to change the plan; the site rebuilds every day from it.
   Works in the browser (window.PLAN) and in Node (module.exports) for the self-check. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PLAN = factory();
})(this, function () {
  "use strict";

  /* ---------- The nine goals ---------- */
  const GOALS = [
    { id: "money", name: "Earn money first", color: "#F5C26B",
      blurb: "Priority one. Ship small things people can buy, in an order that suits a student builder. The numbers are stretch targets; the reps are the plan." },
    { id: "comm", name: "Communication", color: "#FF9478",
      blurb: "Two reps every day, harder each camp. A speaking rep (camera, impromptu, explaining, stories, public posts, voice) and a people rep (real conversations). This is the most repeated skill in the plan." },
    { id: "social", name: "Social life", color: "#8FD3A8",
      blurb: "A real circle, built from things you control: showing up, starting, following up, joining, then hosting. A box is ticked when you did your part, whatever the other person did." },
    { id: "mkt", name: "Human psychology and marketing", color: "#F486B8",
      blurb: "Your ten named topics, each as a short module with a real book or course and something you make with it." },
    { id: "poly", name: "Polymath tracks", color: "#B3A6FF",
      blurb: "T-shaped. Broad across eight fields, deep in two: AI and technology (what you build) and marketing and storytelling (how it reaches people)." },
    { id: "career", name: "Internship, then job", color: "#7CC0FF",
      blurb: "DSA from zero five days a week, career work every Saturday, two tech events a month, applications in batches." },
    { id: "backup", name: "Backup: master's abroad", color: "#9AA5C4",
      blurb: "Secondary on purpose. One small task a month keeps the door open. A decision gate on 5 September switches the full path on only if you need it." },
    { id: "health", name: "Gym every day", color: "#6FE0D2",
      blurb: "Six training days and one active-recovery day. You still show up on day seven; you just don't lift heavy." },
    { id: "mind", name: "Mindset", color: "#FFD0A6",
      blurb: "Rewire how you think, through small repeated actions. A morning intention, an evening review of what went right and one thought to correct, a weekly reflection, and one evidence-based tool a month. Patterns shift over months of reps, not in one reset. A missed day is only a missed day; the next morning starts clean. If low mood stays for two weeks or more, talking to a counsellor or someone you trust is a normal, good step." },
  ];

  /* ---------- Tracks (what a task belongs to) ---------- */
  const TRACKS = {
    product:      { name: "Money: build and ship", short: "Money", goals: ["money"] },
    youtube:      { name: "Money: YouTube", short: "YouTube", goals: ["money"] },
    distribution: { name: "Money: audience and distribution", short: "Audience", goals: ["money"] },
    moneyReview:  { name: "Money: weekly review", short: "Money review", goals: ["money"] },
    comm:         { name: "Speaking rep", short: "Speak", goals: ["comm"] },
    social:       { name: "People rep", short: "People", goals: ["social", "comm"], lib: "Social life" },
    events:       { name: "Tech events and people", short: "Event", goals: ["comm", "social", "career"] },
    marketing:    { name: "Marketing and storytelling", short: "Marketing", goals: ["mkt", "poly"], spike: true },
    consumer:     { name: "Consumer psychology", short: "Consumer psychology", goals: ["mkt", "poly"] },
    behavior:     { name: "Human behavior", short: "Human behavior", goals: ["poly"] },
    neuro:        { name: "Neuroscience", short: "Neuroscience", goals: ["poly"] },
    business:     { name: "Business and entrepreneurship", short: "Business", goals: ["poly"] },
    sales:        { name: "Sales and persuasion", short: "Sales", goals: ["poly"] },
    ai:           { name: "AI and technology", short: "AI and tech", goals: ["poly"], spike: true },
    strategy:     { name: "Strategic thinking", short: "Strategy", goals: ["poly"] },
    dsa:          { name: "DSA", short: "DSA", goals: ["career"] },
    careerOps:    { name: "Career work", short: "Career", goals: ["career"] },
    backup:       { name: "Backup path", short: "Backup", goals: ["backup"] },
    gym:          { name: "Gym", short: "Gym", goals: ["health"] },
    am:           { name: "Morning intention", short: "Rewire", goals: ["mind"] },
    line:         { name: "Evening review", short: "Rewire", goals: ["mind"], lib: "Rewire: mindset tools" },
    exam:         { name: "College", short: "College", goals: ["mind"] },
  };

  /* ---------- Camps (the climb) ---------- */
  const CAMPS = [
    { id: "base", name: "Base Camp", theme: "Set the systems", from: "2027-01-01", to: "2027-01-31",
      about: "Nothing heroic. Fix the daily slots, list one thing for sale, learn the DSA basics, clean up how you look online.",
      milestones: [
        ["money", "First product listed for sale (the prompt pack)"],
        ["money", "Four videos published"],
        ["career", "20 DSA foundation sessions done and the checkpoint passed"],
        ["career", "Resume v1, GitHub and LinkedIn cleaned up"],
        ["comm", "Visited or joined one speaking club (Toastmasters or a campus club)"],
        ["health", "25 gym sessions in 31 days"],
        ["backup", "Passport applied for, or confirmed valid"],
        ["mind", "College calendar entered on the Year page"],
        ["social", "People page started: 10 people logged, 5 followed up"],
        ["mind", "Morning intention and evening review done on 20 of 31 days"],
      ] },
    { id: "c1", name: "Camp 1", theme: "First rupee", from: "2027-02-01", to: "2027-03-31",
      about: "Get paid by a stranger, even once. It changes what you believe is possible more than any book will.",
      milestones: [
        ["money", "First rupee earned online from someone you don't know"],
        ["money", "Two products live (prompt pack and planner template kit)"],
        ["career", "NeetCode 150: Arrays and Hashing through Binary Search, about 28 problems"],
        ["career", "30-company internship list; first 20 applications or messages sent"],
        ["career", "Four tech events attended"],
        ["comm", "First 3-minute talk to a group of five or more"],
        ["mkt", "Organic plan and your six-step story playbook written down"],
        ["mind", "Pisces-season birthday review written"],
        ["social", "Joined one club or community and went at least three times"],
        ["money", "First sale of the planner template kit"], // new milestones go last: saved ticks are stored by position
      ] },
    { id: "c2", name: "Camp 2", theme: "Ship and apply", from: "2027-04-01", to: "2027-06-30",
      about: "Two real products go live: the anti-scrolling app and Readapt. Applications go out every fortnight.",
      milestones: [
        ["money", "Anti-scrolling app live on the Play Store"],
        ["money", "Readapt takes payments and has 10 real users"],
        ["money", "Rs 5,000 total earned online (stretch: Rs 15,000)"],
        ["career", "50 applications sent and two mock interviews done"],
        ["career", "Two hackathons entered"],
        ["career", "NeetCode 150: through Heap, about 70 problems"],
        ["comm", "A 5-minute talk given at a club or meetup"],
        ["poly", "Mid-year T-check: one page on each of the eight tracks, from memory"],
        ["social", "Three people you can message to study, train or eat with"],
      ] },
    { id: "c3", name: "Camp 3", theme: "Depth", from: "2027-07-01", to: "2027-09-30",
      about: "The thin-air stretch. Go deep on the two spikes, finish the hard DSA topics, and decide the backup gate.",
      milestones: [
        ["career", "NeetCode 150: through Advanced Graphs, about 125 problems"],
        ["career", "An internship offer, or 100 applications and five mocks logged"],
        ["poly", "AgentCore v1 public: write-up, demo video and evals"],
        ["money", "Mini-course outline validated: 5 pre-orders or 20 on a waitlist"],
        ["money", "35 videos published this year"],
        ["comm", "A lightning talk given at a meetup"],
        ["backup", "5 September gate decided: backup on or off"],
        ["health", "200 gym sessions this year"],
        ["social", "Hosted one small gathering"],
      ] },
    { id: "c4", name: "Camp 4", theme: "Summit push", from: "2027-10-01", to: "2027-11-30",
      about: "Convert. Interviews into an offer, the audience into income, the year's notes into something you can teach.",
      milestones: [
        ["career", "NeetCode 150 first pass complete, plus 20 timed mixed sets"],
        ["career", "Interview loops in progress, or an offer signed"],
        ["money", "Mini-course launched"],
        ["money", "Rs 10,000 earned in one month (stretch: Rs 25,000)"],
        ["money", "Free newsletter at 100 readers; paid tier tested or parked"],
        ["comm", "One hard conversation handled well: a negotiation, feedback, or a disagreement"],
        ["backup", "If backup is on: GRE and English test taken"],
        ["poly", "T-shape proof: one deep AI project and one marketing result, both with numbers"],
        ["social", "Led one session for a club or group"],
      ] },
    { id: "summit", name: "Summit", theme: "Stand on top, look back", from: "2027-12-01", to: "2027-12-31",
      about: "Close the ledger, tell the story, pick the next mountain.",
      milestones: [
        ["mind", "Year review written: who you were in January, who you are now"],
        ["comm", "10-minute talk recorded: My 2027 climb"],
        ["career", "Portfolio v2 live with three case studies"],
        ["money", "Ledger closed: total earned, best source, what to stop"],
        ["health", "300 gym sessions in the year"],
        ["mind", "300 evening reviews in the log"],
        ["social", "Thanked five people who made the year better"],
        ["poly", "2028 plan: the next spike chosen"],
      ] },
  ];

  /* ---------- Weekly rhythm: one planet, one focus track per weekday ---------- */
  // Index = JS weekday (0 Sunday). slots = the three task blocks after gym and the speaking rep.
  const RHYTHM = [
    { day: "Sunday", planet: "Sun", glyph: "\u2609", focus: "strategy", slots: ["dsaReview", "moneyReview", "strategy"],
      why: "The Sun sees the whole map. Review the week, think one level up." },
    { day: "Monday", planet: "Moon", glyph: "\u263D", focus: "marketing", slots: ["dsa", "product", "marketing"],
      why: "The Moon rules feeling. Marketing is what people feel about what you make." },
    { day: "Tuesday", planet: "Mars", glyph: "\u2642\uFE0E", focus: "sales", slots: ["dsa", "product", "sales"],
      why: "Mars goes and gets it. Sales, persuasion, asking." },
    { day: "Wednesday", planet: "Mercury", glyph: "\u263F", focus: "ai", slots: ["dsa", "youtube", "ai"],
      why: "Mercury is mind and machines. AI and technology, your first spike." },
    { day: "Thursday", planet: "Jupiter", glyph: "\u2643", focus: "business", slots: ["dsa", "youtube", "business"],
      why: "Jupiter is the traditional ruler of Pisces, so this is your home day. Business and growth, and room for whatever excites you." },
    { day: "Friday", planet: "Venus", glyph: "\u2640\uFE0E", focus: "consumer", slots: ["dsa", "distribution", "consumer"],
      why: "Venus is desire. Consumer psychology: why people want what they want." },
    { day: "Saturday", planet: "Saturn", glyph: "\u2644", focus: "behavior", alt: "neuro", slots: ["careerOps", "product", "behavior"],
      why: "Saturn is structure and time. The long block: career work, a big build session, and the hard science of behavior and the brain." },
  ];

  /* ---------- Gym, by weekday ---------- */
  const GYM = [
    ["Active recovery", "30 to 40 minutes: walk, mobility, stretching. Still go; just don't lift heavy. Plan the week's sessions."],
    ["Push day", "Chest, shoulders, triceps. 45 to 60 minutes. Log every set; add one rep or a little weight to one lift."],
    ["Pull day", "Back and biceps. 45 to 60 minutes. Log every set; add one rep or a little weight to one lift."],
    ["Leg day", "Squat or leg press, hinge, calves. 45 to 60 minutes. Log every set."],
    ["Push day", "Second push session of the week. Start with the lift that felt weakest last time."],
    ["Pull day", "Second pull session of the week. Start with the lift that felt weakest last time."],
    ["Leg day and core", "Second leg session, then 10 minutes of core. Check your sleep average for the week."],
  ];
  const GYM_LIGHT = ["20-minute minimum", "Exam or light day. Any movement counts: a short session, a run, a walk. Keep the chain."];

  /* ---------- Speaking reps, by weekday, harder each camp (index 0 base .. 5 summit) ---------- */
  const SPEAK_MIN = [1, 2, 2, 3, 4, 5];
  const SPEAK = [
    { name: "Weekly recap", by: (m) => `Record a ${m + 1}-minute voice memo with no notes: what moved, what slipped, one change for next week. Listen to it once.` },
    { name: "Camera rep", by: (m, p) => `Record yourself for ${m} minute${m > 1 ? "s" : ""} on this prompt: "${p}" Watch it once and note one habit to drop.` },
    { name: "Impromptu rep", by: (m) => `Open any book or page, take the first noun you see, and speak on it for ${m} minute${m > 1 ? "s" : ""} with no preparation: point, reason, example, point again. Record it.` },
    { name: "Explain it", by: (m) => `Explain today's DSA or AI idea out loud in ${m + 1} minutes, as if to a 12-year-old. No notes. Record it.` },
    { name: "Story rep", by: (m) => `Pick one line from your daily log and tell it as a ${m}-minute story to a friend or a voice note: where you were, what you wanted, what changed.` },
    { name: "Public rep", levels: [
      "Post one thing in public (LinkedIn or X): what you built or learned this week, in three to five sentences.",
      "Post what you built this week with one screenshot or clip.",
      "Post a 30 to 60 second clip of you on camera explaining one thing.",
      "Write a short thread or article that teaches one thing you learned the hard way.",
      "Post a lesson from something that failed this year.",
      "Post one part of your year-end reflection.",
    ] },
    { name: "Voice rep", by: (m) => `Read a page of any book aloud for ${m} minute${m > 1 ? "s" : ""} and record it. Listen for speed, filler words and endings that trail off, then redo the worst 30 seconds.` },
  ];
  const EVENT_REP = ["Tech event", "Attend one tech event today or this week (meetup, hackathon, workshop). Talk to three people. Write down their names and one thing each said."];
  const SPEAK_LIGHT = ["Two-minute rep", "Light day. Say out loud, to a mirror or a friend, what you are studying today and why it matters."];
  const PROMPTS = [
    "Introduce yourself in 60 seconds without naming your college or branch.",
    "Explain what AgentCore does to someone who has never coded.",
    "Why I am doing this 2027 climb.",
    "Teach one thing you learned last week.",
    "Describe your favourite app and why it works.",
    "Pitch your anti-scrolling app in one minute.",
    "A time I was wrong.",
    "How a YouTube video ends up recommended.",
    "Argue for a view you disagree with.",
    "Describe your room so a listener can see it.",
    "What I would tell a first-year student.",
    "Pitch Readapt to a student who finds reading hard.",
    "An idea from a book that changed how I act.",
    "Explain recursion with an everyday example.",
    "The story of my hardest bug.",
    "What good marketing is, in my own words.",
    "Sell the nearest object on your desk.",
    "Tell me about yourself (interview version).",
    "Why should we hire you?",
    "One cognitive bias, explained with a real ad.",
    "A person I admire, and exactly why.",
    "One of my projects: the problem, the approach, the result.",
    "Something I changed my mind about this year.",
    "What an AI agent is, explained to my grandmother.",
    "A failure and what it paid for.",
    "Where I want to be in December.",
  ];

  /* ---------- Date-keyed Sunday blocks ---------- */
  const SUNDAY = {
    dsaReview: ["Redo two problems from this week", "From a blank file, no notes. Then update your mistakes log with the pattern you missed."],
    moneyReview: ["Money review", "Open the ledger. Log income, costs, views and subscribers for the week. Write one thing to repeat and one to stop."],
  };
  const EXAM_TASK = ["College first", "Exam or light day. Your study plan for today is the only task that matters. The climb waits and picks up where it stopped."];

  /* ---------- People reps: one a day, by camp (0 base .. 5 summit) then weekday (0 Sunday) ----------
     Every rep is an action you control. It counts when you did your part, whatever the other person did. */
  const SOCIAL = [
    [ // Base Camp: open the door
      ["People review", "Open the People page. Add anyone new from this week, send one follow-up message, and pick one person to say hello to tomorrow."],
      ["Hello first", "Say hello first to one person you usually walk past: a classmate, someone at the gym, a hostel neighbour. Use their name if you know it."],
      ["One question", "Ask one person one real question about their day or their work, and listen to the whole answer before you speak."],
      ["Specific thanks", "Thank or compliment one person for something specific they did. One true sentence is enough."],
      ["Stay ten minutes", "Stay around people for ten minutes where you would normally leave: after class, in the canteen, at the gym. You don't have to talk much; being there is the rep."],
      ["Old thread", "Message one friend, cousin or schoolmate you have not spoken to in a while. Ask how one particular thing in their life is going."],
      ["One new name", "Learn one new person's name today and one thing about them. Add them to the People page."],
    ],
    [ // Camp 1: longer conversations, first group
      ["People review", "Open the People page. Send the follow-ups that are waiting, and plan one small meet-up for the week: chai, a walk, a study hour."],
      ["Two-minute chat", "Start a two-minute conversation with someone new in class, at the gym or in a queue. Leave them with your name."],
      ["One invitation", "Invite one person to something small: chai, lunch, a walk, a gym session. The rep is the invitation. A no still counts."],
      ["Speak in the group", "In a group conversation, add one thing of your own and ask one follow-up question."],
      ["Find your group", "Find one club or community to join this month (a coding club, a developer group, a sports or gym group), or show up at the one you joined. Say one thing in its chat or meeting.", "gdg"],
      ["Follow up", "Pick one person from the People page and send them something useful or kind: a link, a thank-you, a question about what they told you."],
      ["Do something together", "Spend an hour with one person doing something: study, train, eat, build. If nobody is free, ask two people and try again next week."],
    ],
    [ // Camp 2: belong somewhere
      ["People review", "Open the People page. See who you have not spoken to in a month and message one of them. Plan one thing with people for the week."],
      ["Connect two people", "Introduce two people who should know each other, or bring a quiet person into a conversation by asking what they think."],
      ["Ask someone ahead", "Ask a senior, an alum or a working engineer one real question about internships or their first job. Add them to the People page; this is how referrals begin."],
      ["Take a small job", "Do one small job for your club or group: take notes, share the link, book the room, welcome a new member."],
      ["Past small talk", "Have one conversation that goes past small talk. Ask what they are working on these days, and share what you are working on."],
      ["Make a plan", "Plan one thing for the weekend with one or two people and send the message today."],
      ["Show up", "Go to the thing: the club meet, the plan you made, the event. Stay to the end and talk to one person you did not know.", "luma"],
    ],
    [ // Camp 3: host something small
      ["People review", "Open the People page. Send the follow-ups that are waiting, and choose a date for the next small thing you will host."],
      ["Invite people in", "Invite two to four people to something small you will host this month: a study session, a build night, a match, a walk.", "gathering"],
      ["Check in", "Ask one friend how something they mentioned went. Remembering is most of friendship."],
      ["Help unasked", "Help one person without being asked: debug their code, share your notes, make an introduction."],
      ["Someone in your field", "Talk to one person in your field you don't know yet, online or in person, about their work. Ask one question and add them to the People page."],
      ["Host prep", "Do one thing for the gathering you are hosting: pick the place, send the reminder, or run it today."],
      ["Bring someone along", "Take one person with you to whatever you are doing today: an event, the gym, a project session."],
    ],
    [ // Camp 4: lead
      ["People review", "Open the People page. Send the follow-ups that are waiting, and note which friendships you most want to put time into."],
      ["Run the room", "Lead something for others this month: a ten-minute talk at your club, a DSA study group, a workshop. Today, do one step toward it."],
      ["Honest conversation", "Tell one friend something true you have been holding back: an appreciation, a worry, or a request."],
      ["Welcome the new person", "Find the newest or quietest person in your group and make them feel expected. You know what the first week felt like."],
      ["Ask for help", "Ask one person for help with something real: a mock interview, feedback on a project, a referral. Asking builds trust too."],
      ["Keep it going", "Set the next date for the group or session you lead and tell people today."],
      ["Give time", "Spend unhurried time with one or two close friends. No agenda, and no phone on the table."],
    ],
    [ // Summit: keep and thank
      ["People review", "Open the People page and write down the five people who made this year better. Send one of them a message today."],
      ["Thank someone", "Thank one person from your People page for something specific they did for you this year."],
      ["Lost touch", "Message one person you met this year and have lost touch with. Ask how they are doing."],
      ["Pass it on", "Give a junior or a newcomer one piece of help you wish you had got in January."],
      ["Plan to meet", "Set a date in January with one friend you want to keep close."],
      ["Trade stories", "Tell one friend the story of your year, then ask for theirs and listen to all of it."],
      ["Be with people", "Spend today's free time with people, not a screen."],
    ],
  ];
  const SOCIAL_EVENT = ["Log and follow up", "Add everyone you met at the event to the People page. Tonight, send one of them a short message: what you enjoyed about the chat, and one useful link."];

  /* ---------- Rewire: one thinking tool a month (index = month), shown on the morning card ---------- */
  const REWIRE_TOOLS = [
    { name: "Habit stacking", how: "Attach each new habit to one you already do: \"After I brush my teeth, I will write today's intention.\"", res: "habit-stacking" },
    { name: "Journaling", how: "Three lines at night: what happened, what I felt, what I would do again.", res: "pennebaker" },
    { name: "Catch the thought", how: "When your mood drops, write the exact thought down, word for word. Catching it is the whole skill this month.", res: "nhs-record" },
    { name: "Check it and change it", how: "Take one caught thought and ask: what is the evidence for it and against it? What would I say to a friend? Write a fairer version.", res: "nhs-reframe" },
    { name: "Sleep", how: "Same wake-up time every day, screens away well before bed, and a wind-down you repeat each night.", res: "nhs-sleep" },
    { name: "Attention", how: "Phone in another room for the first work block, one tab open, notifications off.", res: "deep-work" },
    { name: "If-then plans", how: "Name the obstacle before it arrives: \"If I feel like skipping the gym, then I will go for ten minutes.\"", res: "woop" },
    { name: "Kindness after a miss", how: "When you slip, speak to yourself the way you would to a friend who slipped, then take the smallest next step.", res: "self-compassion" },
    { name: "Action before mood", how: "When you feel flat, do the smallest version of the task first. Mood tends to follow action.", res: "mind-over-mood" },
    { name: "Name the thinking trap", how: "Learn the common traps (all-or-nothing, mind reading, catastrophising) and label one when you spot it.", res: "feeling-good" },
    { name: "Three good things", how: "Each night, write three things that went well and why they went well.", res: "flourish" },
    { name: "Your own manual", how: "Pick the three tools that worked best this year and write them on one page you will keep.", res: null },
  ];
  const AM_TASK = ["Morning intention", "Today I will... (one sentence)"];
  const LINE_TASK = ["Evening review", "What went right today, and one thought to correct"];
  const LINE_HINT = "One thing that went right, and one unhelpful thought with a fairer version next to it. Missed yesterday? Nothing is owed. Start here.";
  const WEEK_TASK = ["Weekly reflection", "This week: what worked, one pattern to change"];
  const WEEK_HINT = "Read back over the week's evening lines. What worked, which thought kept returning, and one small change for next week. If the week felt heavy, tell someone you trust.";

  /* ---------- Zodiac seasons: fun framing, not prediction ---------- */
  const SEASONS = [
    { sign: "Capricorn", glyph: "\u2651\uFE0E", from: "01-01", note: "The sea-goat climbs. Capricorn season likes structure, so build the boring systems first: a fixed gym time, a fixed study slot, one ledger." },
    { sign: "Aquarius", glyph: "\u2652\uFE0E", from: "01-20", note: "The water bearer carries ideas to a crowd. Share work in public and go to your first events." },
    { sign: "Pisces", glyph: "\u2653\uFE0E", from: "02-19", note: "Your season. Two fish, one current: imagination on one side, follow-through on the other. Write your birthday review and keep finishing things." },
    { sign: "Aries", glyph: "\u2648\uFE0E", from: "03-21", note: "The first fire sign starts things. Launch what is nearly ready and apply boldly." },
    { sign: "Taurus", glyph: "\u2649\uFE0E", from: "04-20", note: "Slow, steady, hands in the soil. Repeat what worked last month; resist starting something new." },
    { sign: "Gemini", glyph: "\u264A\uFE0E", from: "05-21", note: "The twins talk. Lean on the speaking reps and find a study partner for mocks." },
    { sign: "Cancer", glyph: "\u264B\uFE0E", from: "06-21", note: "Home and tides. Mid-year review, real rest, and a call home." },
    { sign: "Leo", glyph: "\u264C\uFE0E", from: "07-23", note: "Stage lights. Show the work with your face on it: a demo, a talk, a video." },
    { sign: "Virgo", glyph: "\u264D\uFE0E", from: "08-23", note: "The editor. Fix the resume, clean the code, cut what isn't working." },
    { sign: "Libra", glyph: "\u264E\uFE0E", from: "09-23", note: "The scales. Weigh the options in front of you honestly: offers, the backup gate, what to drop." },
    { sign: "Scorpio", glyph: "\u264F\uFE0E", from: "10-23", note: "Depth. One hard thing at a time, and ask for blunt feedback." },
    { sign: "Sagittarius", glyph: "\u2650\uFE0E", from: "11-22", note: "The archer aims far. Start aiming at 2028 and teach what you learned this year." },
    { sign: "Capricorn", glyph: "\u2651\uFE0E", from: "12-22", note: "Back to the goat, a long way higher up. Review the climb." },
  ];
  const SKY_NOTES = {
    "2027-01-01": "Day one. Nothing to prove today; just tick the first box.",
    "2027-08-02": "Total solar eclipse today across southern Spain, North Africa and Arabia. Western India gets a partial one in the late afternoon; check timeanddate.com for your city, and never look at the Sun without eclipse glasses.",
  };

  /* ---------- Library: every entry checked against Open Library or the live page on 30 Dec 2026 ---------- */
  const B = "Book", C = "Course", Y = "YouTube", S = "Site", P = "Podcast", E = "Essay", T = "Tool";
  const LIB = {
    // Marketing and storytelling
    "this-is-marketing": { t: "This Is Marketing", by: "Seth Godin", k: B, tr: "marketing" },
    "made-to-stick": { t: "Made to Stick", by: "Chip Heath and Dan Heath", k: B, tr: "marketing" },
    "storyworthy": { t: "Storyworthy", by: "Matthew Dicks", k: B, tr: "marketing" },
    "storybrand": { t: "Building a StoryBrand", by: "Donald Miller", k: B, tr: "marketing" },
    "pixar": { t: "Pixar in a Box: The Art of Storytelling", by: "Khan Academy and Pixar", k: C, tr: "marketing", url: "https://www.khanacademy.org/computing/pixar/storytelling" },
    "producing-ideas": { t: "A Technique for Producing Ideas", by: "James Webb Young", k: B, tr: "marketing" },
    "steal": { t: "Steal Like an Artist", by: "Austin Kleon", k: B, tr: "marketing" },
    "good-ideas": { t: "Where Good Ideas Come From", by: "Steven Johnson", k: B, tr: "marketing" },
    "creative-act": { t: "The Creative Act", by: "Rick Rubin", k: B, tr: "marketing" },
    "hooked": { t: "Hooked", by: "Nir Eyal", k: B, tr: "marketing" },
    "primalbranding": { t: "Primalbranding", by: "Patrick Hanlon", k: B, tr: "marketing" },
    "culting": { t: "The Culting of Brands", by: "Douglas Atkin", k: B, tr: "marketing" },
    "true-fans": { t: "1,000 True Fans", by: "Kevin Kelly", k: E, tr: "marketing", url: "https://kk.org/thetechnium/1000-true-fans/" },
    "tribes": { t: "Tribes", by: "Seth Godin", k: B, tr: "marketing" },
    "how-brands-grow": { t: "How Brands Grow", by: "Byron Sharp", k: B, tr: "marketing" },
    "positioning": { t: "Positioning", by: "Al Ries and Jack Trout", k: B, tr: "marketing" },
    "contagious": { t: "Contagious", by: "Jonah Berger", k: B, tr: "marketing" },
    "traction": { t: "Traction", by: "Gabriel Weinberg and Justin Mares", k: B, tr: "marketing" },
    "hubspot-content": { t: "Content Marketing course", by: "HubSpot Academy", k: C, tr: "marketing", url: "https://academy.hubspot.com/courses/content-marketing" },
    "everybody-writes": { t: "Everybody Writes", by: "Ann Handley", k: B, tr: "marketing" },
    "they-ask": { t: "They Ask, You Answer", by: "Marcus Sheridan", k: B, tr: "marketing" },
    "kallaway": { t: "Kallaway", by: "short-form hooks and storytelling", k: Y, tr: "marketing", url: "https://www.youtube.com/@kallawaymarketing" },
    "colin-samir": { t: "Colin and Samir", by: "the creator business", k: Y, tr: "marketing", url: "https://www.youtube.com/@ColinandSamir" },
    "paddy": { t: "Paddy Galloway", by: "YouTube strategy breakdowns", k: Y, tr: "marketing", url: "https://www.youtube.com/@paddygalloway8780" },
    "marketing-examples": { t: "Marketing Examples", by: "Harry Dry", k: S, tr: "marketing", url: "https://marketingexamples.com/" },

    // Sales and persuasion
    "to-sell": { t: "To Sell Is Human", by: "Daniel H. Pink", k: B, tr: "sales" },
    "never-split": { t: "Never Split the Difference", by: "Chris Voss with Tahl Raz", k: B, tr: "sales" },
    "spin": { t: "SPIN Selling", by: "Neil Rackham", k: B, tr: "sales" },
    "offers": { t: "$100M Offers", by: "Alex Hormozi", k: B, tr: "sales" },
    "boron": { t: "The Boron Letters", by: "Gary C. Halbert", k: B, tr: "sales" },
    "ogilvy": { t: "Ogilvy on Advertising", by: "David Ogilvy", k: B, tr: "sales" },
    "pre-suasion": { t: "Pre-Suasion", by: "Robert B. Cialdini", k: B, tr: "sales" },
    "pitch-anything": { t: "Pitch Anything", by: "Oren Klaff", k: B, tr: "sales" },
    "hormozi": { t: "Alex Hormozi", by: "offers, leads and sales", k: Y, tr: "sales", url: "https://www.youtube.com/@AlexHormozi" },

    // Consumer psychology
    "influence": { t: "Influence", by: "Robert B. Cialdini", k: B, tr: "consumer" },
    "predictably": { t: "Predictably Irrational", by: "Dan Ariely", k: B, tr: "consumer" },
    "alchemy": { t: "Alchemy", by: "Rory Sutherland", k: B, tr: "consumer" },
    "tfs": { t: "Thinking, Fast and Slow", by: "Daniel Kahneman", k: B, tr: "consumer" },
    "choice-factory": { t: "The Choice Factory", by: "Richard Shotton", k: B, tr: "consumer" },
    "why-we-buy": { t: "Why We Buy", by: "Paco Underhill", k: B, tr: "consumer" },
    "yale-psych": { t: "Introduction to Psychology", by: "Paul Bloom, Yale (Coursera)", k: C, tr: "consumer", url: "https://www.coursera.org/learn/introduction-psychology" },

    // Human behavior
    "sapolsky": { t: "Human Behavioral Biology lectures", by: "Robert Sapolsky, Stanford", k: C, tr: "behavior", url: "https://www.youtube.com/playlist?list=PL848F2368C90DDC3D" },
    "behave": { t: "Behave", by: "Robert M. Sapolsky", k: B, tr: "behavior" },
    "atomic": { t: "Atomic Habits", by: "James Clear", k: B, tr: "behavior" },
    "win-friends": { t: "How to Win Friends and Influence People", by: "Dale Carnegie", k: B, tr: "behavior" },
    "human-nature": { t: "The Laws of Human Nature", by: "Robert Greene", k: B, tr: "behavior" },
    "meaning": { t: "Man's Search for Meaning", by: "Viktor E. Frankl", k: B, tr: "behavior" },

    // Neuroscience
    "brain-course": { t: "Understanding the Brain: The Neurobiology of Everyday Life", by: "Peggy Mason, University of Chicago (Coursera)", k: C, tr: "neuro", url: "https://www.coursera.org/learn/neurobiology" },
    "the-brain": { t: "The Brain: The Story of You", by: "David Eagleman", k: B, tr: "neuro" },
    "why-we-sleep": { t: "Why We Sleep", by: "Matthew Walker", k: B, tr: "neuro", note: "Popular science; some claims have been criticised. Read for the big picture." },
    "dopamine": { t: "Dopamine Nation", by: "Anna Lembke", k: B, tr: "neuro" },
    "huberman": { t: "Huberman Lab", by: "Andrew Huberman", k: P, tr: "neuro", url: "https://www.youtube.com/@hubermanlab", note: "Useful for sleep, focus and learning basics. Treat protocols as ideas to test, not settled science." },
    "mit-brain": { t: "The Human Brain (9.13)", by: "Nancy Kanwisher, MIT OpenCourseWare", k: C, tr: "neuro", url: "https://ocw.mit.edu/courses/9-13-the-human-brain-spring-2019/" },

    // Business
    "personal-mba": { t: "The Personal MBA", by: "Josh Kaufman", k: B, tr: "business" },
    "mom-test": { t: "The Mom Test", by: "Rob Fitzpatrick", k: B, tr: "business" },
    "lean-startup": { t: "The Lean Startup", by: "Eric Ries", k: B, tr: "business" },
    "minimalist": { t: "The Minimalist Entrepreneur", by: "Sahil Lavingia", k: B, tr: "business" },
    "zero-to-one": { t: "Zero to One", by: "Peter Thiel with Blake Masters", k: B, tr: "business" },
    "startup-school": { t: "Startup School", by: "Y Combinator", k: C, tr: "business", url: "https://www.startupschool.org/" },
    "naval": { t: "The Almanack of Naval Ravikant", by: "Eric Jorgenson", k: B, tr: "business" },
    "psych-money": { t: "The Psychology of Money", by: "Morgan Housel", k: B, tr: "business" },
    "varsity": { t: "Zerodha Varsity", by: "free modules on markets and personal finance", k: S, tr: "business", url: "https://zerodha.com/varsity/", note: "Study only." },
    "sebi": { t: "SEBI Investor", by: "Securities and Exchange Board of India", k: S, tr: "business", url: "https://investor.sebi.gov.in/", note: "Study only." },
    "icann": { t: "ICANN for Beginners", by: "how domain names work", k: S, tr: "business", url: "https://www.icann.org/en/beginners", note: "Study only." },
    "pg": { t: "Essays", by: "Paul Graham", k: E, tr: "business", url: "https://paulgraham.com/articles.html" },
    "indie-hackers": { t: "Indie Hackers", by: "founders sharing revenue and lessons", k: S, tr: "business", url: "https://www.indiehackers.com/" },
    "starter-story": { t: "Starter Story", by: "case studies of small businesses", k: S, tr: "business", url: "https://www.starterstory.com/" },
    "mfm": { t: "My First Million", by: "Sam Parr and Shaan Puri", k: P, tr: "business", url: "https://www.youtube.com/@MyFirstMillionPod" },

    // AI and technology
    "3b1b": { t: "Neural networks series", by: "3Blue1Brown", k: Y, tr: "ai", url: "https://www.3blue1brown.com/topics/neural-networks" },
    "zero-to-hero": { t: "Neural Networks: Zero to Hero", by: "Andrej Karpathy", k: C, tr: "ai", url: "https://karpathy.ai/zero-to-hero.html" },
    "effective-agents": { t: "Building effective agents", by: "Anthropic", k: E, tr: "ai", url: "https://www.anthropic.com/engineering/building-effective-agents" },
    "hf-agents": { t: "AI Agents Course", by: "Hugging Face", k: C, tr: "ai", url: "https://huggingface.co/learn/agents-course/unit0/introduction" },
    "fastai": { t: "Practical Deep Learning for Coders", by: "fast.ai", k: C, tr: "ai", url: "https://course.fast.ai/" },
    "dlai": { t: "Short courses", by: "DeepLearning.AI", k: C, tr: "ai", url: "https://www.deeplearning.ai/short-courses/" },
    "ddia": { t: "Designing Data-Intensive Applications", by: "Martin Kleppmann", k: B, tr: "ai" },
    "pragmatic": { t: "The Pragmatic Programmer", by: "Andrew Hunt and David Thomas", k: B, tr: "ai" },
    "cs50": { t: "CS50x", by: "Harvard", k: C, tr: "ai", url: "https://cs50.harvard.edu/x/" },
    "roadmap-sh": { t: "roadmap.sh", by: "developer roadmaps", k: S, tr: "ai", url: "https://roadmap.sh/" },

    // Strategic thinking
    "good-strategy": { t: "Good Strategy Bad Strategy", by: "Richard P. Rumelt", k: B, tr: "strategy" },
    "mental-models": { t: "The Great Mental Models", by: "Shane Parrish and Rhiannon Beaubien", k: B, tr: "strategy" },
    "bets": { t: "Thinking in Bets", by: "Annie Duke", k: B, tr: "strategy" },
    "systems": { t: "Thinking in Systems", by: "Donella H. Meadows", k: B, tr: "strategy" },
    "art-of-strategy": { t: "The Art of Strategy", by: "Avinash K. Dixit and Barry J. Nalebuff", k: B, tr: "strategy" },
    "seven-powers": { t: "7 Powers", by: "Hamilton Helmer", k: B, tr: "strategy" },
    "poor-charlie": { t: "Poor Charlie's Almanack", by: "Charles T. Munger", k: B, tr: "strategy" },
    "range": { t: "Range", by: "David Epstein", k: B, tr: "strategy" },
    "deep-work": { t: "Deep Work", by: "Cal Newport", k: B, tr: "strategy" },
    "aggregation": { t: "Aggregation Theory", by: "Ben Thompson, Stratechery", k: E, tr: "strategy", url: "https://stratechery.com/aggregation-theory/" },
    "fs": { t: "Mental Models", by: "Farnam Street", k: S, tr: "strategy", url: "https://fs.blog/mental-models/" },

    // DSA and career
    "a2z": { t: "Striver's A2Z DSA Sheet", by: "takeUforward", k: C, tr: "dsa", url: "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2" },
    "neetcode": { t: "NeetCode 150 and roadmap", by: "NeetCode", k: C, tr: "dsa", url: "https://neetcode.io/roadmap" },
    "neetcode-yt": { t: "NeetCode", by: "solution walkthroughs", k: Y, tr: "dsa", url: "https://www.youtube.com/@NeetCode" },
    "striver-yt": { t: "take U forward", by: "Striver", k: Y, tr: "dsa", url: "https://www.youtube.com/@takeUforward" },
    "abdul-bari": { t: "Abdul Bari", by: "algorithms explained", k: Y, tr: "dsa", url: "https://www.youtube.com/@abdul_bari" },
    "grokking": { t: "Grokking Algorithms", by: "Aditya Y. Bhargava", k: B, tr: "dsa" },
    "ctci": { t: "Cracking the Coding Interview", by: "Gayle Laakmann McDowell", k: B, tr: "dsa" },
    "tih": { t: "Tech Interview Handbook", by: "Yangshun Tay", k: S, tr: "careerOps", url: "https://www.techinterviewhandbook.org/" },
    "sql50": { t: "SQL 50 study plan", by: "LeetCode", k: C, tr: "careerOps", url: "https://leetcode.com/studyplan/top-sql-50/" },
    "sdi": { t: "System Design Interview", by: "Alex Xu", k: B, tr: "careerOps" },
    "bytebytego": { t: "ByteByteGo", by: "system design explained", k: Y, tr: "careerOps", url: "https://www.youtube.com/@ByteByteGo" },
    "jake": { t: "Jake's Resume", by: "one-page LaTeX template on Overleaf", k: T, tr: "careerOps", url: "https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs" },
    "internshala": { t: "Internshala", by: "internships in India", k: S, tr: "careerOps", url: "https://internshala.com/" },
    "wellfound": { t: "Wellfound", by: "startup jobs", k: S, tr: "careerOps", url: "https://wellfound.com/" },
    "waas": { t: "Work at a Startup", by: "Y Combinator", k: S, tr: "careerOps", url: "https://www.workatastartup.com/" },

    // Events
    "devfolio": { t: "Devfolio", by: "hackathons", k: S, tr: "events", url: "https://devfolio.co/hackathons" },
    "unstop": { t: "Unstop", by: "competitions, hackathons and internships", k: S, tr: "events", url: "https://unstop.com/" },
    "mlh": { t: "Major League Hacking", by: "student hackathons", k: S, tr: "events", url: "https://mlh.io/" },
    "luma": { t: "Luma", by: "tech events near you", k: S, tr: "events", url: "https://luma.com/discover" },
    "meetup": { t: "Meetup", by: "local groups", k: S, tr: "events", url: "https://www.meetup.com/" },
    "gdg": { t: "Google Developer Groups", by: "find your chapter", k: S, tr: "events", url: "https://gdg.community.dev/" },

    // Communication
    "toastmasters": { t: "Toastmasters: find a club", by: "Toastmasters International", k: S, tr: "comm", url: "https://www.toastmasters.org/find-a-club" },
    "tfts-pod": { t: "Think Fast, Talk Smart", by: "Matt Abrahams, Stanford GSB", k: P, tr: "comm", url: "https://www.gsb.stanford.edu/business-podcasts/think-fast-talk-smart-podcast" },
    "tfts-book": { t: "Think Faster, Talk Smarter", by: "Matt Abrahams", k: B, tr: "comm" },
    "supercommunicators": { t: "Supercommunicators", by: "Charles Duhigg", k: B, tr: "comm" },
    "talk-like-ted": { t: "Talk Like TED", by: "Carmine Gallo", k: B, tr: "comm" },
    "crucial": { t: "Crucial Conversations", by: "Kerry Patterson, Joseph Grenny, Ron McMillan and Al Switzler", k: B, tr: "comm" },
    "treasure": { t: "How to speak so that people want to listen", by: "Julian Treasure, TED", k: Y, tr: "comm", url: "https://www.ted.com/talks/julian_treasure_how_to_speak_so_that_people_want_to_listen" },
    "vinh": { t: "Vinh Giang", by: "voice and stage skills", k: Y, tr: "comm", url: "https://www.youtube.com/@askvinh" },
    "coc": { t: "Charisma on Command", by: "conversation breakdowns", k: Y, tr: "comm", url: "https://www.youtube.com/@Charismaoncommand" },

    // Money tools (compare current terms yourself; payout rules change)
    "play-testing": { t: "App testing requirements for new personal developer accounts", by: "Google Play Console Help", k: S, tr: "product", url: "https://support.google.com/googleplay/android-developer/answer/14151465" },
    "gumroad": { t: "Gumroad", by: "sell digital products", k: T, tr: "product", url: "https://gumroad.com/" },
    "lemon": { t: "Lemon Squeezy", by: "payments for software and digital products", k: T, tr: "product", url: "https://www.lemonsqueezy.com/" },
    "topmate": { t: "Topmate", by: "sell products and sessions", k: T, tr: "product", url: "https://topmate.io/" },
    "instamojo": { t: "Instamojo", by: "online store and payments in India", k: T, tr: "product", url: "https://www.instamojo.com/" },
    "substack": { t: "Substack", by: "newsletter", k: T, tr: "distribution", url: "https://substack.com/" },
    "beehiiv": { t: "beehiiv", by: "newsletter", k: T, tr: "distribution", url: "https://www.beehiiv.com/" },
    "kit": { t: "Kit", by: "newsletter", k: T, tr: "distribution", url: "https://kit.com/" },

    // Health
    "nippard": { t: "Jeff Nippard", by: "science-based training", k: Y, tr: "gym", url: "https://www.youtube.com/@JeffNippard" },
    "rp": { t: "Renaissance Periodization", by: "Dr. Mike Israetel", k: Y, tr: "gym", url: "https://www.youtube.com/@RenaissancePeriodization" },

    // Social life
    "platonic": { t: "Platonic", by: "Marisa G. Franco", k: B, tr: "social", note: "How adult friendships form and last." },
    "gathering": { t: "The Art of Gathering", by: "Priya Parker", k: B, tr: "social", note: "For when you start hosting." },
    "know-a-person": { t: "How to Know a Person", by: "David Brooks", k: B, tr: "social" },
    "need-to-talk": { t: "We Need to Talk", by: "Celeste Headlee", k: B, tr: "social" },

    // Rewire: mindset tools
    "habit-stacking": { t: "Habit stacking", by: "James Clear", k: E, tr: "line", url: "https://jamesclear.com/habit-stacking" },
    "tiny-habits": { t: "Tiny Habits", by: "BJ Fogg", k: B, tr: "line" },
    "pennebaker": { t: "Opening Up by Writing It Down", by: "James W. Pennebaker and Joshua M. Smyth", k: B, tr: "line" },
    "nhs-record": { t: "Thought record", by: "NHS Every Mind Matters", k: S, tr: "line", url: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/thought-record/" },
    "nhs-reframe": { t: "Reframing unhelpful thoughts", by: "NHS Every Mind Matters", k: S, tr: "line", url: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/reframing-unhelpful-thoughts/" },
    "nhs-sleep": { t: "Fall asleep faster and sleep better", by: "NHS Every Mind Matters", k: S, tr: "line", url: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/" },
    "woop": { t: "WOOP", by: "Gabriele Oettingen", k: S, tr: "line", url: "https://woopmylife.org/", note: "Wish, outcome, obstacle, plan. Her book is Rethinking Positive Thinking." },
    "self-compassion": { t: "Self-Compassion", by: "Kristin Neff", k: B, tr: "line" },
    "mind-over-mood": { t: "Mind Over Mood", by: "Dennis Greenberger and Christine A. Padesky", k: B, tr: "line", note: "A CBT workbook you fill in." },
    "feeling-good": { t: "Feeling Good", by: "David D. Burns", k: B, tr: "line" },
    "flourish": { t: "Flourish", by: "Martin E. P. Seligman", k: B, tr: "line" },
    "telemanas": { t: "Tele MANAS", by: "Government of India, free mental health helpline, call 14416", k: S, tr: "line", url: "https://telemanas.mohfw.gov.in/", note: "Open day and night. For when things feel heavy and you want to talk to someone trained." },

    // Backup path
    "passport": { t: "Passport Seva", by: "Government of India", k: S, tr: "backup", url: "https://www.passportindia.gov.in/" },
    "gre": { t: "GRE General Test", by: "ETS", k: S, tr: "backup", url: "https://www.ets.org/gre.html" },
    "powerprep": { t: "POWERPREP practice tests", by: "ETS", k: T, tr: "backup", url: "https://www.ets.org/gre/test-takers/general-test/prepare/powerprep.html" },
    "gregmat": { t: "GregMat", by: "GRE prep", k: C, tr: "backup", url: "https://www.gregmat.com/" },
    "ielts": { t: "IELTS", by: "official site", k: S, tr: "backup", url: "https://ielts.org/" },
    "toefl": { t: "TOEFL", by: "ETS", k: S, tr: "backup", url: "https://www.ets.org/toefl.html" },
    "daad": { t: "DAAD", by: "study in Germany", k: S, tr: "backup", url: "https://www.daad.de/en/" },
  };
  const LIB_ORDER = ["marketing", "consumer", "sales", "ai", "business", "strategy", "behavior", "neuro", "comm", "social", "line", "dsa", "careerOps", "events", "product", "distribution", "gym", "backup"];

  /* ---------- Study queues: modules of sessions. One session = one study block (about 40 minutes). ---------- */
  const read = (topic, res, n, outs) => ({ topic, res, n, verb: "Read", per: "About 25 pages.", outs });
  const watch = (topic, res, n, outs) => ({ topic, res, n, verb: "Watch", per: "About 40 minutes.", outs });
  const lab = (topic, name, n, outs) => ({ topic, name, n, verb: "Practice", per: "", outs });

  // What to produce after each session, keyed by library id (or by the lab's name). One line per session;
  // a shorter list repeats. Modules that carry their own list inline (the January ones) are not in here.
  const OUTS = {
    /* marketing */
    "made-to-stick": [
      "Simple and unexpected. Write the core message of your channel in one sentence a 12-year-old would repeat. Then find the surprise in it.",
      "Concrete and credible. Rewrite one product blurb using things people can see and count, with one detail that makes it believable.",
      "Emotional and stories. Retell your last video idea as one person's story, then check it against all six principles.",
    ],
    "kallaway": [
      "Watch two videos on hooks. Write down the structure of five hooks you notice, not the words. Rewrite the hooks of your last three videos using those structures.",
      "Watch two videos on storytelling or retention. Note where each one pulls you back in. Mark the same points in next week's script.",
    ],
    "storyworthy": [
      "Start Homework for Life tonight: one line on the most story-worthy moment of the day. Keep it going all year; it feeds your speaking reps.",
      "Find the five-second moment in one of your own stories: the instant something changed in you. Everything else in the story should lead to it.",
      "Take that story and write an opening that is the opposite of its ending. Tell it aloud in two minutes and record it.",
    ],
    "storybrand": [
      "Fill in the seven parts for Readapt: a character who wants something, a problem, a guide, a plan, a call to action, the failure avoided, the success.",
      "Rewrite the top of one landing page so the customer is the hero and you are the guide. Read it aloud and cut every sentence about yourself that doesn't help them.",
    ],
    "pixar": [
      "Do the 'what if' exercise: write three what-if questions that could start a video in your niche.",
      "Character: for your next video, write what the person in it wants and what they actually need. They are rarely the same.",
      "Structure: outline your next video with the story spine: once upon a time, every day, until one day, because of that, until finally, ever since then.",
    ],
    "One story, four formats": [
      "Pick one true story from Homework for Life. Write it as a 30-second short and as a 200-word post.",
      "Write the same story as an email and as a two-minute talk. Note what each format forced you to cut.",
    ],
    "producing-ideas": [
      "The book is short; finish it. Write the five steps in your own words and run the first two today on next week's video topic: gather material, then turn it over.",
    ],
    "steal": [
      "Start a swipe file: one folder for every hook, thumbnail and page you wish you had made. Add ten items today with one line each on why it works.",
      "Draw your creative family tree: three creators you learn from, and who each of them learned from. Study one name you didn't know.",
    ],
    "good-ideas": [
      "The adjacent possible: list five things you can build now that you couldn't a year ago, because of what you have already built.",
      "The slow hunch: start one note where half-formed ideas go. Add three today and reread it on the first Sunday of each month.",
    ],
    "hooked": [
      "Trigger. List the outside triggers your channel and app use now. Which feeling or moment in someone's day should bring them back?",
      "Action. Find the simplest thing a new user or viewer can do. Remove one step between them and it.",
      "Variable reward. What does someone get from your content that is a little different each time? Name it, and be honest if the answer is nothing.",
      "Investment. What small thing can a viewer or user put in (a preference, a saved list, a comment) that makes the next visit better for them?",
    ],
    "Habit-forming or harmful? An ethics check on your own content": [
      "Apply the book's own test: would you use this yourself, and does it improve the user's life? You are building an anti-scrolling app, so hold your content to the same standard. Write three rules for what you won't do to get attention.",
    ],
    "primalbranding": [
      "Write the first four pieces of the code for your channel: creation story, creed, icons, rituals.",
      "Write the last three: the words only your people use, who you are not for, and the leader. Mark the two weakest of the seven and plan one fix.",
    ],
    "culting": [
      "Pick one brand or community with devoted members. Write what members get from belonging that they couldn't get alone.",
      "Write how a viewer of yours could feel part of something: a name, a shared goal, a place to talk. Choose only what you would be glad to belong to yourself.",
    ],
    "true-fans": [
      "Do the arithmetic for yourself: how many true fans, paying how much a year, would cover your costs as a student? Then write what a true fan of yours gets that a casual viewer doesn't.",
    ],
    "how-brands-grow": [
      "Sharp argues that brands grow mostly by reaching more light buyers, not by squeezing loyal ones. Write what that means for a small channel: where do new people first meet you?",
      "Distinctive assets: list what makes your work recognisable in one second (a colour, a face, a phrase, a sound). Pick two and use them everywhere.",
      "Mental and physical availability: in which situations should people think of you, and how easy is it to find you and buy from you then? Fix one gap.",
    ],
    "positioning": [
      "Write your position in one sentence: for whom, in which category, and the one thing you want to own in their mind.",
      "Name three alternatives your audience already uses. Write how you differ from each without claiming to be better at everything.",
    ],
    "contagious": [
      "Social currency and triggers. What does sharing your video say about the person sharing it? What everyday cue could remind people of you?",
      "Emotion and public. Which high-energy feeling does your best video give (awe, amusement, anger at a problem)? How could use of your product be visible to others?",
      "Practical value and stories. Plan one video useful enough to send to a friend, wrapped in a story people would retell.",
    ],
    "traction": [
      "Bullseye: skim all 19 channels and write one idea for each. Circle the six that seem plausible.",
      "Pick three and design a cheap test for each, with a number that would count as working. Run the first test this week.",
    ],
    "paddy": [
      "Watch one channel breakdown. Write the three decisions that drove the growth, then look for the same three decisions in your own last five videos.",
    ],
    "hubspot-content": [
      "From the lessons on planning: write a one-page content framework: who it is for, the three pillars, and how an idea becomes a finished piece.",
      "From the lessons on topics: map one pillar into a main page and five supporting pieces that link to it.",
      "From the lessons on repurposing and promotion: take one long video and plan five smaller pieces from it.",
    ],
    "everybody-writes": [
      "Write an ugly first draft of your next newsletter issue in 20 minutes, then rewrite it for one specific reader.",
      "Edit one old post: move the most important line to the top and cut a quarter of the words.",
    ],
    "Write a content strategy doc for a real brand (yours, a club or a startup)": [
      "One page: audience, promise, pillars, formats, weekly rhythm, and the one number you will watch. If it is for a club or a startup, send it to them.",
    ],

    /* sales */
    "Cold outreach lab": [
      "List ten people or small businesses your prompt pack or template could help. For each, write one specific line that shows you looked at their work.",
      "Send all ten, one at a time. Three sentences: the specific line, what you made, one easy question. No links unless asked.",
      "Follow up once with anyone who hasn't replied. Log replies, questions and sales. Rewrite the message using what you learned.",
    ],
    "never-split": [
      "Mirroring: in one conversation today, repeat the last few words the other person said as a question, then stay quiet. Note what they added.",
      "Labelling: twice today, name a feeling you notice ('it sounds like...'). It is for understanding people, not steering them.",
      "Getting to 'that's right': summarise someone's view so well that they say so. Try it in a disagreement with a friend.",
      "Calibrated questions: write five 'how' and 'what' questions for your next ask, for example a stipend, a deadline or a collaboration.",
      "Prepare one real negotiation on a page: what you want, what they need, your questions, and the point at which you walk away.",
      "Role-play that negotiation with a friend, then swap sides. Write what the other side wanted that you hadn't guessed.",
    ],
    "boron": [
      "Halbert puts the market before the words. Write who is already hungry for what you make and where they can be reached.",
      "Copy one great sales letter or landing page out by hand. Note where it made you want to keep reading.",
      "Write attention, interest, desire and action for your prompt pack: one paragraph each.",
      "Write 20 headlines for one product. Pick the best three and test two of them as post openers.",
    ],
    "offers": [
      "The value equation: for your main product, write the dream outcome, how likely buyers think it is, how long it takes and how much effort it needs. Improve one of the four.",
      "List every problem a buyer hits before, during and after using the product. Write a solution next to each.",
      "Trim and stack: keep the solutions that are cheap for you and valuable for them. That list is your offer.",
      "Add one honest reason to act now and one guarantee you can actually keep. No fake scarcity.",
      "Name the offer so the buyer and the result are in the name. Rewrite the sales page around it.",
    ],
    "spin": [
      "Situation and problem questions: write five of each for a student with ADHD or dyslexia who might use Readapt.",
      "Implication questions: for each problem, write a question that explores what it costs them.",
      "Need-payoff questions: write questions that let the buyer say the benefit in their own words.",
      "Use the four types in one real conversation this week. Listen more than you talk.",
      "Write what you would count as a real next step after a sales conversation, as opposed to a polite 'let's stay in touch'.",
    ],
    "Objection role-play with a friend": [
      "Write the five objections you hear or fear most: too expensive, no time, I can do it myself, not now, I don't trust it.",
      "Write an honest answer to each. If an objection is true for that person, the answer is 'then this isn't for you'.",
      "Role-play with a friend: they object, you answer. Record it and swap roles.",
      "Put the best answers into your sales page as questions and answers.",
    ],
    "ogilvy": [
      "Do the homework Ogilvy insists on: spend this session only studying one product and its buyer. Write 20 facts.",
      "Write ten headlines that promise a benefit. Ogilvy held that the headline does most of the work.",
      "Write long copy for one product: 300 words of facts and specifics. Compare it with your short version.",
      "Pick two ads from the book that you admire. Write what each is really selling.",
      "Set up one small test: two headlines or two first images on the same page. Decide in advance how you will judge it.",
    ],
    "pre-suasion": [
      "Cialdini's idea is that what people attend to just before a message shapes how they receive it. Find three examples on sites or in shops you use.",
      "Look at what a visitor sees in the three seconds before your offer. Does it point at the thing your product is best at?",
      "Write the opening question of your sales page so that it brings the buyer's own goal to mind.",
      "Find one example that crosses the line into manipulation. Write where that line is for you.",
      "Change one thing at the top of a page of yours and note the reason in your decision journal.",
    ],
    "pitch-anything": [
      "Write your internship pitch so the big idea comes in the first minute: what you built, for whom, and why it matters now.",
      "Cut the pitch to what a tired listener would keep: simple, visual, new.",
      "Take what makes a pitch clear from this book and leave the status games. Write which advice you will use and which you won't.",
      "Deliver the pitch to a friend in three minutes. Ask what they remember an hour later.",
    ],
    "Cold outreach lab, round two": [
      "Ten new people, for a different product than round one. Use the best-performing message from round one as the base.",
      "Send them. This time end with a clear, small ask: a reply, a look, a ten-minute call.",
      "Compare the reply rates of the two rounds. Write the three rules of outreach that work for you.",
    ],
    "Sales page teardown": [
      "Pick one sales page that made you want to buy. Outline it section by section: what each part does.",
      "Mark where it handles price, proof and doubt. Note anything that feels dishonest.",
      "Rebuild your weakest sales page on that skeleton with your own true content.",
    ],

    /* ai */
    "zero-to-hero": [
      "These videos are long; a session covers about 40 minutes of one. First video, micrograd: write what a derivative tells you, using a small nudge to one input and the change in the output.",
      "Micrograd. Build the Value object yourself, with add and multiply, and print a small expression graph.",
      "Micrograd. Implement the backward pass for each operation and check one gradient by hand.",
      "Micrograd. Train the tiny network on the toy data and watch the loss fall. Write what the learning rate did.",
      "Second video, makemore. Build the table of letter-pair counts for the names dataset and sample five names from it.",
      "Makemore. Write what the loss (negative log likelihood) measures, in three sentences.",
      "Makemore. Rebuild the same model as a one-layer network and confirm that its loss approaches the counting version.",
      "Third video, the MLP. Draw the model: embeddings, hidden layer, output. Label the shapes.",
      "The MLP. Train it, split the data into training, dev and test sets, and write why the split matters.",
      "The GPT video. Write what self-attention lets a token do, in plain words.",
      "The GPT video. Code along up to one working attention block. Type it; don't copy and paste.",
      "The GPT video. Generate text from your small model. Write how this connects to the models AgentCore calls.",
    ],
    "effective-agents": [
      "List the patterns the essay names (prompt chaining, routing, parallelisation, orchestrator and workers, evaluator and optimiser) and mark which ones AgentCore uses. Note where a simpler pattern would do.",
    ],
    "Apply it to AgentCore": [
      "Draw AgentCore's current flow on one page: inputs, model calls, tools, outputs. Mark each step with the pattern it uses.",
      "Find the step that fails most often. Write three real inputs that break it.",
      "Simplify one part: where the task allows it, replace an open-ended loop with a fixed sequence.",
      "Improve one tool: a clearer name, a clearer description, clearer errors. Rerun the three failing inputs.",
      "Write a short before-and-after note: what changed and what got better. It becomes part of the AgentCore write-up.",
    ],
    "hf-agents": [
      "Unit 1. Write what an agent is in your own words: a model, tools, and the loop of think, act, observe.",
      "Unit 1. Build and run the first small agent from the course.",
      "Unit 2. Read how the frameworks differ and pick one to go deeper on. Write why.",
      "Unit 2. In that framework, build one agent that uses a tool you wrote yourself.",
      "Unit 3. Follow the retrieval use case and note how the agent decides when to look something up.",
      "Final unit. Start the final assignment. The certificate is optional; getting one agent to answer a few test questions is the goal.",
    ],
    "fastai": [
      "Lesson 1. Watch the first half and run the notebook as it is.",
      "Lesson 1. Train an image classifier on two categories of your own choosing.",
      "Lesson 2. Watch the lesson on putting a model into production.",
      "Lesson 2. Put your classifier online as a small demo and send the link to one friend.",
      "Lesson 3. Watch the lesson on how a neural net learns. Write gradient descent in five lines of your own.",
      "Lesson 3. In a notebook, fit a simple function with gradient descent by hand.",
      "Lesson 4. Watch the lesson on language models and fine-tuning.",
      "Lesson 4. Fine-tune a small text model on a tiny dataset of your own. Write what surprised you.",
    ],
    "dlai": [
      "Browse the catalogue and choose one short course that helps AgentCore or Readapt directly. Do the first half.",
      "Finish the course and run every notebook yourself.",
      "Apply one technique from the course to your own project.",
      "Write a 200-word note on what you applied and what changed. Post it.",
    ],
    "ddia": [
      "Chapter 1. You will not finish this book in eight sessions; read chapters 1, 2, 3, 5 and 7. Today, write what reliable, scalable and maintainable would each mean for Readapt.",
      "Chapter 2. Relational or document model: which fits each of your projects, and why?",
      "Chapter 3, first half. Explain in five sentences how a log-structured store differs from a B-tree.",
      "Chapter 3, second half. Write the difference between a database built for transactions and one built for analytics.",
      "Chapter 5, first half. Draw leader and follower replication, and what happens when the leader fails.",
      "Chapter 5, second half. Write one bug a user could see because of replication lag.",
      "Chapter 7, first half. Explain each letter of ACID with an example from an app you use.",
      "Chapter 7, second half. Describe one race condition and the isolation level that prevents it. These chapters are interview material; keep the notes.",
    ],
    "Write evals for your agent": [
      "Collect 20 real inputs for AgentCore, each with the output you would accept.",
      "Write a script that runs all 20 and marks each one pass or fail by a rule you can explain.",
      "Change one prompt or tool, rerun the 20, and record before and after. Keep the set and add to it whenever something breaks.",
    ],
    "Write up the spike project and publish it": [
      "Write 500 words: what you built, the eval numbers, what failed, what is next. Publish it on your blog and link it from your resume.",
    ],

    /* business */
    "mom-test": [
      "Write five questions about what someone who finds reading hard actually did the last time they had a long text to read, not what they say they would do.",
      "List the three kinds of bad data from the book (compliments, fluff, ideas) and find one of each in a conversation you have already had.",
      "Write what real commitment from a customer would look like for Readapt: time, reputation or money.",
      "Plan five conversations: who, where you will find them, your three questions. The next lab is those conversations.",
    ],
    "Talk to five possible customers": [
      "Have conversations one and two. Ask about their last week, not about your idea. Take notes in their words.",
      "Have conversations three and four.",
      "Have conversation five. Then sort all the notes and pull out the problems that came up twice or more.",
      "Write one page: what you learned, what surprised you, what you will change. Add everyone to the People page.",
    ],
    "lean-startup": [
      "Write the riskiest assumption behind Readapt as a statement that could turn out false.",
      "Design the smallest test of it: what you would build or fake, and for how long.",
      "Choose one number that shows real progress and one vanity number you will stop looking at.",
      "Run the build, measure, learn loop once on a small feature this week.",
      "Write the conditions under which you would change direction, and those under which you would stay the course.",
    ],
    "minimalist": [
      "Community first: name the communities you are already part of and one problem you keep seeing in them.",
      "Build as little as possible: describe how you could solve that problem by hand for one person before writing any code.",
      "Your first hundred customers: list where your first ten came from, or will come from, person by person.",
      "Write what 'enough' looks like for one product: income, hours, and what you would refuse to do for growth.",
    ],
    "startup-school": [
      "Find the lesson on getting and evaluating ideas. Score your three projects on how often the problem happens and how much it hurts.",
      "Find the lesson on talking to users. Compare it with The Mom Test and rewrite your interview questions.",
      "Find the lesson on building an MVP. Write what you would cut from Readapt if you had to launch in a week.",
      "Find the lesson on launching. Write a one-line description of each product that a stranger would understand.",
      "Find the lesson on pricing or business models. Write which model each of your products uses.",
      "Find the lesson on goals and metrics. Choose one weekly number for each live product.",
    ],
    "Unit economics and pricing for your products": [
      "For each product: price, payment fees, tools, and your time per sale. What is left?",
      "For Readapt: cost per AI summary, average summaries per user, and the price that covers it with a margin.",
      "Look at how five similar products are priced. Where do you sit, and is that on purpose?",
      "Change one price or one plan based on these numbers, and note the reason in your decision journal.",
    ],
    "zero-to-one": [
      "Answer the book's opening question for yourself: what do you believe about your field that few people around you agree with?",
      "Write the small market one of your products could own completely before growing.",
      "Thiel argues that distribution matters as much as product. Write how each of your products actually reaches people.",
      "Run the book's seven questions on Readapt. Mark the ones you can't answer yet.",
    ],
    "psych-money": [
      "Write your own money story: what your family and surroundings taught you about money, and one belief you want to examine.",
      "Write what 'enough' means for you this year, in rupees and in time.",
      "Housel separates getting money from keeping it. Write the habits each one needs. Habits only; no products.",
      "Write three money rules for your side income, for example: track everything, keep costs low, set some aside before spending. These are habits, not investment choices.",
    ],
    "varsity": [
      "Read the introductory chapters on what a share is and how dividends work. Write a one-page explainer in your own words. Study only; no money moves.",
      "Write three questions a careful person would ask before relying on dividends, and three risks. Study only; this plan gives no advice on what to buy.",
    ],
    "sebi": [
      "Read the investor education material on bonds and other fixed-income products. Write how lending earns a return and where the risk sits. Study only.",
      "Read the regulator's cautions to investors. Write five warning signs of a risky or fraudulent lending offer. Study only; no money moves.",
    ],
    "icann": [
      "Read how domain names, registries and registrars work. Draw the path from registering a name to a site loading.",
      "Write how the resale market for domains works and three ways people lose money in it. Study only; no buying to resell in this plan. You will use this when you choose a domain for this site.",
    ],
    "How online income is taxed and invoiced in India: read up, then ask a CA": [
      "Read what the official income tax and GST portals say about income from freelancing and digital sales. Write down the questions you can't answer; don't guess the answers.",
      "Take the questions to a chartered accountant, or to a senior who has done this properly. Write down what they said and set up your ledger to match.",
    ],
    "naval": [
      "Specific knowledge: write what you know or can do that feels like play to you and looks like work to others.",
      "Leverage: list which forms you already use (code, media) and one way to use each better.",
      "Judgment: write three decisions from this year, what you knew at the time, and which you would repeat.",
    ],

    /* consumer psychology */
    "predictably": [
      "Relativity: find a pricing page that uses a middle option to make another look good. Sketch your own three options honestly.",
      "Anchoring: note the first number a buyer sees on your page. Is it the one you want them to compare everything with?",
      "The pull of free: find one case where 'free' made you choose worse. What should be free in your products, and why?",
      "Social and market norms: which of your relationships with viewers run on goodwill, and where would bringing in money damage that?",
      "Self-control: design one commitment device for yourself this week. Your own app is one.",
      "Ownership: how could someone feel a product is theirs before buying (a trial, a saved draft)? Keep it honest.",
    ],
    "alchemy": [
      "Sutherland argues that things can work for reasons that aren't logical. Find one product you love for a reason that makes no sense on a spreadsheet.",
      "Signalling: what does the effort visible in your work tell a viewer? Where does looking cheap cost you trust?",
      "Write one problem of yours where the sensible fixes have failed. List three odd fixes you could test cheaply.",
      "Reframing: describe one product of yours in a different frame, without changing the product.",
      "Find one example where a small detail of presentation changed how you felt about quality.",
      "Pick one of the odd fixes from session three and run it. Write what happened.",
    ],
    "tfs": [
      "Two systems: catch three snap judgments you made today. Which were right?",
      "Attention and effort: note when in the day hard thinking is easiest for you. Put DSA there.",
      "Anchoring: find one number that anchored you this week, in a shop, a negotiation or an estimate.",
      "Availability: what did you judge as common or likely just because examples came to mind easily?",
      "Base rates: before your next prediction (a video's views, an application's result), write the typical outcome first.",
      "Regression to the mean: look at your best and worst videos. How much was skill, and how much was an unusual day?",
      "Overconfidence: write three forecasts for next month with a percentage each. Check them in a month.",
      "The planning fallacy: compare how long your last three projects took with what you expected. Adjust your next estimate by that ratio.",
      "Loss aversion and framing: rewrite one message of yours as a gain and as a loss avoided. Which is more honest?",
      "The two selves: what will you remember of this month, the average day or the peak and the end? Plan one good ending this week.",
    ],
    "choice-factory": [
      "Pick two biases from today's chapters. Find a real ad or page that uses each.",
      "Distinctiveness: what would make your thumbnail the odd one out in a row of ten?",
      "The pratfall effect: write one honest flaw of your product that would make it more believable.",
      "Price: how does the comparison a buyer makes change what your price feels like? Change the comparison, not the truth.",
      "Choose one bias and design a small test on your own page. Decide the measure before you run it.",
    ],
    "Ad and landing page teardown": [
      "Tear down one landing page in your niche: mark every lever from Influence and name it.",
      "Tear down one ad you were shown this week. What does it assume about you?",
      "Tear down one checkout flow. Where does it reduce doubt, and where does it add pressure?",
      "Tear down one page that felt manipulative. Write exactly which element crossed the line.",
      "Tear down your own best page with the same honesty.",
      "Fix the three weakest points you found on your own page.",
    ],
    "yale-psych": [
      "Foundations and the brain. Write one thing you believed about the mind that the lecture complicates.",
      "Freud and Skinner. Write one idea from each that survived and one that didn't.",
      "Development and language. Note one thing children know earlier than you expected.",
      "Perception, attention and memory. Write how memory's errors should change the way you study.",
      "Emotions. Write what emotions are for, with one example from your week.",
      "Social psychology. Pick one finding and say where you have seen it happen on campus.",
      "Differences between people. Write what the lectures say personality and intelligence tests can and cannot tell you.",
      "Mental illness and happiness. Write one thing the evidence says helps wellbeing that you could do this week.",
    ],
    "why-we-buy": [
      "Underhill watches what shoppers actually do. Watch a friend use your site, or a screen recording of someone doing so, and note where they hesitate.",
      "He describes an entrance zone where people aren't ready to take things in. What is at the very top of your page, and is it wasted?",
      "Signs have to be read in seconds. Read only the headings on your page: do they tell the whole story?",
      "Write the conversion rate for one page (visitors who act, divided by all visitors) and one change to test.",
    ],

    /* human behavior */
    "atomic": [
      "Make it obvious: write the cue for each habit in this plan. Where and when, exactly?",
      "Make it attractive: pair one hard habit with something you enjoy.",
      "Make it easy: apply the two-minute rule to the habit you skip most.",
      "Make it satisfying: this site's checkboxes are a habit tracker. Add one small reward for a full week.",
    ],
    "win-friends": [
      "Go one full day without criticising or complaining aloud. Note how often you wanted to.",
      "Give honest, specific appreciation to three people today. It has to be true.",
      "Be the one who asks. In one conversation, learn three things about the other person and use their name.",
      "Next time you disagree, state the other person's view fairly before your own. If you are wrong, say so quickly.",
    ],
    "human-nature": [
      "Read this book as a mirror, not as a manual for handling people. Today, write one recent decision where emotion led and reasons followed.",
      "Empathy: pick someone you find difficult. Write their situation from their side, as fairly as you can.",
      "Roles: note which version of yourself you present in class, at home and online. Which is closest to how you feel?",
      "Character: write one pattern that keeps repeating in your own life. A pattern is information, not a verdict.",
      "Short-term thinking: name one thing you do for today's comfort that costs next year's self.",
      "Defensiveness: recall the last feedback that stung and write what was true in it. Use this book to understand yourself and be patient with others; if a passage reads like a tactic for working someone, leave it.",
    ],
    "meaning": [
      "Frankl describes three sources of meaning: what you make or do, what you experience and whom you love, and the stance you take toward hardship. Write one of each from your own life.",
      "Write one hard thing from this year and the meaning you choose to take from it. Share it with someone you trust if you can.",
    ],

    /* neuroscience */
    "the-brain": [
      "Who am I: write how your brain at 15 differed from now, and one habit you are wiring in this year.",
      "What is reality: note one time today when your brain filled in something that wasn't there.",
      "Who is in control, and how do I decide: catch one choice you made on autopilot. Was it a good default?",
      "Do I need you: write how being around people changed your mood this week. Link it to the people reps.",
    ],
    "why-we-sleep": [
      "Write your real sleep and wake times for the last seven days. No judgment; just the numbers.",
      "Explain in your own words the two things that make you sleepy: the body clock, and the pressure that builds while you are awake. Note where caffeine fits.",
      "Sleep and learning: plan your DSA so that a night's sleep falls between learning a pattern and reviewing it.",
      "Choose one change for the next two weeks (a fixed wake time is the usual first one) and track it. Some of the book's stronger claims are disputed; the basics are not.",
    ],
    "dopamine": [
      "Lembke describes pleasure and pain as a balance. Write one thing you reach for that leaves you lower afterwards.",
      "Self-binding: put one barrier of time, place or type between you and that thing. Your app is one such barrier.",
      "Try a short, defined break from one high-pull habit and write how days two and three felt. If a habit feels out of control, talk to a professional; a book is not treatment.",
    ],
    "huberman": [
      "Pick one episode on sleep. Write the two suggestions with the strongest evidence behind them and leave the rest for now.",
      "Pick one episode on focus. Design a 90-minute work block from it and try it on DSA.",
      "Pick one episode on learning. Compare its advice with what you already do. Treat every protocol as something to test, not as settled fact.",
    ],
    "mit-brain": [
      "Watch the first lecture. Write the questions the course sets out to answer and which one you care about most.",
      "Watch the next lecture. Write one method scientists use to study the brain and what it can't tell them. If this pulls you in, the full course is a 2028 project.",
    ],

    /* strategy */
    "mental-models": [
      "The map is not the territory: where is your plan for this year a map that reality has already corrected?",
      "Circle of competence: draw yours. What is inside, what is at the edge, what is outside?",
      "First principles: take one belief about getting an internship and break it down to what must actually be true.",
      "Second-order thinking: for one decision this week, write the consequence, then the consequence of that.",
      "Inversion: write how you would guarantee failing 2027. Then check which of those you are already doing.",
    ],
    "bets": [
      "Resulting: find one decision you judged by its outcome. Was the decision itself good?",
      "Put a percentage on three beliefs about your year. Notice how that changes the way you hold them.",
      "Find one person who will tell you when you are wrong, and ask them to.",
      "Run a pre-mortem on your biggest goal: it is December and it failed. Write why.",
    ],
    "systems": [
      "Stocks and flows: draw your attention as a stock. What fills it and what drains it?",
      "Feedback loops: find one reinforcing loop in your channel and one balancing loop in your habits.",
      "Delays: which of your efforts pay off months later? Write how you will keep going in the gap.",
      "Traps: find one place where you are fixing symptoms, not the system.",
      "Leverage points: write the one small change that would move the most in your week.",
    ],
    "art-of-strategy": [
      "Look forward and reason backward: start from an offer letter and trace the steps back to today.",
      "The prisoner's dilemma: find one situation with classmates or teammates where everyone acting alone leaves everyone worse off.",
      "Dominant strategies: is there a move that is good for you whatever others do? Write it.",
      "Commitments: what could you commit to publicly so that backing out becomes costly?",
      "Signalling: what does a recruiter infer from your GitHub in thirty seconds?",
      "Bargaining: before your next negotiation, write your alternative and theirs.",
    ],
    "Decision journal review": [
      "Read every entry in your decision journal so far. Mark each: good process or bad, good outcome or bad.",
      "Write the two mistakes you repeat and one rule that would catch each.",
    ],
    "seven-powers": [
      "Scale and network effects: does either apply to anything you are building?",
      "Counter-positioning: what could you do that a bigger player won't, because it would hurt their existing business?",
      "Switching costs: what would a user lose by leaving your product? Is that value to them, or a trap?",
      "Brand and cornered resource: what do you have that others can't easily copy?",
      "Process power: what do you do better each time you repeat it? Then pick one company you admire and name its power.",
    ],
    "poor-charlie": [
      "Write your latticework: ten ideas from different subjects that you actually use.",
      "Invert one goal, as Munger advises: what would make it certain to fail?",
      "From the talk on human misjudgment, pick three tendencies you see in yourself.",
      "Write a five-item checklist for one decision you make often.",
      "Incentives: for one situation that confuses you, ask who is rewarded for what.",
    ],
    "range": [
      "Kind and wicked learning environments: which is DSA, and which is building a business? What does that mean for how you practise each?",
      "Sampling: list what you have tried in the last three years. What did each teach you about fit?",
      "Analogies: solve one problem in your project by borrowing from a different field.",
      "Epstein describes learning that feels slow but lasts. Add spacing and mixing to this week's DSA review.",
    ],
    "deep-work": [
      "Work deeply: pick your ritual: where, how long, what rules. Do one 60-minute block today.",
      "Embrace boredom: take one walk or commute with no phone. Note what came up.",
      "Social media: list what each platform gives you as a creator and what it costs you. Decide how you will use each one.",
      "Drain the shallows: schedule tomorrow in blocks. Count the shallow hours.",
    ],
    "aggregation": [
      "Write the theory in your own words: who controls demand, and what happens to suppliers.",
      "Apply it to YouTube and to an app store: where are you a supplier, and what does that mean for owning your audience? This is why you have a newsletter.",
    ],
    "Strategy teardown of one company you admire": [
      "Pick the company. Write its diagnosis: what problem did it see that others missed?",
      "Write its guiding policy and three actions that fit it.",
      "Name its power, in Helmer's terms, and its weakest point.",
      "Write 500 words and publish them. It is a writing sample for interviews.",
    ],
  };

  const MODULES = {
    marketing: [
      read("Organic marketing 101", "this-is-marketing", 5, [
        "Write your smallest viable audience for the channel in one sentence: who exactly, and what change you help them make.",
        "Write the 'people like us do things like this' line for that audience.",
        "List five places your audience already gathers online. Join two of them.",
        "Rewrite your channel description and one product blurb around the change you promise, not the features.",
        "Write a one-page organic plan: audience, promise, two platforms, weekly rhythm.",
      ]),
      read("How to command attention", "made-to-stick", 3),
      watch("How to command attention", "kallaway", 2),
      read("A six-step story playbook", "storyworthy", 3),
      read("A six-step story playbook", "storybrand", 2),
      watch("Adaptive storytelling", "pixar", 3),
      lab("Adaptive storytelling", "One story, four formats", 2),
      read("The art of great ideas", "producing-ideas", 1),
      read("The art of great ideas", "steal", 2),
      read("The art of great ideas", "good-ideas", 2),
      read("The science of addictive content", "hooked", 4),
      lab("The science of addictive content", "Habit-forming or harmful? An ethics check on your own content", 1),
      read("Why fans turn cult-like", "primalbranding", 2),
      read("Why fans turn cult-like", "culting", 2),
      read("Why fans turn cult-like", "true-fans", 1),
      read("Growing a massive brand", "how-brands-grow", 3),
      read("Growing a massive brand", "positioning", 2),
      read("Distribution 101: reaching a million people organically", "contagious", 3),
      read("Distribution 101: reaching a million people organically", "traction", 2),
      watch("Distribution 101: reaching a million people organically", "paddy", 1),
      watch("Head of content roadmap", "hubspot-content", 3),
      read("Head of content roadmap", "everybody-writes", 2),
      lab("Head of content roadmap", "Write a content strategy doc for a real brand (yours, a club or a startup)", 1),
    ],
    sales: [
      read("Everyone sells", "to-sell", 5, [
        "List every time you sold something this week without money changing hands (an idea, a plan, yourself). Redo the weakest one.",
        "Write a one-word pitch, a question pitch and a subject-line pitch for your prompt pack.",
        "In one conversation today, speak 30 percent of the time and ask questions the other 70.",
        "Collect five rejections on purpose this week by asking for small things. Log each one.",
        "Write a 30-second pitch for yourself as an intern and say it aloud twice.",
      ]),
      lab("Cold outreach", "Cold outreach lab", 3),
      read("Negotiation", "never-split", 6),
      read("Copywriting", "boron", 4),
      read("Offers", "offers", 5),
      read("Selling by asking", "spin", 5),
      lab("Objections", "Objection role-play with a friend", 4),
      read("Advertising", "ogilvy", 5),
      read("Setting the stage", "pre-suasion", 5),
      read("Pitching", "pitch-anything", 4),
      lab("Cold outreach", "Cold outreach lab, round two", 3),
      lab("Teardown", "Sales page teardown", 3),
    ],
    ai: [
      watch("How neural networks work", "3b1b", 4, [
        "Draw a three-layer network by hand and label the weights, biases and activations.",
        "Explain gradient descent in five sentences in your notes. No formulas.",
        "Write what backpropagation computes, in your own words, and mark exactly where your understanding breaks.",
        "Watch the chapters on transformers and attention. Write how they connect to the models AgentCore calls.",
      ]),
      watch("Build it from scratch", "zero-to-hero", 12),
      read("Agents", "effective-agents", 1),
      lab("Agents", "Apply it to AgentCore", 5),
      watch("Agents", "hf-agents", 6),
      watch("Deep learning in practice", "fastai", 8),
      watch("One focused short course", "dlai", 4),
      read("Systems", "ddia", 8),
      lab("Evals", "Write evals for your agent", 3),
      lab("Ship", "Write up the spike project and publish it", 1),
    ],
    business: [
      read("How a business works", "personal-mba", 6, [
        "Name the five parts of every business (value creation, marketing, sales, value delivery, finance) and fill each in for your prompt pack.",
        "List ten things people around you pay for every month. Which need could you serve?",
        "Write the value delivery for your first product: what happens in the ten minutes after someone pays?",
        "Work out break-even for one product: costs, price, units.",
        "Pick one idea from today's reading and change one thing in your product page because of it.",
        "Write a one-page business sketch for Readapt.",
      ]),
      read("Talking to customers", "mom-test", 4),
      lab("Talking to customers", "Talk to five possible customers", 4),
      read("Build, measure, learn", "lean-startup", 5),
      read("Small and profitable", "minimalist", 4),
      watch("Starting up", "startup-school", 6),
      lab("Numbers", "Unit economics and pricing for your products", 4),
      read("Thinking about what to build", "zero-to-one", 4),
      read("Money and behaviour", "psych-money", 4),
      read("Study only: how dividends work", "varsity", 2),
      read("Study only: how lending and fixed income work", "sebi", 2),
      read("Study only: how the domain aftermarket works", "icann", 2),
      lab("Paperwork", "How online income is taxed and invoiced in India: read up, then ask a CA", 2),
      read("Leverage and judgment", "naval", 3),
    ],
    consumer: [
      read("The levers of influence", "influence", 8, [
        "Find one ad or landing page that uses reciprocity. Screenshot it and write why it works.",
        "Commitment and consistency: find a product that gets a small yes first. How could your link page do the same?",
        "Social proof: collect three real pieces of proof you already have (comments, users, numbers). No invented ones.",
        "Liking: rewrite your About line so a stranger finds common ground in five seconds.",
        "Authority: what are you honestly credible on at this stage? Write it down.",
        "Scarcity: find one honest example and one manipulative one. Note the difference.",
        "Teardown: mark every lever used on one top creator's sales page.",
        "Write your own rules: which levers you will use and which you won't.",
      ]),
      read("Irrational on schedule", "predictably", 6),
      read("Why logic isn't enough", "alchemy", 6),
      read("Two systems", "tfs", 10),
      read("Biases in the wild", "choice-factory", 5),
      lab("Teardown", "Ad and landing page teardown", 6),
      watch("Psychology foundations", "yale-psych", 8),
      read("How people shop", "why-we-buy", 4),
    ],
    behavior: [
      watch("Behavior from every angle", "sapolsky", 10, [
        "Write, in your own words, why Sapolsky warns against explaining behavior from one category alone. Add one example of you judging someone that way.",
        "Pick one thing you saw someone do today. Give three explanations at different timescales: seconds before, years before, long before they were born.",
        "Explain one idea from the lecture to a friend in two minutes.",
      ]),
      read("Habits", "atomic", 4),
      read("People skills", "win-friends", 4),
      read("Reading people", "human-nature", 6),
      read("Meaning", "meaning", 2),
    ],
    neuro: [
      watch("How the brain works", "brain-course", 10, [
        "Draw the part of the nervous system covered today and label it from memory.",
        "Write one everyday thing this explains: stage fright, sleepiness after lunch, a habit you can't shake.",
        "Teach one idea from the lecture out loud for two minutes.",
      ]),
      read("You and your brain", "the-brain", 4),
      read("Sleep", "why-we-sleep", 4),
      read("Reward", "dopamine", 3),
      watch("Focus, learning and sleep basics", "huberman", 3),
      watch("A taste of the real course", "mit-brain", 2),
    ],
    strategy: [
      read("What strategy is", "good-strategy", 6, [
        "Write the diagnosis for your 2027: what is the real obstacle between you and an internship?",
        "Guiding policy: one sentence on how you will deal with that obstacle.",
        "Coherent actions: three actions that reinforce each other. Check them against this week's plan.",
        "Find one piece of fluff, in a company's strategy statement or in your own goals. Rewrite it so it says something.",
        "Apply diagnosis, guiding policy and coherent actions to your channel.",
        "Write a one-page strategy for the next camp.",
      ]),
      read("Mental models", "mental-models", 5),
      read("Deciding under uncertainty", "bets", 4),
      read("Systems", "systems", 5),
      read("Game theory", "art-of-strategy", 6),
      lab("Review", "Decision journal review", 2),
      read("Business moats", "seven-powers", 5),
      read("Worldly wisdom", "poor-charlie", 5),
      read("Why generalists win", "range", 4),
      read("Focus", "deep-work", 4),
      read("How the internet reshapes markets", "aggregation", 2),
      lab("Teardown", "Strategy teardown of one company you admire", 4),
    ],
  };

  function expandModules(track) {
    const units = [];
    MODULES[track].forEach((m) => {
      const r = m.res ? LIB[m.res] : null;
      const outs = m.outs || OUTS[m.res || m.name];
      for (let k = 1; k <= m.n; k++) {
        const out = outs[(k - 1) % outs.length];
        const name = r ? `${m.verb} ${r.t}` : m.name;
        units.push({
          track,
          t: m.n > 1 ? `${name}, session ${k} of ${m.n}` : name,
          d: `${m.topic}. ${m.per ? m.per + " " : ""}Then: ${out}`,
          res: m.res || null,
        });
      }
    });
    return units;
  }

  /* ---------- DSA queue: foundations, then the NeetCode 150 in roadmap order ---------- */
  const DSA_FOUNDATIONS = [
    ["Pick one language and set up", "Choose C++, Java or Python and stay with it all year. Set up your editor, a LeetCode account and a 'mistakes log' doc. Solve two of the easiest problems you can find."],
    ["Big-O in plain words", "Watch one introduction to time complexity (NeetCode or Abdul Bari). Then write five small loops and label each one's complexity."],
    ["Arrays and strings from scratch", "Write, without help: traverse, reverse, find the largest and smallest, count occurrences."],
    ["Logic building with patterns", "Striver's A2Z sheet, Step 1, pattern problems. Do eight."],
    ["Basic maths", "Count digits, reverse a number, palindrome check, GCD, primes (A2Z Step 1)."],
    ["Recursion 1", "Print 1 to N, sum of N numbers and factorial, all recursively. Say the base case out loud before you code."],
    ["Recursion 2", "Reverse an array, palindrome check and Fibonacci recursively. Draw the call stack on paper for one of them."],
    ["Hashing basics", "Count how often each element appears using a map or dictionary (A2Z Step 1, basic hashing)."],
    ["Sorting 1", "Implement selection, bubble and insertion sort. Trace one by hand on five numbers."],
    ["Sorting 2", "Implement merge sort and trace it on paper."],
    ["Sorting 3", "Implement quick sort. Write two lines on when you would use each sort."],
    ["Strings", "Anagram check, character frequency, reverse the words in a sentence."],
    ["First timed pair", "Two easy LeetCode problems, 25 minutes each. Log every mistake."],
    ["2D arrays", "Traverse a matrix row-wise and column-wise; transpose it."],
    ["Linked list from scratch", "Build a singly linked list with insert, delete and print."],
    ["Stack and queue from scratch", "Implement both with arrays. Name one real use of each."],
    ["Binary search from scratch", "Implement it iteratively, then solve 'search insert position'."],
    ["Trees from scratch", "Build a binary tree and write the three traversals recursively."],
    ["Review day", "Redo the three hardest items from the last 18 sessions without notes."],
    ["Checkpoint", "Three easy LeetCode problems in 60 minutes. If you solve fewer than two, repeat sessions 6 to 12 before moving on. This gate is honest on purpose."],
  ];
  const NEETCODE = [
    ["Arrays and Hashing", 9, "a hash map for counting and lookup, and a hash set for 'seen before'"], ["Two Pointers", 5, "a sorted array with one pointer at each end, moving inward"], ["Stack", 7, "push and pop, then a monotonic stack that finds the next greater element"], ["Binary Search", 7, "the lo, hi, mid loop without off-by-one errors"], ["Sliding Window", 6, "a window that grows on the right and shrinks on the left when it breaks a rule"],
    ["Linked List", 11, "reversing a list, fast and slow pointers, and a dummy head node"], ["Trees", 15, "depth-first traversal with recursion and level-order traversal with a queue"], ["Tries", 3, "a trie node with children, plus insert, search and startsWith"], ["Heap and Priority Queue", 7, "your language's heap for min and max, and keeping the top k items"], ["Backtracking", 9, "choose, explore, undo, for all subsets and all permutations"],
    ["Graphs", 13, "an adjacency list, depth-first and breadth-first search on a grid, and a visited set"], ["1-D Dynamic Programming", 12, "climbing stairs three ways: plain recursion, with a memo, then a table"], ["Intervals", 6, "sorting intervals by start and merging the ones that overlap"], ["Greedy", 8, "the running-best pattern for maximum subarray, with one sentence on why the greedy choice is safe"], ["Advanced Graphs", 6, "Dijkstra's shortest path with a heap, and a minimum spanning tree"],
    ["2-D Dynamic Programming", 11, "a grid table for unique paths, then longest common subsequence"], ["Bit Manipulation", 7, "AND, OR, XOR and shifts, and XOR to cancel pairs"], ["Math and Geometry", 8, "rotating a matrix and walking it in a spiral"],
  ];
  function buildDsa() {
    const u = DSA_FOUNDATIONS.map(([t, d], i) => ({ track: "dsa", t: `Foundations ${i + 1} of 20: ${t}`, d, res: i < 12 ? "a2z" : "neetcode" }));
    NEETCODE.forEach(([topic, n, pattern]) => {
      u.push({ track: "dsa", t: `${topic}: learn the pattern`, d: `Watch one explanation of this topic (NeetCode or Striver). Then code this from memory: ${pattern}. No problems yet.`, res: "neetcode-yt" });
      for (let k = 1; k <= n; k++) {
        u.push({ track: "dsa", t: `NeetCode 150, ${topic}: problem ${k} of ${n}`, d: "Open the NeetCode 150 list and take the next problem in this topic. 40 minutes on your own, then the solution video, then code it again from memory. Log the pattern in one line.", res: "neetcode" });
      }
      u.push({ track: "dsa", t: `${topic}: review`, d: "Redo the two problems from this topic that needed the solution. Explain each aloud as you type.", res: "neetcode" });
    });
    for (let k = 1; k <= 30; k++) u.push({ track: "dsa", t: `Timed mixed set ${k} of 30`, d: "Two problems from different topics of the NeetCode 150, 60 minutes total, no hints. Second pass: pick ones you failed the first time.", res: "neetcode" });
    for (let k = 1; k <= 10; k++) u.push({ track: "dsa", t: `Virtual contest ${k} of 10`, d: "Start a past LeetCode weekly contest as a virtual contest. Aim to finish the first two problems. Read one editorial after.", res: null });
    for (let k = 1; k <= 15; k++) u.push({ track: "dsa", t: `Interview simulation ${k} of 15`, d: "One medium problem in 35 minutes while talking through your thinking aloud, as in an interview. Record it or do it with a friend.", res: "tih" });
    return u;
  }

  /* ---------- Money: the income ladder (your 20 ideas, in a realistic order for a student builder) ---------- */
  const LADDER = [
    { n: 17, idea: "AI prompt packs", when: "January", how: "First product. Fast to make, and posting on your own channel already showed you what creators need." },
    { n: 1, idea: "Digital products", when: "All year", how: "The umbrella. Every sprint ends with something a stranger can buy." },
    { n: 9, idea: "Notion templates", when: "February", how: "Second product: this planner, packaged as a template kit anyone can use. A Notion version can follow if buyers ask for one." },
    { n: 2, idea: "YouTube channel", when: "Weekly, all year", how: "One video a week. Slow to pay, but it sells everything else." },
    { n: 10, idea: "Mobile apps", when: "February to April", how: "Ship the anti-scrolling app to the Play Store and test one way to charge." },
    { n: 11, idea: "Micro SaaS", when: "April to June", how: "Readapt: payments, a landing page, ten real users." },
    { n: 8, idea: "Website templates", when: "June to July", how: "Turn your own portfolio or landing page into a template." },
    { n: 12, idea: "Blog + SEO", when: "Fridays from February", how: "One useful post every month on what you are building. Compounds slowly." },
    { n: 3, idea: "Affiliate marketing", when: "Fridays from Q2", how: "Only for tools you actually use, always disclosed." },
    { n: 16, idea: "Design assets", when: "July to August", how: "A small pack (thumbnails, icons or presets) from work you already made." },
    { n: 4, idea: "Online courses", when: "August to September", how: "A mini-course on building your first AI agent, sold to the audience you have by then." },
    { n: 13, idea: "Paid newsletter", when: "October test", how: "Only if the free newsletter is alive. Otherwise it stays free." },
    { n: 14, idea: "Membership community", when: "October test", how: "Needs an audience first. Tested small in Q4; likely a 2028 project." },
    { n: 5, idea: "Print-on-demand", when: "One weekend, August", how: "Low fit. One timed experiment, then keep or kill." },
    { n: 6, idea: "Stock photos", when: "One weekend, August", how: "Low fit. One timed experiment, then keep or kill." },
    { n: 7, idea: "Stock videos", when: "One weekend, August", how: "Low fit. One timed experiment, then keep or kill." },
    { n: 15, idea: "Music and sounds", when: "One weekend, August", how: "Low fit unless you already make music. One timed experiment." },
    { n: 18, idea: "Domain investing", when: "Study only", how: "Learn how the domain aftermarket works. No buying in this plan.", study: true },
    { n: 19, idea: "Lending investments", when: "Study only", how: "Learn how lending and fixed income work and what the risks are. No money moves in this plan.", study: true },
    { n: 20, idea: "Dividend investments", when: "Study only", how: "Learn what dividends are and how people evaluate them. No money moves in this plan.", study: true },
  ];

  // Product sprints fill the Monday, Tuesday and Saturday money blocks (156 in a year).
  const SPRINTS = [
    { name: "Setup", n: 3, steps: [
      ["Money ledger and idea inventory", "Open a sheet with three tabs: income (date, source, amount), costs, ideas. List everything you have already built (AgentCore, the anti-scrolling app, Readapt, the channel) and one thing from each that a stranger might pay for."],
      ["Pick where you will sell", "Compare Gumroad, Lemon Squeezy, Topmate and Instamojo: fees, and whether payouts reach an Indian bank account today. Read their current terms yourself, pick one, create the account."],
      ["Pick the first buyer", "Write one paragraph: who buys your first product, what they are stuck on, where they spend time online. For a prompt pack the obvious buyer is a short-form creator; you post yourself, so start from your own problems."],
    ] },
    { name: "Prompt pack", idea: 17, n: 10, steps: [
      ["Prompt pack: choose the job", "Pick one narrow job, for example reel scripts for a single niche. List ten outputs a buyer wants from it. Look at five prompt packs already on sale; note the price and what is weak."],
      ["Prompt pack: draft 15 prompts", "Write 15 prompts for that job. Run each one and keep the output."],
      ["Prompt pack: test and cut", "Run every prompt three times on different inputs. Cut the ones that fail twice, fix the rest. 'Tested' is the selling point, so earn it."],
      ["Prompt pack: reach 25 tested prompts", "Fill the gaps to 25. Put an example input and output under each one."],
      ["Prompt pack: package it", "Lay it out as a clean PDF or Notion page: how to use it, the prompts, the examples. Put a one-page quick start at the front."],
      ["Prompt pack: write the sales page", "Who it is for, the problem, three sample prompts free, what is inside, the price. Reuse the buyer paragraph from setup."],
      ["Prompt pack: price it and list it", "Set a launch price you would pay yourself as a student creator. Publish the listing. Test the checkout end to end with a 100 percent coupon."],
      ["Prompt pack: tell 20 people", "Message 20 people who fit the buyer paragraph, one at a time, no copy-paste. Ask for feedback first and a sale second."],
      ["Prompt pack: three launch posts", "Post three times this week, each showing one prompt working (before and after). Link in bio."],
      ["Prompt pack: review the launch", "Count views, clicks and sales. Write what you would change. Sale or no sale, the rep is done. Next up: selling your planner as a template kit."],
    ] },
    { name: "Planner template kit", idea: 9, n: 9, blurb: "Sell this planner as a template kit: study sellers, package a generic version, test it, sales page, store, first sale.", steps: [
      ["Planner kit: study two template sellers", "Find two people who sell planners or templates well. For each, write down the price, what is included, the first line of the sales page, what buyers praise and complain about in reviews, and how they bring people in. Note one thing to learn from each and one gap you could fill. Learn from them; copy nothing."],
      ["Planner kit: choose the buyer and what is inside", "Write one line on who it is for, for example a student with a big yearly goal. Then list what the kit includes and what it leaves out. A small kit that works on day one beats a big one that needs explaining."],
      ["Planner kit: package a generic version", "Work on a copy, never on your own planner. Take out everything personal: name, goals, college, people, notes and numbers. Leave clear places for the buyer's own goals and dates, then search the files for your name to be sure."],
      ["Planner kit: add an example plan", "Fill in one made-up example so the kit looks alive in screenshots and a buyer can see how it works. Add a one-line note on how to clear it."],
      ["Planner kit: write the guide", "One 'Start here' page: what it is for, setup in five steps, how to use it each day, how to back it up. Record a two-minute walkthrough with your screen and your voice."],
      ["Planner kit: test it on two people", "Give the kit to two friends and watch them set it up without help, one of them on a phone. Write down every place they get stuck, then fix those places."],
      ["Planner kit: write the sales page", "The mess it fixes, who it is for, three screenshots, the walkthrough, what is included, what buyers may do with it, and the price. Say how long you have really used it. No invented reviews and no fake countdowns."],
      ["Planner kit: pick the store and list it", "Start from the store you chose in January and check that it suits this kit: file type and size, fees, updates for past buyers, payouts to your bank. Publish the listing, then test the checkout and the download yourself."],
      ["Planner kit: go for the first sale", "Send the link to ten people who are planning a big year, one at a time, and ask what would stop them buying. Fix the most common answer on the page. A sale is not in your hands; the ten messages are. Log any sale in the money ledger and the money jar."],
    ] },
    { name: "Anti-scrolling app release", idea: 10, n: 20, blurb: "Get the Android app onto the Play Store: store listing, testing track, privacy policy, release, first reviews, one pricing test.", steps: [
      ["App release: audit your own app", "Install the app fresh on a phone that has never had it. Go from first open to the first blocked scroll. List every bug, every confusing screen and every place you had to explain something to yourself. Mark what must be fixed before strangers see it."],
      ["App release: developer account and the rules", "Open a Google Play Console developer account if you don't have one. There is a one-time registration fee, and identity checks can take a few days. Then read Google's testing rule for new personal accounts: when this plan was written, it asked for a closed test with at least 12 testers opted in for 14 days in a row before you can apply for production. Rules change, so read the page itself.", "play-testing"],
      ["App release: permissions and policy", "List every permission the app asks for and why it needs it. Apps that use the accessibility service have extra Play rules, including a disclosure shown to the user and a declaration in the Console. Read the current policy for each sensitive permission you use, and note what you still have to build."],
      ["App release: privacy policy and the Console forms", "Write a short, true privacy policy: what the app collects (ideally nothing leaves the phone) and how to reach you. Host it at a public link. Fill in the data safety form, content rating and target audience in the Console."],
      ["App release: signed release build", "Build the signed release bundle. Check that it targets the Android version Play currently requires. Upload it to internal testing and install it from Play on two different phones."],
      ["App release: recruit testers", "You need 12; ask 20, because some drop out. Friends, classmates, people on your People page, viewers of the channel. Collect the Google account email each one will use, and tell them it means keeping the app installed for two weeks."],
      ["App release: start the closed test", "Create the closed testing track, add your testers and send the opt-in link. Check that at least 12 have opted in. Write the date down; the 14 days start now.", "play-testing"],
      ["App release: store listing text", "Name, short description, full description. Lead with the problem (hours lost to scrolling), then what the app does, then what makes it different. No claims you can't back up."],
      ["App release: screenshots and graphics", "Icon, feature graphic and four to six screenshots that each show one benefit with a short caption. Look at the top three apps in your category first and note what their first screenshot says."],
      ["App release: tester feedback, round one", "Send every tester three questions: what confused you, what annoyed you, would you keep it. Log the answers in one sheet. Thank each of them by name."],
      ["App release: fix the top three", "Take the three most repeated problems from round one and fix them. Push the new build to the closed track. Tell the testers what you changed because of them."],
      ["App release: the first minute", "Work on the first run only. A new user should reach a working block in under a minute. Cut every setup step that can wait until later."],
      ["App release: decide how it could earn", "Pick one way to charge and write it down: free with a one-time unlock, a small subscription, or free with a tip option. Decide what stays free forever. Build the smallest version of the paid part and keep it switched off for now."],
      ["App release: tester feedback, round two", "Ask testers who still use it what keeps them, and those who stopped what made them stop. Check that 12 are still opted in."],
      ["App release: apply for production", "Once 14 days have passed with 12 testers opted in, apply for production access in the Console. Answer the questions about your test honestly and specifically. If it is refused, read the reason, fix it and apply again.", "play-testing"],
      ["App release: go live", "Release to production with a staged rollout. Install it from the public listing yourself. Add the link to your link page and your channel."],
      ["App release: launch", "One video, three short posts and a newsletter note. Ask your testers for an honest review. Never offer anything in return for a review; Play does not allow it."],
      ["App release: watch and reply", "Check crashes and freezes on the Console's vitals page. Reply to every review, good or bad. Fix anything that crashes."],
      ["App release: run the pricing test", "Switch on the paid part for new users for two weeks. Count installs, people who saw the price and people who paid. Decide from the numbers."],
      ["App release: review", "Installs, rating, people still using it after a week, rupees earned. Write three lessons. The app is now a line on your resume with a public link."],
    ] },
    { name: "Readapt as a micro SaaS", idea: 11, n: 26, blurb: "Landing page, payments, onboarding, ten real users, weekly fixes from what they tell you.", steps: [
      ["Readapt: one user, one job", "Write one sentence: who it is for and the one job it does for them, for example helping a student with ADHD get through a long article. Everything in this sprint is judged against that sentence. Note which features don't serve it; they wait."],
      ["Readapt: audit it as a stranger", "Sign up with a fresh email and go from the landing page, through the quiz, to a page of adapted text. List every break, slow step and unclear word. Mark the three that would make a stranger leave."],
      ["Readapt: what one reader costs you", "Work out what one AI summary costs you in model fees, and what hosting costs a month. You will set the free limit and the price so that a paying user always brings in more than they cost."],
      ["Readapt: free and paid plans", "Decide the free tier (enough to see it work) and one paid plan: one price, monthly. Write what the paid plan adds in a single line."],
      ["Readapt: landing page draft", "A headline with the outcome, a before-and-after of the same paragraph, three benefits, the price, and five honest questions with answers. Use the exact words readers used in your conversations. Promise easier reading, never a treatment or a diagnosis."],
      ["Readapt: record the demo", "A 60-second screen recording from a wall of text to an adapted page being read aloud, with your voice and captions. Put it at the top of the landing page."],
      ["Readapt: accounts and limits", "Make sure sign-up, log-in and the free limit work, and that the limit can't be reset by refreshing or logging out. Show users how much of the free plan they have left."],
      ["Readapt: choose how to take payment", "The code already uses Razorpay. Read its current terms, fees and payout time, then compare one merchant-of-record service, which handles tax and invoices for you. Pick one and start the account checks; they can take days."],
      ["Readapt: payments in test mode", "Run checkout in the provider's test mode. Test the full path: pay, account upgraded, receipt sent, cancel, account downgraded. Test a failed payment too."],
      ["Readapt: the boring pages", "Terms, privacy policy and refund policy, short and true. Say what you store and for how long, including quiz answers and the text people paste. Add a contact email that you actually read."],
      ["Readapt: first easy read in two minutes", "Rework onboarding so a new user is reading adapted text within two minutes: a sample article, one clear button, no empty screen. The full quiz can come after."],
      ["Readapt: count three things", "Track sign-ups, first text adapted, and paid. Nothing else yet. Put the three numbers where you will see them every Monday."],
      ["Readapt: invite ten readers", "Invite ten adults who find reading hard, one message each, from your People page, your conversations and your college. Offer free access in exchange for 15 minutes of feedback. Never write down anyone's condition."],
      ["Readapt: watch three people use it", "Sit on a call with three of them while they share their screen and read something they really need to read. Say nothing and take notes. Where they pause is where the product is unclear."],
      ["Readapt: fix the top three blockers", "Fix the three things that stopped people in those sessions. Tell all ten what changed."],
      ["Readapt: switch on real payments", "Go live. Buy your own paid plan once with a real payment and cancel it, so you see exactly what a customer sees."],
      ["Readapt: launch", "A newsletter issue, one video showing a hard page turning into an easy one, and three posts. Send people to the landing page, not straight into the app."],
      ["Readapt: first ten users, by hand", "Message each new user personally within a day. Ask what they were trying to read and whether it got easier. Log the answers."],
      ["Readapt: weekly fix one", "Pick the single most repeated request or complaint from this week and ship it. Post what you shipped, and thank the person who asked without naming them."],
      ["Readapt: why people didn't pay", "Talk to three people who used the free tier and stopped. Ask what they expected and what would have made it worth paying for. Don't argue; write it down."],
      ["Readapt: weekly fix two", "Ship the next most repeated request. If nothing repeats, improve the reading itself: adapt ten different texts and fix the one that comes out worst."],
      ["Readapt: who came back", "List who used it again in their second week and who didn't. Message two people from each group. The ones who return tell you what the product is."],
      ["Readapt: one way it spreads", "Add one honest way for the product to spread: a link that shares a reading setup, or an invite that gives both people extra free use. Keep it optional, and never show that someone uses it."],
      ["Readapt: weekly fix three", "Ship one more fix from user feedback. Then remove one feature nobody has used; less to maintain is a feature too."],
      ["Readapt: keep it standing", "Add error logging, a daily backup and an alert if the site goes down. Write a one-page note: what to do when it breaks."],
      ["Readapt: review", "Users, paying users, monthly income, monthly cost. Decide: keep building, hold it steady, or pause it. Ten real users is the milestone; anything beyond that is a bonus."],
    ] },
    { name: "Mid-year money review", n: 6, blurb: "Close the half-year ledger. Rank everything by rupees per hour. Double down on one, stop one.", steps: [
      ["Mid-year review: close the ledger", "Bring the money ledger up to date for January to June: income by product, costs, and your best estimate of hours spent on each."],
      ["Mid-year review: rupees per hour", "Make one table: each product, income minus cost, hours, rupees per hour. Add a column for what each one taught you. Some low earners were worth it for the skill."],
      ["Mid-year review: ask buyers and non-buyers", "Talk to three people who bought something and three who looked and didn't. Ask the buyers what nearly stopped them. Ask the others what was missing."],
      ["Mid-year review: decide", "Choose one product to double down on and one to stop. Write the reason for each in two lines. Stopping something is a result, not a failure."],
      ["Mid-year review: fix the leakiest step", "For your best product, find the step where most people drop off: seeing it, clicking, checkout, or using it. Fix that one step this session."],
      ["Mid-year review: plan the second half", "Read the remaining sprints in the Plan page and reorder them if the numbers say so. Write your income target for December and the one bet most likely to reach it."],
    ] },
    { name: "Website template", idea: 8, n: 12, blurb: "Package your own portfolio or landing page as a template: generalise, document, demo site, list, launch.", steps: [
      ["Website template: choose what to package", "Pick your portfolio page or one landing page you built. Write who buys it (students, creators, indie developers) and why yours rather than a free one. Look at five paid templates and note their price and their demo."],
      ["Website template: strip it down", "Copy the project. Remove everything personal and replace it with neutral placeholder text and images you have the right to share."],
      ["Website template: make it easy to change", "Move colours, fonts, name and links into one place a buyer can edit in five minutes. Test by changing all of them yourself."],
      ["Website template: every screen size", "Check it at phone, tablet and laptop widths. Fix overflow, tiny tap targets and text that wraps badly."],
      ["Website template: speed and accessibility", "Run Lighthouse in Chrome. Fix what it flags for performance and accessibility: image sizes, contrast, alt text, keyboard focus."],
      ["Website template: three looks", "Make three colour and font presets so buyers can see range. Each preset should change the feel, not only the accent colour."],
      ["Website template: write the docs", "A README with setup in five minutes, how to change content, and how to put it online for free. Have someone who has not seen the project follow it."],
      ["Website template: demo site", "Put a live demo online with all three presets. The demo is the sales page's best argument."],
      ["Website template: licence in plain words", "Write what buyers may do: use it for their own and client sites, not resell the template itself. Keep it to five lines."],
      ["Website template: listing and price", "Sales page with the demo link, screenshots of all three presets, what is included, the licence and the price. Test the purchase and the download."],
      ["Website template: launch", "A build-in-public post showing before and after, a short video walking through the demo, and a newsletter note."],
      ["Website template: review", "Demo visits, sales, questions people asked. Add the two most common questions to the docs."],
    ] },
    { name: "Design asset pack", idea: 16, n: 6, blurb: "A small pack from work you already made (thumbnails, icons or presets).", steps: [
      ["Design pack: take stock", "Collect what you have already made this year: thumbnails, icons, backgrounds, editing presets. Pick one type for the pack. Everything in it must be your own work: no brand logos, no other people's photos, no fonts you can't pass on."],
      ["Design pack: fill it out", "Bring the pack to 20 or 30 items in one consistent style. Cut anything that looks like it belongs to a different pack."],
      ["Design pack: clean and export", "Export in the formats buyers expect, with clear file names and folders. Open every file once on another device."],
      ["Design pack: previews and licence", "Make three preview images that show the pack in use. Add a short licence note: what buyers can do with the assets."],
      ["Design pack: list and launch", "List it on its own and as a bundle with the website template. Two posts that show the assets being used in a real thumbnail or page."],
      ["Design pack: review", "Sales and bundle sales. Note whether design assets are worth more of your time, or whether one pack was enough to know."],
    ] },
    { name: "Weekend experiments", idea: 5, n: 8, blurb: "Print-on-demand, stock photos, stock videos, sounds: two sessions each, then keep or kill with a written reason.", steps: [
      ["Experiment: print-on-demand, make", "Pick one print-on-demand service that delivers where your audience lives. Make three designs from a phrase or joke your audience already uses. Order nothing yet; read the costs and margins first."],
      ["Experiment: print-on-demand, list", "List the three designs and share them once. Write the keep-or-kill rule now, for example: no sale in six weeks means it comes down."],
      ["Experiment: stock photos, shoot", "Read one stock site's contributor rules and what it says sells. Shoot or pick 20 photos of your own that fit: campus, desks, hands on a keyboard, city scenes. No recognisable people without a signed release."],
      ["Experiment: stock photos, submit", "Edit lightly, add accurate titles and keywords, and submit. Note how many were accepted and why the rest were not. Write the keep-or-kill rule."],
      ["Experiment: stock video, shoot", "Shoot ten short clips, each 10 to 20 seconds, steady and well lit: typing, a screen with code, walking shots, time-lapses."],
      ["Experiment: stock video, submit", "Trim the clips, add titles and keywords, and submit them. Write the keep-or-kill rule."],
      ["Experiment: sounds, make", "Record or build ten short sounds a video editor could use: whooshes, clicks, room tone, a simple loop. Only sounds you made yourself."],
      ["Experiment: sounds, list", "List them as a small pack on your own store or a marketplace that accepts new sellers. Write the keep-or-kill rule. All four verdicts are due at the year-end clean-up."],
    ] },
    { name: "Mini-course", idea: 4, n: 18, blurb: "Build your first AI agent: outline, validate with pre-orders or a waitlist, record, launch.", steps: [
      ["Mini-course: the promise", "Write what a student can do after the course that they can't do before, in one sentence: for example, build and run a small AI agent that does one real job. Write who it is for and what they must already know."],
      ["Mini-course: outline six lessons", "Six lessons of 10 to 15 minutes, each ending with something that runs. List the one thing each lesson teaches. Cut anything that is there to look complete."],
      ["Mini-course: waitlist page", "One page: the promise, the six lesson titles, who you are, a sign-up box. No price yet."],
      ["Mini-course: announce and set the rule", "Announce the waitlist in a video, the newsletter and two posts. Before you look at any numbers, write your go rule: for example, 20 sign-ups or 5 pre-orders within two weeks."],
      ["Mini-course: talk to five people on the list", "Ask what they have tried, where they got stuck and what they would pay. Adjust the outline to their stuck points."],
      ["Mini-course: go or shrink", "Check the rule. If it says go, set the price and offer pre-orders. If not, shrink it: the same outline becomes a free series on the channel, and the remaining steps produce that instead."],
      ["Mini-course: build the example project", "Build the agent that students will build, from an empty folder, and write down every step. This repository is the backbone of the course."],
      ["Mini-course: lesson 1", "Script it as bullet points, record screen and voice, and keep the first take unless it is wrong. Lesson 1 ends with something running."],
      ["Mini-course: lesson 2", "Record lesson 2. Start with a ten-second recap and what will work by the end."],
      ["Mini-course: lesson 3", "Record lesson 3. Show one mistake on purpose and how to debug it; students learn more from the fix."],
      ["Mini-course: lesson 4", "Record lesson 4. Check that the code at the end of this lesson matches the repository."],
      ["Mini-course: lesson 5", "Record lesson 5. Keep it under 15 minutes; split it if it runs long."],
      ["Mini-course: lesson 6", "Record the last lesson: the finished agent, how to extend it, and where to go next."],
      ["Mini-course: edit and caption", "Cut the dead air, add captions, and export. Watch every lesson once at normal speed as a student would."],
      ["Mini-course: the companion repo", "Clean the repository: a folder per lesson, a setup guide, and a troubleshooting section built from your own mistakes."],
      ["Mini-course: put it on sale", "Upload it to the platform you already sell on. Write the sales page from the waitlist conversations. Test buying and accessing it."],
      ["Mini-course: launch week", "Email the waitlist first, with an early price for them. Then a video and three posts through the week. Answer every question in public."],
      ["Mini-course: review", "Sign-ups, sales, completion if you can see it. Ask the first students what was unclear and fix lesson by lesson."],
    ] },
    { name: "Paid tier test", idea: 13, n: 8, blurb: "A paid newsletter or small membership, tested with the audience you have. Keep it only if people stay.", steps: [
      ["Paid tier: is the free list alive?", "Check the free newsletter honestly: issues sent this year, how many people open it, how many reply. If it is quiet, use this sprint to revive it instead, and treat the remaining steps as free-list work."],
      ["Paid tier: define the offer", "One extra thing a month that paying readers get: a deeper build log, a template, a monthly call. Something you would make anyway."],
      ["Paid tier: ask ten readers", "Message ten of your most active readers. Describe the offer and the price and ask whether they would pay. Count only clear yeses."],
      ["Paid tier: founding member page", "A short page: what members get, the price, and that it is a three-month test. Cap it at a small number so you can deliver well."],
      ["Paid tier: open it", "Open sign-ups for two weeks. Mention it in the newsletter and one video. No pressure tactics; the offer either fits or it doesn't."],
      ["Paid tier: deliver the first piece", "Deliver exactly what you promised, on the date you promised."],
      ["Paid tier: deliver the second and ask", "Deliver the second piece. Ask each member what is useful and what they skip."],
      ["Paid tier: keep or close", "Keep it if members stay and you enjoy making it. If you close it, say so plainly, refund what is owed, and fold the best parts into the free newsletter."],
    ] },
    { name: "Double down on the winner", n: 24, blurb: "Take the best earner of the year: version two, better page, bundle, higher price, more distribution.", steps: [
      ["Winner: pick it", "Open the ledger. Pick the product with the best mix of income, rupees per hour, and work you would happily do for two more months. Write why."],
      ["Winner: five buyer conversations", "Talk to five people who bought it. What did they hope for, what did they get, what is still missing?"],
      ["Winner: decide version two", "List the top five requests and the top five complaints. Choose three things for version two. Everything else goes on a later list."],
      ["Winner: build the most requested thing", "Build the first of the three. Keep it small enough to finish this session or the next."],
      ["Winner: fix the biggest complaint", "Fix the thing buyers complained about most. Tell the people who raised it."],
      ["Winner: polish the first five minutes", "Go through the first five minutes as a new buyer. Remove one step, clarify one screen, and make the first win come sooner."],
      ["Winner: test version two", "Give version two to three existing buyers before anyone else. Fix what they find."],
      ["Winner: collect proof", "Ask five buyers for two lines on what it did for them, and permission to quote them. Use their real words only."],
      ["Winner: rewrite the sales page", "Rebuild the page around what buyers said: their problem in their words, the demo, the proof, the price."],
      ["Winner: revisit the price", "Raise the price or add a higher tier with more in it. Existing buyers get version two at no extra cost; tell them so."],
      ["Winner: bundle it", "Pair it with one other product of yours at a fair combined price. Add the bundle to both sales pages."],
      ["Winner: welcome emails", "Write three short emails for new subscribers: who you are, the most useful free thing you have, and the product."],
      ["Winner: channel one, video", "Make one video where the product solves a real problem on screen. This can be the week's video."],
      ["Winner: channel two, search", "Write one post that answers the question buyers asked most before buying. Link it from the sales page."],
      ["Winner: channel three, communities", "Be useful in two places where your buyers already gather. Answer questions properly and follow each group's rules on self-promotion."],
      ["Winner: channel four, a collaboration", "Offer one creator with a similar audience something useful: a guest lesson, a joint video, a free copy for their readers."],
      ["Winner: measure the channels", "Which of the four brought buyers, not just views? Drop the weakest. Plan a second round on the strongest."],
      ["Winner: second round on the best channel", "Do the strongest channel again, better: a sharper title, a clearer demo, a stronger first line."],
      ["Winner: support", "Write a questions page from the questions you keep getting. Save your five most common replies. Write the refund process in three lines."],
      ["Winner: automate delivery", "Make delivery and onboarding work without you: an instant download or access, a welcome message, a guide."],
      ["Winner: plan a year-end offer", "Plan one fair offer with real dates: a discount or a bonus. No fake countdowns and no invented scarcity."],
      ["Winner: run the offer", "Announce it to the newsletter first, then publicly. Close it on the date you said."],
      ["Winner: follow up with new buyers", "Message every buyer from the offer within a week. Ask what they are stuck on and help."],
      ["Winner: review", "Income before and after this sprint, and which single change mattered most. That change is the first line of your 2028 plan."],
    ] },
    { name: "Year-end product clean-up", n: 6, blurb: "Retire what did not sell, tidy the store, write the 2028 product plan.", steps: [
      ["Clean-up: final ledger", "Close the year's ledger: income, costs and hours for every product. Total it. Whatever the number is, it started at zero."],
      ["Clean-up: retire and decide", "Unlist what did not sell, with one line on why. Apply the keep-or-kill rules you wrote for the four weekend experiments."],
      ["Clean-up: tidy the store", "Consistent names, current screenshots, working links, sensible bundles. Buy one product yourself to check that delivery still works."],
      ["Clean-up: thank your buyers", "Send every buyer a short thank-you with what is coming next year. Ask for a line of feedback; some will become testimonials."],
      ["Clean-up: 2028 product plan", "One page: the product you will grow, the one you will try, and the one you will not do. Add an income target and the first step for January."],
      ["Clean-up: back everything up", "Export customer and subscriber lists, product files, the ledger and this site's backup file. Keep copies in two places."],
    ] },
  ];
  function buildProduct() {
    const u = [];
    SPRINTS.forEach((s) => {
      for (let k = 1; k <= s.n; k++) {
        const step = s.steps[k - 1];
        u.push({ track: "product", t: step[0], d: step[1], res: step[2] || null, sprint: s.name });
      }
    });
    return u;
  }

  // YouTube fills Wednesday and Thursday: one video a week.
  const YT_FOCUS = [
    "the hook. Write the first 15 seconds before anything else.",
    "title and thumbnail. Make three of each before you record.",
    "pacing. Cut every pause and every sentence that repeats the last one.",
    "retention. Open last week's graph, find the first big drop, fix that mistake in this video.",
    "story. Give the video a want, an obstacle and a change.",
    "sound. Clean audio matters more than the camera.",
    "one idea. If the video has two ideas, make two videos.",
    "the ending. Stop when the value stops; point to one next video.",
    "comments. Take this week's idea from a question someone actually asked.",
    "a remake. Redo your best performer with everything you now know.",
    "a series. Make this video part one of three.",
    "shorts. Plan three vertical cuts before you record the long one.",
    "collaboration. Involve one other person: a guest, a duet, a reply.",
  ];
  const YT_IDEAS = [
    "Idea source this quarter: what you are building right now. Show the prompt pack, the template or the app being made.",
    "Idea source this quarter: questions. Take the topic from a comment, an app tester or a Readapt user.",
    "Idea source this quarter: teaching. Each video is one lesson a viewer could follow; these feed the mini-course.",
    "Idea source this quarter: results. Real numbers, what worked, what failed, what you would do differently.",
  ];
  // Four weeks of short reels about the planner, starting the week its kit goes on sale (17 February).
  const REELS = { from: 7, to: 10, about: [
    "what the planner is and why you built it", "one feature a day, shown in use", "what you got wrong and changed", "questions people asked, answered on screen"] };
  function buildYoutube() {
    const u = [];
    for (let v = 1; v <= 52; v++) {
      const f = YT_FOCUS[(v - 1) % YT_FOCUS.length];
      if (v >= REELS.from && v <= REELS.to) {
        const w = v - REELS.from + 1;
        u.push({ track: "youtube", t: `Video ${v}: planner reels, week ${w}, record`, d: `This week's video is a set of short daily-update reels for Cold channel: the day number, what you did, and the planner on screen. Theme: ${REELS.about[w - 1]}. Record at least three in one sitting; one a day is the stretch.`, res: null });
        u.push({ track: "youtube", t: `Video ${v}: planner reels, week ${w}, post`, d: "Edit them, then post one a day on Cold channel until they run out. Hide names, notes and anything private on screen. Mention the kit once, with the link in your bio. Write down which reel held people longest.", res: null });
        continue;
      }
      u.push({ track: "youtube", t: `Video ${v}: script and record`, d: `${YT_IDEAS[Math.floor((v - 1) / 13)]} Outline three beats and record. This week's focus: ${f}`, res: null });
      u.push({ track: "youtube", t: `Video ${v}: edit, publish, share`, d: "Edit, write the title and description, publish. Share one clip somewhere your audience already is. A long video or three shorts both count.", res: null });
    }
    return u;
  }

  // Audience and distribution fills Friday.
  const DIST_START = [
    ["One page that lists everything you make", "Make a single link page (a free link-in-bio page now; your own site later) with the channel, the app, Readapt and one line about you. Put it in every bio."],
    ["Start a free newsletter", "Pick a tool (Substack, beehiiv or Kit), name the newsletter, and write the welcome line: who it is for and what they get. Free for now; a paid tier is an October question."],
    ["First ten subscribers, by hand", "Ask ten people who would care, directly. Add the signup link to your link page and your video descriptions."],
    ["Send issue 1", "Five short paragraphs: what you built this month, one thing you learned, one link. Send it even if only ten people get it."],
    ["Choose three content pillars", "Write the three topics you want to be known for, for example building AI agents as a student, attention and focus, tools for creators. Every post and video should fit one."],
  ];
  const BLOG_TOPICS = [
    "how you tested 25 prompts before selling them",
    "the planner you use to run a 365-day plan",
    "what it takes to get a first Android app through Play's closed test",
    "building an anti-scrolling app, and what worked on you",
    "what one AI summary really costs to run",
    "what ten readers with ADHD or dyslexia told you about reading online",
    "half-year numbers from a student's side projects",
    "turning your own portfolio into a template",
    "four small experiments and what each one earned",
    "planning a mini-course with a waitlist first",
    "what your first paying readers asked for",
    "a year of side projects, with the full numbers",
  ];
  const DIST_CYCLE = [
    (k) => [`Newsletter issue ${k + 1}`, "Write and send this month's issue: what you built, one lesson, one link. Ask one question at the end and reply to every answer."],
    (k) => [`Blog post ${k} (SEO)`, `Write one useful post answering a question people search for about what you build. One clear title, one screenshot, a link to your product page. Suggested topic: ${BLOG_TOPICS[k - 1]}.`],
    (k) => [`Audience conversations, round ${k}`, "Talk to three people who follow you or bought from you. Ask what they are stuck on. Write their exact words down; those words are your next titles."],
    (k) => [k > 9 ? `Paid tier and community test ${k - 9}` : `Affiliate or collaboration step ${k}`, k > 9
      ? "Test whether your audience would pay for more: describe the paid tier or small community, ask ten readers, count real yeses."
      : "Either recommend one tool you actually use (with a clear disclosure), or do one collaboration: a guest post, a joint video, a swap of mentions."],
  ];
  function buildDistribution() {
    const u = DIST_START.map(([t, d]) => ({ track: "distribution", t, d, res: null }));
    for (let i = 0; i < 48; i++) {
      const [t, d] = DIST_CYCLE[i % 4](Math.floor(i / 4) + 1);
      u.push({ track: "distribution", t, d, res: null });
    }
    return u;
  }

  /* ---------- Career work: every Saturday ---------- */
  const CAREER = [
    ["GitHub clean-up", "Pin your four best repos. Give AgentCore a README with what it does, a 30-second demo clip, and how to run it."],
    ["Resume v1", "One page, using Jake's Resume template on Overleaf. Projects first; each one says what you built and gives one number.", "jake"],
    ["LinkedIn rebuild", "A headline that says what you build, an About in four lines, projects with links. Connect with 20 seniors and alumni."],
    ["Event radar", "Bookmark Devfolio, Unstop, MLH, Luma, Meetup and your nearest Google Developer Group. Register for two events in February.", "devfolio"],
    ["Internship pathways", "Launchpad pathway: the details go here once you confirm where it lives. Meanwhile, list every route open to you in one sheet: campus cell, off-campus applications, referrals, open-source programmes."],
    ["Project write-up 1: AgentCore", "Problem, approach, result, what you would do next. 400 words and a demo clip."],
    ["Target list: 30 companies", "A sheet with company, role, link, a person to contact, status."],
    ["Outreach batch 1", "Ten tailored messages or applications. Two lines on why them, one link to your best project."],
    ["Portfolio page", "One page: who you are in a sentence, three projects with clips, contact."],
    ["Hackathon 1: register and form a team", "Pick one from Devfolio, Unstop or MLH within the next six weeks.", "devfolio"],
    ["Mock interview 1", "45 minutes with a friend: one easy problem aloud, then 'tell me about a project'. Swap roles."],
    ["CS fundamentals: OOP", "Classes, inheritance, polymorphism, with one small example you write yourself."],
    ["Application batch 2", "Ten more, this time small startups: reach the founder or an engineer directly as well as the careers page. Update the sheet. Follow up on batch 1."],
    ["CS fundamentals: databases and SQL", "Start the SQL 50 plan on LeetCode; do the first ten.", "sql50"],
    ["Project write-up 2: Readapt", "Problem, approach, result, numbers if you have them."],
    ["CS fundamentals: operating systems", "Processes, threads, memory, deadlock: one page of notes in your own words."],
    ["Application batch 3", "Ten more, plus follow-ups. Focus on companies whose people you have met at events, and say where you met."],
    ["Open source: first pull request", "Find a 'good first issue' in a tool you use. A docs fix counts."],
    ["CS fundamentals: networks", "What happens when you type a URL: write it out end to end."],
    ["Mock interview 2", "Timed. Ask for one piece of blunt feedback."],
    ["Resume v2", "Add numbers from the last four months. Cut the weakest line."],
    ["Hackathon 2", "Enter, ship something, post about it."],
    ["Application batch 4", "Ten more, plus follow-ups. For each one, look for someone on your People page or among alumni to ask before you apply."],
    ["Interview stories", "Write six stories from your projects in situation, task, action, result form. These are also your speaking material."],
    ["Mid-year career review", "Applications sent, replies, interviews. What is the bottleneck: reach, resume, or interviews?"],
    ["System design basics 1", "Client, server, database, cache, queue: draw one app you use.", "bytebytego"],
    ["Application batch 5", "Ten more, plus follow-ups. Focus on structured internship programmes at larger companies. Check each one's dates and eligibility on its own site."],
    ["Mock interview 3", "With someone more senior if you can find one."],
    ["Aptitude practice", "One timed set of quantitative and logical questions of the kind campus tests use."],
    ["Project write-up 3: the anti-scrolling app", "Problem, approach, result, downloads and reviews."],
    ["Application batch 6", "Ten more, plus follow-ups. Include open-source and research programmes that take students."],
    ["Hackathon 3", "Enter with a different team role than last time."],
    ["System design basics 2", "Design a URL shortener on paper. Compare with a reference answer.", "sdi"],
    ["Mock interview 4: online assessment", "Two problems in 90 minutes, no breaks."],
    ["Application batch 7", "Ten more, plus follow-ups. Target teams that use your stack, and lead with the project that matches."],
    ["Referral asks", "Ask five people you have actually spoken to this year. Make it easy: send the role link and three lines about you."],
    ["Talk proposal", "Pitch a five-minute lightning talk to a local meetup about something you built."],
    ["Mock interview 5", "Behavioural round only: use your six stories."],
    ["Application batch 8", "Ten more, plus follow-ups. Read your placement cell's list for the season and prepare for the companies that visit campus."],
    ["Open source: second pull request", "Code this time, not docs."],
    ["Company-specific prep", "For your top three live applications: their product, their stack, likely questions."],
    ["Mock interview 6", "Full loop: coding, project deep-dive, behavioural."],
    ["Application batch 9", "Ten more, plus follow-ups. Go back to every 'not now' from earlier batches with one line on what you have shipped since."],
    ["Hackathon 4", "Enter. Aim to demo, not to win."],
    ["Offers and negotiation", "Read up on how offers work: stipend, conversion, notice. Practise one negotiation conversation aloud."],
    ["Application batch 10", "Ten more, plus follow-ups. Only roles posted in the last two weeks; apply while they are fresh."],
    ["Mock interview 7", "Record it. Watch it back once."],
    ["Portfolio v2", "Three case studies with numbers, your talk, your best video."],
    ["Give the talk", "Deliver the lightning talk you proposed, or record it if no slot came through."],
    ["Application batch 11", "Close out the year's pipeline: follow up on everything open."],
    ["Year career review", "What worked, what did not, the three people who helped most. Thank them."],
    ["2028 career plan", "One page: target role, the gap, the first three moves."],
  ];
  const buildCareer = () => CAREER.map(([t, d, res]) => ({ track: "careerOps", t, d, res: res || null }));

  /* ---------- Backup path: one task on the first Sunday of each month, then weekly only if switched on ---------- */
  const BACKUP_MONTHLY = [
    ["Passport check", "Do you have a valid passport? If not, gather the documents and apply on Passport Seva.", "passport"],
    ["Passport follow-up", "Track the application and finish police verification. If you already hold one, check it is valid well past 2029.", "passport"],
    ["Write your criteria", "One page: field (AI or CS?), budget ceiling, countries you would consider and why."],
    ["Shortlist ten programmes", "A sheet with deadline, fees, whether the GRE is needed, and the minimum English test score.", "daad"],
    ["GRE baseline", "Take one free official practice test (POWERPREP). You only need the number.", "powerprep"],
    ["English test baseline", "Try a free IELTS or TOEFL sample test. Note your weakest section.", "ielts"],
    ["Money and recommenders", "Rough total cost for your top three programmes. List scholarships and loans to read about. Name three possible recommenders."],
    ["Gate preparation", "Write where the job hunt stands: offers, interviews, pipeline. The decision date is 5 September."],
    ["Decision gate", "If no internship-to-job path is visible, switch the backup on (Tracks page). If the job path is alive, leave it off and keep the passport ready."],
  ];
  const BACKUP_WEEKLY = [
    ["Book the GRE", "Target late October. Set a six-week plan with GregMat or the official guide.", "gregmat"],
    ["GRE quant diagnostic", "One timed quant set. List the weak topics."],
    ["GRE verbal", "One timed verbal set and 30 new words."],
    ["Book the English test", "IELTS or TOEFL, for November.", "ielts"],
    ["GRE practice test 2", "Full length, timed (POWERPREP).", "powerprep"],
    ["Ask your recommenders", "Send each one your resume and project list. Give them a date."],
    ["GRE week", "Light review and sleep. Sit the test."],
    ["Statement of purpose, draft 1", "Your 2027 story is the spine."],
    ["English test practice", "Two timed speaking sets and two writing sets."],
    ["Statement of purpose, draft 2", "Get one honest reader."],
    ["Sit the English test", "Then send scores where needed."],
    ["Final list", "Two ambitious, four target, two safe."],
    ["Application forms", "Fill the earliest deadlines first. Order transcripts."],
    ["Submit the first applications", "Check every upload twice."],
    ["Submit the rest", "Confirm each recommender has uploaded."],
    ["Backup wrap-up", "Every deadline and portal login in one sheet."],
  ];

  /* ---------- Straight talk ---------- */
  const HONEST = [
    ["Eight fields, one year", "365 days will not make you a PhD-level expert in eight fields, and no plan can. What it can do: working literacy in six tracks (roughly 30 to 50 focused hours each: two to four books, a course, things you made with them) and real depth in two. The two are AI and technology, and marketing and storytelling, because you already build in one and need the other to get paid."],
    ["Money", "Most first products earn little. The plan ships about ten things and 52 videos so that a couple can work. The rupee figures in the milestones are stretch targets, not promises."],
    ["The daily load", "A normal weekday is about four hours on top of college: gym 60 minutes, DSA 60, money 60, study 40, speaking 10, the people rep 10, morning and evening notes 5. Exam weeks drop to the minimum. A strong year is roughly 80 percent of days ticked. Never miss twice in a row."],
    ["Jobs and internships", "You control inputs: problems solved, applications sent, mocks done, projects shipped. The offer itself depends on a market nobody controls, which is why the backup path exists."],
    ["Gym every day", "Six training days and one recovery day is every day. Sleep seven to eight hours or the rest of the plan suffers. If you are new to lifting, spend the first month learning form with light weights and ask a trainer to check you."],
    ["Communication", "Daily reps fix most of it. If speaking brings real dread, or a stammer gets in the way, a speech-language therapist or counsellor helps faster than willpower; that is a normal thing to use."],
    ["Rewiring how you think", "Thinking patterns change through small repeated actions over months, not through one big reset. The plan gives you a morning intention, an evening review and one tool a month. It will feel mechanical at first; that is normal. A missed day says nothing about you: the streak forgives one miss and the next morning starts clean. If low mood, worry or loneliness stays for two weeks or more, talking to a counsellor, a doctor or someone you trust is a normal, good step. In India, Tele MANAS (call 14416) is a free government helpline, open day and night."],
    ["Social life", "You cannot control whether a particular person likes you, replies or says yes. You can control showing up, starting, following up and being kind, and the people reps count only those. Friendships mostly grow from seeing the same people many times, which is why the plan pushes you toward clubs and regular groups, not one-off conversations. Nothing here is a trick or a line. If a rep ever feels like manipulating someone, skip it."],
    ["Money topics that are study only", "Domain investing, lending and dividend investing appear as reading in the business track. This plan gives no investment advice and includes no step where you put money into any of them."],
    ["The zodiac layer", "The planets and seasons are a theme to make each day feel different. They predict nothing. The checkboxes do the work."],
  ];

  /* ---------- Assemble ---------- */
  const QUEUES = {
    marketing: expandModules("marketing"), sales: expandModules("sales"), ai: expandModules("ai"),
    business: expandModules("business"), consumer: expandModules("consumer"), behavior: expandModules("behavior"),
    neuro: expandModules("neuro"), strategy: expandModules("strategy"),
    dsa: buildDsa(), product: buildProduct(), youtube: buildYoutube(), distribution: buildDistribution(), careerOps: buildCareer(),
  };

  // Syllabus summaries for the Tracks page.
  const SYLLABUS = {};
  Object.keys(MODULES).forEach((k) => {
    SYLLABUS[k] = MODULES[k].map((m) => ({ topic: m.topic, what: m.res ? `${LIB[m.res].t}, ${LIB[m.res].by}` : m.name, n: m.n }));
  });
  SYLLABUS.dsa = [{ topic: "Foundations", what: "Striver's A2Z Step 1 and 2, from-scratch data structures", n: 20 }]
    .concat(NEETCODE.map(([t, n]) => ({ topic: "NeetCode 150", what: t, n: n + 2 })))
    .concat([{ topic: "Sharpening", what: "Timed mixed sets", n: 30 }, { topic: "Sharpening", what: "Virtual contests", n: 10 }, { topic: "Sharpening", what: "Interview simulations", n: 15 }]);
  SYLLABUS.product = SPRINTS.map((s) => ({ topic: s.idea ? `Idea ${s.idea}` : "Review", what: s.name, n: s.n }));
  SYLLABUS.careerOps = [{ topic: "52 Saturdays", what: "Resume, portfolio, write-ups, 11 application batches, 7 mocks, 4 hackathons, CS fundamentals, system design, 2 open-source PRs, one talk", n: 52 }];
  SYLLABUS.youtube = [{ topic: "Weekly", what: "One video a week: script and record on Wednesday, edit and publish on Thursday", n: 104 }];
  SYLLABUS.distribution = [{ topic: "Fridays", what: "Link page, free newsletter, monthly issue, monthly blog post, audience conversations, affiliate and collaborations, paid-tier test in Q4", n: 53 }];

  return {
    year: 2027, summitMetres: 8849,
    GOALS, TRACKS, CAMPS, RHYTHM, GYM, GYM_LIGHT, SPEAK, SPEAK_MIN, SPEAK_LIGHT, EVENT_REP, PROMPTS,
    SUNDAY, EXAM_TASK, LINE_TASK, LINE_HINT, WEEK_TASK, WEEK_HINT, AM_TASK, SOCIAL, SOCIAL_EVENT, REWIRE_TOOLS, SEASONS, SKY_NOTES, LIB, LIB_ORDER, QUEUES, SYLLABUS, LADDER,
    BACKUP_MONTHLY, BACKUP_WEEKLY, HONEST,
  };
});
