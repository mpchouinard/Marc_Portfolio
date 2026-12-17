/**
 * Single source of truth for identity, education and experience.
 *
 * This file drives the About page, the <head> structured data, AND the
 * generated resume PDF (see §5 of PLAN.md). Nothing here may be duplicated
 * as hand-written copy in a component: the whole point is that the site and
 * the PDF can never drift.
 */

export const profile = {
  name: "Marc Godbout-Chouinard",
  location: "Worcester, MA",
  email: "marcgc05@gmail.com",
  phone: "(508) 332-6836",
  links: {
    github: "https://github.com/mpchouinard",
    linkedin: "https://www.linkedin.com/in/marc-godbout-chouinard-82a3a929a",
  },
  // Every clause here is verifiable from the resume or the repos this site
  // links to. Lead with the research, because that is the differentiator.
  tagline:
    "BS Computer Science and MS Artificial Intelligence at WPI, 2027. I benchmark retrieval for medical RAG on WPI's Turing cluster and build applied ML systems end to end.",
} as const;

export const education = [
  {
    institution: "Worcester Polytechnic Institute",
    degree: "BS in Computer Science, MS in Artificial Intelligence",
    start: "2023-08",
    end: "2027-05",
    expected: true,
    honors: [
      "GPA 3.87 / 4.0",
      "Dean's List (2023 – present)",
      "Presidential Scholarship",
    ],
    coursework: [
      "Deep Neural Networks",
      "NLP",
      "Data Mining",
      "Software Engineering",
      "Machine Learning",
      "Intro to AI",
      "Algorithms",
      "Operating Systems",
      "Databases",
      "Software Security",
      "Cryptography",
      "Systems Programming",
      "Assembly Language",
    ],
  },
] as const;

export const experience = [
  {
    title: "Software Engineer, Agent Architecture, Sponsored Team",
    org: "Microsoft (Intune)",
    start: "2026-08",
    end: null, // present
    // Work is under NDA. Keep these exactly as vague as the resume is.
    bullets: [
      "Building a graph-based AI agent that explains the causes behind device-management events in Intune.",
      "Built the agent's ReAct tool-calling loop in Python, with registry-generated tool schemas, tool dispatch, result truncation to control context size, and full transcript logging for benchmarking.",
      "Designed the loop to be model-agnostic so LLM backends can be swapped, and scoped the cloud deployment and API access needed to run the agent unattended.",
    ],
  },
  {
    title: "Undergraduate Researcher, Medical RAG",
    org: "Worcester Polytechnic Institute",
    start: "2026-03",
    end: null, // present
    bullets: [
      "Collaborated with PhD students to assess medical Retrieval-Augmented Generation (RAG) systems.",
      "Designed and benchmarked three retrieval systems (TF-IDF, BM25, graph-based) on 150K medical documents.",
      "Ran and assessed 200K+ retrieval evaluations end-to-end on WPI's Turing ARC cluster via Slurm.",
    ],
  },
  {
    title: "Software Programming Instructor",
    org: "Code Ninjas",
    start: "2026-06",
    end: null, // present
    bullets: [
      "Teach programming (block coding, C#, JavaScript) to students ages 5 to 14 as they build their own video games.",
      "Translate software concepts into terms that learners across a wide range of ages and skill levels can apply.",
    ],
  },
  {
    title: "Remote Mathematics AI Trainer",
    org: "Outlier",
    start: "2023-01",
    end: "2025-12",
    bullets: [
      "Tailored and validated 200+ complex mathematical and logic-based prompts to benchmark LLM reasoning capabilities.",
      "Carried out in-depth assessments of AI technologies to ensure efficiency and user satisfaction.",
      "Collaborated with teams of AI trainers to maintain quality standards across training datasets.",
    ],
  },
  {
    title: "Research & Strategy Consultant",
    org: "Appalachian Mountain Club",
    start: "2025-08",
    end: "2025-10",
    bullets: [
      "Developed user stories and end-to-end stakeholder analysis of the Appalachian Mountain Club.",
      "Facilitated guided interviews and meetings with stakeholders at every level, from executive leadership through to staff and customers.",
      "Collaborated within a fast-moving Agile environment with strict report and deliverable deadlines.",
    ],
  },
] as const;

export const skills = {
  languages: ["Python", "Java", "TypeScript", "C", "C++", "C#", "SQL", "KQL", "Assembly", "Bash", "HTML", "CSS"],
  ml: [
    "LoRA/QLoRA fine-tuning",
    "RAG (BM25, TF-IDF)",
    "ReAct agents",
    "ESM-2",
    "Recommender systems",
  ],
  frameworks: [
    "PyTorch",
    "Hugging Face",
    "PEFT",
    "scikit-learn",
    "LightGBM",
    "FastAPI",
    "Flask",
    "React",
    "Next.js",
    "Pandas",
    "SQLAlchemy",
    "Flask-Migrate",
    "pytest",
    "music21",
    "Tailwind",
    "Bootstrap",
    ".NET",
    "Azure OCR",
  ],
  tools: [
    "Git",
    "GitHub",
    "Docker",
    "AWS (EC2, RDS)",
    "Azure AI Foundry",
    "Microsoft Graph",
    "Claude API",
    "Slurm",
    "PostgreSQL",
    "Linux",
    "Unity Engine",
    "Android SDK",
    "Agile",
    "Vim",
    "VS Code",
    "IntelliJ",
    "VirtualBox",
  ],
} as const;
