export interface SampleCase {
  id: string;
  label: string;
  archetype: string;
  targetRole: string;
  expectedRange: string;
  focusNotes: string;
  resume: string;
  jobDescription: string;
}

/**
 * Five realistic, representative sample resume + job description pairs designed
 * specifically for running the project's 5-resume evaluation & prompt iteration workflow.
 * These are strictly synthetic test inputs — never fabricated AI analysis outputs.
 */
export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'sample-1-fullstack',
    label: 'Resume 1 — Full-Stack Engineer (Strong Match)',
    archetype: 'Mid-level software engineer',
    targetRole: 'Senior Full-Stack Engineer (Next.js / TypeScript)',
    expectedRange: '75–88',
    focusNotes: 'Tests whether strong evidence is recognized accurately without inflating to 98–100 (missing Kubernetes & GraphQL depth).',
    resume: `AARAV NAIR
Bengaluru, India | aarav.nair@example.com | github.com/aaravnair

SUMMARY
Full-Stack Software Engineer with 4 years of experience building TypeScript, React, Next.js, and Node.js web applications for B2B SaaS teams. Focused on API performance, automated testing, and reliable CI/CD delivery.

EXPERIENCE
Software Engineer II — LedgerFlow Systems (2023 – Present)
- Architected multi-tenant invoicing dashboard in Next.js 15, React, and TypeScript serving 18,000 active monthly business accounts.
- Designed PostgreSQL schema migrations and REST API endpoints in Node.js (Express), reducing p95 invoice-query latency from 840ms to 210ms via composite indexing and Redis caching.
- Built Playwright end-to-end test suite covering checkout, RBAC, and webhook retry paths, cutting production regressions by 42%.
- Owned GitHub Actions CI/CD pipelines deploying containerized services to AWS ECS and Vercel previews.

Software Engineer — HarborDesk Tech (2021 – 2023)
- Developed reusable accessible React component library with Tailwind CSS and Storybook adopted across 3 internal product squads.
- Integrated Stripe billing webhooks with idempotency keys and dead-letter queue retry handling.
- Collaborated with product designers on WCAG 2.1 AA keyboard navigation and responsive mobile layouts.

SKILLS
Languages: TypeScript, JavaScript, SQL, Python
Frontend: React, Next.js, Tailwind CSS, HTML5, CSS3, Storybook
Backend: Node.js, Express, PostgreSQL, Redis, REST APIs
Testing & Cloud: Playwright, Vitest, Docker, GitHub Actions, AWS ECS, Vercel

EDUCATION
B.Tech in Computer Science, NIT Surathkal (2021)`,
    jobDescription: `Senior Full-Stack Engineer — Meridian Cloud

About the Role
We are looking for a Senior Full-Stack Engineer to lead core product surfaces across our React / Next.js web app and Node.js platform services.

Requirements
- 4+ years of production experience with TypeScript, React, and Next.js (App Router preferred).
- Strong backend fundamentals in Node.js, REST API design, and PostgreSQL performance tuning.
- Experience with automated testing (Playwright, Cypress, or Vitest/Jest).
- Familiarity with Docker, CI/CD pipelines (GitHub Actions), and cloud deployment (AWS or Vercel).
- Experience designing accessible, responsive UI systems with Tailwind CSS.

Preferred Qualifications
- Production experience with GraphQL APIs (Apollo or Relay).
- Hands-on experience managing Kubernetes clusters in production.
- Experience mentoring junior engineers or leading architecture design reviews.
- Familiarity with OpenTelemetry distributed tracing.`,
  },
  {
    id: 'sample-2-aiml-intern',
    label: 'Resume 2 — CS Student / AI Intern (Early Career)',
    archetype: 'Fresh graduate / final-year student',
    targetRole: 'AI/ML Engineering Intern (LLM Applications)',
    expectedRange: '55–72',
    focusNotes: 'Tests fair early-career evaluation: rewards Python, FastAPI, RAG project, while noting missing evaluation metrics & deployment depth.',
    resume: `PRIYA DESHMUKH
Pune, India | priya.d@example.com | linkedin.com/in/priya-deshmukh

EDUCATION
B.E. in Information Technology, Pune Institute of Computer Technology (2023 – 2027)
CGPA: 8.7 / 10 | Relevant Coursework: Data Structures, Machine Learning, DBMS, NLP Fundamentals

PROJECTS
CampusDocs Q&A Assistant (Python, FastAPI, Gemini API) — 2026
- Built a web app that lets students upload syllabus PDFs and ask questions using chunked retrieval and Gemini API generation.
- Added prompt templates forcing JSON answers with page citations.
- Tested manually with 15 sample course PDFs and fixed prompt instructions when answers omitted page numbers.

Expense Classifier Notebook (Python, Pandas, scikit-learn) — 2025
- Cleaned a dataset of 4,200 labeled bank transaction descriptions using Pandas.
- Trained logistic regression and TF-IDF pipeline achieving 88% validation accuracy across 6 categories.

EXPERIENCE
Web Development Volunteer — College Coding Club (2025 – Present)
- Maintained static club event site using HTML, CSS, JavaScript, and GitHub Pages.
- Organized a 2-day workshop on Git and Python fundamentals for 60 first-year students.

SKILLS
Python, SQL, Pandas, scikit-learn, FastAPI, JavaScript, HTML/CSS, Git, Google Gemini API`,
    jobDescription: `AI/ML Engineering Intern — Kestrel Labs

Responsibilities
- Build prototype LLM workflows using Python and REST APIs (Gemini, OpenAI, or Anthropic).
- Design structured-output system prompts and run systematic offline evaluations across curated test sets.
- Assist engineers in deploying lightweight inference or API services to cloud platforms (Docker, Vercel, or GCP Cloud Run).
- Document failure modes, latency, and prompt iterations clearly in GitHub repositories.

Requirements
- Currently pursuing B.Tech / B.E. / M.S. in CS, IT, Data Science, or related field.
- Solid Python programming and data manipulation with Pandas.
- At least one shipped project calling an LLM API or training an ML model.
- Comfort with Git/GitHub and clear technical writing.

Nice to Have
- Experience with automated eval harnesses (pytest, promptfoo, or LangSmith).
- Familiarity with FastAPI, vector databases (pgvector/FAISS), and Docker.
- Basic knowledge of frontend integration (React or Next.js).`,
  },
  {
    id: 'sample-3-data-analyst',
    label: 'Resume 3 — Data Analyst (Formatting & Ambiguity Test)',
    archetype: 'Analyst with messy plain-text formatting',
    targetRole: 'Product Data Analyst (SQL / Experimentation)',
    expectedRange: '48–66',
    focusNotes: 'Tests separation of ATS formatting risks (missing dates, wall of text, inconsistent headings) from genuine qualification gaps (no A/B testing/dbt).',
    resume: `ROHAN KULKARNI  rohan.k@example.com  Mumbai  +91-98XXX-XXXXX

Profile Summary
Hardworking and passionate data enthusiast eager to leverage analytical thinking and synergy to drive business growth in a fast-paced dynamic environment.

Experience Info
Analyst at FinPulse Retail Worked on daily sales dashboards in Excel and Power BI for regional managers. Pulled raw tables using SQL queries (SELECT, JOIN, GROUP BY) from MySQL. Helped leadership understand weekly drop-offs in store traffic and prepared slide decks every Monday. Also supported inventory forecasting spreadsheets.
Trainee at BrightMetrics Assisted senior analysts with cleaning CSV exports in Python, formatting charts, and sending automated email summaries.

Stuff I Know
SQL | Excel (Pivot Tables, VLOOKUP) | Power BI | Tableau | Python basics | Google Sheets | Presentation Skills

School
B.Com (Honours), Mumbai University`,
    jobDescription: `Product Data Analyst — OrbitPay

What You Will Do
- Partner with Product Managers to define north-star metrics, activation funnels, and retention cohorts.
- Write complex SQL (window functions, CTEs) against Snowflake or BigQuery to uncover product opportunities.
- Design, size, and evaluate A/B experiments (statistical significance, guardrail metrics).
- Build self-serve dashboards in Looker or Tableau and maintain clean transformation models in dbt.

Requirements
- 2+ years experience in a product, growth, or business analytics role.
- Advanced SQL proficiency including CTEs, window functions, and query optimization.
- Experience with A/B testing, cohort analysis, and product funnel analytics.
- Strong data visualization skills (Tableau, Looker, or Power BI).
- Proficiency in Python or R for exploratory analysis and statistical testing.
- Clear communication of data findings to non-technical stakeholders.

Preferred
- Hands-on experience with dbt, Airflow, or Snowflake.`,
  },
  {
    id: 'sample-4-career-changer',
    label: 'Resume 4 — Career Changer (Ops → Product Manager)',
    archetype: 'Domain pivot with transferable skills',
    targetRole: 'Associate Product Manager (B2B Logistics)',
    expectedRange: '52–70',
    focusNotes: 'Tests transferable-skill nuance: recognizes logistics domain knowledge & cross-functional coordination while honestly flagging missing PRD/roadmap ownership.',
    resume: `MEERA IYER
Chennai, India | meera.iyer@example.com

SUMMARY
Operations Lead with 5 years running B2B last-mile logistics across South India. Known for diagnosing fulfillment bottlenecks with customer support and engineering teams, documenting SOPs, and coordinating vendor rollouts.

EXPERIENCE
Senior Operations Lead — QuickHaul Logistics (2022 – Present)
- Managed daily dispatch workflows across 14 regional hubs and 45+ courier partners.
- Interviewed 30+ hub managers and enterprise shippers to document recurring address-verification failures; handed prioritized bug/feature brief to internal software team, reducing failed first-attempt deliveries from 11.4% to 7.9%.
- Built weekly SLA tracking sheets in Google Sheets and Looker Studio for executive ops reviews.
- Trained 60+ field coordinators on updated mobile scanner app releases and wrote release feedback summaries after each rollout.

Operations Coordinator — QuickHaul Logistics (2020 – 2022)
- Escalated high-severity shipment exceptions, tracked SLA breaches, and automated manual manifest checks using Excel macros.
- Coordinated quarterly vendor pricing negotiations and onboarding checklists.

EDUCATION & CERTIFICATIONS
BBA, Loyola College Chennai (2020)
Product Management Foundations Certificate — Self-paced Online Course (2025)

SKILLS
Operations Analytics, Stakeholder Interviews, Process Mapping, SQL (Basic), Looker Studio, Jira (Issue Tracking), Agile Ceremonies (Participant), Google Sheets`,
    jobDescription: `Associate Product Manager — FreightBridge

About the Role
We are building workflow software for B2B freight and last-mile logistics teams. We welcome domain experts transitioning into product management.

Responsibilities
- Gather voice-of-customer feedback through user interviews, support ticket reviews, and field visits.
- Write clear PRDs (Product Requirement Documents), user stories, and acceptance criteria in Jira/Linear.
- Prioritize the squad backlog alongside Engineering and Design using clear impact-vs-effort tradeoffs.
- Define launch success metrics, track adoption in Mixpanel/Amplitude or SQL dashboards, and run post-launch retros.

Requirements
- 2–5 years of experience in product management, logistics operations, business analysis, or customer solutions.
- Demonstrated experience turning user pain points into structured specifications or workflow improvements.
- Comfort working cross-functionally with engineering and design teams.
- Strong analytical thinking with spreadsheet or SQL-based reporting.
- Clear written communication skills.

Preferred
- Prior ownership of a product roadmap, A/B experiments, or SaaS pricing/packaging.
- Familiarity with Mixpanel, Amplitude, Figma wireframing, or API integrations.`,
  },
  {
    id: 'sample-5-mismatch',
    label: 'Resume 5 — Sparse Frontend vs Backend Role (Low Match)',
    archetype: 'Role mismatch / sparse evidence check',
    targetRole: 'Staff Backend Distributed Systems Engineer (Go / Kafka)',
    expectedRange: '15–32',
    focusNotes: 'Tests calibration at the low end: model MUST NOT inflate score above 40, must flag major missing backend/distributed systems requirements and low confidence where sparse.',
    resume: `KABIR SHARMA
Delhi, India | kabir.s@example.com

OBJECTIVE
Creative frontend designer looking for web development opportunities.

EXPERIENCE
Freelance Web Designer (2024 – Present)
- Designed marketing landing pages in Figma and built responsive sites with HTML, CSS, WordPress, and basic JavaScript.
- Edited social media banners and product thumbnails in Canva and Photoshop for 5 small retail clients.

SKILLS
HTML, CSS, WordPress, Figma, Canva, Adobe Photoshop, Basic JavaScript

EDUCATION
B.A. in Multimedia Communication (2023)`,
    jobDescription: `Staff Backend Distributed Systems Engineer — StreamGrid

Overview
Lead the architecture of our high-throughput event ingestion pipeline processing 2M+ messages/second with strict latency and durability SLAs.

Required Qualifications
- 7+ years building production backend distributed systems in Go, Rust, or Java.
- Deep production expertise with Apache Kafka, partitions, consumer group rebalancing, and schema registries.
- Proven mastery of Kubernetes, Terraform, gRPC, and multi-region failover on AWS or GCP.
- Track record designing observability stacks (Prometheus, Grafana, OpenTelemetry) and leading incident post-mortems.
- Strong knowledge of storage engines, replication, consistency models, and concurrency profiling.

Education
- B.S./M.S. in Computer Science or equivalent systems engineering experience.`,
  },
];
