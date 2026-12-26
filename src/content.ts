/** Every word on the page is in this file. */

export const colors = {
  orange: "#ff6a3d",
  yellow: "#ffd21f",
  blue: "#7dbcff",
  purple: "#b9a5ff",
  green: "#5ccf97",
  pink: "#ff9ecb",
} as const;

export type Color = keyof typeof colors;

export const site = {
  name: "Krisna Putra Purnomo",
  description:
    "Computer Science student at Universitas Indonesia, working where software engineering and AI meet.",
  email: "krisnaputrapurnomo@gmail.com",
  resume: "/krisna-putra-purnomo-resume.pdf",
  linkedin: "https://www.linkedin.com/in/krisna-putra-purnomo",
  github: "https://github.com/KrisnaPutraP",
};

/**
 * The opening. Each word is a skill, and acts it out in components/opening/scenes.ts.
 * A new word needs its own scene there, and its measurements in components/opening/words.ts.
 */
export const opening = [
  {
    word: "krisna",
    from: "me",
    color: "orange",
    title: "You can call me Krisna or Kris.",
    body: "I study Computer Science at Universitas Indonesia. I focus on the software around AI models: the backend, the rules and the tests.",
    link: { label: "See my work", href: "#work" },
  },
  {
    word: "live",
    from: "GDP Labs",
    color: "yellow",
    title: "When a score changes, every screen shows it at the same moment.",
    body: "I built real-time scoring for a sports competition platform during my internship at GDP Labs.",
    link: { label: "See my internship", href: "#gdp-labs" },
  },
  {
    word: "guardrails",
    from: "CLEAR",
    color: "blue",
    title: "An AI agent should only touch what it is allowed to touch.",
    body: "CLEAR puts a team of agents on held shipments. Each one has its own permissions, and a person signs off before anything changes.",
    link: { label: "See CLEAR", href: "#clear" },
  },
  {
    word: "fine-tune",
    from: "Speech AI",
    color: "purple",
    title: "Most speech models have barely heard Javanese or Sundanese.",
    body: "I trained Whisper on both, then let a language model pick its best guess. Errors in Sundanese fell by half.",
    link: { label: "See Speech AI", href: "#speech-ai" },
  },
  {
    word: "detect",
    from: "AMDALens",
    color: "green",
    title: "After a project is approved, the land can change without anyone noticing.",
    body: "AMDALens keeps comparing satellite images, so the change gets caught.",
    link: { label: "See AMDALens", href: "#amdalens" },
  },
  {
    word: "deploy",
    from: "SiKAYU",
    color: "pink",
    title: "Releasing a new version used to mean logging in to the server.",
    body: "SiKAYU works out which students can graduate. I automated its releases, with checks that catch a bad one.",
    link: { label: "See SiKAYU", href: "#sikayu" },
  },
] as const satisfies readonly {
  word: string;
  from: string;
  color: Color;
  title: string;
  body: string;
  link: { label: string; href: string };
}[];

/** The big sections, in order. The pictures are drawn in components/projects/pictures.ts. */
export const projects = [
  {
    id: "gdp-labs",
    color: "yellow",
    name: "GDP Labs",
    when: "Backend intern, June to December 2026",
    about:
      "A software company in Jakarta. I was on its consulting team and worked on the backend of a sports competition platform, side by side with the client's own developers.",
    built: [
      "Live scoring over WebSocket",
      "A ranking engine that handles ties",
      "Schedules made automatically",
      "Event search, moved to PostgreSQL",
    ],
    picture: "podium",
    pictureLabel:
      "Three winners on a podium. Below the line, the podium is full of rankings, a clock and a schedule.",
  },
  {
    id: "clear",
    color: "blue",
    name: "CLEAR",
    when: "Finalist, Agentic AI Hackathon 2026",
    about:
      "When an import shipment gets held up, a team of AI agents looks into the reason, compares the options and suggests a recovery plan. A person approves it before anything changes.",
    built: [
      "The whole backend, on AWS and SAP",
      "Three AI agents and their coordinator",
      "Permissions for every agent",
      "Tests that check the agents' decisions",
    ],
    picture: "ship",
    pictureLabel: "A container ship at sea. Below the line, three small submarines work under it.",
  },
  {
    id: "speech-ai",
    color: "purple",
    name: "Speech AI",
    when: "Academic project, 2025",
    about:
      "Speech recognition for Javanese and Sundanese. I trained Whisper on about 100 hours of each, then had a language model choose between its guesses. In Sundanese, that cut the errors in half.",
    built: [
      "Whisper, trained in three sizes",
      "Two ways for a language model to choose",
      "A comparison of the error rates",
    ],
    picture: "microphone",
    pictureLabel:
      "A microphone picking up a voice. Below the line, three guesses at what was said, thank you in Sundanese or Javanese, with the right one picked.",
  },
  {
    id: "amdalens",
    color: "green",
    name: "AMDALens",
    when: "Top 3, Indonesia Aerospace Hackathon 2026",
    about:
      "An environmental baseline usually takes consultants 2 to 4 weeks. AMDALens drafts one from satellite images, then keeps an eye on the land after a project is approved.",
    built: [
      "Baselines drafted from satellite images",
      "A risk score for each area",
      "Monitoring that spots changes in the land",
      "The demo we showed at the final",
    ],
    picture: "land",
    pictureLabel: "A satellite scanning a row of trees. Below the line, contour lines of the ground.",
  },
  {
    id: "sikayu",
    color: "pink",
    name: "SiKAYU",
    when: "Course project with a team, 2025 to 2026",
    about:
      "A calculator that works out which students can graduate. New versions used to be put on the server by hand. Now they are built, tested and released on their own.",
    built: [
      "Automatic releases to Kubernetes",
      "Error monitoring",
      "Load tests for the end-of-semester rush",
      "Stricter tests for the graduation rules",
    ],
    picture: "cap",
    pictureLabel:
      "A graduation cap in the air. Below the line, boxes move through a checkpoint on a conveyor belt.",
  },
] as const satisfies readonly {
  id: string;
  color: Color;
  name: string;
  when: string;
  about: string;
  built: readonly string[];
  picture: string;
  pictureLabel: string;
}[];

/** The smaller projects. Their pictures are in components/more/icons.ts. */
export const moreProjects = [
  {
    name: "Aegent",
    about: "Identity and reputation for AI agents. Honorable mention, Polkadot Solidity Hackathon 2026.",
    icon: "badge",
    color: "yellow",
  },
  {
    name: "Probity",
    about:
      "Forecasts where a better track record carries more weight. Reached round two of the Bittensor Subnet Ideathon 2026.",
    icon: "forecast",
    color: "blue",
  },
  {
    name: "Rizzerve",
    about: "Ordering for restaurants, built with a team.",
    icon: "bowl",
    color: "pink",
  },
  {
    name: "Tutoring platform",
    about: "A tutoring website with secure accounts, built with a team.",
    icon: "lock",
    color: "green",
  },
  {
    name: "Emoji inpainting",
    about: "A neural network that fills in the erased parts of an emoji.",
    icon: "emoji",
    color: "yellow",
  },
] as const satisfies readonly { name: string; about: string; icon: string; color: Color }[];

export const awards = [
  { title: "First place", detail: "Pekan Ristek Data Science Competition 2024" },
  { title: "Top 3", detail: "Indonesia Aerospace Hackathon 2026" },
  { title: "Finalist", detail: "Agentic AI Hackathon 2026" },
  { title: "Finalist", detail: "Datathon RISTEK 2025" },
  { title: "Honorable mention", detail: "Polkadot Solidity Hackathon 2026" },
];

export const experience = [
  { title: "GDP Labs", detail: "Backend intern, June to December 2026" },
  { title: "Universitas Indonesia", detail: "Teaching assistant for six courses, since 2024" },
  { title: "Kripto UI", detail: "Blockchain researcher, January to June 2026" },
];
