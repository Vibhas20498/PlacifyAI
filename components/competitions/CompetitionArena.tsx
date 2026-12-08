'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Code2,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  CodingLanguage,
  CompetitionAttemptRecord,
  CompetitionCodingSubmissionSummary,
  CompetitionItem,
  CompetitionQuestionReview,
  CompetitionRegistration,
} from '@/lib/competitions/types';
import {
  buildUpdatedLeaderboard,
  computeCompetitionBadge,
} from '@/lib/competitions/storage';
import { executeCodingSolution } from '@/lib/placement-war-room/engine';

interface CodingExecutionState {
  passedCases: number;
  totalCases: number;
  results: {
    testCaseId: number;
    passed: boolean;
    actualOutput: any;
    expectedOutput: any;
    displayInput: string;
    displayExpected: string;
    runtimeMs: number;
    error?: string;
  }[];
  totalRuntimeMs: number;
  overallPassed: boolean;
  engine?: string;
  runtimeLabel?: string;
  evaluatedCode: string;
  evaluatedLanguage: CodingLanguage;
}

interface CompetitionArenaProps {
  competition: CompetitionItem;
  registration: CompetitionRegistration;
  initialView?: 'play' | 'results';
  existingAttempt?: CompetitionAttemptRecord;
  onExit: () => void;
  onAttemptComplete: (attempt: CompetitionAttemptRecord) => void;
}

export function CompetitionArena({
  competition,
  registration,
  initialView = 'play',
  existingAttempt,
  onExit,
  onAttemptComplete,
}: CompetitionArenaProps) {
  const codingProblems = competition.codingProblems || [];
  const domainQuestions = competition.domainQuestions || [];
  const hasCoding = codingProblems.length > 0;
  const hasMcq = domainQuestions.length > 0;

  const [view, setView] = useState<'play' | 'results'>(
    initialView === 'results' && existingAttempt ? 'results' : 'play'
  );
  const [completedAttempt, setCompletedAttempt] = useState<CompetitionAttemptRecord | null>(
    initialView === 'results' && existingAttempt ? existingAttempt : null
  );

  // Active sub-section in hybrid competitions
  const [activeSection, setActiveSection] = useState<'domain' | 'coding'>(
    hasMcq ? 'domain' : 'coding'
  );

  // Timer & proctor counters
  const totalDurationSeconds = competition.durationMinutes * 60;
  const [secondsRemaining, setSecondsRemaining] = useState(totalDurationSeconds);
  const [tabSwitches, setTabSwitches] = useState(0);

  // Domain MCQ state
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Multi-problem coding state
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [languagesByProblem, setLanguagesByProblem] = useState<Record<string, CodingLanguage>>(() => {
    const map: Record<string, CodingLanguage> = {};
    for (const p of codingProblems) {
      map[p.id] = registration.preferredLanguage || 'python';
    }
    return map;
  });
  const [codeByProblem, setCodeByProblem] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    const lang = registration.preferredLanguage || 'python';
    for (const p of codingProblems) {
      map[p.id] = p.starterCode[lang];
    }
    return map;
  });
  const [execResultsByProblem, setExecResultsByProblem] = useState<
    Record<string, CodingExecutionState>
  >({});
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Monitor tab switches while playing
  useEffect(() => {
    if (view !== 'play') return;
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [view]);

  const activeProblem = codingProblems[activeProblemIdx];
  const activeLanguage: CodingLanguage = activeProblem
    ? languagesByProblem[activeProblem.id] || 'python'
    : 'python';
  const activeCode = activeProblem ? codeByProblem[activeProblem.id] || '' : '';
  const activeExecution = activeProblem ? execResultsByProblem[activeProblem.id] : undefined;

  const handleSelectLanguage = (problemId: string, newLang: CodingLanguage) => {
    const prob = codingProblems.find((p) => p.id === problemId);
    if (!prob) return;
    setLanguagesByProblem((prev) => ({ ...prev, [problemId]: newLang }));
    setCodeByProblem((prev) => ({ ...prev, [problemId]: prob.starterCode[newLang] }));
  };

  const handleResetStarterCode = (problemId: string) => {
    const prob = codingProblems.find((p) => p.id === problemId);
    if (!prob) return;
    const lang = languagesByProblem[problemId] || 'python';
    setCodeByProblem((prev) => ({ ...prev, [problemId]: prob.starterCode[lang] }));
  };

  const handleRunProblemCases = async () => {
    if (!activeProblem) return;
    setIsRunningCode(true);
    try {
      const outcome = await executeCodingSolution(activeProblem, activeLanguage, activeCode);
      setExecResultsByProblem((prev) => ({
        ...prev,
        [activeProblem.id]: {
          ...outcome,
          evaluatedCode: activeCode,
          evaluatedLanguage: activeLanguage,
        },
      }));
    } finally {
      setIsRunningCode(false);
    }
  };

  const handleSubmitCompetition = useCallback(async () => {
    if (isSubmitting || view !== 'play') return;
    setIsSubmitting(true);

    try {
      const updatedExecMap = { ...execResultsByProblem };

      // Evaluate any coding problem whose latest code hasn't been executed yet
      for (const prob of codingProblems) {
        const lang = languagesByProblem[prob.id] || 'python';
        const currentCode = codeByProblem[prob.id] || prob.starterCode[lang];
        const prevExec = updatedExecMap[prob.id];
        if (
          !prevExec ||
          prevExec.evaluatedCode !== currentCode ||
          prevExec.evaluatedLanguage !== lang
        ) {
          const outcome = await executeCodingSolution(prob, lang, currentCode);
          updatedExecMap[prob.id] = {
            ...outcome,
            evaluatedCode: currentCode,
            evaluatedLanguage: lang,
          };
        }
      }

      setExecResultsByProblem(updatedExecMap);

      // Grade Domain Questions
      const questionReviews: CompetitionQuestionReview[] = domainQuestions.map((q) => {
        const chosen = selectedAnswers[q.id] ?? -1;
        return {
          questionId: q.id,
          topic: q.topic,
          question: q.question,
          selectedOptionIndex: chosen,
          correctOptionIndex: q.correctOptionIndex,
          isCorrect: chosen === q.correctOptionIndex,
          explanation: q.explanation,
          options: q.options,
        };
      });
      const mcqCorrect = questionReviews.filter((r) => r.isCorrect).length;
      const mcqTotal = domainQuestions.length;

      // Grade Coding Problems
      const codingSummary: CompetitionCodingSubmissionSummary[] = codingProblems.map((prob) => {
        const exec = updatedExecMap[prob.id];
        return {
          problemId: prob.id,
          title: prob.title,
          language: languagesByProblem[prob.id] || 'python',
          passedCases: exec?.passedCases || 0,
          totalCases: prob.testCases.length,
          runtimeMs: exec?.totalRuntimeMs || 0,
        };
      });

      const codingPassedCases = codingSummary.reduce((sum, s) => sum + s.passedCases, 0);
      const codingTotalCases = codingSummary.reduce((sum, s) => sum + s.totalCases, 0);

      // Weighted competition score
      let score = 0;
      let maxScore = 100;

      if (hasCoding && hasMcq) {
        maxScore = 200;
        const mcqPts = mcqTotal > 0 ? Math.round((mcqCorrect / mcqTotal) * 100) : 0;
        const codingPts =
          codingTotalCases > 0 ? Math.round((codingPassedCases / codingTotalCases) * 100) : 0;
        score = mcqPts + codingPts;
      } else if (hasCoding) {
        maxScore = codingProblems.length * 100;
        score = codingProblems.reduce((sum, prob) => {
          const exec = updatedExecMap[prob.id];
          const passed = exec?.passedCases || 0;
          return sum + Math.round((passed / prob.testCases.length) * 100);
        }, 0);
      } else if (hasMcq) {
        maxScore = 100;
        score = mcqTotal > 0 ? Math.round((mcqCorrect / mcqTotal) * 100) : 0;
      }

      const accuracyPercent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
      const timeTakenSeconds = Math.max(1, totalDurationSeconds - secondsRemaining);
      const badgeEarned = computeCompetitionBadge(accuracyPercent);

      const provisionalAttempt: CompetitionAttemptRecord = {
        id: `attempt-${Date.now()}`,
        competitionId: competition.id,
        competitionTitle: competition.title,
        organizerInstitute: competition.organizerInstitute,
        domain: competition.domain,
        format: competition.format,
        score,
        maxScore,
        accuracyPercent,
        codingPassedCases,
        codingTotalCases,
        mcqCorrect,
        mcqTotal,
        timeTakenSeconds,
        rankAchieved: 1,
        totalParticipants: competition.participantsCount + 1,
        badgeEarned,
        completedAt: new Date().toISOString(),
        codingSummary,
        questionReviews,
      };

      const leaderboard = buildUpdatedLeaderboard(
        competition,
        registration.participantName,
        registration.college,
        provisionalAttempt
      );
      const userRow = leaderboard.find((r) => r.isCurrentUser);
      const finalizedAttempt: CompetitionAttemptRecord = {
        ...provisionalAttempt,
        rankAchieved: userRow?.rank || 1,
      };

      setCompletedAttempt(finalizedAttempt);
      onAttemptComplete(finalizedAttempt);
      setView('results');
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    view,
    execResultsByProblem,
    codingProblems,
    languagesByProblem,
    codeByProblem,
    domainQuestions,
    selectedAnswers,
    hasCoding,
    hasMcq,
    totalDurationSeconds,
    secondsRemaining,
    competition,
    registration,
    onAttemptComplete,
  ]);

  // Countdown tick
  useEffect(() => {
    if (view !== 'play') return;
    if (secondsRemaining <= 0) {
      handleSubmitCompetition();
      return;
    }
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [view, secondsRemaining, handleSubmitCompetition]);

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // -------------------------------------------------------------------------
  // RESULTS & LEADERBOARD VIEW
  // -------------------------------------------------------------------------
  if (view === 'results' && completedAttempt) {
    const leaderboard = buildUpdatedLeaderboard(
      competition,
      registration.participantName,
      registration.college,
      completedAttempt
    );

    return (
      <div className="space-y-6">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-gray-200 text-black hover:border-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Competitions Hub
          </button>

          <button
            type="button"
            onClick={() => {
              setSecondsRemaining(totalDurationSeconds);
              setTabSwitches(0);
              setSelectedAnswers({});
              setExecResultsByProblem({});
              setView('play');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0F5243] hover:bg-[#0B3D32] text-[#FAF8F5] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay Challenge
          </button>
        </div>

        {/* Certificate & Score Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#11221E] text-[#FAF8F5] rounded-3xl p-6 sm:p-8 border border-[#0F5243] relative overflow-hidden shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-emerald-300">
                  <Award className="w-3.5 h-3.5" />
                  Verified Institute Achievement
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">
                  {completedAttempt.badgeEarned}
                </h2>
                <p className="text-xs text-emerald-100/80">
                  {competition.organizerInstitute} · {competition.title}
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 text-right shrink-0">
                <div className="text-[10px] font-mono uppercase text-emerald-200">Rank</div>
                <div className="text-2xl font-extrabold font-mono">
                  #{completedAttempt.rankAchieved}
                </div>
              </div>
            </div>

            <div className="my-6 py-4 border-y border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="text-[10px] font-mono uppercase text-emerald-200/70">Score</div>
                <div className="text-xl font-extrabold font-mono mt-0.5">
                  {completedAttempt.score}/{completedAttempt.maxScore}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-emerald-200/70">Accuracy</div>
                <div className="text-xl font-extrabold font-mono mt-0.5">
                  {completedAttempt.accuracyPercent}%
                </div>
              </div>
              {completedAttempt.codingTotalCases > 0 && (
                <div>
                  <div className="text-[10px] font-mono uppercase text-emerald-200/70">
                    Test Cases
                  </div>
                  <div className="text-xl font-extrabold font-mono mt-0.5">
                    {completedAttempt.codingPassedCases}/{completedAttempt.codingTotalCases}
                  </div>
                </div>
              )}
              {completedAttempt.mcqTotal > 0 && (
                <div>
                  <div className="text-[10px] font-mono uppercase text-emerald-200/70">
                    Domain Qs
                  </div>
                  <div className="text-xl font-extrabold font-mono mt-0.5">
                    {completedAttempt.mcqCorrect}/{completedAttempt.mcqTotal}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/85">
              <div>
                Awarded to <strong className="text-white">{registration.participantName}</strong> (
                {registration.college})
              </div>
              <div className="font-mono text-[11px] text-emerald-200/80">
                Time: {formatClock(completedAttempt.timeTakenSeconds)}
              </div>
            </div>
          </div>

          {/* Live Leaderboard */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-black font-heading flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#D95D39]" />
                Institute Leaderboard Standing
              </h3>
              <span className="text-[10px] font-mono text-gray-500">
                {competition.domain}
              </span>
            </div>
            <div className="divide-y divide-gray-100">
              {leaderboard.map((entry) => (
                <div
                  key={`${entry.rank}-${entry.participantName}`}
                  className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl text-xs ${
                    entry.isCurrentUser ? 'bg-emerald-50 border border-emerald-200 font-bold' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold shrink-0 ${
                        entry.rank === 1
                          ? 'bg-amber-100 text-amber-800'
                          : entry.isCurrentUser
                          ? 'bg-[#0F5243] text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-black">
                        {entry.participantName} {entry.isCurrentUser ? '(You)' : ''}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">{entry.college}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono">
                    <div className="font-bold text-black">
                      {entry.score}/{entry.maxScore}
                    </div>
                    <div className="text-[10px] text-gray-500">{entry.timeTakenLabel}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coding Summary */}
        {completedAttempt.codingSummary.length > 0 && (
          <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-black font-heading flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#0F5243]" />
              Coding Challenge Breakdown
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {completedAttempt.codingSummary.map((item) => (
                <div
                  key={item.problemId}
                  className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-black">{item.title}</div>
                    <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                      Language: {item.language.toUpperCase()} · Runtime: {Math.round(item.runtimeMs)}ms
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                      item.passedCases === item.totalCases
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.passedCases > 0
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {item.passedCases}/{item.totalCases} Passed
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Domain Question Explanations */}
        {completedAttempt.questionReviews.length > 0 && (
          <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-black font-heading flex items-center gap-2">
              <Target className="w-4 h-4 text-[#D95D39]" />
              Domain Challenge Review & Explanations
            </h3>
            <div className="space-y-3">
              {completedAttempt.questionReviews.map((rev, idx) => (
                <div
                  key={rev.questionId}
                  className={`p-4 rounded-2xl border space-y-2 ${
                    rev.isCorrect
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-rose-50/40 border-rose-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500">
                        Q{idx + 1} · {rev.topic}
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-black">{rev.question}</p>
                    </div>
                    {rev.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs space-y-1 pt-1">
                    {!rev.isCorrect && (
                      <div className="text-rose-700">
                        Your choice:{' '}
                        <span className="font-semibold">
                          {rev.selectedOptionIndex >= 0
                            ? rev.options[rev.selectedOptionIndex]
                            : 'Not answered'}
                        </span>
                      </div>
                    )}
                    <div className="text-emerald-800">
                      Correct answer:{' '}
                      <span className="font-semibold">{rev.options[rev.correctOptionIndex]}</span>
                    </div>
                    <p className="text-gray-600 pt-1">{rev.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // ACTIVE CHALLENGE ARENA VIEW
  // -------------------------------------------------------------------------
  const currentQuestion = domainQuestions[currentQuestionIdx];

  return (
    <div className="space-y-5">
      {/* Arena Control Header */}
      <div className="bg-[#11221E] text-[#FAF8F5] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[#0F5243]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-300">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{competition.organizerInstitute}</span>
            <span>·</span>
            <span>{competition.domain}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold font-heading">{competition.title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold border ${
              secondsRemaining <= 120
                ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                : 'bg-white/10 text-white border-white/15'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatClock(secondsRemaining)}
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs border ${
              tabSwitches > 0
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                : 'bg-white/10 text-emerald-200 border-white/15'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Tab Switches: {tabSwitches}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            Exit
          </button>

          <button
            type="button"
            onClick={handleSubmitCompetition}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#D95D39] hover:bg-[#C24B27] text-white transition-colors shadow-xs disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isSubmitting ? 'Grading Entry...' : 'Submit Competition'}
          </button>
        </div>
      </div>

      {/* Hybrid Section Switcher */}
      {hasMcq && hasCoding && (
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-200 w-fit">
          <button
            type="button"
            onClick={() => setActiveSection('domain')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeSection === 'domain'
                ? 'bg-[#0F5243] text-[#FAF8F5]'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            Part 1: Domain Challenge ({Object.keys(selectedAnswers).length}/{domainQuestions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('coding')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeSection === 'coding'
                ? 'bg-[#0F5243] text-[#FAF8F5]'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Part 2: Coding Arena ({codingProblems.length})
          </button>
        </div>
      )}

      {/* DOMAIN CHALLENGE PANEL */}
      {activeSection === 'domain' && hasMcq && currentQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Question Card */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-200 p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-gray-200 text-[11px] font-mono font-bold text-[#0F5243]">
                Question {currentQuestionIdx + 1} of {domainQuestions.length} ·{' '}
                {currentQuestion.topic}
              </span>
              <span className="text-[11px] font-mono text-gray-500">
                {Object.keys(selectedAnswers).length}/{domainQuestions.length} Answered
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-black font-heading leading-snug">
              {currentQuestion.question}
            </h3>

            {currentQuestion.codeSnippet && (
              <pre className="p-4 rounded-2xl bg-[#11221E] text-emerald-100 text-xs font-mono overflow-x-auto">
                <code>{currentQuestion.codeSnippet}</code>
              </pre>
            )}

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedAnswers[currentQuestion.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setSelectedAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))
                    }
                    className={`w-full text-left flex items-start gap-3 p-4 rounded-2xl border text-xs sm:text-sm transition-all ${
                      isSelected
                        ? 'bg-emerald-50 border-[#0F5243] text-black font-semibold shadow-2xs'
                        : 'bg-[#FAF8F5]/60 border-gray-200 text-gray-800 hover:border-black hover:bg-white'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-[#0F5243] text-white'
                          : 'bg-white border border-gray-300 text-gray-600'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <button
                type="button"
                disabled={currentQuestionIdx === 0}
                onClick={() => setCurrentQuestionIdx((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-gray-200 text-gray-700 hover:border-black disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>

              {currentQuestionIdx < domainQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentQuestionIdx((p) => Math.min(domainQuestions.length - 1, p + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#11221E] text-white hover:bg-[#0F5243]"
                >
                  Next Question
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : hasCoding ? (
                <button
                  type="button"
                  onClick={() => setActiveSection('coding')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0F5243] text-white"
                >
                  Proceed to Coding Arena
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitCompetition}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D95D39] text-white hover:bg-[#C24B27]"
                >
                  Submit Final Answers
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-200 p-5 space-y-4 h-fit">
            <h4 className="text-xs font-extrabold uppercase tracking-wider font-mono text-black">
              Challenge Map
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {domainQuestions.map((q, idx) => {
                const answered = selectedAnswers[q.id] !== undefined;
                const active = idx === currentQuestionIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentQuestionIdx(idx)}
                    className={`py-2.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                      active
                        ? 'bg-[#11221E] text-white border-[#11221E]'
                        : answered
                        ? 'bg-emerald-50 text-[#0F5243] border-[#0F5243]/40'
                        : 'bg-[#FAF8F5] text-gray-600 border-gray-200 hover:border-black'
                    }`}
                  >
                    Q{idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-gray-500 leading-relaxed pt-2 border-t border-gray-100">
              All domain scenarios are automatically scored when you click{' '}
              <strong className="text-black">Submit Competition</strong>.
            </div>
          </div>
        </div>
      )}

      {/* MULTI-PROBLEM CODING ARENA PANEL */}
      {activeSection === 'coding' && hasCoding && activeProblem && (
        <div className="space-y-4">
          {/* Problem Switcher Tabs */}
          {codingProblems.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {codingProblems.map((prob, idx) => {
                const exec = execResultsByProblem[prob.id];
                const isSelected = idx === activeProblemIdx;
                return (
                  <button
                    key={prob.id}
                    type="button"
                    onClick={() => setActiveProblemIdx(idx)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                      isSelected
                        ? 'bg-[#11221E] text-[#FAF8F5] border-[#11221E]'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-black'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      P{idx + 1}: {prob.title}
                    </span>
                    {exec && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                          exec.overallPassed
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-400 text-black'
                        }`}
                      >
                        {exec.passedCases}/{exec.totalCases}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Problem Description */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 p-5 space-y-4 max-h-[720px] overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-[#0F5243]">
                  Problem {activeProblemIdx + 1} of {codingProblems.length}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800 border border-gray-200">
                  {activeProblem.difficulty}
                </span>
              </div>

              <h3 className="text-lg font-extrabold text-black font-heading">
                {activeProblem.title}
              </h3>

              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                {activeProblem.description}
              </p>

              <div className="space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider font-mono text-black">
                  Examples
                </div>
                {activeProblem.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[#FAF8F5] border border-gray-200/80 text-xs font-mono space-y-1"
                  >
                    <div>
                      <span className="text-gray-500">Input: </span>
                      <span className="text-black font-semibold">{ex.input}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Output: </span>
                      <span className="text-[#0F5243] font-bold">{ex.output}</span>
                    </div>
                    {ex.explanation && (
                      <div className="font-sans text-[11px] text-gray-600 pt-0.5">
                        {ex.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-extrabold uppercase tracking-wider font-mono text-black">
                  Constraints
                </div>
                <ul className="space-y-1 text-xs font-mono text-gray-600">
                  {activeProblem.constraints.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Live Multi-Language Code Editor & Test Results */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="bg-[#11221E] rounded-3xl border border-[#0F5243] overflow-hidden shadow-md">
                {/* Editor Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-black/25 border-b border-white/10">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(
                      [
                        { id: 'javascript', label: 'JavaScript' },
                        { id: 'python', label: 'Python 3' },
                        { id: 'java', label: 'Java 21' },
                        { id: 'cpp', label: 'C++20' },
                      ] as const
                    ).map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => handleSelectLanguage(activeProblem.id, lang.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold font-mono transition-colors ${
                          activeLanguage === lang.id
                            ? 'bg-[#0F5243] text-white'
                            : 'text-gray-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleResetStarterCode(activeProblem.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-gray-300 hover:text-white hover:bg-white/10"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={handleRunProblemCases}
                      disabled={isRunningCode}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-[#11221E] transition-colors disabled:opacity-60"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {isRunningCode ? 'Running Cases...' : 'Run & Grade Cases'}
                    </button>
                  </div>
                </div>

                {/* Code Input */}
                <textarea
                  value={activeCode}
                  onChange={(e) =>
                    setCodeByProblem((prev) => ({
                      ...prev,
                      [activeProblem.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const target = e.currentTarget;
                      const start = target.selectionStart;
                      const end = target.selectionEnd;
                      const updated =
                        activeCode.substring(0, start) + '  ' + activeCode.substring(end);
                      setCodeByProblem((prev) => ({
                        ...prev,
                        [activeProblem.id]: updated,
                      }));
                      requestAnimationFrame(() => {
                        target.selectionStart = target.selectionEnd = start + 2;
                      });
                    }
                  }}
                  spellCheck={false}
                  rows={15}
                  className="w-full p-4 bg-transparent text-[#FAF8F5] font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y"
                />
              </div>

              {/* Execution Results Panel */}
              <div className="bg-white rounded-3xl border border-gray-200 p-4 space-y-3">
                {!activeExecution ? (
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>
                      Click <strong className="text-black">Run & Grade Cases</strong> to execute
                      your solution against all {activeProblem.testCases.length} sample & hidden
                      test cases.
                    </span>
                    <span className="font-mono text-[11px] text-gray-400">
                      Fn: {activeProblem.functionName}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        {activeExecution.overallPassed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        )}
                        <span className="text-xs font-extrabold text-black">
                          {activeExecution.passedCases} / {activeExecution.totalCases} Test Cases
                          Passed
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-gray-500">
                        {activeExecution.runtimeLabel && <span>{activeExecution.runtimeLabel}</span>}
                        <span>· {Math.round(activeExecution.totalRuntimeMs)} ms</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeExecution.results.map((tc, i) => (
                        <div
                          key={tc.testCaseId}
                          className={`p-2.5 rounded-xl border text-[11px] font-mono space-y-1 ${
                            tc.passed
                              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                              : 'bg-rose-50/70 border-rose-200 text-rose-950'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span>Case #{i + 1}</span>
                            <span>{tc.passed ? 'PASS' : 'FAIL'}</span>
                          </div>
                          <div className="truncate text-gray-700">In: {tc.displayInput}</div>
                          <div>Exp: {tc.displayExpected}</div>
                          <div>
                            Got:{' '}
                            {tc.error
                              ? tc.error
                              : JSON.stringify(tc.actualOutput)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
