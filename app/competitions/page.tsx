'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Code2,
  Filter,
  GraduationCap,
  Layers,
  PlusCircle,
  Search,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useUser } from '@/lib/store/user-context';
import { INITIAL_COMPETITIONS_CATALOG } from '@/lib/competitions/data';
import {
  COMPETITION_DOMAINS,
  mapTargetRoleToDomain,
  type CodingLanguage,
  type CompetitionAttemptRecord,
  type CompetitionDomain,
  type CompetitionFormat,
  type CompetitionItem,
  type CompetitionStateBundle,
} from '@/lib/competitions/types';
import {
  createRegistrationRecord,
  fetchSyncedCompetitionState,
  loadLocalCompetitionState,
  persistCompetitionState,
} from '@/lib/competitions/storage';
import { CompetitionCard } from '@/components/competitions/CompetitionCard';
import { CompetitionModal } from '@/components/competitions/CompetitionModal';
import { ArrangeCompetitionModal } from '@/components/competitions/ArrangeCompetitionModal';
import { CompetitionArena } from '@/components/competitions/CompetitionArena';

export default function CompetitionsPage() {
  const { profile } = useUser();
  const userDomain = useMemo(
    () => mapTargetRoleToDomain(profile.targetRole || ''),
    [profile.targetRole]
  );

  const [stateBundle, setStateBundle] = useState<CompetitionStateBundle>(() =>
    loadLocalCompetitionState()
  );

  // Hydrate & sync from Supabase when logged in
  useEffect(() => {
    setStateBundle(loadLocalCompetitionState());
    if (profile.email) {
      fetchSyncedCompetitionState(profile.email).then((merged) => {
        setStateBundle(merged);
      });
    }
  }, [profile.email]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<'All' | CompetitionDomain>('All');
  const [formatFilter, setFormatFilter] = useState<'All' | CompetitionFormat>('All');
  const [instituteFilter, setInstituteFilter] = useState<string>('All');
  const [statusTab, setStatusTab] = useState<'all' | 'registered' | 'completed'>('all');

  // Active modals & arena session
  const [inspectedCompetition, setInspectedCompetition] = useState<CompetitionItem | null>(null);
  const [showArrangeModal, setShowArrangeModal] = useState(false);
  const [activeArena, setActiveArena] = useState<{
    competition: CompetitionItem;
    initialView: 'play' | 'results';
  } | null>(null);

  const allCompetitions = useMemo(() => {
    return [...stateBundle.customCompetitions, ...INITIAL_COMPETITIONS_CATALOG];
  }, [stateBundle.customCompetitions]);

  const uniqueInstitutes = useMemo(() => {
    const set = new Set<string>();
    for (const c of allCompetitions) {
      set.add(c.organizerInstitute);
    }
    return Array.from(set).sort();
  }, [allCompetitions]);

  const latestAttemptByCompetition = useMemo(() => {
    const map: Record<string, CompetitionAttemptRecord> = {};
    for (const att of stateBundle.attempts) {
      const prev = map[att.competitionId];
      if (!prev || att.score >= prev.score) {
        map[att.competitionId] = att;
      }
    }
    return map;
  }, [stateBundle.attempts]);

  const filteredCompetitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCompetitions.filter((comp) => {
      if (domainFilter !== 'All' && comp.domain !== domainFilter) return false;
      if (formatFilter !== 'All' && comp.format !== formatFilter) return false;
      if (instituteFilter !== 'All' && comp.organizerInstitute !== instituteFilter) return false;

      const isRegistered = Boolean(stateBundle.registrations[comp.id]);
      const isCompleted = Boolean(latestAttemptByCompetition[comp.id]);
      if (statusTab === 'registered' && !isRegistered) return false;
      if (statusTab === 'completed' && !isCompleted) return false;

      if (!q) return true;
      return (
        comp.title.toLowerCase().includes(q) ||
        comp.subtitle.toLowerCase().includes(q) ||
        comp.organizerInstitute.toLowerCase().includes(q) ||
        comp.organizerClub.toLowerCase().includes(q) ||
        comp.domain.toLowerCase().includes(q) ||
        comp.skillsTested.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [
    allCompetitions,
    domainFilter,
    formatFilter,
    instituteFilter,
    statusTab,
    searchQuery,
    stateBundle.registrations,
    latestAttemptByCompetition,
  ]);

  const registeredCount = Object.keys(stateBundle.registrations).length;
  const completedCount = Object.keys(latestAttemptByCompetition).length;
  const bestAccuracy = useMemo(() => {
    if (stateBundle.attempts.length === 0) return 0;
    return Math.max(...stateBundle.attempts.map((a) => a.accuracyPercent));
  }, [stateBundle.attempts]);

  const handleRegister = (
    competitionId: string,
    payload: {
      participantName: string;
      email: string;
      college: string;
      targetRole: string;
      preferredLanguage: CodingLanguage;
    },
    launchImmediately: boolean
  ) => {
    const reg = createRegistrationRecord({
      competitionId,
      ...payload,
    });
    const nextState: CompetitionStateBundle = {
      ...stateBundle,
      registrations: {
        ...stateBundle.registrations,
        [competitionId]: reg,
      },
    };
    setStateBundle(nextState);
    persistCompetitionState(profile.email || payload.email, nextState);

    if (launchImmediately) {
      const comp = allCompetitions.find((c) => c.id === competitionId);
      if (comp) {
        setInspectedCompetition(null);
        setActiveArena({ competition: comp, initialView: 'play' });
      }
    }
  };

  const handleCreateCompetition = (newItem: CompetitionItem) => {
    const nextState: CompetitionStateBundle = {
      ...stateBundle,
      customCompetitions: [newItem, ...stateBundle.customCompetitions],
    };
    setStateBundle(nextState);
    persistCompetitionState(profile.email, nextState);
  };

  const handleAttemptComplete = (attempt: CompetitionAttemptRecord) => {
    const nextState: CompetitionStateBundle = {
      ...stateBundle,
      attempts: [attempt, ...stateBundle.attempts],
    };
    setStateBundle(nextState);
    persistCompetitionState(profile.email, nextState);
  };

  const handleQuickPlay = (comp: CompetitionItem) => {
    const reg = stateBundle.registrations[comp.id];
    if (!reg) {
      setInspectedCompetition(comp);
      return;
    }
    setActiveArena({ competition: comp, initialView: 'play' });
  };

  return (
    <AppShell>
      {activeArena && stateBundle.registrations[activeArena.competition.id] ? (
        <CompetitionArena
          competition={activeArena.competition}
          registration={stateBundle.registrations[activeArena.competition.id]}
          initialView={activeArena.initialView}
          existingAttempt={latestAttemptByCompetition[activeArena.competition.id]}
          onExit={() => setActiveArena(null)}
          onAttemptComplete={handleAttemptComplete}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          {/* Page Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-gray-200/80">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black font-heading flex items-center gap-2.5">
                  <Trophy className="w-7 h-7 text-[#D95D39]" />
                  Institute Competitions & Coding Arena
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0F5243]/10 text-[#0F5243] border border-[#0F5243]/25 font-mono">
                  {allCompetitions.length} Active Challenges
                </span>
              </div>
              <p className="text-sm text-gray-600 max-w-2xl">
                Register and compete in verified coding contests and domain-specific challenges
                arranged by top engineering institutes and campus clubs.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setDomainFilter(userDomain)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white border border-[#0F5243]/35 text-[#0F5243] hover:bg-emerald-50 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                My Domain ({userDomain})
              </button>
              <button
                type="button"
                onClick={() => setShowArrangeModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F5243] hover:bg-[#0B3D32] text-[#FAF8F5] transition-colors shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                Arrange Competition
              </button>
            </div>
          </div>

          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
              <div className="text-[11px] font-mono uppercase text-gray-500 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#0F5243]" />
                Host Institutes
              </div>
              <div className="text-2xl font-extrabold text-black font-heading mt-1">
                {uniqueInstitutes.length}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
              <div className="text-[11px] font-mono uppercase text-gray-500 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#0F5243]" />
                Registered Contests
              </div>
              <div className="text-2xl font-extrabold text-black font-heading mt-1">
                {registeredCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
              <div className="text-[11px] font-mono uppercase text-gray-500 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#D95D39]" />
                Challenges Completed
              </div>
              <div className="text-2xl font-extrabold text-black font-heading mt-1">
                {completedCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
              <div className="text-[11px] font-mono uppercase text-gray-500 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#D95D39]" />
                Best Score Accuracy
              </div>
              <div className="text-2xl font-extrabold text-black font-heading mt-1">
                {bestAccuracy > 0 ? `${bestAccuracy}%` : '—'}
              </div>
            </div>
          </div>

          {/* Search & Multi-Axis Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-gray-200/90 p-4 space-y-4 shadow-2xs">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search Box */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by institute (IIT Bombay, COEP...), coding topic, or skill..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243] bg-[#FAF8F5]/50"
                />
              </div>

              {/* Institute Dropdown */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400 hidden sm:block" />
                <select
                  value={instituteFilter}
                  onChange={(e) => setInstituteFilter(e.target.value)}
                  aria-label="Filter by host institute"
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-black bg-white focus:outline-none focus:border-[#0F5243]"
                >
                  <option value="All">All Institutes ({uniqueInstitutes.length})</option>
                  {uniqueInstitutes.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>

                {/* Status Filter */}
                <select
                  value={statusTab}
                  onChange={(e) => setStatusTab(e.target.value as 'all' | 'registered' | 'completed')}
                  aria-label="Filter by participation status"
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-black bg-white focus:outline-none focus:border-[#0F5243]"
                >
                  <option value="all">All Statuses</option>
                  <option value="registered">My Registered ({registeredCount})</option>
                  <option value="completed">Completed ({completedCount})</option>
                </select>
              </div>
            </div>

            {/* Domain & Format Filter Chips */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-gray-100">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-mono uppercase text-gray-400 mr-1">Domain:</span>
                {(['All', ...COMPETITION_DOMAINS] as const).map((domain) => (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setDomainFilter(domain)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                      domainFilter === domain
                        ? 'bg-[#0F5243] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] text-gray-700 border border-gray-200 hover:border-black'
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-mono uppercase text-gray-400 mr-1">Format:</span>
                {(
                  [
                    { id: 'All', label: 'All Formats', icon: Sparkles },
                    { id: 'coding', label: 'Coding', icon: Code2 },
                    { id: 'domain-challenge', label: 'Domain Quiz', icon: Target },
                    { id: 'hybrid', label: 'Hybrid', icon: Layers },
                  ] as const
                ).map((fmt) => {
                  const Icon = fmt.icon;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setFormatFilter(fmt.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                        formatFilter === fmt.id
                          ? 'bg-[#11221E] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Competitions Grid */}
          {filteredCompetitions.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center space-y-3">
              <Trophy className="w-9 h-9 text-gray-300 mx-auto" />
              <div className="text-sm font-extrabold text-black">
                No competitions match these filters
              </div>
              <p className="text-xs text-gray-500">
                Try clearing filters or arrange a new competition for your institute.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDomainFilter('All');
                  setFormatFilter('All');
                  setInstituteFilter('All');
                  setStatusTab('all');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#11221E] text-white"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredCompetitions.map((comp) => (
                <CompetitionCard
                  key={comp.id}
                  competition={comp}
                  registration={stateBundle.registrations[comp.id]}
                  latestAttempt={latestAttemptByCompetition[comp.id]}
                  isRecommendedDomain={comp.domain === userDomain}
                  onInspect={(c) => setInspectedCompetition(c)}
                  onQuickPlay={handleQuickPlay}
                />
              ))}
            </div>
          )}

          {/* Modals */}
          <CompetitionModal
            competition={inspectedCompetition}
            registration={
              inspectedCompetition
                ? stateBundle.registrations[inspectedCompetition.id]
                : undefined
            }
            latestAttempt={
              inspectedCompetition
                ? latestAttemptByCompetition[inspectedCompetition.id]
                : undefined
            }
            defaultName={profile.name || 'Placement Aspirant'}
            defaultEmail={profile.email || ''}
            defaultCollege={profile.university || 'Campus Engineering Institute'}
            defaultRole={profile.targetRole || 'Fullstack Software Engineer'}
            onClose={() => setInspectedCompetition(null)}
            onRegister={handleRegister}
            onLaunchArena={(comp, mode) => {
              setInspectedCompetition(null);
              setActiveArena({ competition: comp, initialView: mode });
            }}
          />

          <ArrangeCompetitionModal
            open={showArrangeModal}
            defaultCollege={profile.university || 'Campus Engineering Institute'}
            onClose={() => setShowArrangeModal(false)}
            onCreateCompetition={handleCreateCompetition}
          />
        </motion.div>
      )}
    </AppShell>
  );
}
