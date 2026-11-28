export type OrbMood =
  | "neutral"
  | "joy"
  | "curious"
  | "wink"
  | "thinking"
  | "error";

export type FeatureKey =
  | "homework"
  | "battles"
  | "insights"
  | "linking"
  | "languages";

export type SectionId =
  | "top"
  | "features"
  | "tour"
  | "under-the-hood"
  | "steps"
  | "what-it-is"
  | "free"
  | "faq"
  | "install";

export interface HeroMathQuestion {
  id: string;
  topic: string;
  prompt: string;
  equation: string;
  options: string[];
  correctIndex: number;
}

export const HERO_MATH_QUESTIONS: HeroMathQuestion[] = [
  {
    id: "q-integral",
    topic: "Calculus",
    prompt: "Find the total distance covered from $t = 0$ to $t = 2$:",
    equation: "$$\\displaystyle \\int_{0}^{2} \\left(3t^{2} + 2t\\right)\\,dt$$",
    options: ["$8$", "$12$", "$16$", "$20$"],
    correctIndex: 1,
  },
  {
    id: "q-quadratic",
    topic: "Algebra",
    prompt: "Where does this parabola cross the $x$-axis?",
    equation: "$$\\displaystyle x^{2} - 4x + 1 = 0$$",
    options: [
      "$x = 2 \\pm 2\\sqrt{3}$",
      "$x = 2 \\pm \\sqrt{3}$",
      "$x = -2 \\pm \\sqrt{3}$",
      "$x = 4 \\pm \\sqrt{12}$",
    ],
    correctIndex: 1,
  },
  {
    id: "q-sigma",
    topic: "Series",
    prompt: "Sum the first four odd numbers in sigma notation:",
    equation: "$$\\displaystyle \\sum_{k=1}^{4} \\left(2k - 1\\right)$$",
    options: ["$12$", "$16$", "$18$", "$20$"],
    correctIndex: 1,
  },
  {
    id: "q-limit",
    topic: "Limits",
    prompt: "Where does this wave converge as $x \\to 0$?",
    equation: "$$\\displaystyle \\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$$",
    options: ["$0$", "$3$", "$\\frac{1}{3}$", "$1$"],
    correctIndex: 1,
  },
  {
    id: "q-matrix",
    topic: "Linear Algebra",
    prompt: "By what factor does this matrix scale area?",
    equation: "$$\\displaystyle \\det\\begin{pmatrix} 5 & 2 \\\\ 3 & 4 \\end{pmatrix}$$",
    options: ["$26$", "$11$", "$14$", "$-14$"],
    correctIndex: 2,
  },
];

export interface FeatureTab {
  key: FeatureKey;
  tabLabel: string;
  accent: string;
  title: string;
  desc: string;
  bullets: string[];
}

export const FEATURE_TABS: FeatureTab[] = [
  {
    key: "homework",
    tabLabel: "AI Homework",
    accent: "#6C5CE7",
    title: "Snap a worksheet. Understand every step.",
    desc: "Point the camera at a math, science, or English page. QuizRope breaks down each problem with clean formatted math, visual diagrams, and a friendly Ask AI tutor — then builds a quick practice quiz to lock it in.",
    bullets: [
      "Big Idea, Helpful Tip & Watch Out callouts",
      "Guided Ask AI hints without spoiling the work",
      "One-tap follow-up quiz from the same page",
    ],
  },
  {
    key: "battles",
    tabLabel: "Quiz Battles",
    accent: "#FF6B6B",
    title: "Same-device 1v1 or focused solo practice.",
    desc: "Pick from Math, Science, English, History, or Geography — or type any custom topic. Play solo against the clock or flip the device flat for a face-to-face Split-Screen tug-of-war battle.",
    bullets: [
      "Solo practice with custom topic prompts",
      "Split-Screen 1v1 with live tug-of-war momentum",
      "Age-tuned Easy, Medium & Hard difficulty levels",
    ],
  },
  {
    key: "insights",
    tabLabel: "Parent Insights",
    accent: "#34D399",
    title: "Real progress data, not vanity stars.",
    desc: "See exactly how each child is doing across subjects and difficulties. QuizRope spots whether missed questions came from rushing through too fast or needing extra time on core fundamentals.",
    bullets: [
      "Recent trend comparing latest vs. earlier matches",
      "Pace-plus-accuracy notes (spotting rushing vs. mastery)",
      "Full per-question answer review with explanations",
    ],
  },
  {
    key: "linking",
    tabLabel: "Device Linking",
    accent: "#42FAFE",
    title: "Connect a child’s tablet in ten seconds.",
    desc: "Generate a temporary QR code or 6-character code from your Parent Hub. Your child scans it on their own device — their quiz history and homework sessions stay synced to your family account.",
    bullets: [
      "1-minute expiring QR & 6-character codes",
      "Imports existing Guest Mode history automatically",
      "Unlink any device anytime without losing data",
    ],
  },
  {
    key: "languages",
    tabLabel: "10 Languages",
    accent: "#FBBF24",
    title: "Study in the language spoken at home.",
    desc: "Switch languages anytime across 10 full locales — including right-to-left Arabic, Devanagari, Bengali, Japanese, and Chinese — with clean typography and native LaTeX math rendering.",
    bullets: [
      "10 complete languages with RTL layout support",
      "AI homework explanations match your active language",
      "Formatted math fractions, roots & exponents",
    ],
  },
];

export interface TourCard {
  kicker: string;
  color: string;
  title: string;
  body: string;
}

export interface TourItem {
  id: string;
  label: string;
  badge: string;
  cards: [TourCard, TourCard, TourCard];
}

export const TOUR_ITEMS: TourItem[] = [
  {
    id: "scan",
    label: "Scan Homework",
    badge: "Camera + Library",
    cards: [
      {
        kicker: "CAPTURE",
        color: "#a78bfa",
        title: "Point & Snap",
        body: "Photograph any printed or handwritten worksheet straight from your phone or tablet.",
      },
      {
        kicker: "ANALYZE",
        color: "#34d399",
        title: "Structured Breakdown",
        body: "Reads math formulas, diagrams, and multi-part questions in ~15–30 seconds.",
      },
      {
        kicker: "SAVE",
        color: "#fbbf24",
        title: "Session History",
        body: "Revisit solved pages anytime, organized by child and subject.",
      },
    ],
  },
  {
    id: "ask-ai",
    label: "Ask AI Tutor",
    badge: "Guided Chat",
    cards: [
      {
        kicker: "HINTS",
        color: "#34d399",
        title: "Give Me a Hint",
        body: "One-tap prompts help kids take the next step without dumping the whole answer.",
      },
      {
        kicker: "SIMPLE",
        color: "#a78bfa",
        title: "Explain Simply",
        body: "Reframes tricky concepts in kid-friendly language tailored to their grade.",
      },
      {
        kicker: "CONTEXT",
        color: "#42fafe",
        title: "Sees the Page",
        body: "Every follow-up question stays grounded in the exact scanned worksheet.",
      },
    ],
  },
  {
    id: "diagrams",
    label: "Visual Guides",
    badge: "Diagrams & Callouts",
    cards: [
      {
        kicker: "BIG IDEA",
        color: "#a78bfa",
        title: "Concept Callouts",
        body: "Highlights Big Idea, Helpful Tip, Watch Out, and Check Your Work boxes.",
      },
      {
        kicker: "VISUALS",
        color: "#34d399",
        title: "Cycles & Venn Maps",
        body: "Turns science cycles and comparisons into clean visual diagrams.",
      },
      {
        kicker: "MATH",
        color: "#fbbf24",
        title: "Native LaTeX",
        body: "Crisp fractions, exponents, and aligned steps instead of messy plain text.",
      },
    ],
  },
  {
    id: "hw-quiz",
    label: "Practice Quizzes",
    badge: "From Homework",
    cards: [
      {
        kicker: "CHECK",
        color: "#34d399",
        title: "Verify Mastery",
        body: "Spin up a fresh practice quiz directly from any homework session.",
      },
      {
        kicker: "ATTEMPTS",
        color: "#a78bfa",
        title: "Track Retries",
        body: "See Attempt 1, Attempt 2, and score improvement over time.",
      },
      {
        kicker: "EXPLAIN",
        color: "#fbbf24",
        title: "Instant Review",
        body: "Every missed question includes a clear explanation right after the round.",
      },
    ],
  },
  {
    id: "solo",
    label: "Solo Arena",
    badge: "Focused Practice",
    cards: [
      {
        kicker: "CUSTOM",
        color: "#a78bfa",
        title: "Custom Focus",
        body: "Type exactly what to practice — like times tables, photosynthesis, or grammar.",
      },
      {
        kicker: "PACED",
        color: "#34d399",
        title: "30s Timer & Streaks",
        body: "Keeps energy up with streak badges and encouraging mascot reactions.",
      },
      {
        kicker: "ACCURATE",
        color: "#e85d75",
        title: "Honest Scoring",
        body: "Records exact response milliseconds and timeouts so stats stay truthful.",
      },
    ],
  },
  {
    id: "split",
    label: "Split-Screen 1v1",
    badge: "Same Device",
    cards: [
      {
        kicker: "HEAD-TO-HEAD",
        color: "#ff6b6b",
        title: "Red vs. Blue",
        body: "Two kids play face-to-face on one tablet or phone — zero extra setup.",
      },
      {
        kicker: "ROPE BAR",
        color: "#4ecdc4",
        title: "Live Tug-of-War",
        body: "Every right answer pulls the center momentum bar toward your side.",
      },
      {
        kicker: "FAIR",
        color: "#fbbf24",
        title: "Age Brackets",
        body: "Choose Kids (6–12), Teens (13–17), or Young Adults (18+) difficulty.",
      },
    ],
  },
  {
    id: "analytics",
    label: "Parent Analytics",
    badge: "Learning Report",
    cards: [
      {
        kicker: "TREND",
        color: "#34d399",
        title: "Recent Momentum",
        body: "Compares recent matches against earlier ones to surface real improvement.",
      },
      {
        kicker: "PACE",
        color: "#fbbf24",
        title: "Speed + Accuracy",
        body: "Flags rushing when fast answers pair with low accuracy — never misleading praise.",
      },
      {
        kicker: "LEVELS",
        color: "#a78bfa",
        title: "By Difficulty",
        body: "See Easy, Medium, and Hard accuracy side by side to pick the right challenge.",
      },
    ],
  },
  {
    id: "review",
    label: "Answer Review",
    badge: "Every Question",
    cards: [
      {
        kicker: "FILTER",
        color: "#e85d75",
        title: "Missed Only Filter",
        body: "Jump straight to missed questions to review together in two minutes.",
      },
      {
        kicker: "TIMING",
        color: "#a78bfa",
        title: "Per-Question Time",
        body: "See which exact problems took 2 seconds vs. 20 seconds.",
      },
      {
        kicker: "GUIDED",
        color: "#34d399",
        title: "Built-in Explanations",
        body: "No Googling needed — every question carries a kid-clear explanation.",
      },
    ],
  },
  {
    id: "qr-link",
    label: "QR Device Link",
    badge: "Multi-Device",
    cards: [
      {
        kicker: "FAST",
        color: "#a78bfa",
        title: "6-Char or QR",
        body: "Pair a child’s iPhone or iPad in seconds with expiring codes.",
      },
      {
        kicker: "SAFE",
        color: "#34d399",
        title: "Protected Controls",
        body: "Profile removal and account management stay locked behind Face ID / passcode.",
      },
      {
        kicker: "SYNCED",
        color: "#42fafe",
        title: "Always Up to Date",
        body: "Matches played on the child’s device appear right inside your Parent Hub.",
      },
    ],
  },
  {
    id: "leaderboard",
    label: "Family Leaderboard",
    badge: "Friendly Competition",
    cards: [
      {
        kicker: "FAMILY",
        color: "#fbbf24",
        title: "Top Quizzers",
        body: "Rank siblings privately inside your own household — never public strangers.",
      },
      {
        kicker: "CLEAN",
        color: "#34d399",
        title: "Real Child Stats",
        body: "Shows accuracy, correct counts, and recent matches per child.",
      },
      {
        kicker: "AVATARS",
        color: "#a78bfa",
        title: "Playful Avatars",
        body: "Lion, Fox, Panda, Owl, Rocket, Dino, Unicorn & more.",
      },
    ],
  },
  {
    id: "guest",
    label: "Guest Mode",
    badge: "No Sign-Up Needed",
    cards: [
      {
        kicker: "INSTANT",
        color: "#34d399",
        title: "Play Immediately",
        body: "Try solo quizzes and AI homework help without creating an account.",
      },
      {
        kicker: "LOCAL DB",
        color: "#a78bfa",
        title: "Saved On Device",
        body: "Local SQLite keeps your guest matches, stats, and homework handy.",
      },
      {
        kicker: "MIGRATE",
        color: "#fbbf24",
        title: "One-Tap Upgrade",
        body: "Link to a parent later and import all guest history automatically.",
      },
    ],
  },
];

export const MOOD_SWATCHES: Array<{
  mood: OrbMood;
  label: string;
  color: string;
  quote: string;
}> = [
  {
    mood: "neutral",
    label: "Calm",
    color: "#6c5ce7",
    quote: "Ready when you are!",
  },
  {
    mood: "joy",
    label: "Joy",
    color: "#34d399",
    quote: "Woohoo! Streak unlocked!",
  },
  {
    mood: "curious",
    label: "Curious",
    color: "#fbbf24",
    quote: "Ooh, interesting problem!",
  },
  {
    mood: "wink",
    label: "Wink",
    color: "#38bdf8",
    quote: "You've totally got this!",
  },
  {
    mood: "thinking",
    label: "Thinking",
    color: "#a78bfa",
    quote: "Let's check step by step…",
  },
  {
    mood: "error",
    label: "Coach",
    color: "#e85d75",
    quote: "Good try — let's see why!",
  },
];

export const STEPS = [
  {
    num: "01",
    tag: "30 SECONDS",
    title: "Set up your Family Hub",
    body: "Install QuizRope on iOS. Create your parent profile and add each child with their own avatar — or try instantly in Guest Mode.",
  },
  {
    num: "02",
    tag: "QR OR SAME DEVICE",
    title: "Link tablets or battle 1v1",
    body: "Generate a 1-minute QR code to connect a child’s tablet, or lay one device on the table for face-to-face Split-Screen tug-of-war.",
  },
  {
    num: "03",
    tag: "EVERY NIGHT",
    title: "Scan homework & see growth",
    body: "Snap any worksheet for step-by-step explanations, diagrams, and follow-up quizzes — then review real trends from your Parent Hub.",
  },
];

export const COMPARE_ROWS = [
  {
    label: "Homework help",
    quizrope:
      "Scan a page for step-by-step solutions, visual guides, hints & follow-up practice quizzes.",
    generic:
      "Pre-made trivia only — cannot help with tonight’s actual worksheet.",
    chatbots:
      "Dumps final answers in plain text that kids copy without learning.",
  },
  {
    label: "Playing together",
    quizrope:
      "Solo practice, same-device Split-Screen 1v1 battles & linked child tablets.",
    generic: "Usually single-player with noisy ads and coin timers.",
    chatbots: "No game loop, timer, or sibling competition.",
  },
  {
    label: "For parents",
    quizrope:
      "Weighted accuracy, recent trend, pace vs. accuracy insights & full answer review.",
    generic: "Basic total points or streaks with little diagnostic value.",
    chatbots: "Zero parent dashboard or history of what your child missed.",
  },
  {
    label: "Languages",
    quizrope:
      "10 languages natively, including RTL Arabic and formatted LaTeX math.",
    generic: "Mostly English-only content.",
    chatbots: "UI and kid framing aren’t built for younger learners.",
  },
];

export const PRICING_FEATURES = [
  "Unlimited solo & split-screen quiz matches",
  "All 5 subjects, custom topics & difficulty tiers",
  "AI homework photo scan, diagrams & Ask AI chat",
  "Unlimited child profiles & QR device linking",
  "Parent stats, trend reports & answer review",
];

export const FAQ_ITEMS = [
  {
    q: "Is QuizRope really free right now?",
    a: "Yes! QuizRope is currently 100% free to install and use — with unlimited quiz matches, AI homework scanning, device linking, and parent analytics all unlocked, with zero ads and no credit card required.",
  },
  {
    q: "What ages and subjects does QuizRope cover?",
    a: "QuizRope supports Math, Science, English, History, and Geography across Easy (ages 6–8), Medium (ages 9–11), and Hard (ages 12–14+) — plus custom practice prompts where you can type an exact topic like “fractions with denominators up to 20.”",
  },
  {
    q: "Does the AI homework helper just give answers away?",
    a: "No. Each scanned page is broken down into clear step-by-step solutions with Big Idea, Helpful Tip, and Watch Out callouts, visual diagrams, a guided Ask AI chat (“Give me a hint”, “First step?”), and a practice quiz to verify understanding.",
  },
  {
    q: "How does linking my child’s tablet work?",
    a: "From your Parent Hub, tap Get Link Code for any child to generate a short-lived QR code and 6-character code. Scan it on your child’s device to connect them instantly — and you can unlink anytime without deleting their history.",
  },
  {
    q: "What happens to progress if my child starts as a Guest?",
    a: "Guest matches, answers, homework sessions, and chats are stored safely on the device. Whenever you’re ready to link them to a Parent Hub, all of their history migrates over automatically.",
  },
  {
    q: "Which languages can we use QuizRope in?",
    a: "QuizRope is localized in 10 languages: English, Arabic (full RTL), Bengali, Spanish, French, Hindi, Japanese, Portuguese, Russian, and Chinese.",
  },
];
