/**
 * PlacifyAI — College & Institute Competitions Architecture
 * Supports multi-institute challenges, multi-language coding contests, and domain-specific tracks.
 */

import type { CodingProblem } from '@/lib/placement-war-room/types';

export type CompetitionDomain =
  | 'Coding & DSA'
  | 'Software Engineering'
  | 'Data & AI'
  | 'Cloud, Security & Quality'
  | 'Product & Analytics';

export type CompetitionFormat = 'coding' | 'domain-challenge' | 'hybrid';

export type InstituteTier =
  | 'IIT / IISc'
  | 'NIT / IIIT'
  | 'Premier Autonomous'
  | 'Engineering University';

export type CompetitionDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type CompetitionStatus = 'Live Now' | 'Open for Registration' | 'Upcoming';

export type CodingLanguage = 'javascript' | 'python' | 'java' | 'cpp';

export interface CompetitionQuestion {
  id: string;
  topic: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface CompetitionLeaderboardEntry {
  rank: number;
  participantName: string;
  college: string;
  score: number;
  maxScore: number;
  timeTakenLabel: string;
  badge: string;
  isCurrentUser?: boolean;
}

export interface CompetitionItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  organizerInstitute: string;
  organizerClub: string;
  city: string;
  instituteTier: InstituteTier;
  domain: CompetitionDomain;
  targetRoles: string[];
  format: CompetitionFormat;
  difficulty: CompetitionDifficulty;
  status: CompetitionStatus;
  startDateLabel: string;
  deadlineLabel: string;
  durationMinutes: number;
  participantsCount: number;
  prizePool: string;
  skillsTested: string[];
  rules: string[];
  codingProblems?: CodingProblem[];
  domainQuestions?: CompetitionQuestion[];
  baselineLeaderboard: CompetitionLeaderboardEntry[];
  isUserCreated?: boolean;
}

export interface CompetitionRegistration {
  competitionId: string;
  participantName: string;
  email: string;
  college: string;
  targetRole: string;
  preferredLanguage: CodingLanguage;
  registeredAt: string;
}

export interface CompetitionCodingSubmissionSummary {
  problemId: string;
  title: string;
  language: CodingLanguage;
  passedCases: number;
  totalCases: number;
  runtimeMs: number;
}

export interface CompetitionQuestionReview {
  questionId: string;
  topic: string;
  question: string;
  selectedOptionIndex: number;
  correctOptionIndex: number;
  isCorrect: boolean;
  explanation: string;
  options: string[];
}

export interface CompetitionAttemptRecord {
  id: string;
  competitionId: string;
  competitionTitle: string;
  organizerInstitute: string;
  domain: CompetitionDomain;
  format: CompetitionFormat;
  score: number;
  maxScore: number;
  accuracyPercent: number;
  codingPassedCases: number;
  codingTotalCases: number;
  mcqCorrect: number;
  mcqTotal: number;
  timeTakenSeconds: number;
  rankAchieved: number;
  totalParticipants: number;
  badgeEarned: string;
  completedAt: string;
  codingSummary: CompetitionCodingSubmissionSummary[];
  questionReviews: CompetitionQuestionReview[];
}

export interface CompetitionStateBundle {
  registrations: Record<string, CompetitionRegistration>;
  attempts: CompetitionAttemptRecord[];
  customCompetitions: CompetitionItem[];
}

export const COMPETITION_DOMAINS: readonly CompetitionDomain[] = [
  'Coding & DSA',
  'Software Engineering',
  'Data & AI',
  'Cloud, Security & Quality',
  'Product & Analytics',
] as const;

export function mapTargetRoleToDomain(targetRole: string): CompetitionDomain {
  const normalized = (targetRole || '').toLowerCase();
  if (
    normalized.includes('ai') ||
    normalized.includes('ml') ||
    normalized.includes('data scientist') ||
    normalized.includes('data engineer')
  ) {
    return 'Data & AI';
  }
  if (
    normalized.includes('devops') ||
    normalized.includes('cloud') ||
    normalized.includes('cyber') ||
    normalized.includes('security') ||
    normalized.includes('qa') ||
    normalized.includes('sdet')
  ) {
    return 'Cloud, Security & Quality';
  }
  if (normalized.includes('analyst') || normalized.includes('product')) {
    return 'Product & Analytics';
  }
  if (
    normalized.includes('fullstack') ||
    normalized.includes('backend') ||
    normalized.includes('frontend') ||
    normalized.includes('mobile') ||
    normalized.includes('software')
  ) {
    return 'Software Engineering';
  }
  return 'Coding & DSA';
}
