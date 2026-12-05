'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, SkillGapItem, JobListing, RoadmapNode, ShapFactor } from '../types';
import { INITIAL_USER_PROFILE, INITIAL_SKILL_GAPS, INITIAL_JOBS, INITIAL_ROADMAP } from '../mock-data';
import { calculatePlacementProbability } from '../ml-engine';
import { computeSkillGapReport, resolveRoleKeyFromTitle } from '../skill-gap/benchmarks';
import {
  TrackedJobApplication,
  ApplicationStage,
  WarRoomAttemptRecord,
  fetchSyncedProgress,
  loadLocalProgress,
  persistProgressPatch,
} from './progress-sync';

interface UserContextType {
  profile: UserProfile;
  skillGaps: SkillGapItem[];
  skillGapLevels: Record<string, number>;
  jobs: JobListing[];
  roadmap: RoadmapNode[];
  trackedApplications: TrackedJobApplication[];
  warRoomHistory: WarRoomAttemptRecord[];
  shapFactors: ShapFactor[];
  isOnline: boolean;
  isHydrated: boolean;
  isLoadingProfile: boolean;
  isSavingProfile: boolean;
  unreadNotificationsCount: number;
  setSessionProfile: (newProfile: UserProfile) => void;
  clearSession: () => void;
  updateProfile: (updates: Partial<UserProfile>, syncToSupabase?: boolean) => Promise<void>;
  saveProfileToSupabase: (profileToSave?: UserProfile) => Promise<boolean>;
  addVerifiedSkill: (skill: string) => void;
  removeVerifiedSkill: (skill: string) => void;
  updateSkillGapLevels: (levels: Record<string, number>) => void;
  toggleRoadmapNode: (nodeId: string) => void;
  saveTrackedApplication: (app: Omit<TrackedJobApplication, 'savedAt' | 'updatedAt'>) => void;
  updateApplicationStatus: (id: string, status: ApplicationStage, notes?: string) => void;
  removeTrackedApplication: (id: string) => void;
  recordWarRoomAttempt: (attempt: WarRoomAttemptRecord) => void;
  updateResumeAts: (score: number) => void;
  updateCodeSignalScore: (score: number) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [skillGaps, setSkillGaps] = useState<SkillGapItem[]>(INITIAL_SKILL_GAPS);
  const [skillGapLevels, setSkillGapLevels] = useState<Record<string, number>>({});
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOBS);
  const [roadmap, setRoadmap] = useState<RoadmapNode[]>(INITIAL_ROADMAP);
  const [trackedApplications, setTrackedApplications] = useState<TrackedJobApplication[]>([]);
  const [warRoomHistory, setWarRoomHistory] = useState<WarRoomAttemptRecord[]>([]);
  const [isOnline] = useState<boolean>(true);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(3);
  const [shapFactors, setShapFactors] = useState<ShapFactor[]>([]);

  const setSessionProfile = useCallback((newProfile: UserProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem('placify_profile', JSON.stringify(newProfile));
    } catch {}
  }, []);

  const clearSession = useCallback(() => {
    setProfile(INITIAL_USER_PROFILE);
    try {
      localStorage.removeItem('placify_profile');
    } catch {}
  }, []);

  // 1. Initial hydration from localStorage and Supabase
  useEffect(() => {
    try {
      const stored = localStorage.getItem('placify_profile');
      if (stored) {
        const parsed = JSON.parse(stored);
        setProfile((prev) => ({ ...prev, ...parsed }));

        // Attempt fetch from Supabase if email exists
        if (parsed.email) {
          setIsLoadingProfile(true);
          fetch(`/api/profile?email=${encodeURIComponent(parsed.email)}`)
            .then((res) => res.json())
            .then((data) => {
              if (data?.profile) {
                const dbProf = data.profile;
                const isConfigured = Boolean(dbProf.university && dbProf.university !== 'Engineering Institution' && Number(dbProf.cgpa) > 0);
                setProfile({
                  id: dbProf.id || '',
                  name: dbProf.name || parsed.name || '',
                  email: dbProf.email || parsed.email,
                  avatarUrl: '',
                  targetRole: dbProf.target_role || parsed.targetRole || 'Fullstack Software Engineer',
                  cgpa: isConfigured ? (Number(dbProf.cgpa) || 0) : 0,
                  university: isConfigured ? dbProf.university : '',
                  degree: isConfigured ? (dbProf.degree || '') : '',
                  tier: (Number(dbProf.tier) as 1 | 2 | 3) || 2,
                  graduationYear: Number(dbProf.graduation_year) || 2026,
                  experienceMonths: Number(dbProf.experience_months) || 0,
                  githubUrl: isConfigured ? (dbProf.github_url || '') : '',
                  linkedinUrl: isConfigured ? (dbProf.linkedin_url || '') : '',
                  verifiedSkills: isConfigured && Array.isArray(dbProf.verified_skills) ? dbProf.verified_skills : [],
                  pendingSkills: isConfigured && Array.isArray(dbProf.pending_skills) ? dbProf.pending_skills : [],
                  projectsCount: isConfigured ? (Number(dbProf.projects_count) || 0) : 0,
                  hasProductionDeployment: isConfigured ? Boolean(dbProf.has_production_deployment) : false,
                  codeSignalScore: isConfigured ? (Number(dbProf.code_signal_score) || 0) : 0,
                  resumeAtsScore: isConfigured ? (Number(dbProf.resume_ats_score) || 0) : 0,
                  placementProbability: isConfigured ? (Number(dbProf.placement_probability) || 0) : 0,
                  careerReadinessScore: isConfigured ? (Number(dbProf.career_readiness_score) || 0) : 0,
                  isOnboarded: isConfigured,
                });
              }
            })
            .catch(() => {})
            .finally(() => setIsLoadingProfile(false));
        }
      }
    } catch {} finally {
      setIsHydrated(true);
    }
  }, []);

  // 1b. Hydrate cross-device progress bundle (roadmap, skillGapLevels, trackedApplications, warRoomHistory)
  useEffect(() => {
    const applyBundle = (bundle: ReturnType<typeof loadLocalProgress>) => {
      if (bundle.skillGapLevels) setSkillGapLevels(bundle.skillGapLevels);
      if (bundle.trackedApplications) setTrackedApplications(bundle.trackedApplications);
      if (bundle.warRoomHistory) setWarRoomHistory(bundle.warRoomHistory);
      if (bundle.roadmapStatuses && Object.keys(bundle.roadmapStatuses).length > 0) {
        setRoadmap((prev) =>
          prev.map((node) => ({
            ...node,
            status: bundle.roadmapStatuses[node.id] || node.status,
          }))
        );
      }
    };

    applyBundle(loadLocalProgress());
    if (profile.email) {
      fetchSyncedProgress(profile.email).then(applyBundle);
    }
  }, [profile.email]);

  // 2. Recalculate ML predictions, dynamic skill gaps & job matches whenever profile parameters change
  useEffect(() => {
    const result = calculatePlacementProbability(profile);
    setShapFactors(result.shapFactors);

    // Dynamically update role-benchmarked skill gaps
    const roleKey = resolveRoleKeyFromTitle(profile.targetRole);
    const gapReport = computeSkillGapReport(roleKey, profile.verifiedSkills || [], skillGapLevels);
    const dynamicGaps: SkillGapItem[] = gapReport.items.map((item) => ({
      id: item.id,
      skill: item.skill,
      category: item.category,
      importance:
        item.priority === 'must-have'
          ? 'Essential'
          : item.priority === 'recommended'
          ? 'Competitive'
          : 'Optional',
      currentProficiency: item.currentLevel,
      targetProficiency: item.targetLevel,
      marketDemandScore: item.askedInPercent,
      estimatedTimeToAcquireHours: item.hoursRemaining,
      recommendedRoadmapNodeId: item.recommendedRoadmapNodeId,
    }));
    setSkillGaps(dynamicGaps);

    // Dynamically update job listing matches against user's verified skills
    const userSkillsLower = (profile.verifiedSkills || []).map((s) => s.toLowerCase().trim());
    const dynamicJobs: JobListing[] = INITIAL_JOBS.map((job) => {
      const matched = job.requiredSkills.filter((req) => {
        const reqLower = req.toLowerCase();
        return userSkillsLower.some(
          (us) => us === reqLower || us.includes(reqLower) || reqLower.includes(us)
        );
      });
      const missing = job.requiredSkills.filter((req) => !matched.includes(req));
      const skillRatio = job.requiredSkills.length > 0 ? matched.length / job.requiredSkills.length : 0;
      const atsFactor = (profile.resumeAtsScore || 50) * 0.2;
      const computedScore = Math.min(98, Math.max(18, Math.round(skillRatio * 80 + atsFactor)));

      return {
        ...job,
        matchedSkills: matched,
        missingSkills: missing,
        matchScore: computedScore,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
    setJobs(dynamicJobs);

    setProfile((prev) => {
      const updated = {
        ...prev,
        placementProbability: result.probability,
        careerReadinessScore: result.readinessScore,
      };
      try {
        localStorage.setItem('placify_profile', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, [
    profile.targetRole,
    profile.cgpa,
    profile.resumeAtsScore,
    profile.codeSignalScore,
    profile.projectsCount,
    profile.hasProductionDeployment,
    profile.verifiedSkills?.length,
    profile.experienceMonths,
    profile.tier,
    skillGapLevels,
  ]);

  // 3. Save profile to Supabase database
  const saveProfileToSupabase = useCallback(async (profileToSave?: UserProfile): Promise<boolean> => {
    const target = profileToSave || profile;
    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: target }),
      });
      const data = await res.json();
      return res.ok;
    } catch (err) {
      console.error('[Failed to save profile to Supabase]:', err);
      return false;
    } finally {
      setIsSavingProfile(false);
    }
  }, [profile]);

  const updateProfile = async (updates: Partial<UserProfile>, syncToSupabase: boolean = true) => {
    const nextProfile = { ...profile, ...updates };
    setProfile(nextProfile);
    try {
      localStorage.setItem('placify_profile', JSON.stringify(nextProfile));
    } catch {}

    if (syncToSupabase) {
      await saveProfileToSupabase(nextProfile);
    }
  };

  const addVerifiedSkill = (skill: string) => {
    if (!profile.verifiedSkills.includes(skill)) {
      const nextSkills = [...profile.verifiedSkills, skill];
      const nextPending = profile.pendingSkills.filter((s) => s !== skill);
      updateProfile({
        verifiedSkills: nextSkills,
        pendingSkills: nextPending,
      });
    }
  };

  const removeVerifiedSkill = (skill: string) => {
    const nextSkills = profile.verifiedSkills.filter((s) => s !== skill);
    const nextPending = [...profile.pendingSkills, skill];
    updateProfile({
      verifiedSkills: nextSkills,
      pendingSkills: nextPending,
    });
  };

  const updateSkillGapLevels = (levels: Record<string, number>) => {
    setSkillGapLevels(levels);
    persistProgressPatch(profile.email, { skillGapLevels: levels });
  };

  const toggleRoadmapNode = (nodeId: string) => {
    setRoadmap((prev) => {
      const updated = prev.map((node) => {
        if (node.id === nodeId) {
          const nextStatus: RoadmapNode['status'] =
            node.status === 'completed'
              ? 'in-progress'
              : node.status === 'in-progress'
              ? 'pending'
              : 'completed';
          return { ...node, status: nextStatus };
        }
        return node;
      });
      const statusMap: Record<string, RoadmapNode['status']> = {};
      updated.forEach((n) => {
        statusMap[n.id] = n.status;
      });
      persistProgressPatch(profile.email, { roadmapStatuses: statusMap });
      return updated;
    });
  };

  const saveTrackedApplication = (app: Omit<TrackedJobApplication, 'savedAt' | 'updatedAt'>) => {
    setTrackedApplications((prev) => {
      const now = new Date().toISOString();
      const exists = prev.some((item) => item.id === app.id);
      const next = exists
        ? prev.map((item) => (item.id === app.id ? { ...item, ...app, updatedAt: now } : item))
        : [{ ...app, savedAt: now, updatedAt: now }, ...prev];
      persistProgressPatch(profile.email, { trackedApplications: next });
      return next;
    });
  };

  const updateApplicationStatus = (id: string, status: ApplicationStage, notes?: string) => {
    setTrackedApplications((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              notes: notes !== undefined ? notes : item.notes,
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      persistProgressPatch(profile.email, { trackedApplications: next });
      return next;
    });
  };

  const removeTrackedApplication = (id: string) => {
    setTrackedApplications((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistProgressPatch(profile.email, { trackedApplications: next });
      return next;
    });
  };

  const recordWarRoomAttempt = (attempt: WarRoomAttemptRecord) => {
    setWarRoomHistory((prev) => {
      const filtered = prev.filter((a) => a.id !== attempt.id);
      const next = [attempt, ...filtered].slice(0, 20);
      persistProgressPatch(profile.email, { warRoomHistory: next });
      return next;
    });
  };

  const updateResumeAts = (score: number) => {
    updateProfile({ resumeAtsScore: score });
  };

  const updateCodeSignalScore = (score: number) => {
    updateProfile({ codeSignalScore: score });
  };

  return (
    <UserContext.Provider
      value={{
        profile,
        skillGaps,
        skillGapLevels,
        jobs,
        roadmap,
        trackedApplications,
        warRoomHistory,
        shapFactors,
        isOnline,
        isHydrated,
        isLoadingProfile,
        isSavingProfile,
        unreadNotificationsCount,
        setSessionProfile,
        clearSession,
        updateProfile,
        saveProfileToSupabase,
        addVerifiedSkill,
        removeVerifiedSkill,
        updateSkillGapLevels,
        toggleRoadmapNode,
        saveTrackedApplication,
        updateApplicationStatus,
        removeTrackedApplication,
        recordWarRoomAttempt,
        updateResumeAts,
        updateCodeSignalScore,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
