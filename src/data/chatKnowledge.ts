// Everything the site's chat can say. Edit an answer here to change it.
// No AI and no API: a question gets the entry whose keywords it matches best.

const EMAIL = "mansiaher.work@gmail.com";
export const FALLBACK = `I don't have that detail. You can email ${EMAIL}.`;

// Checked first: anything here goes to email, whatever else the question says.
const PRIVATE = "visa sponsor sponsorship authorization authorized citizen citizenship opt cpt h1b salary pay compensation relocate relocation start notice age married religion open looking";

const ENTRIES: [keywords: string, answer: string][] = [
  ["best strongest proud recommend", "A good one to start with is DataGuard: in a 2,000-row crash-recovery test, the processing subprocess was hard-killed mid-run and the run resumed with 0 duplicate records."],
  ["dataguard data validation quality csv pipeline", "DataGuard validates uploaded data against versioned rules, quarantines bad rows and replays corrected records with an audit trail. Built with FastAPI, PostgreSQL, Celery and Redis. It runs locally on synthetic demo data. Code: https://github.com/Mansibaher/dataguard"],
  ["devpilot code search repository", "DevPilot AI searches GitHub repositories in plain English and returns code with file and line references. It's still in development. Code: https://github.com/Mansibaher/devpilot"],
  ["rolematch job matching ranking posting", "RoleMatch ranks job postings by how well a résumé documents each requirement, and cites the résumé line behind every match. It has been tested on synthetic data only. Code: https://github.com/Mansibaher/rolematch"],
  ["thesis research water leak detection aquatrace result accuracy recall f1", "Mansi's M.S. thesis uses machine learning to locate which node of a simulated city water network is leaking, from pressure readings alone. The Random Forest leak detector reached 96.1% recall and 95.9% F1, ahead of XGBoost (59% F1) and SVM (58%). Details: https://mansiaher.com/projects/water-leak"],
  ["copilot rag retrieval pdf llm chatbot knowledge", "AI Knowledge Copilot is a prototype that answers questions about your PDFs and cites the file and page. It runs on a small local model, and its answer quality hasn't been measured. It has a CI/CD setup in GitHub Actions with 11 pytest tests, and lazy loading cut CI runtime to under 1 second."],
  ["brain tumor mri medical image gradcam resnet", "A prototype ResNet18 model that labels brain MRI scans as tumor or no tumor, with a Grad-CAM map. No evaluation metrics are recorded yet, and it isn't a medical device."],
  ["closetwise outfit closet clothing", "ClosetWise is a private outfit planner, still in progress, that tags clothing from photos on the device."],
  ["dashboard market streamlit analytics", "The Job Market Dashboard shows current skill demand across Data Analyst and ML Engineer job listings, built with Python and Streamlit."],
  ["python fastapi backend api sql postgresql database server", "Backend is Mansi's main focus: Python and FastAPI services on PostgreSQL, with Celery and Redis workers, authentication, crash recovery and tests. DataGuard and RoleMatch are good examples."],
  ["ml ai machine learning model pytorch xgboost sklearn", "Mansi has used scikit-learn, XGBoost, PyTorch, Hugging Face and RAG, in the leak detection thesis, the Knowledge Copilot and a brain MRI classifier."],
  ["experience job work worked employment role company history", "Research Assistant at Cal State LA (Aug 2025 to May 2026), and Software Developer Intern at The Sparks Foundation (Feb to Mar 2022)."],
  ["assistant assistantship pipeline sensor", "As a Research Assistant at Cal State LA, Mansi built a 5-stage Python ML pipeline for Raspberry Pi leak-monitoring hardware processing 27,000+ acoustic and pressure sensor observations. On simulated LeakDB data, the Random Forest detector reached 96.1% recall and 95.9% F1, beating XGBoost and SVM by 36+ F1 points."],
  ["intern internship spark foundation", "At The Sparks Foundation (Feb to Mar 2022), Mansi was a Software Developer Intern in Pune: built a PHP/MySQL money-transfer web app with ledger records, and set up least-privilege IAM access on Google Cloud."],
  ["education study studied degree university college school master bachelor gpa graduate graduated distinction", "M.S. in Computer Science, Cal State LA (2024 to 2026, GPA 3.9/4.0). B.E. in Computer Engineering, Savitribai Phule Pune University (2020 to 2024, GPA 3.8/4.0, Distinction)."],
  ["skill stack technology tech tool know use language docker pytest kotlin java javascript typescript celery redis react nextjs c ci cd tensorflow mongodb firebase azure tableau streamlit", "Languages: Python, SQL, TypeScript, JavaScript, Java, C++, Kotlin. Frontend: React, Next.js, Streamlit. Backend: FastAPI, SQLAlchemy, Celery, REST APIs, JWT, Firebase. AI and ML: RAG, PyTorch, TensorFlow, scikit-learn, XGBoost. Cloud and data: GCP, Azure ML, Docker, GitHub Actions (CI/CD), PostgreSQL, MySQL, MongoDB, Redis, Tableau, pytest."],
  ["contact email reach hire hiring linkedin touch connect interview available github", `Email ${EMAIL}, or find Mansi on LinkedIn: https://www.linkedin.com/in/mansi-aher-3ab83021b. Code is at https://github.com/Mansibaher`],
  ["resume cv download pdf", "You can download the résumé here: https://mansiaher.com/Mansi-Aher-Resume.pdf"],
  ["where location located live city based", "Mansi is based in Los Angeles, CA."],
  ["who introduce yourself summary background tell", "Mansi Aher is a software engineer in Los Angeles with an M.S. in Computer Science from Cal State LA. Mansi builds Python and PostgreSQL services with background workers, authentication, crash recovery and tests."],
  ["project built build made portfolio created", "Main projects: DataGuard (data validation), DevPilot AI (code search), RoleMatch (job matching) and a water leak detection thesis. There's also an AI Knowledge Copilot, a brain tumor MRI classifier, ClosetWise and a job market dashboard. Ask about any of them."],
  ["hi hello hey", "Hi! Ask me about Mansi's projects, experience, education or skills."],
];

const words = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").split(" ").map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));

/** Equal, or one typo apart (missing, extra, wrong or swapped letter) for longer words. */
function near(a: string, b: string) {
  if (a === b) return true;
  if (b === "where" || b === "react") return false; // one typo from "were"/"there" and "reach"
  if (Math.min(a.length, b.length) < 4 || Math.max(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  const x = a.slice(i);
  const y = b.slice(i);
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

const lists = ENTRIES.map(([keywords]) => words(keywords));
// A keyword shared by many entries says less about which one is meant.
const weight = (keyword: string) => 1 / lists.filter((l) => l.includes(keyword)).length;

export function answer(question: string) {
  // "do" and "does" are too common to be keywords, so this phrasing is matched whole.
  if (/\bwhat does \w+ do\b/i.test(question)) question = "introduce";
  const asked = words(question);
  if (words(PRIVATE).some((k) => asked.includes(k))) return FALLBACK;
  const scores = lists.map((list) => list.reduce((sum, k) => sum + (asked.some((w) => near(w, k)) ? weight(k) : 0), 0));
  const best = scores.indexOf(Math.max(...scores));
  return scores[best] > 0 ? ENTRIES[best][1] : FALLBACK;
}
