/**
 * PlacifyAI - Role-Based Skill Benchmarks & Plain-English Gap Analyzer
 * Maps target roles to clear, beginner-friendly skill expectations, subtopics, and live gap calculation.
 */

export type SkillRoleKey =
  | 'fullstack'
  | 'backend'
  | 'frontend'
  | 'mobile'
  | 'data-ai'
  | 'data-analyst'
  | 'cloud-devops'
  | 'cybersecurity'
  | 'qa-sdet'
  | 'product-analyst';

export type SkillPriority = 'must-have' | 'recommended' | 'bonus';
export type SkillStatus = 'covered' | 'needs-practice' | 'missing';

export interface RoleSkillBenchmark {
  id: string;
  skill: string;
  aliases: string[];
  category: string;
  priority: SkillPriority;
  targetLevel: number; // 0-100 company interview expectation
  askedInPercent: number; // % of job descriptions asking for it
  estimatedHours: number;
  whyItMatters: string;
  whatToLearn: string[];
  recommendedRoadmapNodeId: string;
}

export interface RoleBenchmarkProfile {
  key: SkillRoleKey;
  title: string;
  shortLabel: string;
  summary: string;
  skills: RoleSkillBenchmark[];
}

export interface EvaluatedSkillGap extends RoleSkillBenchmark {
  currentLevel: number;
  status: SkillStatus;
  gapPercent: number;
  hoursRemaining: number;
  matchedUserSkill?: string;
}

export interface ComputedSkillGapReport {
  role: RoleBenchmarkProfile;
  items: EvaluatedSkillGap[];
  coveredCount: number;
  practiceCount: number;
  missingCount: number;
  mustHaveMissingCount: number;
  readinessPercent: number;
  totalHoursRemaining: number;
}

export const ROLE_SKILL_BENCHMARKS: Record<SkillRoleKey, RoleBenchmarkProfile> = {
  fullstack: {
    key: 'fullstack',
    title: 'Fullstack Software Engineer',
    shortLabel: 'Fullstack SDE',
    summary: 'Builds complete web products from React/Next.js UIs to scalable APIs, databases, and cloud containers.',
    skills: [
      {
        id: 'fs-react-next',
        skill: 'React & Next.js',
        aliases: ['react', 'react.js', 'reactjs', 'next.js', 'nextjs'],
        category: 'Frontend UI',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 92,
        estimatedHours: 16,
        whyItMatters: 'Used by almost every product startup and MNC frontend team to build fast, component-driven web apps.',
        whatToLearn: ['Hooks & state management', 'Server vs Client Components', 'API data fetching & caching'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'fs-ts',
        skill: 'TypeScript',
        aliases: ['typescript', 'ts'],
        category: 'Programming Language',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 88,
        estimatedHours: 10,
        whyItMatters: 'Prevents runtime bugs in large team codebases and is standard in modern Node/React interviews.',
        whatToLearn: ['Interfaces & type narrowing', 'Generics', 'Strict API payload typing'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'fs-sql',
        skill: 'SQL & Relational Databases',
        aliases: ['sql', 'postgresql', 'postgres', 'mysql', 'dbms', 'prisma', 'supabase'],
        category: 'Database',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 90,
        estimatedHours: 14,
        whyItMatters: 'Every technical round tests joins, indexing, and schema design to make sure your apps store data cleanly.',
        whatToLearn: ['JOINs & GROUP BY queries', '3NF schema design', 'B-Tree indexes & query speed'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'fs-apis',
        skill: 'REST APIs & Auth',
        aliases: ['rest', 'rest api', 'rest apis', 'node.js', 'nodejs', 'express', 'fastapi', 'jwt'],
        category: 'Backend Services',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 89,
        estimatedHours: 12,
        whyItMatters: 'Connects your frontend to backend business logic securely using tokens, validation, and proper HTTP codes.',
        whatToLearn: ['JWT & session security', 'Input validation & error codes', 'Rate limiting'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'fs-docker',
        skill: 'Docker & Containerization',
        aliases: ['docker', 'containerization', 'containers'],
        category: 'Cloud & DevOps',
        priority: 'must-have',
        targetLevel: 75,
        askedInPercent: 78,
        estimatedHours: 12,
        whyItMatters: 'Ensures your code runs identically on your laptop, your teammates’ machines, and production cloud servers.',
        whatToLearn: ['Writing clean Dockerfiles', 'Docker Compose for DB + App', 'Environment variables & ports'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'fs-redis',
        skill: 'Redis Caching',
        aliases: ['redis', 'caching', 'cache'],
        category: 'Performance & Scale',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 68,
        estimatedHours: 10,
        whyItMatters: 'Cuts database load by 10x by storing frequent reads in ultra-fast memory — a favorite interview follow-up.',
        whatToLearn: ['Cache-aside pattern', 'TTL expiration strategies', 'Session & rate-limit counters'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'fs-sysdesign',
        skill: 'System Design Basics',
        aliases: ['system design', 'high-level system design', 'architecture', 'microservices'],
        category: 'Architecture',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 74,
        estimatedHours: 20,
        whyItMatters: 'Separates average coders from high-package hires (12+ LPA) in Round 3 technical architecture rounds.',
        whatToLearn: ['Load balancing & CDNs', 'Database scaling & sharding', 'Async queues vs sync APIs'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'fs-git-ci',
        skill: 'Git Workflows & CI/CD',
        aliases: ['git', 'github', 'github actions', 'ci/cd', 'cicd'],
        category: 'Engineering Habits',
        priority: 'bonus',
        targetLevel: 75,
        askedInPercent: 80,
        estimatedHours: 6,
        whyItMatters: 'Shows recruiters you can collaborate in pull requests and ship tested code automatically.',
        whatToLearn: ['Branching & PR reviews', 'Resolving merge conflicts', 'Automated lint/test pipelines'],
        recommendedRoadmapNodeId: 'node-1',
      },
    ],
  },

  backend: {
    key: 'backend',
    title: 'Backend Software Engineer (SDE)',
    shortLabel: 'Backend SDE',
    summary: 'Designs fast APIs, reliable databases, distributed queues, and high-concurrency server systems.',
    skills: [
      {
        id: 'be-dsa',
        skill: 'Data Structures & Algorithms',
        aliases: ['dsa', 'algorithms', 'data structures', 'competitive programming'],
        category: 'Problem Solving',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 96,
        estimatedHours: 28,
        whyItMatters: 'Mandatory gatekeeper in Round 2 coding tests across TCS Prime, Infosys SP, Amazon, and Google.',
        whatToLearn: ['Arrays, HashMaps & Sliding Window', 'Trees, Graphs & BFS/DFS', 'Dynamic Programming basics'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'be-lang',
        skill: 'Backend Runtime (Java / Node / Python)',
        aliases: ['java', 'spring boot', 'python', 'fastapi', 'node.js', 'nodejs', 'go', 'express'],
        category: 'Core Language',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 94,
        estimatedHours: 16,
        whyItMatters: 'Companies expect deep comfort with at least one server language, async I/O, and clean API structure.',
        whatToLearn: ['Async/await or threads', 'Dependency injection', 'Structured logging & error handling'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'be-sql',
        skill: 'SQL, Transactions & Indexing',
        aliases: ['sql', 'postgresql', 'postgres', 'mysql', 'acid', 'dbms'],
        category: 'Database',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 92,
        estimatedHours: 14,
        whyItMatters: 'Backend interviews heavily test ACID transactions, locks, and preventing slow full-table queries.',
        whatToLearn: ['B-Tree indexes & EXPLAIN', 'ACID & isolation levels', 'Preventing race conditions'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'be-redis',
        skill: 'Redis Caching & Distributed Locks',
        aliases: ['redis', 'caching', 'cache', 'pubsub'],
        category: 'Performance',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 79,
        estimatedHours: 12,
        whyItMatters: 'Critical for low-latency APIs, rate limiters, and preventing double-booking under heavy traffic.',
        whatToLearn: ['TTL & eviction policies', 'Preventing cache stampede', 'Atomic counters & locks'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'be-kafka',
        skill: 'Message Queues (Kafka / RabbitMQ)',
        aliases: ['kafka', 'apache kafka', 'rabbitmq', 'sqs', 'message queues'],
        category: 'Distributed Systems',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 66,
        estimatedHours: 16,
        whyItMatters: 'Lets backend services handle traffic spikes asynchronously without dropping orders or emails.',
        whatToLearn: ['Producers, topics & partitions', 'Idempotent consumers', 'Dead-letter queues'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'be-docker',
        skill: 'Docker & Cloud Deployment',
        aliases: ['docker', 'aws', 'kubernetes', 'k8s', 'linux'],
        category: 'Infrastructure',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 76,
        estimatedHours: 14,
        whyItMatters: 'Shows you can ship and monitor your API in production rather than only running it on localhost.',
        whatToLearn: ['Dockerizing services', 'Health checks & env secrets', 'Basic Linux & cloud logs'],
        recommendedRoadmapNodeId: 'node-6',
      },
      {
        id: 'be-sysdesign',
        skill: 'High-Level System Design',
        aliases: ['system design', 'high-level system design', 'scalability', 'microservices'],
        category: 'Architecture',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 82,
        estimatedHours: 22,
        whyItMatters: 'Tests whether you can scale a system from 100 users to 100,000 requests per second.',
        whatToLearn: ['Rate limiters & URL shorteners', 'Read replicas & sharding', 'Circuit breakers & retries'],
        recommendedRoadmapNodeId: 'node-5',
      },
    ],
  },

  frontend: {
    key: 'frontend',
    title: 'Frontend Software Engineer',
    shortLabel: 'Frontend UI',
    summary: 'Crafts responsive, accessible, high-performance user interfaces with React, TypeScript, and modern CSS.',
    skills: [
      {
        id: 'fe-js',
        skill: 'Modern JavaScript (ES6+ & DOM)',
        aliases: ['javascript', 'js', 'es6', 'dom'],
        category: 'Core Language',
        priority: 'must-have',
        targetLevel: 90,
        askedInPercent: 97,
        estimatedHours: 14,
        whyItMatters: 'Frontend interviews always test closures, promises, event loop order, and async state handling.',
        whatToLearn: ['Event loop & microtasks', 'Closures & scope', 'Promises & async/await'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'fe-react',
        skill: 'React & Next.js',
        aliases: ['react', 'react.js', 'reactjs', 'next.js', 'nextjs'],
        category: 'UI Framework',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 93,
        estimatedHours: 18,
        whyItMatters: 'The most widely hired frontend stack for building interactive dashboards and web apps.',
        whatToLearn: ['useEffect, useMemo & custom hooks', 'Component composition', 'App Router & SSR'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'fe-ts',
        skill: 'TypeScript',
        aliases: ['typescript', 'ts'],
        category: 'Type Safety',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 85,
        estimatedHours: 10,
        whyItMatters: 'Catches UI prop and API response mismatches before users ever see broken screens.',
        whatToLearn: ['Props & union types', 'Generic hooks', 'Typing fetch responses'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'fe-css',
        skill: 'Responsive CSS & Tailwind',
        aliases: ['css', 'tailwind', 'tailwindcss', 'html', 'sass'],
        category: 'Styling & Layout',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 90,
        estimatedHours: 10,
        whyItMatters: 'Machine coding rounds ask you to build pixel-clean layouts that adapt smoothly from mobile to desktop.',
        whatToLearn: ['Flexbox & CSS Grid', 'Responsive breakpoints', 'Accessible contrast & focus states'],
        recommendedRoadmapNodeId: 'node-1',
      },
      {
        id: 'fe-perf',
        skill: 'Web Performance & State',
        aliases: ['redux', 'zustand', 'performance', 'web vitals', 'optimization'],
        category: 'Optimization',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 70,
        estimatedHours: 10,
        whyItMatters: 'Helps you explain how to prevent unnecessary re-renders and speed up slow page loads.',
        whatToLearn: ['Debouncing & throttling', 'Code splitting & lazy loading', 'Core Web Vitals (LCP/CLS)'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'fe-test',
        skill: 'Frontend Testing & Git',
        aliases: ['jest', 'cypress', 'playwright', 'testing', 'git'],
        category: 'Quality',
        priority: 'bonus',
        targetLevel: 70,
        askedInPercent: 58,
        estimatedHours: 8,
        whyItMatters: 'Gives you an edge over other freshers by proving your UI components won’t break during releases.',
        whatToLearn: ['Component unit tests', 'Mocking API states', 'End-to-end form flows'],
        recommendedRoadmapNodeId: 'node-4',
      },
    ],
  },

  'data-ai': {
    key: 'data-ai',
    title: 'Data Science & AI Engineer',
    shortLabel: 'Data & AI',
    summary: 'Builds data pipelines, predictive ML models, and practical LLM/RAG applications using Python and SQL.',
    skills: [
      {
        id: 'ai-python',
        skill: 'Python & Data Libraries',
        aliases: ['python', 'pandas', 'numpy', 'scikit-learn'],
        category: 'Core Programming',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 95,
        estimatedHours: 18,
        whyItMatters: 'Python with NumPy and Pandas is the universal toolkit for cleaning datasets and training models.',
        whatToLearn: ['Vectorized NumPy operations', 'Pandas joins & aggregations', 'Clean data pipelines'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'ai-sql',
        skill: 'SQL & Analytical Queries',
        aliases: ['sql', 'postgresql', 'mysql', 'bigquery'],
        category: 'Data Retrieval',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 91,
        estimatedHours: 12,
        whyItMatters: 'Almost every Data/AI screening test includes SQL window functions and aggregation problems.',
        whatToLearn: ['Window functions (RANK, LAG)', 'CTEs & subqueries', 'Handling NULLs & duplicates'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'ai-ml',
        skill: 'Machine Learning & Evaluation',
        aliases: ['machine learning', 'ml', 'scikit-learn', 'xgboost', 'statistics'],
        category: 'Modeling',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 86,
        estimatedHours: 22,
        whyItMatters: 'Interviewers probe bias-variance tradeoff, precision vs recall, and preventing data leakage.',
        whatToLearn: ['Regression & tree models', 'Cross-validation & overfitting', 'ROC-AUC, F1 & confusion matrix'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'ai-llm',
        skill: 'LLMs, Embeddings & RAG',
        aliases: ['llm', 'rag', 'langchain', 'openai', 'gemini', 'generative ai', 'nlp'],
        category: 'Applied AI',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 74,
        estimatedHours: 16,
        whyItMatters: 'Modern AI engineering roles increasingly test chunking, vector search, and reducing hallucinations.',
        whatToLearn: ['Text chunking & embeddings', 'Vector similarity search', 'Prompt evaluation & guardrails'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'ai-api',
        skill: 'Model Deployment (FastAPI & Docker)',
        aliases: ['fastapi', 'docker', 'flask', 'mlops', 'deployment'],
        category: 'Production ML',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 65,
        estimatedHours: 12,
        whyItMatters: 'Turns notebook experiments into real APIs that apps and users can actually call.',
        whatToLearn: ['Serving inference with FastAPI', 'Packaging models in Docker', 'Latency & memory profiling'],
        recommendedRoadmapNodeId: 'node-6',
      },
    ],
  },

  'cloud-devops': {
    key: 'cloud-devops',
    title: 'Cloud & DevOps Engineer',
    shortLabel: 'Cloud & DevOps',
    summary: 'Automates cloud infrastructure, CI/CD pipelines, containers, monitoring, and zero-downtime deployments.',
    skills: [
      {
        id: 'cd-linux',
        skill: 'Linux, Shell & Networking',
        aliases: ['linux', 'bash', 'networking', 'tcp/ip', 'dns', 'ssh'],
        category: 'OS & Networks',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 94,
        estimatedHours: 16,
        whyItMatters: 'Cloud servers run on Linux; troubleshooting DNS, ports, processes, and permissions happens daily.',
        whatToLearn: ['Process, disk & port checks', 'Bash scripting basics', 'DNS, TLS, HTTP & firewalls'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'cd-docker',
        skill: 'Docker & Container Security',
        aliases: ['docker', 'containers', 'containerization'],
        category: 'Containers',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 92,
        estimatedHours: 14,
        whyItMatters: 'Standard unit of deployment across all modern cloud engineering teams.',
        whatToLearn: ['Multi-stage builds', 'Container networking & volumes', 'Minimal non-root images'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'cd-k8s',
        skill: 'Kubernetes Orchestration',
        aliases: ['kubernetes', 'k8s', 'helm'],
        category: 'Orchestration',
        priority: 'must-have',
        targetLevel: 75,
        askedInPercent: 80,
        estimatedHours: 24,
        whyItMatters: 'Manages auto-scaling, rolling updates, and self-healing across multi-node clusters.',
        whatToLearn: ['Pods, Deployments & Services', 'Readiness/liveness probes', 'ConfigMaps & Secrets'],
        recommendedRoadmapNodeId: 'node-6',
      },
      {
        id: 'cd-aws',
        skill: 'Cloud Platform (AWS / GCP / Azure)',
        aliases: ['aws', 'gcp', 'azure', 'cloud', 'ec2', 's3', 'iam'],
        category: 'Cloud Infrastructure',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 90,
        estimatedHours: 20,
        whyItMatters: 'Employers look for practical knowledge of IAM security, VPCs, compute, and managed databases.',
        whatToLearn: ['IAM least-privilege roles', 'VPC subnets & security groups', 'Compute, S3 & RDS basics'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'cd-cicd',
        skill: 'CI/CD & Infrastructure as Code',
        aliases: ['ci/cd', 'github actions', 'jenkins', 'terraform', 'iac'],
        category: 'Automation',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 82,
        estimatedHours: 15,
        whyItMatters: 'Replaces manual server clicks with repeatable automated pipelines and Terraform definitions.',
        whatToLearn: ['GitHub Actions workflows', 'Automated rollbacks', 'Terraform state & modules'],
        recommendedRoadmapNodeId: 'node-4',
      },
    ],
  },

  'data-analyst': {
    key: 'data-analyst',
    title: 'Data Analyst & BI',
    shortLabel: 'Data Analyst',
    summary: 'Turns raw business data into executive KPIs, SQL models, interactive dashboards, and A/B test insights.',
    skills: [
      {
        id: 'da-sql',
        skill: 'Advanced SQL & Data Modeling',
        aliases: ['sql', 'postgresql', 'mysql', 'cte', 'window functions'],
        category: 'Databases',
        priority: 'must-have',
        targetLevel: 90,
        askedInPercent: 97,
        estimatedHours: 16,
        whyItMatters: 'Window functions, CTEs, and funnel queries make up 70%+ of Data Analyst technical screens.',
        whatToLearn: ['RANK, ROW_NUMBER, LAG/LEAD', 'Multi-table cohort joins', 'Query optimization & indexes'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'da-bi',
        skill: 'Power BI / Tableau & DAX',
        aliases: ['power bi', 'tableau', 'dax', 'dashboards', 'data visualization'],
        category: 'BI & Visualization',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 88,
        estimatedHours: 14,
        whyItMatters: 'Stakeholders rely on self-serve dashboards with clean star-schema relationships and DAX measures.',
        whatToLearn: ['Star vs snowflake schema', 'Calculated measures & DAX', 'Storytelling executive KPIs'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'da-python',
        skill: 'Python & Pandas Wrangling',
        aliases: ['python', 'pandas', 'numpy', 'jupyter', 'etl'],
        category: 'Programming Language',
        priority: 'must-have',
        targetLevel: 75,
        askedInPercent: 82,
        estimatedHours: 14,
        whyItMatters: 'Automates cleaning of messy CSV/API exports that cannot be cleaned quickly inside spreadsheets.',
        whatToLearn: ['Groupby & pivot aggregations', 'Missing value & outlier handling', 'Automating ETL scripts'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'da-excel',
        skill: 'Spreadsheets & Pivot Modeling',
        aliases: ['excel', 'google sheets', 'xlookup', 'pivot'],
        category: 'Analytics Tools',
        priority: 'recommended',
        targetLevel: 80,
        askedInPercent: 80,
        estimatedHours: 8,
        whyItMatters: 'Fast ad-hoc financial modeling and business case rounds still happen in Excel/Sheets.',
        whatToLearn: ['XLOOKUP & INDEX/MATCH', 'Dynamic pivot slicing', 'Cohort & sensitivity tables'],
        recommendedRoadmapNodeId: 'node-1',
      },
      {
        id: 'da-stats',
        skill: 'Experimentation & A/B Testing',
        aliases: ['a/b testing', 'statistics', 'hypothesis testing', 'kpi reporting'],
        category: 'Statistics',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 72,
        estimatedHours: 10,
        whyItMatters: 'Product analytics rounds test whether you know p-values, sample size, and metric tradeoffs.',
        whatToLearn: ['Null/alternate hypotheses', 'P-value & statistical power', 'Guardrail vs primary metrics'],
        recommendedRoadmapNodeId: 'node-5',
      },
    ],
  },

  mobile: {
    key: 'mobile',
    title: 'Mobile App Developer (Android / Flutter)',
    shortLabel: 'Mobile Dev',
    summary: 'Ships responsive Android, iOS, and cross-platform apps with smooth offline caching, animations, and state.',
    skills: [
      {
        id: 'mb-core',
        skill: 'Flutter / React Native / Kotlin',
        aliases: ['flutter', 'dart', 'kotlin', 'android', 'react native', 'swift'],
        category: 'Mobile Framework',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 94,
        estimatedHours: 20,
        whyItMatters: 'Core framework fluency determines how cleanly you structure screens, lifecycles, and native bridges.',
        whatToLearn: ['Lifecycle & widget/activity trees', 'Navigation stacks & deep links', 'Platform channels & permissions'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'mb-state',
        skill: 'Mobile State & Offline Storage',
        aliases: ['riverpod', 'bloc', 'redux', 'sqlite', 'room', 'hive'],
        category: 'Architecture',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 86,
        estimatedHours: 14,
        whyItMatters: 'Production apps must survive poor connectivity with optimistic UI updates and local caching.',
        whatToLearn: ['Unidirectional state management', 'SQLite / Room local persistence', 'Background sync queues'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'mb-api',
        skill: 'REST APIs, Auth & Push Notifications',
        aliases: ['rest apis', 'graphql', 'firebase', 'oauth', 'jwt'],
        category: 'Networking',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 88,
        estimatedHours: 10,
        whyItMatters: 'Token refresh, pagination, and FCM notifications are staples of take-home mobile assignments.',
        whatToLearn: ['Interceptors & token refresh', 'Infinite scroll pagination', 'Firebase Auth & push payloads'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'mb-perf',
        skill: 'UI Performance & 60fps Profiling',
        aliases: ['performance', 'animations', 'ui', 'git'],
        category: 'Optimization',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 74,
        estimatedHours: 10,
        whyItMatters: 'Recruiters check list virtualization, image caching, and frame-drop debugging.',
        whatToLearn: ['ListView virtualization', 'Image caching & memory leaks', 'DevTools frame profiler'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'mb-release',
        skill: 'Testing & Play Store / App Release',
        aliases: ['ci/cd', 'unit testing', 'jest', 'fastlane', 'docker'],
        category: 'Quality & Release',
        priority: 'recommended',
        targetLevel: 65,
        askedInPercent: 68,
        estimatedHours: 8,
        whyItMatters: 'Shipping signed builds with crash telemetry shows end-to-end ownership beyond emulator demos.',
        whatToLearn: ['Widget & integration tests', 'Signed APK/AAB builds', 'Crashlytics telemetry'],
        recommendedRoadmapNodeId: 'node-6',
      },
    ],
  },

  cybersecurity: {
    key: 'cybersecurity',
    title: 'Cybersecurity Analyst / Engineer',
    shortLabel: 'Cybersecurity',
    summary: 'Secures web applications, cloud IAM, networks, and APIs against OWASP vulnerabilities and active threats.',
    skills: [
      {
        id: 'sec-owasp',
        skill: 'OWASP Top 10 & AppSec',
        aliases: ['owasp', 'cybersecurity', 'appsec', 'xss', 'sql injection', 'burp suite'],
        category: 'Application Security',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 95,
        estimatedHours: 18,
        whyItMatters: 'Entry-level security interviews test SQLi, XSS, CSRF, SSRF, IDOR, and secure code remediation.',
        whatToLearn: ['Exploiting & patching IDOR/XSS/SQLi', 'CSRF tokens & CORS hardening', 'Secure auth & session storage'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'sec-net',
        skill: 'Networking, TCP/IP & Linux Hardening',
        aliases: ['linux', 'networking', 'tcp/ip', 'wireshark', 'nmap', 'bash'],
        category: 'Infrastructure',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 92,
        estimatedHours: 16,
        whyItMatters: 'Packet inspection, firewall rules, and Linux privilege auditing are fundamental to Blue/Red Team roles.',
        whatToLearn: ['TCP/TLS handshake & DNS inspection', 'Nmap & Wireshark traffic analysis', 'Linux permissions & audit logs'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'sec-iam',
        skill: 'Cloud Security, IAM & Cryptography',
        aliases: ['aws', 'iam', 'jwt', 'oauth', 'tls', 'kms'],
        category: 'Cloud Security',
        priority: 'must-have',
        targetLevel: 75,
        askedInPercent: 84,
        estimatedHours: 14,
        whyItMatters: 'Misconfigured S3 buckets and overly permissive IAM roles cause most real cloud breaches.',
        whatToLearn: ['Least-privilege IAM policies', 'Symmetric vs asymmetric encryption', 'Key rotation & secret scanning'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'sec-soc',
        skill: 'SIEM Log Analysis & Incident Response',
        aliases: ['siem', 'splunk', 'soc', 'incident response', 'monitoring'],
        category: 'Defense Operations',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 78,
        estimatedHours: 12,
        whyItMatters: 'SOC and analyst rounds walk through triage alerts, IOCs, and containment playbooks.',
        whatToLearn: ['Writing SIEM detection rules', 'Correlating auth & firewall logs', 'Incident containment timelines'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'sec-script',
        skill: 'Python & Security Automation',
        aliases: ['python', 'bash', 'git', 'ci/cd', 'docker'],
        category: 'Automation',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 75,
        estimatedHours: 10,
        whyItMatters: 'Automating SAST/DAST checks in CI pipelines sets security engineers apart from manual testers.',
        whatToLearn: ['Scripting HTTP fuzzers in Python', 'Integrating SAST in GitHub Actions', 'Container image vulnerability scans'],
        recommendedRoadmapNodeId: 'node-6',
      },
    ],
  },

  'qa-sdet': {
    key: 'qa-sdet',
    title: 'QA Automation / SDET Engineer',
    shortLabel: 'QA / SDET',
    summary: 'Builds end-to-end UI/API test frameworks, CI quality gates, and performance regression suites.',
    skills: [
      {
        id: 'qa-web',
        skill: 'Playwright / Selenium / Cypress',
        aliases: ['playwright', 'selenium', 'cypress', 'automation testing', 'e2e testing'],
        category: 'UI Automation',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 95,
        estimatedHours: 16,
        whyItMatters: 'SDET roles expect reliable Page Object Model suites that run deterministically without flakiness.',
        whatToLearn: ['Page Object Model architecture', 'Network interception & auto-waits', 'Cross-browser parallel suites'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'qa-api',
        skill: 'API & Contract Testing (REST/Postman)',
        aliases: ['rest apis', 'postman', 'rest assured', 'api testing', 'sql'],
        category: 'API Verification',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 90,
        estimatedHours: 12,
        whyItMatters: 'API assertions verify schema, auth, and DB state 10x faster than UI browser tests.',
        whatToLearn: ['Schema & status assertions', 'Chained auth & teardown fixtures', 'SQL verification queries'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'qa-lang',
        skill: 'Programming & DSA (Java / Python / TS)',
        aliases: ['java', 'python', 'typescript', 'javascript', 'dsa'],
        category: 'Core Coding',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 88,
        estimatedHours: 16,
        whyItMatters: 'Top SDET interviews include string/array DSA coding alongside test framework architecture.',
        whatToLearn: ['OOP design patterns for test suites', 'Strings, maps & edge-case testing', 'Async fixtures & mocks'],
        recommendedRoadmapNodeId: 'node-1',
      },
      {
        id: 'qa-cicd',
        skill: 'CI/CD Quality Gates & Docker',
        aliases: ['ci/cd', 'github actions', 'jenkins', 'docker', 'git'],
        category: 'DevOps Integration',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 80,
        estimatedHours: 10,
        whyItMatters: 'Running regression suites on every PR with artifact reports shows real engineering impact.',
        whatToLearn: ['Headless test runs in Docker', 'GitHub Actions test matrices', 'HTML traces & screenshot artifacts'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'qa-perf',
        skill: 'Load Testing & Edge-Case Strategy',
        aliases: ['k6', 'jmeter', 'jest', 'unit testing', 'performance testing'],
        category: 'Reliability',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 72,
        estimatedHours: 10,
        whyItMatters: 'Knowing test pyramids, boundary-value analysis, and p95 load testing rounds out SDET loops.',
        whatToLearn: ['Boundary & equivalence partitioning', 'k6 / JMeter load scripts', 'Flaky test root-cause triage'],
        recommendedRoadmapNodeId: 'node-6',
      },
    ],
  },

  'product-analyst': {
    key: 'product-analyst',
    title: 'Product Analyst / Associate PM',
    shortLabel: 'Product / APM',
    summary: 'Drives product discovery, funnel metrics, PRDs, A/B experiments, and cross-functional engineering execution.',
    skills: [
      {
        id: 'pa-metrics',
        skill: 'SQL Funnels & Retention Analytics',
        aliases: ['sql', 'product analytics', 'mixpanel', 'amplitude', 'ga4'],
        category: 'Product Data',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 92,
        estimatedHours: 14,
        whyItMatters: 'APM & Product Analyst screens require diagnosing conversion drops with concrete SQL cohort metrics.',
        whatToLearn: ['Retention & churn cohort SQL', 'North Star vs guardrail metrics', 'Event taxonomy & funnel tracking'],
        recommendedRoadmapNodeId: 'node-2',
      },
      {
        id: 'pa-prd',
        skill: 'PRDs, Wireframing & User Stories',
        aliases: ['prd', 'figma', 'wireframing', 'product management', 'jira'],
        category: 'Product Craft',
        priority: 'must-have',
        targetLevel: 85,
        askedInPercent: 90,
        estimatedHours: 14,
        whyItMatters: 'Clear acceptance criteria and low-fidelity flows reduce engineering ambiguity before sprints begin.',
        whatToLearn: ['Writing structured PRDs', 'User flows in Figma', 'RICE / MoSCoW prioritization'],
        recommendedRoadmapNodeId: 'node-3',
      },
      {
        id: 'pa-exp',
        skill: 'A/B Testing & Experiment Design',
        aliases: ['a/b testing', 'statistics', 'excel', 'power bi', 'tableau'],
        category: 'Experimentation',
        priority: 'must-have',
        targetLevel: 80,
        askedInPercent: 84,
        estimatedHours: 10,
        whyItMatters: 'Product case interviews hinge on scoping control vs variant cohorts without novelty bias.',
        whatToLearn: ['Sizing MDE & experiment duration', 'Counter-metrics & cannibalization', 'Post-launch readout decks'],
        recommendedRoadmapNodeId: 'node-4',
      },
      {
        id: 'pa-tech',
        skill: 'API Literacy & System Trade-offs',
        aliases: ['rest apis', 'system design', 'python', 'git'],
        category: 'Technical Fluency',
        priority: 'recommended',
        targetLevel: 70,
        askedInPercent: 76,
        estimatedHours: 10,
        whyItMatters: 'Strong APMs understand webhooks, latency budgets, and build-vs-buy trade-offs with engineers.',
        whatToLearn: ['REST API contracts & webhooks', 'Latency vs cost trade-offs', 'Tech debt vs velocity triage'],
        recommendedRoadmapNodeId: 'node-5',
      },
      {
        id: 'pa-gtm',
        skill: 'Root-Cause Analysis & GTM Strategy',
        aliases: ['root cause analysis', 'rca', 'user research', 'gtm'],
        category: 'Case Interviews',
        priority: 'recommended',
        targetLevel: 75,
        askedInPercent: 85,
        estimatedHours: 12,
        whyItMatters: 'Every APM loop includes product sense, metric decline RCA, and launch GTM case rounds.',
        whatToLearn: ['5-Whys metric drop RCA', 'JTBD user interviews', 'Launch readiness & rollout rings'],
        recommendedRoadmapNodeId: 'node-6',
      },
    ],
  },
};

export const QUICK_ADD_SKILL_CHIPS: string[] = [
  'React',
  'TypeScript',
  'JavaScript',
  'SQL',
  'Node.js',
  'Python',
  'Java',
  'DSA',
  'Docker',
  'Redis',
  'System Design',
  'AWS',
  'Git',
  'Tailwind CSS',
  'Machine Learning',
  'Kubernetes',
  'Power BI',
  'Flutter',
  'Playwright',
  'OWASP',
];

export function resolveRoleKeyFromTitle(roleTitle?: string): SkillRoleKey {
  const lower = (roleTitle || '').toLowerCase();
  if (/\b(cyber|cybersecurity|security|soc)\b/.test(lower)) return 'cybersecurity';
  if (/\b(mobile|android|flutter|ios|react native)\b/.test(lower)) return 'mobile';
  if (/\b(qa|sdet|test automation)\b/.test(lower)) return 'qa-sdet';
  if (/\b(product analyst|associate pm|product manager|business analyst)\b/.test(lower)) return 'product-analyst';
  if (/\b(data analyst|power bi|business intelligence)\b/.test(lower)) return 'data-analyst';
  if (lower.includes('backend')) return 'backend';
  if (lower.includes('frontend') || /\bui\b/.test(lower)) return 'frontend';
  if (/\b(data|ai|ml)\b/.test(lower) || lower.includes('machine learning') || lower.includes('data scientist')) return 'data-ai';
  if (/\b(cloud|devops|sre)\b/.test(lower)) return 'cloud-devops';
  if (/\bsde\b/.test(lower) && !lower.includes('fullstack')) return 'backend';
  return 'fullstack';
}

/**
 * Computes a plain-English, dynamic Skill Gap Report comparing user's current skills + self-ratings
 * against real requirements for the chosen job role.
 */
export function computeSkillGapReport(
  roleKey: SkillRoleKey,
  verifiedSkills: string[],
  customLevels: Record<string, number> = {}
): ComputedSkillGapReport {
  const role = ROLE_SKILL_BENCHMARKS[roleKey] || ROLE_SKILL_BENCHMARKS.fullstack;
  const normalizedUserSkills = verifiedSkills.map((s) => s.toLowerCase().trim());

  const items: EvaluatedSkillGap[] = role.skills.map((benchmark) => {
    const matchedUserSkill = verifiedSkills.find((userSkill) => {
      const uLower = userSkill.toLowerCase().trim();
      if (uLower === benchmark.skill.toLowerCase()) return true;
      return benchmark.aliases.some(
        (alias) => uLower === alias || uLower.includes(alias) || alias.includes(uLower)
      );
    });

    const hasOverride = typeof customLevels[benchmark.id] === 'number';
    let currentLevel = 0;

    if (hasOverride) {
      currentLevel = customLevels[benchmark.id];
    } else if (matchedUserSkill) {
      // Verified on resume or profile: treat as strong interview-ready level
      currentLevel = Math.max(benchmark.targetLevel, 85);
    } else {
      // Check if user has a partial foundational overlap (e.g., JavaScript -> TypeScript)
      const hasPartialBase =
        benchmark.id.includes('ts') && normalizedUserSkills.some((s) => s.includes('javascript') || s === 'js');
      currentLevel = hasPartialBase ? 45 : 0;
    }

    let status: SkillStatus = 'missing';
    if (currentLevel >= benchmark.targetLevel) {
      status = 'covered';
    } else if (currentLevel > 0) {
      status = 'needs-practice';
    } else {
      status = 'missing';
    }

    const gapPercent = Math.max(0, benchmark.targetLevel - currentLevel);
    const hoursRemaining =
      status === 'covered'
        ? 0
        : Math.max(2, Math.round((gapPercent / benchmark.targetLevel) * benchmark.estimatedHours));

    return {
      ...benchmark,
      currentLevel,
      status,
      gapPercent,
      hoursRemaining,
      matchedUserSkill,
    };
  });

  // Sort: Must-have missing first -> Recommended missing -> Needs practice -> Covered
  const rankOrder = (item: EvaluatedSkillGap) => {
    const statusWeight = item.status === 'missing' ? 0 : item.status === 'needs-practice' ? 10 : 20;
    const priorityWeight = item.priority === 'must-have' ? 0 : item.priority === 'recommended' ? 1 : 2;
    return statusWeight + priorityWeight;
  };
  items.sort((a, b) => rankOrder(a) - rankOrder(b));

  const coveredCount = items.filter((i) => i.status === 'covered').length;
  const practiceCount = items.filter((i) => i.status === 'needs-practice').length;
  const missingCount = items.filter((i) => i.status === 'missing').length;
  const mustHaveMissingCount = items.filter(
    (i) => i.status !== 'covered' && i.priority === 'must-have'
  ).length;

  const totalTarget = items.reduce((sum, i) => sum + i.targetLevel, 0);
  const totalAchieved = items.reduce((sum, i) => sum + Math.min(i.currentLevel, i.targetLevel), 0);
  const readinessPercent = totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0;
  const totalHoursRemaining = items.reduce((sum, i) => sum + i.hoursRemaining, 0);

  return {
    role,
    items,
    coveredCount,
    practiceCount,
    missingCount,
    mustHaveMissingCount,
    readinessPercent,
    totalHoursRemaining,
  };
}
