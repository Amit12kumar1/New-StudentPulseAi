from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.models import (
    InterviewSession,
    InterviewResponse,
    ActivityLog
)
from app.services.ai_service import ai_service

PREDEFINED_INTERVIEW_QUESTIONS = {
    "Java Developer": [
        {
            "id": 101,
            "category": "Technical Interview",
            "difficulty": "Intermediate",
            "question": "Explain the internal working of HashMap in Java. What happens during a hash collision?",
            "hint": "Mention buckets, hashCode(), equals(), linked lists, load factor, and Red-Black tree (Java 8+).",
            "model_answer": "In Java, HashMap uses an array of Node buckets. When put(K, V) is called, hashCode() calculates the bucket index and equals() resolves duplicates. On collision, entries form a linked list. Since Java 8, once a bucket exceeds 8 entries (TREEIFY_THRESHOLD), it converts into a Red-Black tree, improving worst-case lookup from O(N) to O(log N). When size exceeds capacity * load factor (0.75), it resizes."
        },
        {
            "id": 102,
            "category": "OOP",
            "difficulty": "Beginner",
            "question": "What is the difference between Method Overloading and Method Overriding in Java?",
            "hint": "Discuss compile-time vs run-time polymorphism, method signatures, inheritance, and @Override.",
            "model_answer": "Method Overloading occurs within the same class using identical names but different parameter lists (compile-time polymorphism). Method Overriding occurs when a subclass provides a specific implementation for a method declared in its parent class with the same signature and compatible return type (run-time polymorphism), marked with @Override."
        },
        {
            "id": 103,
            "category": "Database",
            "difficulty": "Intermediate",
            "question": "How does Spring Boot manage database transactions with @Transactional, and what is transaction propagation?",
            "hint": "Mention Spring AOP proxy, commit/rollback on RuntimeException, and REQUIRED vs REQUIRES_NEW propagation.",
            "model_answer": "Spring creates AOP proxies around @Transactional methods. When called, a transaction interceptor opens or binds a connection to the current thread. If an unchecked RuntimeException occurs, it rolls back automatically. Propagation like REQUIRED joins an existing transaction, whereas REQUIRES_NEW suspends the outer transaction and starts a fresh one."
        },
        {
            "id": 104,
            "category": "Programming",
            "difficulty": "Advanced",
            "question": "How do volatile, synchronized, and AtomicInteger differ in Java concurrency?",
            "hint": "Discuss visibility, atomicity, mutual exclusion, locks, and CAS (Compare-And-Swap).",
            "model_answer": "volatile guarantees visibility across threads and prevents reordering but does not guarantee atomicity for compound actions like count++. synchronized enforces mutual exclusion and visibility using intrinsic monitor locks. AtomicInteger uses lock-free Compare-And-Swap (CAS) hardware instructions for fast atomic updates under moderate contention."
        }
    ],
    "Python Developer": [
        {
            "id": 201,
            "category": "Programming",
            "difficulty": "Intermediate",
            "question": "Explain the difference between deepcopy and shallow copy in Python with an example.",
            "hint": "Explain reference pointers, nested mutable lists, copy.copy(), and copy.deepcopy().",
            "model_answer": "A shallow copy (copy.copy) creates a new outer container but keeps references to nested mutable objects, so modifying an inner list affects both copies. A deep copy (copy.deepcopy) recursively duplicates the container and every nested object so both structures are completely independent in memory."
        },
        {
            "id": 202,
            "category": "Technical Interview",
            "difficulty": "Intermediate",
            "question": "How does FastAPI achieve high performance with async/await, and when should you use 'async def' versus 'def'?",
            "hint": "Discuss Starlette, Uvicorn event loop, non-blocking I/O, and thread pool execution.",
            "model_answer": "FastAPI builds on Starlette and Uvicorn's asyncio event loop. Use 'async def' when calling non-blocking I/O libraries (like httpx or async DB drivers) so the event loop handles concurrent requests. Use regular 'def' for blocking synchronous operations (like SQLAlchemy sync or CPU tasks), which FastAPI automatically offloads to an external thread pool."
        },
        {
            "id": 203,
            "category": "Technical Interview",
            "difficulty": "Advanced",
            "question": "What is the Python GIL (Global Interpreter Lock), and how does it affect multithreading vs multiprocessing?",
            "hint": "Discuss CPython, single-thread bytecode execution, I/O-bound vs CPU-bound tasks, and multiprocessing.",
            "model_answer": "In CPython, the GIL is a mutex allowing only one thread to execute Python bytecode at a time. Multithreading still helps I/O-bound tasks because the GIL is released during network/disk waits. For CPU-bound workloads, multiprocessing spawns separate processes with independent interpreters and memory spaces to achieve true multi-core parallelism."
        }
    ],
    "Full Stack Developer": [
        {
            "id": 301,
            "category": "Technical Interview",
            "difficulty": "Intermediate",
            "question": "What is the Virtual DOM in React, and how does the reconciliation algorithm optimize browser performance?",
            "hint": "Discuss in-memory tree representation, diffing, batching updates, and stable key props.",
            "model_answer": "The Virtual DOM is a lightweight in-memory tree of React elements. When state changes, React builds a new tree, runs a heuristic O(N) diffing algorithm against the previous tree using element types and key props, and batches only the minimal real DOM mutations needed to keep rendering fast."
        },
        {
            "id": 302,
            "category": "Project Discussion",
            "difficulty": "Intermediate",
            "question": "Walk me through how you secured authentication in your full-stack project. How are tokens stored and refreshed?",
            "hint": "Mention bcrypt hashing, JWT expiration, Authorization Bearer header, HttpOnly cookies, and XSS/CSRF tradeoffs.",
            "model_answer": "Passwords are salted and hashed using bcrypt before storage. Upon login, the server issues a signed JWT with an expiration claim. Clients pass it via Authorization: Bearer headers (or ideally HttpOnly Secure SameSite cookies to mitigate XSS). Short-lived access tokens paired with rotating refresh tokens minimize risk if a token leaks."
        },
        {
            "id": 303,
            "category": "Database",
            "difficulty": "Beginner",
            "question": "When would you choose a relational database (PostgreSQL) over a document NoSQL database (MongoDB)?",
            "hint": "Discuss schema enforcement, ACID transactions, joins, data integrity, and flexible nested documents.",
            "model_answer": "Choose PostgreSQL when data is highly structured with clear relationships, complex joins, and strict ACID transaction guarantees (e.g., orders, banking). Choose MongoDB when schema evolves rapidly, records are self-contained hierarchical documents, or horizontal sharding of loosely related data is prioritized."
        }
    ],
    "Frontend Developer": [
        {
            "id": 401,
            "category": "Technical Interview",
            "difficulty": "Intermediate",
            "question": "Explain the JavaScript Event Loop, microtask queue, and macrotask queue.",
            "hint": "Mention call stack, Web APIs, Promises (microtasks), setTimeout (macrotasks), and execution priority.",
            "model_answer": "JavaScript executes synchronously on a single call stack. Async callbacks go to Web APIs and return to task queues. When the stack empties, the Event Loop drains the entire microtask queue (Promise .then, queueMicrotask) before executing the next macrotask (setTimeout, I/O events), ensuring predictable async ordering."
        },
        {
            "id": 402,
            "category": "Programming",
            "difficulty": "Beginner",
            "question": "What are React controlled vs uncontrolled components, and when do you use each?",
            "hint": "Discuss useState, value/onChange, refs (useRef), validation, and form handling.",
            "model_answer": "A controlled component derives its input value from React state via value and onChange, giving instant validation and a single source of truth. An uncontrolled component lets the DOM hold its value and reads it via useRef when needed (useful for file inputs or integrating non-React widgets)."
        }
    ],
    "Backend Developer": [
        {
            "id": 501,
            "category": "Database",
            "difficulty": "Intermediate",
            "question": "How do database indexes work, and what are the tradeoffs of adding too many indexes?",
            "hint": "Mention B-Tree structure, fast reads, write overhead, storage space, and composite index order.",
            "model_answer": "Most SQL indexes use B-Tree structures to narrow lookups from O(N) full scans to O(log N) seeks. However, every INSERT, UPDATE, and DELETE must update affected indexes, slowing write throughput and consuming extra disk/memory. Index selectively on high-cardinality columns used frequently in WHERE, JOIN, and ORDER BY clauses."
        },
        {
            "id": 502,
            "category": "Technical Interview",
            "difficulty": "Advanced",
            "question": "Design a rate limiter for a public REST API. Which algorithm would you pick?",
            "hint": "Mention Token Bucket, Sliding Window, Redis atomic counters, HTTP 429, and distributed consistency.",
            "model_answer": "A distributed Token Bucket or Sliding Window Log implemented with Redis Lua scripts provides accurate rate limiting across multiple API instances. Return HTTP 429 Too Many Requests with Retry-After headers when limits are exceeded. Key by API key or IP depending on whether endpoints are authenticated."
        }
    ],
    "Data Analyst": [
        {
            "id": 601,
            "category": "Database",
            "difficulty": "Intermediate",
            "question": "Explain the difference between ROW_NUMBER(), RANK(), and DENSE_RANK() in SQL window functions.",
            "hint": "Discuss ties, sequential numbering, gaps in rank, and OVER (PARTITION BY ... ORDER BY ...).",
            "model_answer": "All three assign rankings within a partition. ROW_NUMBER() always produces unique consecutive integers even on ties. RANK() assigns identical ranks to tied rows and skips subsequent numbers (1, 2, 2, 4). DENSE_RANK() also ties identical rows but leaves no gaps (1, 2, 2, 3)."
        },
        {
            "id": 602,
            "category": "Communication Skills",
            "difficulty": "Beginner",
            "question": "How do you present a complex analytical finding to a non-technical business stakeholder?",
            "hint": "Lead with the insight, business impact, clear visuals, tradeoffs, and concrete recommendation.",
            "model_answer": "Start with the headline recommendation and quantified business impact before diving into methodology. Use clean charts (avoiding clutter), define metrics in plain language, acknowledge key assumptions or data limits, and end with actionable next steps."
        }
    ],
    "Data Scientist": [
        {
            "id": 701,
            "category": "Technical Interview",
            "difficulty": "Intermediate",
            "question": "Explain the bias-variance tradeoff in machine learning and how you diagnose each issue.",
            "hint": "Mention underfitting (high bias), overfitting (high variance), learning curves, regularization, and cross-validation.",
            "model_answer": "High bias means a model is too simple and underfits both training and validation data. High variance means it memorizes training noise, giving low training error but high validation error (overfitting). Diagnose via learning curves and cross-validation; reduce bias with richer features/model capacity and reduce variance with regularization, more data, or pruning."
        },
        {
            "id": 702,
            "category": "Technical Interview",
            "difficulty": "Advanced",
            "question": "How do you prevent data leakage when building a predictive pipeline?",
            "hint": "Mention train/test split before scaling, Scikit-Learn Pipeline, target leakage, and temporal splits.",
            "model_answer": "Always split train and test sets before any preprocessing (scaling, imputation, feature selection). Wrap transformations inside a Scikit-Learn Pipeline so statistics are fit only on training folds. Audit features to exclude future information not available at prediction time, and use time-based splits for temporal data."
        }
    ],
    "AI/ML Engineer": [
        {
            "id": 801,
            "category": "Technical Interview",
            "difficulty": "Intermediate",
            "question": "What is the difference between precision and recall, and when do you optimize for each?",
            "hint": "Discuss false positives vs false negatives, spam filtering, medical screening, and F1-score.",
            "model_answer": "Precision is TP / (TP + FP) — optimize it when false positives are costly (e.g., spam filter blocking important emails). Recall is TP / (TP + FN) — optimize it when false negatives are dangerous (e.g., fraud or disease screening). F1-score balances both via their harmonic mean."
        },
        {
            "id": 802,
            "category": "Technical Interview",
            "difficulty": "Advanced",
            "question": "Explain how Retrieval-Augmented Generation (RAG) reduces hallucinations in LLM applications.",
            "hint": "Mention embeddings, vector database, top-k retrieval, context grounding, and source citations.",
            "model_answer": "RAG retrieves relevant document chunks from an external vector index using semantic embeddings and injects them into the LLM prompt as grounded context. This keeps answers up to date without retraining, enables inline source citations, and lets the system abstain when retrieved similarity is below a confidence threshold."
        }
    ],
    "Software Engineer": [
        {
            "id": 901,
            "category": "DSA",
            "difficulty": "Intermediate",
            "question": "How would you detect a cycle in a singly linked list in O(1) extra space?",
            "hint": "Mention Floyd's Tortoise and Hare algorithm, slow/fast pointers, and O(N) time complexity.",
            "model_answer": "Use Floyd's cycle-finding algorithm with two pointers: slow moves 1 step and fast moves 2 steps per iteration. If a cycle exists, fast will eventually lap and meet slow inside the loop in O(N) time and O(1) space. If fast reaches null, there is no cycle."
        },
        {
            "id": 902,
            "category": "DSA",
            "difficulty": "Beginner",
            "question": "Compare arrays and linked lists in terms of memory layout, access time, and insertion cost.",
            "hint": "Discuss contiguous memory, O(1) random access, cache locality, and O(1) pointer insertion.",
            "model_answer": "Arrays store elements in contiguous memory, enabling O(1) index access and great CPU cache locality, but inserting/deleting in the middle costs O(N) due to shifting. Linked lists allocate nodes separately with pointers, giving O(N) lookup but O(1) insertion/deletion when a node reference is already known."
        }
    ]
}

# Cross-role general questions so EVERY category filter returns relevant questions
GENERAL_CATEGORY_QUESTIONS = [
    {
        "id": 951,
        "category": "HR Interview",
        "difficulty": "Beginner",
        "question": "Tell me about a challenging technical problem you faced in a project and how you resolved it.",
        "hint": "Use the STAR method: Situation, Task, Action (debugging/design choices), and quantified Result.",
        "model_answer": "Structure the answer using STAR: briefly describe the project context (Situation), the exact bottleneck or bug (Task), the systematic diagnostic steps and fix you implemented (Action), and the measurable outcome such as latency drop, test coverage, or successful demo (Result)."
    },
    {
        "id": 952,
        "category": "Communication Skills",
        "difficulty": "Intermediate",
        "question": "How do you handle technical disagreement during a code review or team design discussion?",
        "hint": "Mention empathy, objective tradeoffs, benchmarks/data, focusing on code not ego, and reaching consensus.",
        "model_answer": "Keep discussions focused on system requirements and objective evidence rather than personal preference. Clarify constraints, compare tradeoffs (readability, maintainability, performance) using prototypes or benchmarks, listen actively to alternatives, and align behind the team's final decision once agreed."
    },
    {
        "id": 953,
        "category": "DSA",
        "difficulty": "Intermediate",
        "question": "When should you use Dynamic Programming vs a Greedy algorithm?",
        "hint": "Mention optimal substructure, overlapping subproblems, local vs global optimum, and memoization.",
        "model_answer": "Both require optimal substructure. Use Greedy when a locally optimal choice is provably guaranteed to produce a globally optimal solution (e.g., Dijkstra with non-negative weights, activity selection). Use Dynamic Programming when local choices can fail and subproblems overlap, caching results with memoization or tabulation (e.g., 0/1 Knapsack)."
    },
    {
        "id": 954,
        "category": "OOP",
        "difficulty": "Intermediate",
        "question": "Explain Composition vs Inheritance. Why do engineers often prefer composition over inheritance?",
        "hint": "Mention 'has-a' vs 'is-a', tight coupling, fragile base class problem, and runtime flexibility.",
        "model_answer": "Inheritance models an 'is-a' relationship and shares implementation statically, which can cause tight coupling and fragile base classes. Composition models a 'has-a' relationship by delegating behavior to injected components/interfaces, making code easier to test, extend, and swap dynamically at runtime."
    },
    {
        "id": 955,
        "category": "Project Discussion",
        "difficulty": "Beginner",
        "question": "If you had two more weeks to improve your best portfolio project, what would you add and why?",
        "hint": "Mention testing, observability/logging, caching, security hardening, CI/CD, and user feedback.",
        "model_answer": "Prioritize production readiness: add automated integration tests in CI/CD, structured logging/metrics to monitor API latency, security hardening (rate limiting, strict validation), and a targeted performance improvement backed by profiling data."
    }
]

def get_interview_questions(
    target_role: str,
    category: str = "Technical Interview",
    difficulty: str = "Intermediate"
) -> List[Dict[str, Any]]:
    role_questions = list(PREDEFINED_INTERVIEW_QUESTIONS.get(target_role, []))
    if not role_questions:
        role_questions = list(PREDEFINED_INTERVIEW_QUESTIONS.get("Full Stack Developer", []))

    cat_lower = (category or "").strip().lower()
    diff_lower = (difficulty or "").strip().lower()

    # Combine role pool with general pool for cross-cutting categories
    all_pool = role_questions + GENERAL_CATEGORY_QUESTIONS

    # Tier 1: exact role + exact category + exact difficulty
    exact_both = [
        q for q in role_questions
        if q["category"].lower() == cat_lower and q["difficulty"].lower() == diff_lower
    ]
    # Tier 2: exact category (role first, then general)
    exact_cat = [
        q for q in all_pool
        if q["category"].lower() == cat_lower and q not in exact_both
    ]
    # Tier 3: exact role + exact difficulty
    role_diff = [
        q for q in role_questions
        if q["difficulty"].lower() == diff_lower and q not in exact_both and q not in exact_cat
    ]
    # Tier 4: remaining role questions
    role_rest = [
        q for q in role_questions
        if q not in exact_both and q not in exact_cat and q not in role_diff
    ]

    ordered = exact_both + exact_cat + role_diff + role_rest
    return ordered[:5] if ordered else GENERAL_CATEGORY_QUESTIONS[:3]

async def evaluate_answer(
    user_id: int,
    target_role: str,
    category: str,
    difficulty: str,
    question: str,
    student_answer: str,
    db: Session,
    session_id: Optional[int] = None,
    hint: str = "",
    model_answer: str = ""
) -> Dict[str, Any]:
    # Lookup matching reference hint/model_answer if not supplied
    if not hint or not model_answer:
        for q_list in list(PREDEFINED_INTERVIEW_QUESTIONS.values()) + [GENERAL_CATEGORY_QUESTIONS]:
            for item in q_list:
                if item["question"].strip().lower() == question.strip().lower():
                    hint = hint or item.get("hint", "")
                    model_answer = model_answer or item.get("model_answer", "")
                    break

    # 1. Create or verify session
    if session_id:
        existing_session = db.query(InterviewSession).filter(
            InterviewSession.id == session_id,
            InterviewSession.user_id == user_id
        ).first()
        if not existing_session:
            session_id = None

    if not session_id:
        session = InterviewSession(
            user_id=user_id,
            category=category,
            target_role=target_role,
            difficulty=difficulty
        )
        db.add(session)
        db.flush()
        session_id = session.id

    # 2. Evaluate via AI or concept-keyword rubric fallback
    result = await ai_service.evaluate_interview_answer(
        role=target_role,
        category=category,
        question=question,
        student_answer=student_answer,
        difficulty=difficulty,
        hint=hint,
        model_answer=model_answer
    )

    # 3. Store response
    response_record = InterviewResponse(
        session_id=session_id,
        question=question,
        student_answer=student_answer,
        feedback=result.get("feedback", ""),
        score=result.get("score", 70.0),
        strengths=result.get("strengths", ""),
        missing_concepts=result.get("missing_concepts", ""),
        improved_answer=result.get("improved_answer", "")
    )
    db.add(response_record)

    db.add(ActivityLog(
        user_id=user_id,
        activity_type="Interview",
        description=f"Completed interview practice on '{question[:45]}...' with score {result.get('score', 70)}/100."
    ))
    db.commit()

    result["session_id"] = session_id
    return result
