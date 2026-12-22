from typing import List, Dict, Any, Optional

PROJECT_CATALOGUE = [
    {
        "roles": ["Full Stack Developer", "Backend Developer", "Java Developer"],
        "title": "College Placement & Student Management System",
        "description": "An enterprise portal for tracking student placement readiness, company drives, and mock test scores.",
        "problem_statement": "Universities struggle to centrally monitor student interview preparedness, skill proficiencies, and corporate recruitment statuses.",
        "technologies": ["React.js", "Spring Boot", "PostgreSQL", "REST APIs", "Tailwind CSS"],
        "features": [
            "Role-based access for Students, Placement Officers, and Recruiters",
            "Resume parsing and skill verification badge system",
            "Interactive analytics dashboard showing placement percentages by branch",
            "Real-time interview scheduling and feedback logging"
        ],
        "difficulty_level": "Intermediate",
        "skills_developed": ["REST APIs", "SQL", "React.js", "Spring Boot", "Git & GitHub"],
        "implementation_steps": [
            "Design PostgreSQL schema with foreign keys for students, drives, and applications",
            "Implement JWT authentication and CRUD REST endpoints",
            "Build responsive React frontend with dashboard analytics charts",
            "Deploy frontend to Vercel and backend to Render/Docker"
        ],
        "expected_outcome": "A production-grade full stack SaaS application demonstrating real-world CRUD and auth capabilities."
    },
    {
        "roles": ["Java Developer", "Backend Developer", "Software Engineer"],
        "title": "High-Throughput Banking & Transaction Ledger Service",
        "description": "A transactional banking microservice that handles fund transfers, account balances, and audit trails with ACID compliance.",
        "problem_statement": "Financial applications require strict concurrency controls, idempotent transactions, and zero-loss audit logging.",
        "technologies": ["Core Java", "Spring Boot", "PostgreSQL", "JDBC", "Docker", "REST APIs"],
        "features": [
            "Transactional money transfers with pessimistic locking against race conditions",
            "Immutable ledger for complete debit/credit audit logging",
            "Idempotency key enforcement to prevent duplicate transfers",
            "Comprehensive integration test suite with Testcontainers"
        ],
        "difficulty_level": "Advanced",
        "skills_developed": ["Core Java", "OOP Concepts", "SQL", "JDBC", "Spring Boot", "Docker"],
        "implementation_steps": [
            "Set up Spring Boot project with Spring Data JPA and PostgreSQL",
            "Implement account balance lock mechanisms using SELECT ... FOR UPDATE",
            "Create REST endpoints for deposit, withdrawal, and transfer with validation",
            "Write JUnit and Mockito test cases simulating concurrent debit requests"
        ],
        "expected_outcome": "A robust backend service showcasing enterprise backend skills and deep relational database mastery."
    },
    {
        "roles": ["Python Developer", "Data Analyst", "AI/ML Engineer", "Data Scientist"],
        "title": "Algorithmic Job Market & Skill Trend Intelligence Dashboard",
        "description": "An automated data extraction and NLP pipeline analyzing trending tech skills across tech job postings.",
        "problem_statement": "Students and career advisors lack quantitative data on which frameworks and tools are seeing rising demand in entry-level hiring.",
        "technologies": ["Python", "FastAPI", "Pandas", "NumPy", "Scikit-Learn", "React.js"],
        "features": [
            "Automated scraping and cleaning of technology job descriptions",
            "TF-IDF and frequency analysis of required technical competencies",
            "Salary vs. skill correlation regression analysis",
            "Interactive web dashboard with keyword trend charts"
        ],
        "difficulty_level": "Intermediate",
        "skills_developed": ["Python", "FastAPI", "Pandas", "NumPy", "Scikit-Learn", "REST APIs"],
        "implementation_steps": [
            "Collect and clean text dataset of software engineering job postings",
            "Extract keywords using regular expressions and Scikit-Learn TF-IDF vectorizer",
            "Build FastAPI REST endpoints to serve aggregated trend statistics",
            "Connect React dashboard with Recharts to visualize top skills"
        ],
        "expected_outcome": "An end-to-end data product demonstrating Python analysis and data visualization skills."
    },
    {
        "roles": ["Frontend Developer", "Full Stack Developer"],
        "title": "Interactive Collaborative Code Playground & Editor",
        "description": "A browser-based IDE featuring real-time code editing, live preview, and syntax highlighting.",
        "problem_statement": "Learning developers need an instant sandbox to experiment with HTML, CSS, and JavaScript without local toolchains.",
        "technologies": ["React.js", "TypeScript", "Tailwind CSS", "HTML/CSS", "JavaScript"],
        "features": [
            "Split-pane code editor supporting HTML, CSS, and JS with Monaco editor",
            "Sandboxed iframe execution for live instant preview",
            "LocalStorage autosave and export as zip",
            "Dark and light theme toggle with responsive mobile preview mode"
        ],
        "difficulty_level": "Intermediate",
        "skills_developed": ["React.js", "TypeScript", "Tailwind CSS", "HTML/CSS", "JavaScript"],
        "implementation_steps": [
            "Initialize React with TypeScript and configure Monaco Editor component",
            "Set up communication between parent application and sandboxed iframe",
            "Add debounced live compile and console logging capture",
            "Add project download and cloud snippet sharing functionality"
        ],
        "expected_outcome": "A visually impressive frontend web application showing deep client-side architecture expertise."
    },
    {
        "roles": ["Data Scientist", "AI/ML Engineer", "Python Developer"],
        "title": "Predictive Student Dropout & Performance Risk Engine",
        "description": "An interpretable ML system that forecasts academic risk using attendance, engagement, and quiz performance.",
        "problem_statement": "Educators identify struggling students too late in the semester; early intervention requires explainable predictive signals.",
        "technologies": ["Python", "Pandas", "NumPy", "Scikit-Learn", "FastAPI", "SQL"],
        "features": [
            "Feature engineering pipeline for weekly engagement and grade deltas",
            "Classification comparison across Logistic Regression, Random Forest, and XGBoost",
            "SHAP-style feature contribution breakdown for advisors",
            "FastAPI prediction endpoint with batch CSV scoring"
        ],
        "difficulty_level": "Advanced",
        "skills_developed": ["Python", "Machine Learning", "Pandas", "NumPy", "Scikit-Learn", "SQL"],
        "implementation_steps": [
            "Clean and normalize historical student performance datasets",
            "Train models using stratified cross-validation and F1-score tuning",
            "Serialize best pipeline and expose /predict endpoint via FastAPI",
            "Document bias, fairness, and calibration metrics in model card"
        ],
        "expected_outcome": "A portfolio-grade ML engineering project highlighting explainable AI and MLOps fundamentals."
    },
    {
        "roles": ["Data Analyst", "Data Scientist"],
        "title": "E-Commerce Cohort Retention & Revenue Analytics Suite",
        "description": "A SQL + Python business intelligence pipeline measuring customer churn, LTV, and funnel conversion rates.",
        "problem_statement": "Growth teams need clear cohort retention curves and actionable SQL metrics rather than raw transaction logs.",
        "technologies": ["SQL", "PostgreSQL", "Python", "Pandas", "Communication"],
        "features": [
            "SQL window-function queries for monthly retention and RFM segmentation",
            "Automated anomaly detection on daily revenue spikes",
            "Executive KPI summary report with clear visual storytelling",
            "Interactive dashboard filtering by region and product category"
        ],
        "difficulty_level": "Beginner",
        "skills_developed": ["SQL", "Pandas", "Python", "Problem Solving", "Communication"],
        "implementation_steps": [
            "Load transactional dataset into PostgreSQL and index key timestamp columns",
            "Write reusable CTEs and window functions for cohort tables",
            "Visualize retention heatmaps using Python and Matplotlib/Recharts",
            "Summarize 5 concrete business recommendations in README"
        ],
        "expected_outcome": "Demonstrates strong SQL analytics, Python cleaning, and business communication for analyst roles."
    },
    {
        "roles": ["Backend Developer", "Software Engineer", "Python Developer"],
        "title": "Scalable URL Shortener & Real-Time Click Analytics API",
        "description": "A high-speed redirection service with custom aliases, rate limiting, Redis caching, and click telemetry.",
        "problem_statement": "Link shorteners must serve sub-20ms redirects under heavy read spikes while reliably logging analytics events.",
        "technologies": ["FastAPI", "PostgreSQL", "Redis", "Docker", "System Design", "REST APIs"],
        "features": [
            "Base62 collision-free short code generation",
            "Redis cache-aside layer for hot URL redirects",
            "Sliding-window rate limiter to prevent abuse",
            "Async click tracking by referrer, device, and timestamp"
        ],
        "difficulty_level": "Intermediate",
        "skills_developed": ["System Design", "FastAPI", "Redis", "PostgreSQL", "Docker", "REST APIs"],
        "implementation_steps": [
            "Design schema for short links and partitioned click events",
            "Implement FastAPI routes with Redis caching and TTL eviction",
            "Containerize API, Postgres, and Redis with docker-compose",
            "Load-test redirect latency and document bottleneck tradeoffs"
        ],
        "expected_outcome": "Classic system-design showcase proving backend scalability, caching, and deployment fluency."
    },
    {
        "roles": ["Full Stack Developer", "Software Engineer", "Frontend Developer"],
        "title": "Real-Time Kanban Sprint & Team Collaboration Board",
        "description": "A full-stack project management workspace with drag-and-drop columns, comments, and live status sync.",
        "problem_statement": "Student project teams need lightweight sprint tracking without enterprise tool overhead.",
        "technologies": ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "REST APIs"],
        "features": [
            "Drag-and-drop task cards across Backlog, In Progress, Review, and Done",
            "JWT-secured workspaces with member invitations and role checks",
            "Activity feed tracking every status change and assignment",
            "Sprint burndown chart and overdue task filter"
        ],
        "difficulty_level": "Intermediate",
        "skills_developed": ["JavaScript", "React.js", "Node.js", "Express.js", "MongoDB", "Git & GitHub"],
        "implementation_steps": [
            "Build Express REST API with Mongoose schemas for boards and tasks",
            "Implement JWT auth middleware and input validation",
            "Create responsive React board with optimistic UI updates",
            "Write API smoke tests and deploy with environment configs"
        ],
        "expected_outcome": "End-to-end MERN showcase demonstrating state management, auth, and team-oriented product design."
    },
    {
        "roles": ["AI/ML Engineer", "Data Scientist"],
        "title": "Domain-Specific RAG Document Q&A Assistant",
        "description": "A retrieval-augmented generation app that answers questions strictly grounded in uploaded PDF lecture notes.",
        "problem_statement": "General LLM chatbots hallucinate course facts; students need citation-backed answers from their own notes.",
        "technologies": ["Python", "FastAPI", "Deep Learning", "Machine Learning", "React.js", "Docker"],
        "features": [
            "PDF chunking, embedding generation, and cosine similarity retrieval",
            "Inline source citations highlighting exact paragraph matches",
            "Hallucination guardrails returning 'not found in document' when confidence is low",
            "Evaluation harness measuring retrieval recall@k"
        ],
        "difficulty_level": "Advanced",
        "skills_developed": ["Deep Learning", "Machine Learning", "Python", "FastAPI", "System Design"],
        "implementation_steps": [
            "Build document ingestion pipeline with overlapping text chunks",
            "Index embeddings in FAISS/vector store and tune chunk size",
            "Serve cited Q&A responses via FastAPI streaming endpoint",
            "Build clean React chat UI displaying source snippets"
        ],
        "expected_outcome": "High-impact modern AI engineering project showing retrieval evaluation and responsible grounding."
    },
    {
        "roles": ["Software Engineer", "Java Developer"],
        "title": "Visual Algorithm & Pathfinding Sandbox",
        "description": "An interactive platform visualizing sorting, BFS, DFS, Dijkstra, and A* pathfinding step by step.",
        "problem_statement": "Students often memorize DSA pseudocode without building intuition for time complexity and heuristic pruning.",
        "technologies": ["JavaScript", "React.js", "Data Structures & Algorithms", "HTML/CSS", "Problem Solving"],
        "features": [
            "Interactive grid with walls, weighted cells, and drag-able start/end nodes",
            "Real-time step playback comparing visited nodes and shortest path length",
            "Side-by-side sorting benchmark showing comparisons and swaps",
            "Complexity cheat-sheet synced with active algorithm"
        ],
        "difficulty_level": "Beginner",
        "skills_developed": ["Data Structures & Algorithms", "Problem Solving", "React.js", "JavaScript"],
        "implementation_steps": [
            "Implement deterministic algorithm generators yielding visualization frames",
            "Build smooth animation controller with speed slider and pause/resume",
            "Add maze generator algorithms (recursive division, randomized DFS)",
            "Document Big-O time/space tradeoffs for each algorithm"
        ],
        "expected_outcome": "Strong CS fundamentals showcase ideal for software engineering interviews."
    },
]

def get_recommended_projects(
    target_role: str,
    missing_skills: Optional[List[str]] = None,
    saved_titles: Optional[set] = None
) -> List[Dict[str, Any]]:
    missing_lower = {s.lower() for s in (missing_skills or [])}
    saved_lower = {t.strip().lower() for t in (saved_titles or set())}

    role_matched = [p for p in PROJECT_CATALOGUE if target_role in p["roles"]]
    if not role_matched:
        role_matched = PROJECT_CATALOGUE[:4]

    enriched = []
    for p in role_matched:
        overlap = [
            sk for sk in p["skills_developed"]
            if sk.lower() in missing_lower or any(ms in sk.lower() or sk.lower() in ms for ms in missing_lower)
        ]
        item = dict(p)
        item.pop("roles", None)
        item["matched_missing_skills"] = overlap
        item["already_saved"] = p["title"].strip().lower() in saved_lower
        enriched.append((len(overlap), item))

    # Sort so projects filling the most missing skills come first
    enriched.sort(key=lambda pair: pair[0], reverse=True)
    return [item for _, item in enriched]
