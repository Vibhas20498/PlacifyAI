/**
 * Placify - Unified Progress Persistence Helper
 * Syncs Skill Gap ratings, Learning Roadmap states, Tracked Job Applications,
 * and War Room Drive History across localStorage and Supabase (/api/user-progress).
 */

import { CompanyDriveProfile, WarRoomStage } from '@/lib/placement-war-room/types';

export type ApplicationStage = 'Saved' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected';

export interface TrackedJobApplication {
  id: string;
  title: string;
  company: string;
  location: string;
  source: string;
  applyUrl: string;
  matchScore: number;
  status: ApplicationStage;
  notes: string;
  savedAt: string;
  updatedAt: string;
}

export interface WarRoomAttemptRecord {
  id: string;
  company: CompanyDriveProfile;
  candidateName: string;
  collegeName: string;
  outcome: 'offer' | 'eliminated';
  eliminatedAtStage?: WarRoomStage;
  eliminationReason?: string;
  round1Score?: string;
  round2Score?: string;
  round3Score?: number;
  round4Score?: number;
  offerId?: string;
  completedAt: string;
}

export interface UserProgressBundle {
  roadmapStatuses: Record<string, 'completed' | 'in-progress' | 'pending'>;
  skillGapLevels: Record<string, number>;
  trackedApplications: TrackedJobApplication[];
  warRoomHistory: WarRoomAttemptRecord[];
}

const PROGRESS_STORAGE_KEY = 'placify_user_progress_v1';

const DEFAULT_BUNDLE: UserProgressBundle = {
  roadmapStatuses: {},
  skillGapLevels: {},
  trackedApplications: [],
  warRoomHistory: [],
};

export function loadLocalProgress(): UserProgressBundle {
  if (typeof window === 'undefined') return DEFAULT_BUNDLE;
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_BUNDLE;
    const parsed = JSON.parse(raw);
    return {
      roadmapStatuses: parsed.roadmapStatuses || {},
      skillGapLevels: parsed.skillGapLevels || {},
      trackedApplications: Array.isArray(parsed.trackedApplications)
        ? parsed.trackedApplications
        : [],
      warRoomHistory: Array.isArray(parsed.warRoomHistory)
        ? parsed.warRoomHistory
        : [],
    };
  } catch {
    return DEFAULT_BUNDLE;
  }
}

export function saveLocalProgress(partial: Partial<UserProgressBundle>): UserProgressBundle {
  const current = loadLocalProgress();
  const next: UserProgressBundle = {
    roadmapStatuses: partial.roadmapStatuses ?? current.roadmapStatuses,
    skillGapLevels: partial.skillGapLevels ?? current.skillGapLevels,
    trackedApplications: partial.trackedApplications ?? current.trackedApplications,
    warRoomHistory: partial.warRoomHistory ?? current.warRoomHistory,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

export async function fetchSyncedProgress(email?: string): Promise<UserProgressBundle> {
  const local = loadLocalProgress();
  if (!email) return local;

  try {
    const res = await fetch(`/api/user-progress?email=${encodeURIComponent(email)}`);
    if (!res.ok) return local;
    const data = await res.json();
    if (data?.progress) {
      const merged: UserProgressBundle = {
        roadmapStatuses: {
          ...local.roadmapStatuses,
          ...(data.progress.roadmapStatuses || {}),
        },
        skillGapLevels: {
          ...local.skillGapLevels,
          ...(data.progress.skillGapLevels || {}),
        },
        trackedApplications:
          Array.isArray(data.progress.trackedApplications) &&
          data.progress.trackedApplications.length > 0
            ? data.progress.trackedApplications
            : local.trackedApplications,
        warRoomHistory:
          Array.isArray(data.progress.warRoomHistory) &&
          data.progress.warRoomHistory.length > 0
            ? data.progress.warRoomHistory
            : local.warRoomHistory,
      };
      saveLocalProgress(merged);
      return merged;
    }
  } catch {}
  return local;
}

export async function persistProgressPatch(
  email: string | undefined,
  patch: Partial<UserProgressBundle>
): Promise<UserProgressBundle> {
  const next = saveLocalProgress(patch);
  if (!email) return next;

  try {
    await fetch('/api/user-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, progress: next }),
    });
  } catch {}
  return next;
}
