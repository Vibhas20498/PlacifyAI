/**
 * PlacifyAI — Competitions State Persistence & Leaderboard Helper
 * Persists user registrations, competition scores/badges, and institute-arranged contests
 * across localStorage and /api/competitions (Supabase-backed with graceful fallback).
 */

import type {
  CompetitionAttemptRecord,
  CompetitionItem,
  CompetitionLeaderboardEntry,
  CompetitionRegistration,
  CompetitionStateBundle,
} from './types';

const COMPETITIONS_STORAGE_KEY = 'placify_competitions_state_v1';

const EMPTY_STATE: CompetitionStateBundle = {
  registrations: {},
  attempts: [],
  customCompetitions: [],
};

export function loadLocalCompetitionState(): CompetitionStateBundle {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = localStorage.getItem(COMPETITIONS_STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw);
    return {
      registrations:
        parsed?.registrations && typeof parsed.registrations === 'object'
          ? parsed.registrations
          : {},
      attempts: Array.isArray(parsed?.attempts) ? parsed.attempts : [],
      customCompetitions: Array.isArray(parsed?.customCompetitions)
        ? parsed.customCompetitions
        : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveLocalCompetitionState(
  partial: Partial<CompetitionStateBundle>
): CompetitionStateBundle {
  const current = loadLocalCompetitionState();
  const next: CompetitionStateBundle = {
    registrations: partial.registrations ?? current.registrations,
    attempts: partial.attempts ?? current.attempts,
    customCompetitions: partial.customCompetitions ?? current.customCompetitions,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(COMPETITIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

export async function fetchSyncedCompetitionState(
  email?: string
): Promise<CompetitionStateBundle> {
  const local = loadLocalCompetitionState();
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail) return local;

  try {
    const res = await fetch(
      `/api/competitions?email=${encodeURIComponent(normalizedEmail)}`
    );
    if (!res.ok) return local;
    const data = await res.json();
    if (!data?.state) return local;

    const remote = data.state as Partial<CompetitionStateBundle>;
    const merged: CompetitionStateBundle = {
      registrations: {
        ...(remote.registrations || {}),
        ...local.registrations,
      },
      attempts:
        Array.isArray(remote.attempts) && remote.attempts.length > local.attempts.length
          ? remote.attempts
          : local.attempts,
      customCompetitions: mergeUniqueCustomCompetitions(
        remote.customCompetitions || [],
        local.customCompetitions
      ),
    };
    saveLocalCompetitionState(merged);
    return merged;
  } catch {
    return local;
  }
}

function mergeUniqueCustomCompetitions(
  a: CompetitionItem[],
  b: CompetitionItem[]
): CompetitionItem[] {
  const map = new Map<string, CompetitionItem>();
  for (const item of a) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of b) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values());
}

export async function persistCompetitionState(
  email: string | undefined,
  nextState: CompetitionStateBundle
): Promise<CompetitionStateBundle> {
  const saved = saveLocalCompetitionState(nextState);
  const normalizedEmail = email?.toLowerCase().trim();
  if (!normalizedEmail) return saved;

  try {
    await fetch('/api/competitions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: normalizedEmail,
        state: saved,
      }),
    });
  } catch {}
  return saved;
}

export function buildUpdatedLeaderboard(
  competition: CompetitionItem,
  participantName: string,
  college: string,
  userAttempt?: CompetitionAttemptRecord
): CompetitionLeaderboardEntry[] {
  const base = competition.baselineLeaderboard.map((entry) => ({
    ...entry,
    isCurrentUser: false,
  }));

  if (!userAttempt) return base;

  const mins = Math.floor(userAttempt.timeTakenSeconds / 60);
  const secs = userAttempt.timeTakenSeconds % 60;
  const userRow: CompetitionLeaderboardEntry = {
    rank: 1,
    participantName: participantName || 'You',
    college: college || 'Campus Engineering Institute',
    score: userAttempt.score,
    maxScore: userAttempt.maxScore,
    timeTakenLabel: `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`,
    badge: userAttempt.badgeEarned,
    isCurrentUser: true,
  };

  const combined = [...base, userRow].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.isCurrentUser ? -1 : 1;
  });

  return combined.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export function computeCompetitionBadge(accuracyPercent: number): string {
  if (accuracyPercent >= 90) return 'Campus Champion';
  if (accuracyPercent >= 75) return 'Top 10% Finalist';
  if (accuracyPercent >= 50) return 'Verified Contender';
  return 'Challenge Finisher';
}

export function createRegistrationRecord(
  params: Omit<CompetitionRegistration, 'registeredAt'>
): CompetitionRegistration {
  return {
    ...params,
    registeredAt: new Date().toISOString(),
  };
}
