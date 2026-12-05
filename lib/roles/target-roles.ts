export interface TargetRoleOption {
  title: string;
  category: 'Software Engineering' | 'Data & AI' | 'Cloud, Security & Quality' | 'Product & Analytics';
}

export const TARGET_ROLE_PROFILES: readonly TargetRoleOption[] = [
  { title: 'Fullstack Software Engineer', category: 'Software Engineering' },
  { title: 'Backend Software Engineer', category: 'Software Engineering' },
  { title: 'Frontend Software Engineer', category: 'Software Engineering' },
  { title: 'Mobile App Developer (Android / Flutter)', category: 'Software Engineering' },
  { title: 'Data Engineer / ML Engineer', category: 'Data & AI' },
  { title: 'AI/ML Engineer', category: 'Data & AI' },
  { title: 'Data Scientist', category: 'Data & AI' },
  { title: 'Data Analyst', category: 'Product & Analytics' },
  { title: 'Product Analyst / Associate PM', category: 'Product & Analytics' },
  { title: 'DevOps / Cloud Platform Engineer', category: 'Cloud, Security & Quality' },
  { title: 'Cybersecurity Analyst / Engineer', category: 'Cloud, Security & Quality' },
  { title: 'QA Automation / SDET Engineer', category: 'Cloud, Security & Quality' },
] as const;

export const TARGET_ROLE_TITLES: string[] = TARGET_ROLE_PROFILES.map((r) => r.title);
