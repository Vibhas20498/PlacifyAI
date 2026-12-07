import type { UserProfile } from '@/lib/types';

export function mapAuthResponseToSession(
  data: any,
  fallbackEmail: string = '',
  fallbackName: string = 'Candidate',
  fallbackRole: string = 'Fullstack Software Engineer'
): { profile: UserProfile; isConfigured: boolean } {
  const dbProf = data?.profile || {};
  const isConfigured = Boolean(
    data?.isOnboarded &&
      dbProf.university &&
      dbProf.university !== 'Engineering Institution' &&
      Number(dbProf.cgpa) > 0
  );

  const profile: UserProfile = {
    id: dbProf.id || '',
    name: data?.user?.name || dbProf.name || fallbackName || 'Candidate',
    email: data?.user?.email || fallbackEmail || dbProf.email || '',
    avatarUrl: '',
    targetRole: data?.user?.targetRole || dbProf.target_role || fallbackRole || 'Fullstack Software Engineer',
    university: isConfigured ? dbProf.university : '',
    degree: isConfigured ? dbProf.degree || '' : '',
    cgpa: isConfigured ? Number(dbProf.cgpa) || 0 : 0,
    tier: (Number(dbProf.tier) as 1 | 2 | 3) || 2,
    graduationYear: Number(dbProf.graduation_year) || 2026,
    experienceMonths: Number(dbProf.experience_months) || 0,
    githubUrl: isConfigured ? dbProf.github_url || '' : '',
    linkedinUrl: isConfigured ? dbProf.linkedin_url || '' : '',
    verifiedSkills: isConfigured && Array.isArray(dbProf.verified_skills) ? dbProf.verified_skills : [],
    pendingSkills: isConfigured && Array.isArray(dbProf.pending_skills) ? dbProf.pending_skills : [],
    projectsCount: isConfigured ? Number(dbProf.projects_count) || 0 : 0,
    hasProductionDeployment: isConfigured ? Boolean(dbProf.has_production_deployment) : false,
    codeSignalScore: isConfigured ? Number(dbProf.code_signal_score) || 0 : 0,
    resumeAtsScore: isConfigured ? Number(dbProf.resume_ats_score) || 0 : 0,
    placementProbability: isConfigured ? Number(dbProf.placement_probability) || 0 : 0,
    careerReadinessScore: isConfigured ? Number(dbProf.career_readiness_score) || 0 : 0,
    isOnboarded: isConfigured,
  };

  return { profile, isConfigured };
}
