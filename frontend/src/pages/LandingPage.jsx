import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ArrowRight, ArrowUpRight, Check, Minus } from 'lucide-react';

// Realistic mock student profiles powering the interactive Unified Readiness Preview
const SAMPLE_STUDENTS = [
  {
    id: '2628mca0163',
    name: 'Abhishek Singh Bhandari',
    program: 'MCA · Semester 2',
    targetRole: 'Java Backend Engineer',
    readiness: 68,
    readinessDelta: '+11 pts',
    lastSynced: '14m ago',
    evidence: {
      Assessments: {
        count: '4 tests',
        metric: '76.5% avg',
        items: [
          { label: 'Core Java & JVM Memory', value: '84%', status: 'strong' },
          { label: 'SQL Joins & Indexing', value: '78%', status: 'strong' },
          { label: 'Spring Boot & Security', value: '52%', status: 'gap' },
        ],
      },
      Projects: {
        count: '3 repos',
        metric: '2 deployed',
        items: [
          { label: 'StudentPulse API (FastAPI + SQL)', value: 'Active', status: 'strong' },
          { label: 'Ledger Service (Java + JDBC)', value: 'In Review', status: 'improving' },
          { label: 'Dockerized Microservice Demo', value: 'Missing', status: 'gap' },
        ],
      },
      Interviews: {
        count: '3 drills',
        metric: '71 / 100',
        items: [
          { label: 'HashMap Internals & Collisions', value: '82 / 100', status: 'strong' },
          { label: '@Transactional Propagation', value: '61 / 100', status: 'improving' },
          { label: 'API Rate Limiting Design', value: 'Not taken', status: 'gap' },
        ],
      },
      Certifications: {
        count: '2 verified',
        metric: 'Oracle / NPTEL',
        items: [
          { label: 'Java SE Foundations (Oracle)', value: 'Verified', status: 'strong' },
          { label: 'DBMS & SQL Querying (NPTEL)', value: 'Verified', status: 'strong' },
        ],
      },
    },
    deltas: [
      { skill: 'Spring Boot REST & JPA', current: '52%', target: '80%', delta: '-28%', priority: 'P0' },
      { skill: 'Docker & Compose', current: 'None', target: '65%', delta: '-65%', priority: 'P1' },
      { skill: 'System Design Basics', current: '61%', target: '75%', delta: '-14%', priority: 'P2' },
    ],
    nextAction: {
      code: 'ACT-014',
      title: 'Implement Spring Data JPA + JWT auth in Ledger Service',
      citation: 'Cited from Assessment #4 (52%) and Role Benchmark: Java Backend Engineer',
      estimate: '2 weeks · +14 pts projected readiness',
    },
  },
  {
    id: '2628mca0298',
    name: 'Anubhav Kumar',
    program: 'MCA · Semester 2',
    targetRole: 'Data Scientist / ML',
    readiness: 61,
    readinessDelta: '+9 pts',
    lastSynced: '42m ago',
    evidence: {
      Assessments: {
        count: '3 tests',
        metric: '72.0% avg',
        items: [
          { label: 'Python & NumPy Vectorization', value: '88%', status: 'strong' },
          { label: 'Statistics & Evaluation Metrics', value: '64%', status: 'improving' },
          { label: 'Deep Learning & PyTorch', value: '48%', status: 'gap' },
        ],
      },
      Projects: {
        count: '2 repos',
        metric: '1 notebook',
        items: [
          { label: 'Job Market Skill Trend EDA', value: 'Complete', status: 'strong' },
          { label: 'Dropout Risk Classifier API', value: 'Draft', status: 'improving' },
        ],
      },
      Interviews: {
        count: '2 drills',
        metric: '66 / 100',
        items: [
          { label: 'Bias-Variance Tradeoff', value: '74 / 100', status: 'strong' },
          { label: 'Preventing Data Leakage', value: '58 / 100', status: 'improving' },
        ],
      },
      Certifications: {
        count: '1 verified',
        metric: 'Google ML',
        items: [
          { label: 'ML Crash Course (Google)', value: 'Verified', status: 'strong' },
        ],
      },
    },
    deltas: [
      { skill: 'PyTorch / Neural Nets', current: '48%', target: '75%', delta: '-27%', priority: 'P0' },
      { skill: 'Cross-Validation Pipelines', current: '58%', target: '80%', delta: '-22%', priority: 'P1' },
      { skill: 'FastAPI Model Serving', current: 'Draft', target: '70%', delta: '-30%', priority: 'P1' },
    ],
    nextAction: {
      code: 'ACT-021',
      title: 'Wrap Dropout Risk model in a Scikit-Learn Pipeline & expose /predict',
      citation: 'Cited from Interview Drill #2 (58/100) and Missing Deploy Evidence',
      estimate: '10 days · +12 pts projected readiness',
    },
  },
];

const WORKFLOW_STEPS = [
  {
    key: 'Profile',
    index: '01',
    title: 'Structured Profile Ingestion',
    summary: 'Normalizes academic or work context (Student vs Working Professional), target role, and baseline self-reported skills into a single canonical schema.',
    cleaned: 'Role aliases mapped to canonical skill IDs · duplicate entries merged · missing fields flagged without fabricating values.',
    scored: 'Profile completeness ratio computed strictly from populated records (0–100%).',
    citation: 'record://student_profiles/{user_id} + career_goals',
    sample: `{
  "user_id": "2628mca0163",
  "track": "student",
  "target_role": "Java Backend Engineer",
  "profile_completeness": 0.83
}`,
  },
  {
    key: 'Evidence',
    index: '02',
    title: 'Multi-Source Evidence Ledger',
    summary: 'Separates self-reported claims from verifiable signals: MCQ assessment responses, portfolio repositories, certifications, and interview transcripts.',
    cleaned: 'Invalid question IDs stripped · GitHub/live URLs normalized · timestamps standardized to UTC.',
    scored: 'Each skill stores dual indicators: self_reported_level and assessment_score (0–100).',
    citation: 'record://assessments + projects + certifications + interview_responses',
    sample: `{
  "skill": "Spring Boot",
  "self_reported": "Intermediate",
  "assessment_score": 52.0,
  "verified_flag": false
}`,
  },
  {
    key: 'Analysis',
    index: '03',
    title: 'Deterministic Gap Comparison',
    summary: 'Python comparison engine matches every recorded skill against weighted industry role benchmarks before any LLM synthesis runs.',
    cleaned: 'Exact case-insensitive matching runs first; priority weights applied (High 1.5×, Medium 1.0×, Low 0.8×).',
    scored: 'Classifies every requirement as Strong, Needs Improvement, or Missing with explicit numeric delta.',
    citation: 'service://skill_gap.py → role_skill_requirements',
    sample: `{
  "skill": "Spring Boot",
  "required_level": "Intermediate",
  "status": "Needs Improvement",
  "delta_reason": "Verified score 52% < 70% threshold"
}`,
  },
  {
    key: 'Signals',
    index: '04',
    title: 'Explainable ML & AI Signals',
    summary: 'Combines objective rubric scores with structured Gemini explanations—grounded strictly in saved records, with deterministic offline fallback.',
    cleaned: 'PII scrubbed from prompts · JSON schema enforced · zero hallucinated credentials allowed.',
    scored: 'Concept-keyword rubric evaluates interview depth (60% keywords, 40% structure/clarity).',
    citation: 'service://ai_service.py (Gemini 2.0 Flash / rule fallback)',
    sample: `{
  "mode": "deterministic_fallback",
  "interview_score": 71.0,
  "missing_concepts": ["propagation", "REQUIRES_NEW"],
  "grounded": true
}`,
  },
  {
    key: 'Plan',
    index: '05',
    title: 'Prioritised Action Plan',
    summary: 'Converts high-priority deltas into a 4-phase milestone roadmap with staggered due dates, curated docs, and gap-closing project blueprints.',
    cleaned: 'Tasks sorted by phase and priority · duplicate milestones prevented · resource URLs verified from catalog.',
    scored: 'Completing tasks, projects, and MCQs immediately recomputes the Readiness Index.',
    citation: 'service://roadmap.py → learning_roadmaps + roadmap_tasks',
    sample: `{
  "phase": "Phase 3: Frameworks & Capstone",
  "task": "Level Up Spring Boot to Intermediate",
  "due_date": "2027-01-19",
  "source_gap": "P0 (-28%)"
}`,
  },
];

const CAPABILITIES = [
  {
    id: 'CAP-01',
    title: 'Assessment Analysis',
    metric: '8 domains · per-question review',
    description: 'Timed-free technical MCQs across Programming, DSA, DBMS, Web Dev, Software Eng, AI/ML, Communication, and Problem-Solving. Every submission records item-level accuracy, explanations, and syncs verified scores back to the skill ledger.',
    example: 'SQL Assessment → 3/4 correct (75%) → Verified badge synced to student_skills.SQL',
  },
  {
    id: 'CAP-02',
    title: 'Skill-Gap Identification',
    metric: '9 industry roles · 68 benchmarks',
    description: 'Deterministic comparison sorts every required competency into Strong, Needs Improvement, or Missing using explicit priority weights. Verified MCQ scores override self-reported optimism when below the 70% threshold.',
    example: 'Java Developer · Readiness 68% · 2 P0 gaps: Spring Boot (-28%), Docker (-65%)',
  },
  {
    id: 'CAP-03',
    title: 'Project Readiness',
    metric: 'Gap-ranked blueprints',
    description: 'Recommends end-to-end capstone architectures ranked dynamically by how many of the user’s missing skills each project closes, with one-click adoption into the tracked portfolio.',
    example: 'Banking Ledger Service closes 4 missing skills: Core Java, JDBC, Spring Boot, Docker',
  },
  {
    id: 'CAP-04',
    title: 'Interview Readiness',
    metric: '60/40 concept rubric',
    description: 'Role- and difficulty-filtered technical, DSA, SQL, and HR prompts. Evaluates responses on expected concept coverage and clarity, returning detected strengths, missed terms, and a model answer.',
    example: 'HashMap Collision Drill → 82/100 · missed: load factor (0.75) & resizing trigger',
  },
  {
    id: 'CAP-05',
    title: 'Personalised Action Plans',
    metric: '4-phase dynamic roadmap',
    description: 'Synthesizes gaps into dated milestones across Foundations, Core Stack, Capstone, and Placement Prep—paired with official documentation links, custom task creation, and Pending / In Progress / Completed tracking.',
    example: 'Target switch to Data Scientist → 10 tasks auto-scheduled across 11 weeks',
  },
];

const LIFECYCLE_STAGES = [
  { id: 'User', role: 'Student / Working Professional submits profile, MCQ answers, or interview response.' },
  { id: 'Frontend', role: 'React 18 + Vite client renders state, interactive charts, and accessible forms via /api proxy.' },
  { id: 'Backend/API', role: 'FastAPI routes validate payloads with Pydantic v2, enforce JWT auth & tenant isolation.' },
  { id: 'AI/ML Layer', role: 'Python deterministic gap engine + concept rubric + Gemini 2.0 Flash with zero-downtime fallback.' },
  { id: 'Database', role: 'SQLAlchemy ORM over SQLite (local) / PostgreSQL (production) with full audit logging.' },
  { id: 'Student Experience', role: 'Live readiness deltas, visual charts, citations, and prioritised next actions returned.' },
];

const STACK_LAYERS = [
  { layer: 'Evaluation & Safety', items: 'Pytest (19 suites), strict JSON schema checks, zero-hallucination citations, tenant isolation' },
  { layer: 'AI / Prompt Engineering', items: 'Google Gemini 2.0 Flash API, structured system prompts, transparent rule-based fallback' },
  { layer: 'ML Layer', items: 'Weighted role-benchmark scoring, concept-keyword rubric matching, gap-overlap ranking' },
  { layer: 'Python Core', items: 'Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, PyJWT, Bcrypt, HTTPX' },
  { layer: 'App Infrastructure', items: 'React 18, Vite 5, Tailwind CSS, Recharts, SQLite / PostgreSQL, REST + OpenAPI Docs' },
];

const TRUST_PILLARS = [
  { label: 'Clarity', desc: 'Every score displays its exact formula and point weights.' },
  { label: 'Personalisation', desc: 'Separate Student & Working Professional tracks and goals.' },
  { label: 'Actionability', desc: 'Insights always link directly to a dated task or project.' },
  { label: 'Accessibility', desc: 'High-contrast ink on newsprint, semantic HTML, keyboard focus.' },
  { label: 'Efficiency', desc: 'Instant local execution with deterministic sub-10ms analysis.' },
  { label: 'Responsible AI', desc: 'Bias auditing, edge-case evaluation & zero fabricated credentials.' },
];

const ROADMAP_HORIZONS = [
  { phase: 'Always Available', status: 'Live', note: 'Offline rule-based fallback guarantees 100% uptime without external API keys.' },
  { phase: 'More Current', status: 'Q1', note: 'Refreshable industry role benchmarks reflecting live job description skill trends.' },
  { phase: 'More Connected', status: 'Q2', note: 'GitHub commit & repository signal import to auto-verify project stacks.' },
  { phase: 'More Specific', status: 'Q3', note: 'Sub-topic diagnostic trees for DSA, System Design, and ML math foundations.' },
  { phase: 'More Trustworthy', status: 'Q4', note: 'Automated fairness/bias auditing and rubric calibration benchmarks across cohorts.' },
  { phase: 'Cloud Scale', status: 'Next', note: 'PostgreSQL multi-tenant deployments with institutional placement officer views.' },
];

const TEAM_MEMBERS = [
  { name: 'Abhishek Singh Bhandari', roll: '2628mca0163', role: 'Team Null Pointer' },
  { name: 'Anubhav Kumar', roll: '2628mca0298', role: 'Team Null Pointer' },
  { name: 'Amit Kumar', roll: '2628mca0147', role: 'Team Null Pointer' },
  { name: 'Ajay Kumar', roll: '2628mca0288', role: 'Team Null Pointer' },
];

const statusBadge = (status) => {
  if (status === 'strong') return 'text-[#2F6F5E] bg-[#E2EFEA] border-[#B7D5CB]';
  if (status === 'improving') return 'text-[#9A6324] bg-[#F5ECDF] border-[#E0CEB3]';
  return 'text-[#C4663E] bg-[#F4E5DC] border-[#E4C2B0]';
};

const LandingPage = () => {
  const [activeStudentIdx, setActiveStudentIdx] = useState(0);
  const [activeEvidenceTab, setActiveEvidenceTab] = useState('Assessments');
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(2); // Default to Analysis
  const [activeLifecycleIdx, setActiveLifecycleIdx] = useState(3); // Default to AI/ML Layer

  const student = SAMPLE_STUDENTS[activeStudentIdx];
  const evidenceData = student.evidence[activeEvidenceTab];
  const workflowStep = WORKFLOW_STEPS[activeWorkflowIdx];
  const lifecycleStage = LIFECYCLE_STAGES[activeLifecycleIdx];

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#1D2629]">
      <Navbar />

      <main>
        {/* 1. HERO — Split 2-Column */}
        <section className="border-b border-[#D8D5CC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Column */}
              <div className="lg:col-span-5 lg:pt-4 space-y-6">
                <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#C4663E]">
                  Evidence → Insight → Action
                </p>

                <h1 className="font-display font-bold text-4xl sm:text-[46px] leading-[1.06] tracking-[-0.03em] text-[#1D2629]">
                  What should this student focus on next?
                </h1>

                <p className="text-[15px] leading-[1.65] text-[#5A656A] max-w-md">
                  StudentPulse AI unifies fragmented assessments, portfolio repositories, interview drills, and certifications into one auditable readiness record—then cites the exact gaps behind every next step.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link to="/register" className="btn-accent !py-2.5 !px-5 !text-[13px]">
                    <span>Explore Student View</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a href="#architecture" className="btn-secondary !py-2.5 !px-5 !text-[13px]">
                    <span>System Architecture</span>
                  </a>
                </div>

                {/* Compact Index Metadata */}
                <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-[#D8D5CC] max-w-md">
                  <div>
                    <dt className="mono-label">Roles</dt>
                    <dd className="font-mono text-lg font-semibold tabular text-[#1D2629] mt-0.5">09</dd>
                  </div>
                  <div>
                    <dt className="mono-label">Tests</dt>
                    <dd className="font-mono text-lg font-semibold tabular text-[#1D2629] mt-0.5">08</dd>
                  </div>
                  <div>
                    <dt className="mono-label">Tests Pass</dt>
                    <dd className="font-mono text-lg font-semibold tabular text-[#2F6F5E] mt-0.5">19/19</dd>
                  </div>
                </dl>
              </div>

              {/* Right Column — Interactive Unified Readiness Preview */}
              <div id="readiness-preview" className="lg:col-span-7">
                <div className="paper-card-offset overflow-hidden">
                  {/* Preview Header Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#EAE7DF] border-b border-[#D8D5CC]">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-semibold text-[#1D2629]">
                        Sample Readiness Record
                      </span>
                      <span className="text-[11px] text-[#5A656A] tabular">
                        · Updated {student.lastSynced}
                      </span>
                    </div>
                    <div className="flex items-center gap-1" role="tablist" aria-label="Sample student profiles">
                      {SAMPLE_STUDENTS.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          aria-selected={activeStudentIdx === idx}
                          onClick={() => setActiveStudentIdx(idx)}
                          className={`font-mono text-[10px] px-2 py-1 rounded-md border ${
                            activeStudentIdx === idx
                              ? 'bg-[#1D2629] text-[#FCFBF8] border-[#1D2629]'
                              : 'bg-[#FCFBF8] text-[#5A656A] border-[#D8D5CC] hover:text-[#1D2629]'
                          }`}
                        >
                          {s.id}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Student Summary Bar */}
                  <div className="p-4 sm:p-5 border-b border-[#D8D5CC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display font-bold text-base text-[#1D2629]">{student.name}</h2>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[#D8D5CC] text-[#5A656A]">
                          {student.program}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-[#5A656A] mt-1">
                        Target: <span className="text-[#1D2629] font-medium">{student.targetRole}</span>
                      </p>
                    </div>

                    <div className="flex items-baseline gap-2.5 sm:text-right">
                      <div>
                        <span className="mono-label block">Readiness</span>
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-2xl font-semibold tabular text-[#1D2629]">
                            {student.readiness}%
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[#2F6F5E] tabular">
                            {student.readinessDelta}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Evidence Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-[#D8D5CC] bg-[#F5F4F0]">
                    {Object.keys(student.evidence).map((tab) => {
                      const info = student.evidence[tab];
                      const active = activeEvidenceTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setActiveEvidenceTab(tab)}
                          className={`px-3 py-2.5 text-left border-r last:border-r-0 border-b sm:border-b-0 border-[#D8D5CC] ${
                            active
                              ? 'bg-[#FCFBF8] shadow-[inset_0_-2px_0_0_#C4663E]'
                              : 'hover:bg-[#ECEAE3]'
                          }`}
                        >
                          <span className={`block text-[12px] font-semibold ${active ? 'text-[#1D2629]' : 'text-[#5A656A]'}`}>
                            {tab}
                          </span>
                          <span className="font-mono text-[10px] text-[#5A656A] tabular">
                            {info.count} · {info.metric}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Evidence Items + Skill-Gap Delta Split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#D8D5CC]">
                    {/* Active Evidence Source */}
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="mono-label">{activeEvidenceTab}</span>
                        <span className="text-[11px] text-[#5A656A]">Recorded items</span>
                      </div>
                      <ul className="divide-y divide-[#E6E3DB]">
                        {evidenceData.items.map((item) => (
                          <li key={item.label} className="py-2 flex items-center justify-between gap-2 text-[12px]">
                            <span className="text-[#1D2629] leading-snug">{item.label}</span>
                            <span className={`font-mono text-[10px] font-medium px-1.5 py-0.5 rounded border tabular whitespace-nowrap ${statusBadge(item.status)}`}>
                              {item.value}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Skill-Gap Deltas */}
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="mono-label">Skill-Gap Deltas</span>
                        <span className="font-mono text-[10px] text-[#C4663E] font-medium">vs benchmark</span>
                      </div>
                      <ul className="divide-y divide-[#E6E3DB]">
                        {student.deltas.map((d) => (
                          <li key={d.skill} className="py-2 flex items-center justify-between gap-2 text-[12px]">
                            <div className="min-w-0">
                              <span className="text-[#1D2629] font-medium block truncate">{d.skill}</span>
                              <span className="font-mono text-[10px] text-[#5A656A] tabular">
                                {d.current} → {d.target}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span className="font-mono text-[11px] font-semibold text-[#C4663E] tabular">
                                {d.delta}
                              </span>
                              <span className="font-mono text-[9px] px-1 py-0.5 border border-[#D8D5CC] text-[#5A656A] rounded">
                                {d.priority}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Next Recommended Action Footer */}
                  <div className="px-4 py-3.5 bg-[#F5F4F0] border-t border-[#D8D5CC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 bg-[#C4663E] text-[#FCFBF8] rounded">
                          {student.nextAction.code}
                        </span>
                        <span className="mono-label">Next Recommended Action</span>
                      </div>
                      <p className="text-[13px] font-semibold text-[#1D2629] mt-1">
                        {student.nextAction.title}
                      </p>
                      <p className="font-mono text-[10px] text-[#5A656A] mt-0.5">
                        {student.nextAction.citation}
                      </p>
                    </div>
                    <Link
                      to="/login"
                      className="btn-secondary !py-1.5 !px-3 !text-[11px] font-mono flex-shrink-0 self-start sm:self-center"
                    >
                      <span>Open live</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PARADIGM SHIFT COMPARISON TABLE */}
        <section className="border-b border-[#D8D5CC] bg-[#FCFBF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-3">
                <p className="mono-label">01 · Paradigm Shift</p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#1D2629]">
                  Why fragmented spreadsheets stop scaling at placement season.
                </h2>
                <p className="text-sm leading-relaxed text-[#5A656A]">
                  Advisors and students already have data—it is just scattered across quiz PDFs, GitHub links, resumes, and notes.
                </p>
              </div>

              <div className="lg:col-span-8 overflow-x-auto">
                <table className="w-full border border-[#D8D5CC] bg-[#F5F4F0] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#D8D5CC] bg-[#EAE7DF]">
                      <th className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-[#5A656A] font-semibold w-40">
                        Dimension
                      </th>
                      <th className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-[#5A656A] font-semibold border-l border-[#D8D5CC]">
                        Fragmented / Manual Way
                      </th>
                      <th className="py-3 px-4 font-mono text-[11px] uppercase tracking-wider text-[#C4663E] font-semibold border-l border-[#D8D5CC]">
                        StudentPulse AI
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8D5CC] text-[13px]">
                    {[
                      {
                        dim: 'Data State',
                        old: 'Self-reported resumes, disconnected quiz scores, stale project docs.',
                        next: 'Single canonical schema separating self-reported levels from verified MCQ & interview evidence.',
                      },
                      {
                        dim: 'Analysis Method',
                        old: 'Manual guesswork and subjective checklists with no benchmark weights.',
                        next: 'Python deterministic gap engine + ML/rubric signals comparing every skill against role weights.',
                      },
                      {
                        dim: 'Actionability',
                        old: 'Generic study lists ("learn DSA, build projects") with no priority order.',
                        next: 'Prioritised P0–P2 deltas mapped to dated 4-phase milestones, docs, and gap-closing capstones.',
                      },
                      {
                        dim: 'Traceability',
                        old: 'Unexplained ratings with no source citation or audit log.',
                        next: 'Every delta and recommendation cites exact assessment rows, scores, and benchmark rules.',
                      },
                    ].map((row) => (
                      <tr key={row.dim} className="bg-[#FCFBF8]">
                        <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-[#1D2629] align-top">
                          {row.dim}
                        </td>
                        <td className="py-3.5 px-4 text-[#5A656A] border-l border-[#D8D5CC] align-top">
                          <span className="inline-flex items-start gap-2">
                            <Minus className="w-3.5 h-3.5 mt-1 text-[#8A9296] flex-shrink-0" />
                            <span>{row.old}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#1D2629] border-l border-[#D8D5CC] align-top">
                          <span className="inline-flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 mt-1 text-[#2F6F5E] flex-shrink-0" />
                            <span>{row.next}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 3. EVIDENCE-TO-ACTION WORKFLOW (Interactive Stepper) */}
        <section id="workflow" className="border-b border-[#D8D5CC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="mono-label">02 · Evidence-to-Action Workflow</p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#1D2629] mt-1">
                  Inspect each stage of the pipeline.
                </h2>
              </div>
              <p className="font-mono text-[11px] text-[#5A656A]">
                Click any stage below to inspect cleaning, scoring &amp; citations.
              </p>
            </div>

            {/* Horizontal Hairline Pipeline */}
            <div className="grid grid-cols-2 sm:grid-cols-5 border border-[#D8D5CC] bg-[#FCFBF8]" role="tablist" aria-label="Workflow stages">
              {WORKFLOW_STEPS.map((st, idx) => {
                const active = activeWorkflowIdx === idx;
                return (
                  <button
                    key={st.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveWorkflowIdx(idx)}
                    className={`relative px-4 py-4 text-left border-b sm:border-b-0 border-r last:border-r-0 border-[#D8D5CC] ${
                      active
                        ? 'bg-[#1D2629] text-[#FCFBF8]'
                        : 'hover:bg-[#EAE7DF] text-[#1D2629]'
                    }`}
                  >
                    <span className={`font-mono text-[10px] tabular block ${active ? 'text-[#C4663E]' : 'text-[#5A656A]'}`}>
                      {st.index}
                    </span>
                    <span className="font-display font-semibold text-sm mt-1 block">
                      {st.key}
                    </span>
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#C4663E]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compact Inspector Panel */}
            <div className="border-x border-b border-[#D8D5CC] bg-[#FCFBF8] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#D8D5CC]">
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-lg text-[#1D2629]">
                    <span className="font-mono text-[#C4663E] mr-2">{workflowStep.index}</span>
                    {workflowStep.title}
                  </h3>
                  <span className="font-mono text-[10px] px-2 py-0.5 border border-[#D8D5CC] bg-[#F5F4F0] text-[#5A656A] rounded">
                    {workflowStep.citation}
                  </span>
                </div>

                <p className="text-sm text-[#5A656A] leading-relaxed">
                  {workflowStep.summary}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E6E3DB]">
                  <div>
                    <dt className="mono-label text-[#1D2629]">Data Cleaned</dt>
                    <dd className="text-[13px] text-[#5A656A] mt-1 leading-relaxed">{workflowStep.cleaned}</dd>
                  </div>
                  <div>
                    <dt className="mono-label text-[#C4663E]">Scoring Logic</dt>
                    <dd className="text-[13px] text-[#5A656A] mt-1 leading-relaxed">{workflowStep.scored}</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5 p-5 sm:p-6 bg-[#F5F4F0]">
                <span className="mono-label block mb-2.5">Sample Output Payload</span>
                <pre className="font-mono text-[12px] leading-[1.6] text-[#1D2629] bg-[#FCFBF8] border border-[#D8D5CC] p-4 rounded-md overflow-x-auto tabular">
                  {workflowStep.sample}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* 4. CORE CAPABILITIES (Editorial Grid with Hairline Rules) */}
        <section id="capabilities" className="border-b border-[#D8D5CC] bg-[#FCFBF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
            <div className="max-w-2xl mb-10">
              <p className="mono-label">03 · Core Capabilities</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#1D2629] mt-1">
                Five measurable modules—each backed by a concrete record.
              </h2>
            </div>

            <div className="border-t border-[#D8D5CC] divide-y divide-[#D8D5CC]">
              {CAPABILITIES.map((cap) => (
                <article
                  key={cap.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start hover:bg-[#F5F4F0]/70 px-2 -mx-2"
                >
                  <div className="md:col-span-3 space-y-1">
                    <span className="font-mono text-[11px] font-semibold text-[#C4663E] tabular block">
                      {cap.id}
                    </span>
                    <h3 className="font-display font-bold text-[17px] text-[#1D2629]">
                      {cap.title}
                    </h3>
                    <span className="font-mono text-[11px] text-[#5A656A] tabular block">
                      {cap.metric}
                    </span>
                  </div>

                  <div className="md:col-span-5">
                    <p className="text-[14px] leading-[1.6] text-[#5A656A]">
                      {cap.description}
                    </p>
                  </div>

                  <div className="md:col-span-4">
                    <div className="p-3 bg-[#F5F4F0] border-l-2 border-[#C4663E] font-mono text-[11px] leading-[1.55] text-[#1D2629] tabular">
                      {cap.example}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. ARCHITECTURE & INTELLIGENCE STACK */}
        <section id="architecture" className="border-b border-[#D8D5CC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-10">
            <div className="max-w-2xl">
              <p className="mono-label">04 · Architecture &amp; Intelligence Stack</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#1D2629] mt-1">
                End-to-end request lifecycle with deterministic fallbacks.
              </h2>
            </div>

            {/* Part A: Request Lifecycle Strip */}
            <div className="paper-card overflow-hidden">
              <div className="px-4 py-2.5 bg-[#EAE7DF] border-b border-[#D8D5CC] flex items-center justify-between">
                <span className="mono-label text-[#1D2629] font-semibold">Request Lifecycle</span>
                <span className="font-mono text-[10px] text-[#5A656A]">Click a node to inspect</span>
              </div>

              <div className="p-4 sm:p-5 overflow-x-auto">
                <div className="flex items-center gap-2 min-w-max">
                  {LIFECYCLE_STAGES.map((stage, idx) => {
                    const active = activeLifecycleIdx === idx;
                    return (
                      <React.Fragment key={stage.id}>
                        <button
                          type="button"
                          onClick={() => setActiveLifecycleIdx(idx)}
                          className={`px-3.5 py-2 font-mono text-[12px] font-medium rounded-md border ${
                            active
                              ? 'bg-[#C4663E] text-[#FCFBF8] border-[#C4663E]'
                              : 'bg-[#F5F4F0] text-[#1D2629] border-[#D8D5CC] hover:border-[#1D2629]'
                          }`}
                        >
                          {stage.id}
                        </button>
                        {idx < LIFECYCLE_STAGES.length - 1 && (
                          <span className="font-mono text-[10px] text-[#5A656A]">→</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              <div className="px-4 sm:px-5 py-3.5 border-t border-[#D8D5CC] bg-[#F5F4F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]">
                <p className="text-[#1D2629]">
                  <span className="font-mono font-semibold text-[#C4663E] mr-2">[{lifecycleStage.id}]</span>
                  {lifecycleStage.role}
                </p>
              </div>
            </div>

            {/* Part B: Layered Intelligence Stack */}
            <div className="border-t border-[#D8D5CC]">
              <div className="divide-y divide-[#D8D5CC] border-b border-[#D8D5CC]">
                {STACK_LAYERS.map((row, idx) => (
                  <div key={row.layer} className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline">
                    <span className="md:col-span-1 font-mono text-[11px] text-[#5A656A] tabular">
                      L{STACK_LAYERS.length - idx}
                    </span>
                    <span className="md:col-span-3 font-display font-semibold text-sm text-[#1D2629]">
                      {row.layer}
                    </span>
                    <span className="md:col-span-8 font-mono text-[12px] text-[#5A656A]">
                      {row.items}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. TRUST & ROADMAP */}
        <section className="border-b border-[#D8D5CC] bg-[#FCFBF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-12">
            {/* Compact Trust Strip */}
            <div>
              <p className="mono-label mb-5">05 · Design Principles &amp; Responsible AI</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 border-t border-l border-[#D8D5CC]">
                {TRUST_PILLARS.map((p) => (
                  <div key={p.label} className="p-4 border-r border-b border-[#D8D5CC] bg-[#F5F4F0]/50">
                    <h3 className="font-display font-bold text-[13px] text-[#1D2629]">{p.label}</h3>
                    <p className="text-[12px] text-[#5A656A] mt-1.5 leading-snug">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Horizon Timeline */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                <p className="mono-label">06 · Delivery Horizon</p>
                <span className="font-mono text-[11px] text-[#5A656A]">From offline-first reliability to institutional scale</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[#D8D5CC]">
                {ROADMAP_HORIZONS.map((h, idx) => (
                  <div key={h.phase} className="p-5 border-r border-b border-[#D8D5CC] bg-[#FCFBF8] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#5A656A] tabular">H{idx + 1}</span>
                      <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                        h.status === 'Live'
                          ? 'bg-[#E2EFEA] text-[#2F6F5E] border-[#B7D5CB]'
                          : 'bg-[#F5F4F0] text-[#5A656A] border-[#D8D5CC]'
                      }`}>
                        {h.status}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#1D2629]">{h.phase}</h3>
                    <p className="text-[12.5px] text-[#5A656A] leading-relaxed">{h.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER — Team Null Pointer Credits */}
      <footer className="bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-[#1D2629] text-[#FCFBF8] font-mono text-[11px] font-semibold rounded-md">
                  SP
                </span>
                <span className="font-display font-bold text-base text-[#1D2629]">StudentPulse AI</span>
              </div>
              <p className="text-[13px] text-[#5A656A] max-w-xs leading-relaxed">
                Built by <strong className="text-[#1D2629]">Team Null Pointer</strong> — Evidence → Insight → Action for students and working professionals.
              </p>
            </div>

            <div className="lg:col-span-5">
              <span className="mono-label block mb-3">Team Null Pointer</span>
              <ul className="divide-y divide-[#D8D5CC] border-y border-[#D8D5CC]">
                {TEAM_MEMBERS.map((m) => (
                  <li key={m.roll} className="py-2 flex items-center justify-between gap-4 text-[13px]">
                    <span className="font-medium text-[#1D2629]">{m.name}</span>
                    <span className="font-mono text-[12px] text-[#5A656A] tabular">{m.roll}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2">
              <span className="mono-label block mb-3">Documentation &amp; App</span>
              <div className="flex flex-col space-y-1.5 text-[13px]">
                <Link to="/dashboard" className="text-[#1D2629] hover:text-[#C4663E] inline-flex items-center gap-1">
                  Open Readiness View <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <a href={(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001/api').replace(/\/api\/?$/, '') + '/docs'} target="_blank" rel="noreferrer" className="text-[#5A656A] hover:text-[#1D2629] inline-flex items-center gap-1">
                  FastAPI Swagger Docs <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a href={(import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '') + '/health'} target="_blank" rel="noreferrer" className="text-[#5A656A] hover:text-[#1D2629] inline-flex items-center gap-1">
                  API Health Status <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <Link to="/register" className="text-[#5A656A] hover:text-[#1D2629]">
                  Create Student / Pro Account
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#D8D5CC] flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-[#5A656A]">
            <span>© 2026 StudentPulse AI · Team Null Pointer</span>
            <span>Evidence → Insight → Action</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
