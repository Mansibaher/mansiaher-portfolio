import type { EducationItem, ExperienceItem } from "./types";

export const profile = {
  name: "Mansi Aher",
  headline: "Backend software engineer · APIs, data pipelines & applied AI",
  location: "Los Angeles, California",
  about: [
    "I'm a backend-focused software engineer. I like the parts of a system that have to keep working when something goes wrong: database design, background jobs, authentication, failure recovery and the tests that prove it.",
    "My research was in applied machine learning. At Cal State LA I worked on water-leak detection as a research assistant, with Raspberry Pi sensor data and simulated pipe networks, and that work became my master's thesis.",
    "Most of my projects sit between the two: data pipelines that can stop and resume safely, and search and ranking services that show where each result came from.",
  ],
  resumeUrl: "/Mansi-Aher-Resume.pdf",
  contact: {
    email: "mansiaher.work@gmail.com",
    github: "https://github.com/Mansibaher",
    linkedin: "https://www.linkedin.com/in/mansi-aher-3ab83021b",
  },
};

// Only what the projects on this site use. The résumé has the longer list.
export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "SQL", "TypeScript"] },
  { group: "Backend", items: ["FastAPI", "SQLAlchemy", "Alembic", "Celery", "Next.js"] },
  { group: "Data", items: ["PostgreSQL", "pgvector", "Redis"] },
  { group: "Testing & ops", items: ["pytest", "Playwright", "Docker", "GitHub Actions"] },
  { group: "Machine learning", items: ["scikit-learn", "PyTorch", "Hugging Face"] },
];

export const experience: ExperienceItem[] = [
  {
    role: "Research Assistant",
    org: "California State University, Los Angeles",
    period: "Aug 2025 – May 2026",
    location: "Los Angeles, CA",
    points: [
      "Built a 5-stage Python ML pipeline for Raspberry Pi leak-monitoring hardware, processing 27,000+ acoustic and pressure sensor readings, with denoising, normalization, segmentation and feature extraction.",
      "Reached 96.1% recall and 95.9% F1 with a Random Forest leak detector on a separate benchmark, simulated LeakDB data, ahead of XGBoost (59% F1) and SVM (58%).",
      "Analyzed detection reliability across leak sizes and pipe locations with faculty, which became the core of my master's thesis.",
    ],
  },
  {
    role: "Software Developer Intern",
    org: "The Sparks Foundation",
    period: "Feb 2022 – Mar 2022",
    points: [
      "Built a PHP/MySQL money-transfer web app with 3 workflows on a 2-table schema of accounts and transactions.",
      "Implemented fund transfers that log a timestamped ledger record and update both balances.",
      "Configured least-privilege IAM access controls on Google Cloud Platform.",
    ],
  },
];

export const education: EducationItem[] = [
  {
    degree: "M.S., Computer Science",
    school: "California State University, Los Angeles",
    period: "Aug 2024 – May 2026",
    details: ["GPA: 3.9/4.0", "Thesis: AI-Enabled Leak Detection in Simulated Urban Water Distribution Networks (advisor: Dr. Navid Amini)"],
  },
  {
    degree: "B.E., Computer Engineering",
    school: "Savitribai Phule Pune University",
    period: "Aug 2020 – May 2024",
    details: ["GPA: 3.8/4.0", "Distinction"],
  },
];
