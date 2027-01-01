/*
 * UI copy. Blocks marked [CONTENT §9] mirror docs/CONTENT.md verbatim.
 * Blocks marked [DESIGN §x] are interface microcopy specified only in
 * docs/DESIGN.md (labels, captions, decorative node metadata) — never event
 * facts; facts are always derived from the structured content (D-016).
 */

export const copy = {
  // [CONTENT §9]
  hero: {
    eyebrow: "Smart Process Automation and Research Club × SheBuilds present",
    title: "NIRMAAN '27",
    titleWord: "NIRMAAN",
    titleYear: "'27",
    sub: "A national-level AI & Workflow Automation hackathon. Online qualifier, on-campus finale at Mukesh Patel School of Technology Management & Engineering, Mumbai.",
    ctaRegister: "Register",
    ctaBot: "Ask NirmaanBot",
    countdownLabel: "Submissions close in", // since the release, 1 Jan 2027 (D-039)
    ctaProblems: "View problem statements",
    closedLabel: "Registrations closed",
    closedCta: "View timeline",
    countdownUnits: { days: "Days", hours: "Hrs", minutes: "Min", seconds: "Sec" }, // [DESIGN §5.2]
    chips: ["₹20,000 prize pool", "Teams of 1–3", "Open to all colleges"],
  },
  brief: {
    statement: "Find a task worth automating, and build a solution that actually delivers.",
    manualSteps: [
      "Open spreadsheet",
      "Copy rows",
      "Paste into email",
      "Chase replies",
      "Update tracker",
      "Remind again",
      "Export report",
      "Rename files",
      "Upload to drive",
      "Repeat tomorrow",
    ],
    manualTitle: "manual_process.todo", // [DESIGN §5.4]
    hint: "Tick them off yourself, or press the button and let the workflow do it.", // [DESIGN §5.4]
    counterLabel: "Manual steps", // [DESIGN §5.4]
    collapsedNode: "⚙ Your workflow — runs itself.",
    paragraphExtra:
      "Co-organised with SheBuilds. Starts online on 1 January, ends on our campus in Mumbai on 30 January.",
  },
  problems: {
    title: "Problem statements", // [DESIGN §5.5]
    locked: "Problem statements unlock when Round 1 opens.",
    unlockingPrefix: "Unlocking", // [DESIGN §5.5] — date/time come from content
    nudge: "Want a nudge? Join the WhatsApp community.", // [DESIGN §5.5]
    lockedSlots: 5, // [DESIGN §5.5] "4–6 node cards" — decorative only
    open: "Read the full statement", // [DESIGN §5.5]
    releasedIntro: "Four problems from four companies. Pick one.",
    by: "Problem statement by",
  },
  // Problem statement pages (/problems/ps-01 …)
  problemPage: {
    eyebrow: "Problem statement",
    of: "of",
    submit: "Submit on Unstop",
    pdf: "Download PDF",
    data: "Sample data",
    closes: "Submissions close",
    contents: "On this page",
    facts: "At a glance",
    submitTitle: "Built it? Submit it.",
    submitBody: "Upload your presentation, demo video and GitHub link on Unstop. Deadlines are firm, with no extensions.",
    others: "The other problem statements",
    back: "All problem statements",
    scrollTable: "Table, scrolls sideways",
  },
  finalCta: {
    line: "Don't just imagine solutions. Build them. Automate them. Make an impact.",
    button: "▶ Run workflow",
    running: "running…", // [DESIGN §5.12]
    small: "One hackathon. Endless possibilities.",
    graphNodes: ["trigger", "validate()", "team.build()", "submit()", "register()"], // [DESIGN §5.12]
  },
  footer: {
    organisedBy:
      "Nirmaan '27 is organised by the Smart Process Automation and Research Club, Department of Computer Engineering, Mukesh Patel School of Technology Management & Engineering, Mumbai, with SheBuilds.",
    queriesLabel: "Queries:",
    builtBy: "Built by the Smart Process Automation and Research Club with ⚙", // [DESIGN §5.13]
    titleBlock: "PROJECT: NIRMAAN '27 · SHEET 01/01", // [REFERENCES §3]
    backToTop: "Back to top",
    wordmark: "NIRMAAN",
    instagram: "Instagram",
    linkedin: "LinkedIn",
    discord: "Discord",
  },

  // [DESIGN §5.1]
  nav: {
    home: "Nirmaan '27 home",
    links: [
      { href: "#about", label: "About" },
      { href: "#problems", label: "Problems" },
      { href: "#timeline", label: "Timeline" },
      { href: "#prizes", label: "Prizes" },
      { href: "#faq", label: "FAQ" },
    ],
    register: "Register",
    menu: "Menu",
    close: "Close menu",
    skip: "Skip to content",
  },

  // [DESIGN §5.4–5.11] node labels: index · kind · name · ran-in (decorative)
  nodes: {
    brief: { index: "01", kind: "trigger", name: "find_task()", ranIn: "0.42s" },
    problems: { index: "02", kind: "input", name: "problem_statements[]", ranIn: "0.18s" },
    timeline: { index: "03", kind: "pipeline", name: "rounds.run()", ranIn: "1.07s" },
    prizes: { index: "04", kind: "output", name: "prizes.json", ranIn: "0.09s" },
    eligibility: { index: "05", kind: "condition", name: "if (you.canBuild)", ranIn: "0.03s" },
    partners: { index: "06", kind: "integrations", name: "partners", ranIn: "0.21s" },
    venue: { index: "07", kind: "deploy", name: "on_campus", ranIn: "0.64s" },
    faq: { index: "08", kind: "debug", name: "faq", ranIn: "0.11s" },
  },
  status: { done: "done ✓", running: "running ●", queued: "queued ○" }, // [DESIGN §5.6]
  unconfirmedHint: "to be confirmed",
  tba: "TBA",

  // Section headings [DESIGN §5.x]
  timeline: { title: "The pipeline", logPrefix: "round", logStart: "start", logEnd: "end" }, // [DESIGN §5.6]
  prizes: {
    title: "Outputs",
    totalCaption: "in cash prizes",
    placeLabels: { 1: "1st", 2: "2nd", 3: "3rd" },
    specialTitle: "Special outputs",
  },
  eligibility: {
    title: "Who can join",
    teamSizeLabel: "Team size",
    captions: {
      1: "Solo? Absolutely allowed.",
      2: "Duo. Split the build and the pitch.",
      3: "Full squad. Max team size.",
    },
    crossCollege: "Cross-college teams ✓",
    anySkill: "Any skill level ✓",
    conditionTrue: "true → Register",
    conditionFalse: "false → Ask NirmaanBot",
  },
  partners: { title: "Integrations", organiserLabel: "Organiser", coOrganiserLabel: "Co-organiser", partnerLabel: "Partner" },
  venue: {
    title: "Grand Finale",
    openMaps: "Open in Google Maps",
    loadMap: "Load interactive map",
    mapTitle: "Map of the finale venue",
  },
  faq: {
    title: "FAQ",
    categories: {
      all: "All",
      hackathon: "The Hackathon",
      rounds: "Rounds & Judging",
      teams: "Teams & Eligibility",
      logistics: "Logistics",
    },
    filterLabel: "Filter questions by topic",
    stuckTitle: "Still stuck?",
    stuckBot: "Ask NirmaanBot",
    stuckEmail: "Email us",
    stuckWhatsapp: "WhatsApp community",
    followTitle: "Follow for updates", // user, 22 Dec 2026
  },
  ticker: {
    // Facts (₹ total, team max, finale date) are filled from content at render time.
    nationalLevel: "NATIONAL-LEVEL",
    theme: "AI & WORKFLOW AUTOMATION",
    prizePoolSuffix: "PRIZE POOL",
    teamsPrefix: "SOLO OR TEAMS OF",
    crossCollege: "CROSS-COLLEGE TEAMS",
    finale: "FINALE AT MUKESH PATEL SCHOOL OF TECHNOLOGY MANAGEMENT & ENGINEERING, MUMBAI",
    separator: "✦",
  },
  a11y: {
    newTab: "(opens in a new tab)",
    decorative: "",
  },
  nodeRanIn: "ran in",
  meta: {
    deadlineLabel: "Registration closes",
    submissionsLabel: "Submissions close",
    feeLabel: "registration fee",
    teamsLabel: "Teams of",
    soloAllowed: "Solo allowed",
    stepsLeft: "Manual steps:",
  },
  // [CHECKLIST §E] 404 page
  notFound: {
    log: "> route.resolve() → 404",
    title: "This node isn't connected",
    body: "The page you followed doesn't exist or has moved.",
    home: "Back to the homepage",
  },
  preloader: ["> nirmaan.init()", "> loading nodes ........ 12/12", "> connecting wires ..... ok", "> status: ready"], // [DESIGN §4.6]
  pill: { register: "Register" }, // [DESIGN §5.15]

  // [DESIGN §5.14] / [CHATBOT §6]
  bot: {
    name: "NirmaanBot",
    online: "online",
    launcher: "Ask about Nirmaan",
    placeholder: "Ask about rules, dates, rounds…",
    send: "Send",
    close: "Close chat",
    chips: ["Who can participate?", "What's in Round 1?", "Show problem statements", "Where is the finale?"],
    disclaimer: "AI can make mistakes. Official info: Unstop & organisers.",
    greeting: "Hi! Ask me about the rules, dates, rounds, prizes or problem statements.",
    typing: "NirmaanBot is typing",
    you: "You",
    helpful: "Was this helpful?",
    helpfulYes: "Yes, helpful",
    helpfulNo: "No, not helpful",
    rateLimited: "You're asking fast! Try again in a minute.",
    resting: "NirmaanBot is resting. Here are related FAQs:",
    psPrefill: "Explain {id} in simple words",
    cannotHelp: "I can't help with that one. Ask me about Nirmaan's rules, dates, rounds or prizes, or write to the organisers.",
  },
} as const;
