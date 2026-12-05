/**
 * Placify - Real Live Job Feed Aggregator & Role Alignment Engine
 * Fetches genuine, currently-open job postings from verified public job APIs
 * (Himalayas, Remotive, Arbeitnow) and builds deep-linked live searches for
 * LinkedIn, Naukri, Indeed India, Wellfound, and Internshala.
 * Zero dummy or fabricated job listings.
 */

export type JobPlatformSource = 'Himalayas' | 'Remotive' | 'Arbeitnow';

export interface RealJobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  workplaceType: 'Remote' | 'Hybrid' | 'On-site';
  salary: string;
  postedDate: string;
  publishedTimestamp: number;
  source: JobPlatformSource;
  applyUrl: string;
  tags: string[];
  requiredSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  matchScore: number;
  description: string;
}

export interface PlatformSearchPortal {
  id: string;
  name: string;
  tagline: string;
  url: string;
  badge: string;
  accentColor: string;
}

// Comprehensive technical skill lexicon for extracting real required skills from job descriptions
const TECH_SKILL_PATTERNS: { label: string; pattern: RegExp }[] = [
  { label: 'React', pattern: /\breact(?:\.js|js)?\b/i },
  { label: 'Next.js', pattern: /\bnext(?:\.js|js)?\b/i },
  { label: 'TypeScript', pattern: /\btypescript\b/i },
  { label: 'JavaScript', pattern: /\bjavascript\b/i },
  { label: 'Node.js', pattern: /\bnode(?:\.js|js)?\b/i },
  { label: 'Python', pattern: /\bpython\b/i },
  { label: 'Java', pattern: /\bjava\b(?!script)/i },
  { label: 'Go', pattern: /\bgolang\b|\bgo\s+(?:programming|services|backend)\b/i },
  { label: 'C++', pattern: /\bc\+\+\b/i },
  { label: 'C# / .NET', pattern: /\bc#|\.net\b/i },
  { label: 'SQL', pattern: /\bsql\b/i },
  { label: 'PostgreSQL', pattern: /\bpostgres(?:ql)?\b/i },
  { label: 'MySQL', pattern: /\bmysql\b/i },
  { label: 'MongoDB', pattern: /\bmongodb\b/i },
  { label: 'Redis', pattern: /\bredis\b/i },
  { label: 'Docker', pattern: /\bdocker\b/i },
  { label: 'Kubernetes', pattern: /\bkubernetes\b|\bk8s\b/i },
  { label: 'AWS', pattern: /\baws\b|\bamazon web services\b/i },
  { label: 'GCP / Azure', pattern: /\bgcp\b|\bgoogle cloud\b|\bazure\b/i },
  { label: 'REST APIs', pattern: /\brest(?:ful)?\s*apis?\b/i },
  { label: 'GraphQL', pattern: /\bgraphql\b/i },
  { label: 'Tailwind CSS', pattern: /\btailwind\b/i },
  { label: 'HTML / CSS', pattern: /\bhtml5?\b|\bcss3?\b/i },
  { label: 'Kafka', pattern: /\bkafka\b/i },
  { label: 'CI/CD', pattern: /\bci\/cd\b|\bgithub actions\b|\bjenkins\b/i },
  { label: 'Git', pattern: /\bgit\b/i },
  { label: 'Linux', pattern: /\blinux\b/i },
  { label: 'Machine Learning', pattern: /\bmachine learning\b|\bml\b/i },
  { label: 'PyTorch', pattern: /\bpytorch\b/i },
  { label: 'TensorFlow', pattern: /\btensorflow\b/i },
  { label: 'Pandas / NumPy', pattern: /\bpandas\b|\bnumpy\b/i },
  { label: 'LLM / Generative AI', pattern: /\bllm\b|\bgenerative ai\b|\brag\b|\blangchain\b/i },
  { label: 'Power BI', pattern: /\bpower\s*bi\b/i },
  { label: 'Tableau', pattern: /\btableau\b/i },
  { label: 'Excel', pattern: /\bexcel\b/i },
  { label: 'System Design', pattern: /\bsystem design\b|\bdistributed systems\b|\bmicroservices\b/i },
  { label: 'Spring Boot', pattern: /\bspring\s*boot\b/i },
  { label: 'FastAPI / Django', pattern: /\bfastapi\b|\bdjango\b|\bflask\b/i },
  { label: 'Flutter / Dart', pattern: /\bflutter\b|\bdart\b/i },
  { label: 'Kotlin / Android', pattern: /\bkotlin\b|\bandroid\b/i },
  { label: 'React Native', pattern: /\breact native\b/i },
  { label: 'Playwright / Selenium', pattern: /\bplaywright\b|\bselenium\b|\bcypress\b/i },
  { label: 'OWASP / AppSec', pattern: /\bowasp\b|\bcybersecurity\b|\bappsec\b|\bsiem\b|\bpenetration testing\b/i },
  { label: 'Figma / Product Analytics', pattern: /\bfigma\b|\bmixpanel\b|\bamplitude\b|\bproduct analytics\b/i },
];

// Exclude clearly irrelevant non-engineering/non-data jobs when searching tech roles
const NON_TECH_EXCLUSIONS =
  /\b(copywriter|content writer|sales development|account executive|customer support|recruiter|human resources|bookkeeping|nursing|therapist|teacher|graphic designer|video editor|truck driver)\b/i;

interface RoleMatchProfile {
  searchQuery: string;
  includeKeywords: RegExp;
  fallbackCoreSkills: string[];
}

export function getRoleMatchProfile(targetRole: string): RoleMatchProfile {
  const lower = (targetRole || '').toLowerCase();

  if (lower.includes('frontend') || /\bui\b/.test(lower)) {
    return {
      searchQuery: 'frontend developer react',
      includeKeywords: /\b(frontend|front-end|front end|react|next\.js|ui engineer|web developer|typescript|vue|angular)\b/i,
      fallbackCoreSkills: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML / CSS'],
    };
  }

  if (lower.includes('backend')) {
    return {
      searchQuery: 'backend software engineer',
      includeKeywords: /\b(backend|back-end|back end|api|distributed|node\.js|python|java|golang|go |microservices|platform engineer|server)\b/i,
      fallbackCoreSkills: ['Python', 'Java', 'Node.js', 'SQL', 'Docker', 'REST APIs'],
    };
  }

  if (lower.includes('data analyst') || lower.includes('power bi') || lower.includes('business intelligence')) {
    return {
      searchQuery: 'data analyst',
      includeKeywords: /\b(data analyst|business intelligence|analytics|bi analyst|sql|power bi|tableau|reporting analyst)\b/i,
      fallbackCoreSkills: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel'],
    };
  }

  if (lower.includes('data scientist') || lower.includes('data engineer') || lower.includes('ai') || lower.includes('ml') || lower.includes('machine learning')) {
    return {
      searchQuery: lower.includes('data engineer') ? 'data engineer machine learning' : 'machine learning data scientist',
      includeKeywords: /\b(data scientist|data engineer|data pipeline|etl|spark|machine learning|ai engineer|ml engineer|deep learning|llm|nlp|artificial intelligence|mlops)\b/i,
      fallbackCoreSkills: ['Python', 'SQL', 'Machine Learning', 'PyTorch', 'LLM / Generative AI'],
    };
  }

  if (/\b(cyber|cybersecurity|security|soc)\b/.test(lower)) {
    return {
      searchQuery: 'cybersecurity security engineer',
      includeKeywords: /\b(security|cybersecurity|appsec|infosec|soc analyst|penetration|owasp|vulnerability|siem|iam)\b/i,
      fallbackCoreSkills: ['OWASP / AppSec', 'Linux', 'Python', 'AWS', 'CI/CD'],
    };
  }

  if (/\b(mobile|android|flutter|ios|react native)\b/.test(lower)) {
    return {
      searchQuery: 'mobile app developer',
      includeKeywords: /\b(mobile|android|ios|flutter|dart|kotlin|swift|react native)\b/i,
      fallbackCoreSkills: ['Flutter / Dart', 'Kotlin / Android', 'React Native', 'REST APIs', 'Git'],
    };
  }

  if (/\b(qa|sdet|test automation)\b/.test(lower)) {
    return {
      searchQuery: 'qa automation sdet',
      includeKeywords: /\b(qa|sdet|quality assurance|test automation|selenium|playwright|cypress|testing)\b/i,
      fallbackCoreSkills: ['Playwright / Selenium', 'Java', 'Python', 'REST APIs', 'CI/CD'],
    };
  }

  if (lower.includes('product analyst') || lower.includes('associate pm') || lower.includes('product manager') || lower.includes('business analyst')) {
    return {
      searchQuery: 'product analyst manager',
      includeKeywords: /\b(product analyst|associate product|product manager|business analyst|analytics|a\/b testing|roadmap|sql|prd)\b/i,
      fallbackCoreSkills: ['SQL', 'Figma / Product Analytics', 'Power BI', 'Excel', 'REST APIs'],
    };
  }

  if (lower.includes('cloud') || lower.includes('devops') || lower.includes('sre')) {
    return {
      searchQuery: 'devops cloud engineer',
      includeKeywords: /\b(devops|cloud engineer|sre|site reliability|kubernetes|terraform|aws|infrastructure|platform engineer)\b/i,
      fallbackCoreSkills: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD'],
    };
  }

  if (lower.includes('fullstack') || lower.includes('full stack') || lower.includes('full-stack')) {
    return {
      searchQuery: 'fullstack software engineer',
      includeKeywords: /\b(fullstack|full-stack|full stack|software engineer|software developer|web developer|react|node\.js|next\.js|typescript)\b/i,
      fallbackCoreSkills: ['React', 'TypeScript', 'Node.js', 'SQL', 'Docker'],
    };
  }

  // Custom role typed by user
  const sanitizedTerms = targetRole
    .toLowerCase()
    .split(/[\s,/()-]+/)
    .filter((w) => w.length > 2 && !['and', 'the', 'for', 'engineer', 'developer'].includes(w));

  const dynamicRegex =
    sanitizedTerms.length > 0
      ? new RegExp(`\\b(${sanitizedTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}|software|engineer|developer)\\b`, 'i')
      : /\b(software|developer|engineer|data|cloud)\b/i;

  return {
    searchQuery: targetRole || 'software engineer',
    includeKeywords: dynamicRegex,
    fallbackCoreSkills: ['JavaScript', 'Python', 'SQL', 'Git', 'REST APIs'],
  };
}

export function stripHtml(html: string): string {
  return (html || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/?(p|div|li|br|h[1-6])[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

export function extractSkillsFromJobText(
  title: string,
  description: string,
  tags: string[] = [],
  fallbackSkills: string[] = []
): string[] {
  const combined = `${title}\n${tags.join(' ')}\n${description}`;
  const found: string[] = [];

  for (const item of TECH_SKILL_PATTERNS) {
    if (item.pattern.test(combined)) {
      found.push(item.label);
    }
  }

  if (found.length === 0 && fallbackSkills.length > 0) {
    return fallbackSkills.slice(0, 5);
  }

  return found.slice(0, 10);
}

export function scoreJobMatch(
  requiredSkills: string[],
  verifiedSkills: string[],
  atsScore: number = 70
): { matchedSkills: string[]; missingSkills: string[]; matchScore: number } {
  const userLower = verifiedSkills.map((s) => s.toLowerCase().trim());

  const matchedSkills = requiredSkills.filter((req) => {
    const reqLower = req.toLowerCase();
    return userLower.some(
      (us) => us === reqLower || us.includes(reqLower) || reqLower.includes(us)
    );
  });

  const missingSkills = requiredSkills.filter((req) => !matchedSkills.includes(req));

  const ratio = requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0;
  const atsContribution = (Math.min(100, Math.max(30, atsScore || 65)) / 100) * 18;
  const matchScore =
    verifiedSkills.length === 0
      ? Math.round(atsContribution)
      : Math.min(98, Math.max(12, Math.round(ratio * 82 + atsContribution)));

  return { matchedSkills, missingSkills, matchScore };
}

function formatRelativeDate(input: string | number | undefined): { label: string; ts: number } {
  if (!input) return { label: 'Recently posted', ts: Date.now() };

  let ts = Date.now();
  if (typeof input === 'number') {
    ts = input < 1e12 ? input * 1000 : input;
  } else {
    const parsed = Date.parse(input);
    if (!Number.isNaN(parsed)) ts = parsed;
  }

  const diffDays = Math.floor((Date.now() - ts) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return { label: 'Today', ts };
  if (diffDays === 1) return { label: '1d ago', ts };
  if (diffDays < 30) return { label: `${diffDays}d ago`, ts };

  return {
    label: new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    ts,
  };
}

function normalizeWorkplaceType(text: string, isRemote?: boolean): 'Remote' | 'Hybrid' | 'On-site' {
  const lower = text.toLowerCase();
  if (isRemote || lower.includes('remote') || lower.includes('worldwide')) return 'Remote';
  if (lower.includes('hybrid')) return 'Hybrid';
  return 'On-site';
}

/**
 * Generates direct pre-filled live search portals across LinkedIn, Naukri, Indeed India,
 * Wellfound, and Internshala tailored to the candidate's exact role and location.
 */
export function buildPlatformSearchPortals(
  targetRole: string,
  location: string = 'India',
  topSkills: string[] = []
): PlatformSearchPortal[] {
  const cleanRole = (targetRole || 'Software Engineer').trim();
  const cleanLoc = (location || 'India').trim();
  const roleWithTopSkill =
    topSkills.length > 0 ? `${cleanRole} ${topSkills[0]}` : cleanRole;

  const naukriSlug = cleanRole
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const naukriLocSlug = cleanLoc
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const linkedInLoc = cleanLoc.toLowerCase() === 'remote' ? 'Worldwide' : cleanLoc;

  return [
    {
      id: 'linkedin',
      name: 'LinkedIn Jobs',
      tagline: `Live ${cleanRole} postings (${linkedInLoc})`,
      url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(cleanRole)}&location=${encodeURIComponent(linkedInLoc)}&f_TPR=r604800&sortBy=DD`,
      badge: 'Last 7 Days',
      accentColor: '#0A66C2',
    },
    {
      id: 'naukri',
      name: 'Naukri.com',
      tagline: `India corporate & fresher listings`,
      url:
        naukriLocSlug && naukriLocSlug !== 'worldwide' && naukriLocSlug !== 'remote'
          ? `https://www.naukri.com/${naukriSlug}-jobs-in-${naukriLocSlug}?k=${encodeURIComponent(roleWithTopSkill)}&l=${encodeURIComponent(cleanLoc)}`
          : `https://www.naukri.com/${naukriSlug}-jobs?k=${encodeURIComponent(roleWithTopSkill)}`,
      badge: 'India #1',
      accentColor: '#275DF5',
    },
    {
      id: 'indeed',
      name: 'Indeed India',
      tagline: `Direct employer & campus openings`,
      url: `https://in.indeed.com/jobs?q=${encodeURIComponent(cleanRole)}&l=${encodeURIComponent(cleanLoc)}&fromage=7`,
      badge: 'Fresh Postings',
      accentColor: '#003A9B',
    },
    {
      id: 'wellfound',
      name: 'Wellfound',
      tagline: `Product startups & salary-transparent roles`,
      url: `https://wellfound.com/jobs`,
      badge: 'Startups',
      accentColor: '#11221E',
    },
    {
      id: 'internshala',
      name: 'Internshala',
      tagline: `Fresher jobs & internships in India`,
      url: `https://internshala.com/jobs/keywords-${encodeURIComponent(cleanRole.toLowerCase().replace(/\s+/g, '-'))}`,
      badge: 'Fresher Friendly',
      accentColor: '#008BDC',
    },
  ];
}

/**
 * Fetches live real job postings from Himalayas, Remotive, and Arbeitnow,
 * strictly filtered to the candidate's target role & location.
 */
export async function fetchRealMatchingJobs(options: {
  targetRole: string;
  locationFilter?: string;
  verifiedSkills?: string[];
  atsScore?: number;
}): Promise<{
  jobs: RealJobPosting[];
  sourcesQueried: JobPlatformSource[];
  sourcesSucceeded: JobPlatformSource[];
}> {
  const {
    targetRole,
    locationFilter = '',
    verifiedSkills = [],
    atsScore = 70,
  } = options;

  const roleProfile = getRoleMatchProfile(targetRole);
  const sourcesQueried: JobPlatformSource[] = ['Himalayas', 'Remotive', 'Arbeitnow'];
  const sourcesSucceeded: JobPlatformSource[] = [];

  const himalayasUrl = `https://himalayas.app/jobs/api/search?q=${encodeURIComponent(roleProfile.searchQuery)}`;
  const remotiveUrl = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(roleProfile.searchQuery.split(' ')[0])}&limit=30`;
  const arbeitnowUrl = `https://www.arbeitnow.com/api/job-board-api`;

  const [himRes, remRes, arbRes] = await Promise.allSettled([
    fetch(himalayasUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }),
    fetch(remotiveUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }),
    fetch(arbeitnowUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }),
  ]);

  const rawCandidates: RealJobPosting[] = [];

  // 1. Parse Himalayas
  if (himRes.status === 'fulfilled' && himRes.value.ok) {
    try {
      const data = await himRes.value.json();
      const list = Array.isArray(data?.jobs) ? data.jobs : [];
      sourcesSucceeded.push('Himalayas');
      for (const job of list) {
        const title = String(job.title || '').trim();
        const plainDesc = stripHtml(String(job.description || job.excerpt || ''));
        const tags = Array.isArray(job.categories) ? job.categories : [];
        if (!title || NON_TECH_EXCLUSIONS.test(title)) continue;
        if (!roleProfile.includeKeywords.test(`${title} ${tags.join(' ')}`)) continue;

        const locText =
          Array.isArray(job.locationRestrictions) && job.locationRestrictions.length > 0
            ? job.locationRestrictions.join(', ')
            : 'Worldwide (Remote)';
        const salaryText =
          job.minSalary && job.maxSalary
            ? `${job.currency || 'USD'} ${Number(job.minSalary).toLocaleString()} - ${Number(job.maxSalary).toLocaleString()}`
            : 'Not disclosed by employer';
        const dateInfo = formatRelativeDate(job.pubDate);
        const reqSkills = extractSkillsFromJobText(
          title,
          plainDesc,
          tags,
          roleProfile.fallbackCoreSkills
        );
        const scored = scoreJobMatch(reqSkills, verifiedSkills, atsScore);

        rawCandidates.push({
          id: `him-${String(job.guid || title).slice(-24)}-${rawCandidates.length}`,
          title,
          company: String(job.companyName || 'Verified Employer'),
          location: locText,
          workplaceType: normalizeWorkplaceType(locText, true),
          salary: salaryText,
          postedDate: dateInfo.label,
          publishedTimestamp: dateInfo.ts,
          source: 'Himalayas',
          applyUrl: String(job.applicationLink || job.guid || 'https://himalayas.app/jobs'),
          tags: tags.slice(0, 4),
          requiredSkills: reqSkills,
          ...scored,
          description: plainDesc.slice(0, 1200),
        });
      }
    } catch {}
  }

  // 2. Parse Remotive
  if (remRes.status === 'fulfilled' && remRes.value.ok) {
    try {
      const data = await remRes.value.json();
      const list = Array.isArray(data?.jobs) ? data.jobs : [];
      sourcesSucceeded.push('Remotive');
      for (const job of list) {
        const title = String(job.title || '').trim();
        const plainDesc = stripHtml(String(job.description || ''));
        const tags = Array.isArray(job.tags) ? job.tags : [];
        if (!title || NON_TECH_EXCLUSIONS.test(title)) continue;
        if (!roleProfile.includeKeywords.test(`${title} ${tags.join(' ')}`)) continue;

        const locText = String(job.candidate_required_location || 'Worldwide (Remote)');
        const salaryText = String(job.salary || '').trim() || 'Not disclosed by employer';
        const dateInfo = formatRelativeDate(job.publication_date);
        const reqSkills = extractSkillsFromJobText(
          title,
          plainDesc,
          tags,
          roleProfile.fallbackCoreSkills
        );
        const scored = scoreJobMatch(reqSkills, verifiedSkills, atsScore);

        rawCandidates.push({
          id: `rem-${String(job.id || rawCandidates.length)}`,
          title,
          company: String(job.company_name || 'Verified Employer').trim(),
          location: locText,
          workplaceType: normalizeWorkplaceType(locText, true),
          salary: salaryText,
          postedDate: dateInfo.label,
          publishedTimestamp: dateInfo.ts,
          source: 'Remotive',
          applyUrl: String(job.url || 'https://remotive.com'),
          tags: tags.slice(0, 4),
          requiredSkills: reqSkills,
          ...scored,
          description: plainDesc.slice(0, 1200),
        });
      }
    } catch {}
  }

  // 3. Parse Arbeitnow
  if (arbRes.status === 'fulfilled' && arbRes.value.ok) {
    try {
      const data = await arbRes.value.json();
      const list = Array.isArray(data?.data) ? data.data : [];
      sourcesSucceeded.push('Arbeitnow');
      for (const job of list) {
        const title = String(job.title || '').trim();
        const plainDesc = stripHtml(String(job.description || ''));
        const tags = Array.isArray(job.tags) ? job.tags : [];
        if (!title || NON_TECH_EXCLUSIONS.test(title)) continue;
        if (!roleProfile.includeKeywords.test(`${title} ${tags.join(' ')}`)) continue;

        const locText = String(job.location || (job.remote ? 'Remote' : 'Global'));
        const dateInfo = formatRelativeDate(job.created_at);
        const reqSkills = extractSkillsFromJobText(
          title,
          plainDesc,
          tags,
          roleProfile.fallbackCoreSkills
        );
        const scored = scoreJobMatch(reqSkills, verifiedSkills, atsScore);

        rawCandidates.push({
          id: `arb-${String(job.slug || rawCandidates.length)}`,
          title,
          company: String(job.company_name || 'Verified Employer'),
          location: locText,
          workplaceType: normalizeWorkplaceType(locText, Boolean(job.remote)),
          salary: 'Not disclosed by employer',
          postedDate: dateInfo.label,
          publishedTimestamp: dateInfo.ts,
          source: 'Arbeitnow',
          applyUrl: String(job.url || 'https://www.arbeitnow.com'),
          tags: tags.slice(0, 4),
          requiredSkills: reqSkills,
          ...scored,
          description: plainDesc.slice(0, 1200),
        });
      }
    } catch {}
  }

  // Deduplicate by normalized title + company
  const seen = new Set<string>();
  let uniqueJobs = rawCandidates.filter((job) => {
    const key = `${job.title.toLowerCase()}::${job.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Optional location filter
  const locClean = locationFilter.trim().toLowerCase();
  if (locClean && locClean !== 'all') {
    const locMatches = uniqueJobs.filter(
      (j) =>
        j.location.toLowerCase().includes(locClean) ||
        (locClean === 'india' && j.location.toLowerCase().includes('worldwide')) ||
        (locClean === 'remote' && j.workplaceType === 'Remote')
    );
    uniqueJobs = locMatches;
  }

  // Sort by highest matchScore, then most recently posted
  uniqueJobs.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return b.publishedTimestamp - a.publishedTimestamp;
  });

  return {
    jobs: uniqueJobs.slice(0, 24),
    sourcesQueried,
    sourcesSucceeded,
  };
}
