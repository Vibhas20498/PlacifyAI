'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useUser } from '@/lib/store/user-context';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { AnimatedTabs, TabItem } from '@/components/ui/AnimatedTabs';
import {
  ROLE_SKILL_BENCHMARKS,
  QUICK_ADD_SKILL_CHIPS,
  SkillRoleKey,
  EvaluatedSkillGap,
  computeSkillGapReport,
  resolveRoleKeyFromTitle,
} from '@/lib/skill-gap/benchmarks';
import {
  Target,
  Clock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Plus,
  X,
  HelpCircle,
  BookOpen,
  FileText,
  Swords,
  Check,
  AlertCircle,
  Compass,
} from 'lucide-react';

const LEVEL_OPTIONS = [
  { label: 'Not Learned', value: 0 },
  { label: 'Basics', value: 40 },
  { label: 'Good', value: 70 },
  { label: 'Interview-Ready', value: 90 },
];

const LEVEL_STORAGE_KEY = 'placify_skill_gap_levels';

export default function SkillGapPage() {
  const { profile, addVerifiedSkill, removeVerifiedSkill, updateProfile } = useUser();

  const [selectedRoleKey, setSelectedRoleKey] = useState<SkillRoleKey>(() =>
    resolveRoleKeyFromTitle(profile.targetRole)
  );
  const [hasManuallyChangedRole, setHasManuallyChangedRole] = useState(false);
  const [customLevels, setCustomLevels] = useState<Record<string, number>>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'missing' | 'needs-practice' | 'covered'>('all');
  const [newSkillInput, setNewSkillInput] = useState('');
  const [showHowItWorks, setShowHowItWorks] = useState(true);

  // Sync default role from hydrated profile unless user manually switched tabs
  useEffect(() => {
    if (!hasManuallyChangedRole && profile.targetRole) {
      setSelectedRoleKey(resolveRoleKeyFromTitle(profile.targetRole));
    }
  }, [profile.targetRole, hasManuallyChangedRole]);

  // Restore saved self-rated skill levels from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LEVEL_STORAGE_KEY);
      if (raw) {
        setCustomLevels(JSON.parse(raw));
      }
    } catch {}
  }, []);

  const persistCustomLevels = (next: Record<string, number>) => {
    setCustomLevels(next);
    try {
      localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const report = useMemo(
    () => computeSkillGapReport(selectedRoleKey, profile.verifiedSkills || [], customLevels),
    [selectedRoleKey, profile.verifiedSkills, customLevels]
  );

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return report.items;
    return report.items.filter((item) => item.status === activeFilter);
  }, [report.items, activeFilter]);

  const filterTabs: TabItem[] = [
    { id: 'all', label: `All Skills (${report.items.length})` },
    { id: 'missing', label: `Missing (${report.missingCount})`, badge: report.missingCount > 0 ? 'Learn First' : undefined },
    { id: 'needs-practice', label: `Needs Practice (${report.practiceCount})` },
    { id: 'covered', label: `You Have (${report.coveredCount})` },
  ];

  const handleSelectRole = (key: SkillRoleKey) => {
    setHasManuallyChangedRole(true);
    setSelectedRoleKey(key);
  };

  const handleSaveDefaultRole = () => {
    const roleTitle = ROLE_SKILL_BENCHMARKS[selectedRoleKey].title;
    updateProfile({ targetRole: roleTitle }, Boolean(profile.email));
    setHasManuallyChangedRole(false);
  };

  const clearMatchingLevelOverrides = (skillName: string) => {
    const lower = skillName.toLowerCase().trim();
    const roleSkills = ROLE_SKILL_BENCHMARKS[selectedRoleKey]?.skills || [];
    const matchingIds = roleSkills
      .filter(
        (b) =>
          b.skill.toLowerCase() === lower ||
          b.aliases.some((a) => a === lower || lower.includes(a) || a.includes(lower))
      )
      .map((b) => b.id);

    if (matchingIds.length > 0) {
      const next = { ...customLevels };
      matchingIds.forEach((id) => {
        delete next[id];
      });
      persistCustomLevels(next);
    }
  };

  const handleToggleQuickSkill = (skillName: string) => {
    clearMatchingLevelOverrides(skillName);
    const exists = profile.verifiedSkills.some(
      (s) => s.toLowerCase() === skillName.toLowerCase()
    );
    if (exists) {
      const exact = profile.verifiedSkills.find(
        (s) => s.toLowerCase() === skillName.toLowerCase()
      );
      if (exact) removeVerifiedSkill(exact);
    } else {
      addVerifiedSkill(skillName);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newSkillInput.trim();
    if (!cleaned) return;
    clearMatchingLevelOverrides(cleaned);
    addVerifiedSkill(cleaned);
    setNewSkillInput('');
  };

  const handleSetSkillLevel = (item: EvaluatedSkillGap, levelValue: number) => {
    const nextLevels = { ...customLevels, [item.id]: levelValue };
    persistCustomLevels(nextLevels);

    // Sync with verifiedSkills in profile when reaching target or dropping below
    if (levelValue >= item.targetLevel) {
      if (!item.matchedUserSkill) {
        addVerifiedSkill(item.skill);
      }
    } else if (levelValue === 0 && item.matchedUserSkill) {
      removeVerifiedSkill(item.matchedUserSkill);
    }
  };

  // Top 2 priority missing/practice skills for clear next-step guidance
  const topPrioritySkills = report.items
    .filter((i) => i.status !== 'covered')
    .slice(0, 2);

  const isCurrentRoleSynced =
    resolveRoleKeyFromTitle(profile.targetRole) === selectedRoleKey;

  return (
    <AppShell>
      <div className="space-y-7 max-w-5xl pb-10">
        {/* 1. PLAIN-ENGLISH HERO HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-gray-200">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center shadow-xs">
                <Target className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black font-heading">
                Skill Gap Checker
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live Role Comparison
              </span>
            </div>
            <p className="text-sm text-gray-600 max-w-2xl leading-relaxed">
              See the exact difference between <strong>skills you already have</strong> and{' '}
              <strong>skills companies test for</strong>—so you know exactly what to learn next.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowHowItWorks((prev) => !prev)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:border-black text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showHowItWorks ? 'Hide Guide' : 'How It Works'}</span>
            </button>

            <Link
              href="/learning-roadmap"
              className="px-4 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-all inline-flex items-center gap-1.5 shadow-2xs"
            >
              <span>Study Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 2. BEGINNER-FRIENDLY 3-STEP EXPLAINER STRIP */}
        <AnimatePresence>
          {showHowItWorks && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-800"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>How Skill Gap Works (In 3 Simple Steps)</span>
                </div>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  Your Skills vs. Company Expectations = Your Study Plan
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center text-[11px] font-black">
                      1
                    </span>
                    <span>Pick Your Target Role</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Choose the job you want (e.g., Fullstack, Backend, or Data & AI) to load real hiring requirements.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-400 text-black flex items-center justify-center text-[11px] font-black">
                      2
                    </span>
                    <span>Check Skills You Know</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Skills from your resume appear automatically—or click quick chips below to mark what you know.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center text-[11px] font-black">
                      3
                    </span>
                    <span>Focus on Red Gaps First</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    See which skills are <strong className="text-rose-300">Missing</strong>, what topics to study, and mark them learned as you progress.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. INTERACTIVE INPUTS: TARGET ROLE + YOUR CURRENT SKILLS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 5 cols: Step 1 - Target Role */}
          <div className="lg:col-span-5 bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-black" />
                <h2 className="text-sm font-bold text-black">
                  1. Target Job Role
                </h2>
              </div>
              {!isCurrentRoleSynced && (
                <button
                  type="button"
                  onClick={handleSaveDefaultRole}
                  className="text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 cursor-pointer"
                >
                  Save as My Role
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(ROLE_SKILL_BENCHMARKS) as SkillRoleKey[]).map((key) => {
                const roleItem = ROLE_SKILL_BENCHMARKS[key];
                const isSelected = key === selectedRoleKey;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectRole(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-black text-white border-black shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    {roleItem.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="text-xs font-bold text-black">{report.role.title}</div>
              <p className="text-xs text-gray-600 leading-relaxed">{report.role.summary}</p>
            </div>
          </div>

          {/* Right 7 cols: Step 2 - Your Current Skills */}
          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>2. Skills You Already Know ({profile.verifiedSkills.length})</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Click skills you know—your missing-skill list updates instantly.
                </p>
              </div>

              <Link
                href="/resume"
                className="text-xs font-semibold text-black hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Auto-fill from Resume</span>
              </Link>
            </div>

            {/* Quick-toggle skill chips */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ADD_SKILL_CHIPS.map((chip) => {
                const isKnown = profile.verifiedSkills.some(
                  (s) => s.toLowerCase() === chip.toLowerCase()
                );
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleToggleQuickSkill(chip)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all inline-flex items-center gap-1 cursor-pointer border ${
                      isKnown
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-black hover:text-black'
                    }`}
                  >
                    {isKnown ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Plus className="w-3 h-3 text-gray-400" />
                    )}
                    <span>{chip}</span>
                  </button>
                );
              })}

              {/* Also render any custom user skills not in the quick chip list */}
              {profile.verifiedSkills
                .filter(
                  (s) =>
                    !QUICK_ADD_SKILL_CHIPS.some(
                      (q) => q.toLowerCase() === s.toLowerCase()
                    )
                )
                .map((customSkill) => (
                  <button
                    key={customSkill}
                    type="button"
                    onClick={() => {
                      clearMatchingLevelOverrides(customSkill);
                      removeVerifiedSkill(customSkill);
                    }}
                    title="Click to remove skill"
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>{customSkill}</span>
                    <X className="w-3 h-3 text-emerald-600/70" />
                  </button>
                ))}
            </div>

            {/* Add custom skill form */}
            <form onSubmit={handleAddCustomSkill} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                placeholder="Type another skill you know (e.g., GraphQL, MongoDB, C++)..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-black placeholder:text-gray-400 focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                + Add Skill
              </button>
            </form>
          </div>
        </div>

        {/* 4. CLEAR READINESS DASHBOARD + RECOMMENDED ACTION */}
        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-2xs space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Overall Readiness Score */}
            <div className="md:col-span-5 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-mono">
                Your Readiness for {report.role.shortLabel}
              </span>
              <div className="flex items-baseline gap-2">
                <AnimatedCounter
                  value={report.readinessPercent}
                  className="text-4xl font-black text-black font-heading"
                />
                <span className="text-lg font-bold text-gray-400">% Ready</span>
              </div>

              {/* Simple Color-Coded Segmented Bar */}
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${(report.coveredCount / report.items.length) * 100}%`,
                  }}
                />
                <div
                  className="h-full bg-amber-400 transition-all duration-500"
                  style={{
                    width: `${(report.practiceCount / report.items.length) * 100}%`,
                  }}
                />
              </div>

              <div className="flex items-center gap-4 text-[11px] text-gray-500 pt-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  You Have
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  Needs Practice
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-200" />
                  Missing
                </span>
              </div>
            </div>

            {/* 3 Simple Buckets */}
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <div className="text-[11px] font-bold uppercase text-emerald-800">
                  ✅ You Have
                </div>
                <div className="text-2xl font-black text-emerald-950 font-heading">
                  {report.coveredCount} <span className="text-sm font-semibold text-emerald-700">/ {report.items.length}</span>
                </div>
                <p className="text-[11px] text-emerald-800">Interview-ready skills</p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                <div className="text-[11px] font-bold uppercase text-amber-800">
                  🟡 Needs Practice
                </div>
                <div className="text-2xl font-black text-amber-950 font-heading">
                  {report.practiceCount}
                </div>
                <p className="text-[11px] text-amber-800">Know basics, sharpen depth</p>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                <div className="text-[11px] font-bold uppercase text-rose-800">
                  🔴 Missing
                </div>
                <div className="text-2xl font-black text-rose-950 font-heading">
                  {report.missingCount}
                </div>
                <p className="text-[11px] text-rose-800">
                  ~{report.totalHoursRemaining} hrs total to learn
                </p>
              </div>
            </div>
          </div>

          {/* Plain-English Next Step Recommendation */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {topPrioritySkills.length > 0 ? (
              <>
                <div className="flex items-start gap-2.5 text-xs text-gray-700 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-black">Recommended Next Focus:</strong>{' '}
                    Start by learning{' '}
                    <strong className="text-black">{topPrioritySkills[0].skill}</strong>
                    {topPrioritySkills[1] && (
                      <>
                        {' '}
                        and <strong className="text-black">{topPrioritySkills[1].skill}</strong>
                      </>
                    )}
                    . Bridging {topPrioritySkills.length === 1 ? 'this skill' : 'these 2 skills'} takes roughly{' '}
                    <strong>
                      {topPrioritySkills.reduce((s, item) => s + item.hoursRemaining, 0)} hours
                    </strong>{' '}
                    and covers major screening blockers.
                  </div>
                </div>
                <Link
                  href="/learning-roadmap"
                  className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-colors inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open Study Plan</span>
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2.5 text-xs text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>All core skills covered!</strong> You meet the full skill checklist for{' '}
                    <strong>{report.role.title}</strong>. Try a simulated company drive now!
                  </span>
                </div>
                <Link
                  href="/placement-war-room"
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-1.5 shrink-0"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Test in War Room</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* 5. FILTER TABS */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <AnimatedTabs
            tabs={filterTabs}
            activeTab={activeFilter}
            onChange={(id) => setActiveFilter(id)}
            layoutId="skillGapStatusFilterTab"
            variant="pills"
          />

          <span className="text-xs text-gray-500 font-medium">
            Showing <strong>{filteredItems.length}</strong> of {report.items.length} required skills
          </span>
        </div>

        {/* 6. ACTIONABLE SKILL COMPARISON CARDS */}
        <div className="space-y-4">
          {filteredItems.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center space-y-2">
              <p className="text-sm font-bold text-black">No skills in this filter yet</p>
              <p className="text-xs text-gray-500">
                Switch tabs above or adjust your skill ratings to see items here.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => {
                const isCovered = item.status === 'covered';
                const isPractice = item.status === 'needs-practice';

                const statusBadge = isCovered
                  ? {
                      text: '✅ You Know This',
                      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                    }
                  : isPractice
                  ? {
                      text: '🟡 Needs Practice',
                      cls: 'bg-amber-50 text-amber-800 border-amber-200',
                    }
                  : {
                      text: '🔴 Missing • Learn This',
                      cls: 'bg-rose-50 text-rose-800 border-rose-200',
                    };

                const priorityLabel =
                  item.priority === 'must-have'
                    ? 'Must-Have for Interviews'
                    : item.priority === 'recommended'
                    ? 'Recommended Edge'
                    : 'Bonus Skill';

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.25 }}
                    className={`bg-white border rounded-3xl p-5 sm:p-6 transition-all space-y-4 shadow-2xs ${
                      isCovered
                        ? 'border-emerald-200/90 hover:border-emerald-400'
                        : 'border-gray-200 hover:border-black'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span
                          className={`text-[11px] font-bold px-3 py-1 rounded-full border ${statusBadge.cls}`}
                        >
                          {statusBadge.text}
                        </span>
                        <h3 className="text-base font-bold text-black font-heading">
                          {item.skill}
                        </h3>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                          {priorityLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
                        <span className="bg-gray-100 text-gray-800 px-2.5 py-1 rounded-lg font-semibold">
                          Asked in {item.askedInPercent}% of jobs
                        </span>
                        <span className="flex items-center gap-1 font-medium text-gray-700">
                          <Clock className="w-3.5 h-3.5" />
                          {isCovered ? 'Ready' : `~${item.hoursRemaining} hrs`}
                        </span>
                      </div>
                    </div>

                    {/* Plain-English Why It Matters */}
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      <strong className="text-gray-900">Why companies ask for this:</strong>{' '}
                      {item.whyItMatters}
                    </p>

                    {/* Exact Topics to Learn */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        Topics to cover:
                      </span>
                      {item.whatToLearn.map((topic) => (
                        <span
                          key={topic}
                          className="text-xs px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 font-medium"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    {/* Interactive Comparison Bar + Self-Rating Controls */}
                    <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-600">
                          Your Current Level:{' '}
                          <strong className="text-black font-mono">{item.currentLevel}%</strong>
                          {item.matchedUserSkill && (
                            <span className="ml-2 text-[11px] text-emerald-700 font-medium">
                              (Matched &ldquo;{item.matchedUserSkill}&rdquo;)
                            </span>
                          )}
                        </span>
                        <span className="text-gray-600">
                          Company Target:{' '}
                          <strong className="text-black font-mono">{item.targetLevel}%</strong>
                        </span>
                      </div>

                      {/* Progress Bar with Visible Company Target Line */}
                      <div className="relative w-full h-3 bg-gray-200/80 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${
                            isCovered
                              ? 'bg-emerald-500'
                              : isPractice
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${item.currentLevel}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                        {/* Vertical Target Marker */}
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-black z-10"
                          style={{ left: `${item.targetLevel}%` }}
                          title={`Company Target: ${item.targetLevel}%`}
                        />
                      </div>

                      {/* Interactive Level Switcher */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-semibold text-gray-500">
                          Update your comfort level:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {LEVEL_OPTIONS.map((opt) => {
                            const isCurrent =
                              (opt.value === 0 && item.currentLevel === 0) ||
                              (opt.value > 0 && Math.abs(item.currentLevel - opt.value) <= 10);
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => handleSetSkillLevel(item, opt.value)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                                  isCurrent
                                    ? 'bg-black text-white border-black'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-black hover:text-black'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <span className="text-gray-500">
                        Category: <strong className="text-black">{item.category}</strong>
                        {!isCovered && (
                          <>
                            {' '}
                            • Gap to close:{' '}
                            <strong className="text-rose-700 font-mono">+{item.gapPercent}%</strong>
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-2">
                        {isCovered ? (
                          <button
                            type="button"
                            onClick={() => handleSetSkillLevel(item, 0)}
                            className="px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 hover:text-black hover:border-black text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Reset to Missing
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetSkillLevel(item, 90)}
                            className="px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Mark as Learned</span>
                          </button>
                        )}

                        <Link
                          href="/learning-roadmap"
                          className="px-3.5 py-1.5 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-all inline-flex items-center gap-1.5"
                        >
                          <span>Study in Roadmap</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
    </AppShell>
  );
}
