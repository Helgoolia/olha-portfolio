/** Where the phone sits in the key-screens panel (see GalleryGroup.labels). */
export type CropAnchor = "top" | "bottom" | number;

export interface Project {
  id: string;
  title: string;
  description: string;
  type: string;
  tags: string[];
  problem: string;
  /** My role, shown first in the facts card. */
  role?: string;
  /** What I did on the project (shown as "Scope"). */
  scope: string;
  /** Year and duration, e.g. "2026 · 17 weeks". */
  timeline?: string;
  solution: string;
  decisions: string[];
  /** Behance-style cover, 1920×1500. Used on the home card and as the case hero. */
  cover: string;
  /** Homepage cover overlay: gradient colour sampled from the bottom of the cover, and title colour on it. */
  coverScrim?: string;
  coverTitleDark?: boolean;
  /** Full case study on Behance. */
  behance?: string;
  /** Live product (opens in a new tab); `?t=portfolio` tags the visit in Clarity. */
  liveUrl?: string;
  /** Hide from the home grid and case navigation; the case page stays reachable by direct link. */
  hidden?: boolean;
  /** Optional user flow / structure diagram, shown before the gallery. */
  flow?: string;
  /** Caption above the flow. Default: "User flow". */
  flowCaption?: string;
  /** New gallery: each group is one row. 2+ images = phones in one row; 1 image = its own card (consecutive singles sit side by side). */
  gallery?: GalleryGroup[];
}

export interface GalleryGroup {
  caption?: string;
  images: string[];
  /**
   * phones (default) — flat phone screens, rounded in code, rows of up to 3;
   * page — one tall full page, collapsed with "Show full page";
   * wide — one wide image (section, responsive lineup) at full card width;
   * states — cards side by side, each sized by its real width (see `w`).
   */
  kind?: "phones" | "page" | "wide" | "states" | "tokens";
  /** `phones` only: a two-line label under each phone — what it replaced (struck through) and what it is now.
   *  With `crop`, the case shows the list + panel layout (BeforeAfter in CasePage.tsx); `before` adds the struck-through
   *  line (Nava). `crop` places the phone in the panel: "top" / "bottom" = 32 from that edge, a number = the point of the
   *  phone (0 top … 1 bottom) that sits in the panel's middle. */
  labels?: { before?: string; after: string; crop?: CropAnchor }[];
  /** `tokens` only: design tokens shown as a native table. */
  tokens?: { hex: string; name: string; role: string }[];
  /** `tokens` only: product-specific tokens (second column). */
  extraTokens?: { hex: string; name: string; role: string }[];
  /** `tokens` only: one-line explanation above the table. */
  note?: string;
  /** Shorter title and note for mobile (e.g. "Design system"). */
  captionShort?: string;
  noteShort?: string;
  /** `tokens` only: names of the tokens shown on mobile before "Show all". */
  keyTokens?: string[];
  /** `page` only: collapsed top of the page with the fade baked in. */
  preview?: string[];
  /** Natural widths of `images`, used by `states` to keep one scale. */
  w?: number[];
  /** `states` only: round the corners (for section-sized states, not popups with their own shape). */
  rounded?: boolean;
  /** `states` only: empty transparent px at the top of each image, hidden when stacked on phones. */
  trimTop?: number[];
  /** `wide` only: no extra corner rounding (image already has its own shapes). */
  bare?: boolean;
}

const md = (n: string) => `/projects/MyDaily/${n}.webp`;
const bb = (n: string) => `/projects/book-and-bite/${n}.webp`;
const ph = (n: string) => `/projects/PureHair/${n}.webp`;
const lg = (n: string) => `/projects/LawyerLP/${n}.webp`;
const kf = (n: string) => `/projects/Kafka/${n}.webp`;
const nv = (n: string) => `/projects/Nava/${n}.webp`;


export const projects: Project[] = [
  {
    id: "nava",
    title: "Nava",
    description:
      "A walking game where daily audio walks earn energy for you and your city.",
    type: "Mobile app · Commercial",
    role: "Product designer (freelance)",
    tags: ["Health & fitness", "Gamification", "Community"],
    problem:
      "The walking community ran its daily practice across five separate tools. Progress was hard to see, and the rules (7\u00a0km at 5\u00a0km/h, a monthly 9-day quest) were easy to break without noticing.",
    scope: "Audit of the existing journey, UX flows, UI, design system",
    timeline: "17 weeks",
    solution:
      "One app built around a daily core loop: start a walk, listen, keep the pace, earn energy, grow. Everything the five tools did now happens inside it, and distance and pace are counted automatically. Every walk also lights up the walker's city on the planet map, so it counts twice: for the walker and for the city.",
    decisions: [
      "Free walks and quests share one loop and the same rules, so users learn them once",
      "The quest and each of its days have separate states, shown on Home and in the quest calendar",
      "A quest at risk shows a countdown and a way to save it before it's lost",
      "Energy is shown wherever it is earned: after a walk, on Home and in achievements",
      "City and planet views show how each walk adds to the city's progress",
      "Edge cases designed up front: no internet, no GPS signal, location off, deleted and blocked accounts",
    ],
    behance: "https://www.behance.net/gallery/257722479/Nava-Walking-Game-Mobile-App",
    cover: "/projects/Nava/cover.webp",
    flow: nv("00-flow"),
    flowCaption: "Core loop",
    gallery: [
      {
        caption: "Before → after: five tools, one app",
        images: [nv("09-1-phone"), nv("09-2-phone"), nv("09-3-phone"), nv("09-4-phone"), nv("09-5-phone")],
        labels: [
          { before: "Screenshots to a curator", after: "Counted automatically", crop: "bottom" },
          { before: "Audio bot", after: "Player inside the walk", crop: "bottom" },
          { before: "Quest channel", after: "Quest calendar", crop: 0.371 },
          { before: "Results posted in chat", after: "Live rating", crop: "top" },
          { before: "Community chat", after: "Chats and feed", crop: "top" },
        ],
      },
      { caption: "Onboarding", images: [nv("01-1-phone"), nv("01-2-phone"), nv("01-3-phone")] },
      { caption: "Home → walk", images: [nv("02-1-phone"), nv("02-2-phone"), nv("02-3-phone")] },
      { caption: "Audio practices", images: [nv("03-1-phone"), nv("03-2-phone")] },
      { caption: "Rewards & energy", images: [nv("04-1-phone"), nv("04-2-phone"), nv("04-3-phone")] },
      { caption: "9-day quest: calendar, at risk, out", images: [nv("05-1-phone"), nv("05-2-phone"), nv("05-3-phone")] },
      { caption: "My city, planet & city ranking", images: [nv("06-1-phone"), nv("06-2-phone"), nv("06-3-phone")] },
      { caption: "Community: feed, city chat, profile", images: [nv("07-1-phone"), nv("07-2-phone"), nv("07-3-phone")] },
      { caption: "Edge cases", images: [nv("08-1-phone"), nv("08-2-phone"), nv("08-3-phone")] },
      {
        caption: "Design system on shadcn/ui",
        kind: "tokens",
        images: [],
        captionShort: "Design system",
        noteShort:
          "Tokens mapped to shadcn/ui. Variables follow its roles and naming, so the design maps directly onto a React + Tailwind component library.",
        keyTokens: ["Surface/Background", "Surface/Card", "Content/Foreground", "Brand/Primary", "Brand/Secondary"],
        note: "The brief asked for a system based on shadcn/ui. Variables follow its roles and naming, so the design maps directly onto a React + Tailwind component library. Product-specific tokens are added only where the brand and walking states need them.",
        tokens: [
          { hex: "#090E1A", name: "Surface/Background", role: "background" },
          { hex: "#171C31", name: "Surface/Card", role: "card" },
          { hex: "#111827", name: "Surface/Popover", role: "popover" },
          { hex: "#1D233A", name: "Surface/Secondary Fill", role: "secondary · muted" },
          { hex: "#E8F4F8", name: "Content/Foreground", role: "foreground" },
          { hex: "#7984A0", name: "Content/Muted Foreground", role: "muted-foreground" },
          { hex: "#8926ED", name: "Brand/Primary", role: "primary" },
          { hex: "#EF4444", name: "Feedback/Destructive", role: "destructive" },
          { hex: "#5967A3", name: "Utility/Border", role: "border · input" },
          { hex: "#22C7F5", name: "Utility/Ring", role: "ring" },
        ],
        extraTokens: [
          { hex: "#E5682A", name: "Brand/Secondary", role: "Accent CTA, Orange Sneakers tier" },
          { hex: "#10B981", name: "Feedback/Success", role: "Goal reached, walk counted" },
          { hex: "#E0B325", name: "Feedback/Warning", role: "At risk, below pace" },
          { hex: "#1F2945", name: "Utility/Input Background", role: "Input fill, separate from Border" },
        ],
      },
    ],
  },
  {
    id: "MyDaily",
    title: "My Daily",
    description: "A day planner where you start the timer first and sort tasks later.",
    type: "Mobile app · Concept",
    role: "Product designer (personal project)",
    tags: ["Productivity", "Time tracking", "AI"],
    problem: "Work often starts before it has a name: a quick call, a fix, a detour. If the timer needs a task first, that time goes untracked or lands on the wrong task, and the day's record stops matching what actually happened.",
    scope: "UX, UI, design system, redesign after a design review",
    solution: "Everything waits in To-Do, and today's tasks move to Activity, where the timer starts from the task row. Play in the tab bar starts the clock right away as an unnamed entry, and the time can be assigned to a task later, today or from History. Each task keeps a time log by day that can be shared as a PDF.",
    decisions: [
      "Play in the tab bar starts tracking at once; the entry gets a task later",
      "Unassigned time stays visible with a warning until it's assigned, today or in History",
      "To-Do holds everything; Activity holds only today's tasks, so the day stays short",
      "AI suggests subtasks for a big task; the user replaces their list or adds to it",
      "Sharing built in: a time log per task and a visit card from the profile, both as PDF",
    ],
    behance: "https://www.behance.net/gallery/249149985/My-Daily-Productivity-Mobile-App",
    liveUrl: "https://my-daily-black.vercel.app/?t=portfolio",
    cover: "/projects/MyDaily/cover.webp",
    coverScrim: "#26252a",
    flow: md("00-flow"),
    gallery: [
      {
        caption: "Key screens",
        images: [md("02-3-phone"), md("08-3-phone"), md("09-phone"), md("11-3-phone"), md("06-phone")],
        labels: [
          { after: "AI suggests subtasks", crop: "bottom" },
          { after: "Play first, name it later", crop: "top" },
          { after: "Assign, create a task or clear", crop: "bottom" },
          { after: "Reassign time from History", crop: "bottom" },
          { after: "Time log by day, as a PDF", crop: "top" },
        ],
      },
      { caption: "Profile & visit card", images: [md("01-1-phone"), md("01-2-phone"), md("01-3-phone")] },
      { caption: "Tasks & AI subtasks", images: [md("02-1-phone"), md("02-2-phone"), md("02-3-phone")] },
      { caption: "To-Do list", images: [md("03-phone")] },
      { caption: "Task actions", images: [md("04-phone")] },
      { caption: "Completed tasks", images: [md("05-1-phone"), md("05-2-phone"), md("05-3-phone")] },
      { caption: "Time log", images: [md("06-phone")] },
      { caption: "Empty time log", images: [md("07-phone")] },
      { caption: "Activity: today", images: [md("08-1-phone"), md("08-2-phone"), md("08-3-phone")] },
      { caption: "Unassigned time", images: [md("09-phone")] },
      { caption: "Assign to a task", images: [md("10-phone")] },
      { caption: "History & time reassign", images: [md("11-1-phone"), md("11-2-phone"), md("11-3-phone")] },
    ],
  },
  {
    id: "book-and-bite",
    title: "Book&Bite",
    description: "Restaurant search and booking, down to a table on the hall map.",
    type: "Mobile app · Concept",
    role: "Product designer (personal project)",
    tags: ["Food & dining", "Booking", "Discovery"],
    problem: "Booking a table often means a long form or a phone call, it's hard to find a place that fits your criteria, and the table itself is a surprise. You rarely see the hall or get to pick a spot.",
    scope: "Competitor analysis, IA, UX, UI, design system, prototype",
    timeline: "8 weeks",
    solution: "Search with filters and a restaurant page with everything needed to decide. Booking takes a few steps: date, time and guests, then a hall and a table on the layout, where only tables that fit the time and party size can be picked, then a summary. Reservations live in My Places, where they can be tracked or cancelled.",
    decisions: [
      "Location, date, time and guests are set once on Home and carried through search",
      "Filters for cuisine, price, distance, kids' menu and vegan options, shown as chips on the list",
      "A table is chosen in two steps on the layout: the hall first, then a table; only tables that fit the party size and time can be picked",
      "An editable summary before confirming the booking",
      "After booking: a Pending status and Cancel right in My Places",
    ],
    behance: "https://www.behance.net/gallery/223127429/Book-Bite-Restaurant-Booking-App",
    cover: "/projects/book-and-bite/cover.webp",
    coverScrim: "#cddcc3",
    coverTitleDark: true,
    flow: bb("00-flow"),
    gallery: [
      {
        caption: "Key screens",
        images: [bb("04-1-phone"), bb("05-2-phone"), bb("05-3-phone"), bb("06-1-phone"), bb("06-3-phone")],
        labels: [
          { after: "Filters as chips on the list", crop: "top" },
          { after: "Pick a hall on the layout", crop: "top" },
          { after: "Choose a table", crop: 0.497 },
          { after: "Editable summary", crop: "top" },
          { after: "Track or cancel in My Places", crop: 0.543 },
        ],
      },
      { caption: "Home, location & guests", images: [bb("01-1-phone"), bb("01-2-phone"), bb("01-3-phone")] },
      { caption: "Search", images: [bb("02-phone")] },
      { caption: "Filters", images: [bb("03-phone")] },
      { caption: "Restaurant page", images: [bb("04-1-phone"), bb("04-2-phone"), bb("04-3-phone")] },
      { caption: "Date, time & table on the layout", images: [bb("05-1-phone"), bb("05-2-phone"), bb("05-3-phone")] },
      { caption: "Confirm & track the booking", images: [bb("06-1-phone"), bb("06-2-phone"), bb("06-3-phone")] },
      { caption: "Profile photo", images: [bb("07-phone")] },
      { caption: "Photo access", images: [bb("08-phone")] },
      { caption: "Settings", images: [bb("09-1-phone"), bb("09-2-phone"), bb("09-3-phone")] },
    ],
  },
  {
    id: "lawyer-company",
    hidden: true,
    title: "Legal Co.",
    description: "A law firm landing page with two always-visible ways to reach a lawyer and a step-by-step consultation booking.",
    type: "Landing Page · Concept",
    tags: ["Legal Services", "Consultation Booking", "Responsive"],
    problem: "Law firm websites are often dense and text-heavy, which feels cold to someone who already has a problem. The task was to build trust quickly and make it easy to get in touch.",
    scope: "UX, UI, UI kit, desktop and mobile",
    solution: "A strict, square layout in navy and orange. Trust signals come first: results, experts, client stories. Practice areas sit in an accordion with a four-step process. Floating buttons let you write or order a call from any point. A free consultation is booked in a short three-step form on its own page.",
    decisions: [
      "Navy with one orange accent and sharp corners throughout: serious, not cold",
      "Floating write/call buttons with short forms and clear confirmations",
      "Practice areas as an accordion with a numbered four-step process",
      "Consultation booked in three steps on a separate page, with progress shown",
      "On mobile, content is stacked and the floating buttons stay in reach",
    ],
    behance: "https://www.behance.net/gallery/154202847/Legal-Co-Law-Firm-Landing-Page",
    cover: "/projects/LawyerLP/cover.webp",
    gallery: [
      { caption: "Full page", kind: "page", images: [lg("00-page")], preview: [lg("00-page-preview-top"), lg("00-page-preview-fade")] },
      { caption: "Menu overlay", kind: "wide", images: [lg("03-section")] },
      { caption: "Floating CTA: write to us → letter sent", kind: "states", images: [lg("01-1-state"), lg("01-2-state")], w: [792, 792], trimTop: [0, 380] },
      { caption: "Floating CTA: order a call → confirmed", kind: "states", images: [lg("02-1-state"), lg("02-2-state")], w: [792, 792], trimTop: [0, 164] },
      { caption: "Our Expertise: practice areas & process", kind: "wide", images: [lg("04-section")] },
      { caption: "Trusted Experts", kind: "wide", images: [lg("05-section")] },
      { caption: "Inner page: free consultation booking", kind: "wide", images: [lg("06-page")] },
      { caption: "Mobile: hero, expertise, footer", images: [lg("07-1-phone"), lg("07-2-phone"), lg("07-3-phone")] },
    ],
  },
  {
    id: "metamorphosis",
    hidden: true,
    title: "Kafka Art Society",
    description: "A landing page for a monthly art contest inspired by Kafka: a dark, atmospheric theme built on smoke textures and glow.",
    type: "Landing Page · Concept",
    tags: ["Art & Culture", "Contest Platform", "Visual Direction"],
    problem: "Contest pages often look like a form with rules attached. This one had to set the mood of Kafka's world first and still make the rules and submission easy.",
    scope: "UX, UI, visual direction, desktop and mobile",
    solution: "A dark teal theme with smoke-like textures, glow and an editorial serif. Under the mood, a clear path: this month's challenge, how to participate with a submission form, story highlights in a carousel, past winners by challenge, and an FAQ. Artworks shown are placeholder imagery.",
    decisions: [
      "Atmosphere comes from backgrounds and light (smoke textures, glow, serif headings), not from illustration",
      "One primary action, Submit your artwork, repeated at key points",
      "The story is told in a six-page carousel, so the section stays short",
      "Past winners: pick a name to see the work, switch challenges with the arrows",
      "FAQ as an accordion keeps the rules out of the way",
    ],
    behance: "https://www.behance.net/gallery/214282253/Kafka-Art-Society-Art-Contest-Landing-Page",
    cover: "/projects/Kafka/cover.webp",
    gallery: [
      { caption: "Full page", kind: "page", images: [kf("00-page")], preview: [kf("00-page-preview-top"), kf("00-page-preview-fade")] },
      { caption: "How to participate: rules & submission form", kind: "wide", images: [kf("01-section")] },
      { caption: "Story highlights carousel", kind: "wide", images: [kf("02-section")] },
      { caption: "Past winners: pick a name to see the work", kind: "states", images: [kf("03-1-state"), kf("03-2-state")], w: [2160, 2160], rounded: true },
      { caption: "FAQ accordion", kind: "wide", images: [kf("04-section")] },
      { caption: "Mobile: hero, menu, submission", images: [kf("05-1-phone"), kf("05-2-phone"), kf("05-3-phone")] },
    ],
  },
  {
    id: "pure-hair-salon",
    hidden: true,
    title: "Pure Hair",
    description: "A salon landing page designed for four breakpoints, with a one-field call-back form and reviews with photo upload.",
    type: "Landing Page · Concept",
    tags: ["Beauty", "Booking", "Responsive"],
    problem:
      "Beauty service businesses often have outdated or cluttered websites that don't reflect the quality of their actual service. This concept explored how a minimal, elevated landing page could position a hair salon as a premium, trustworthy brand.",
    scope: "UX, UI, four breakpoints (1440 / 1024 / 768 / 393)",
    solution: "Soft purple and mint with rounded shapes. Services sit in tabs with prices next to the photos. One primary action, Book a call, leads to a single-field call-back form. Clients can leave a review with a photo, and secondary pages like Privacy Policy reuse the same system.",
    decisions: [
      "Every CTA leads to one place: a call-back form with a single phone field",
      "Form states designed: error, filled, success",
      "Services in tabs with a price list beside the photos, with no extra page",
      "Review form: only the initial shown publicly, optional photo, character counter",
      "Each of the four breakpoints has its own layout, not just a shrink",
    ],
    behance: "https://www.behance.net/gallery/137317641/Pure-Hair-Hair-Salon-Landing-Page",
    cover: "/projects/PureHair/cover.webp",
    gallery: [
      { caption: "Full page", kind: "page", images: [ph("00-page")], preview: [ph("00-page-preview-top"), ph("00-page-preview-fade")] },
      { caption: "Hero CTA → call-back form", kind: "wide", images: [ph("01-section")] },
      { caption: "Form states: error · filled · success", kind: "states", images: [ph("02-1-state"), ph("02-2-state"), ph("02-3-state")], w: [942, 942, 942] },
      { caption: "Leave a review → Thank you", kind: "states", images: [ph("03-1-state"), ph("03-2-state")], w: [1800, 708] },
      { caption: "Inner page: Privacy Policy", kind: "wide", images: [ph("04-page")] },
      { caption: "Responsive: 1440 · 1024 · 768 · 393", kind: "wide", images: [ph("05-responsive")], bare: true },
      { caption: "Mobile: home, menu & review", images: [ph("06-1-phone"), ph("06-2-phone"), ph("06-3-phone")] },
      { caption: "Mobile: inner page", images: [ph("07-1-phone"), ph("07-2-phone")] },
    ],
  },
];

/** Projects shown on the home page and in case-to-case navigation. */
export const visibleProjects = projects.filter((p) => !p.hidden);
