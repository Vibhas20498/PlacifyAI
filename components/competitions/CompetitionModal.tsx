'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Code2,
  GraduationCap,
  MapPin,
  Play,
  ShieldCheck,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type {
  CodingLanguage,
  CompetitionAttemptRecord,
  CompetitionItem,
  CompetitionRegistration,
} from '@/lib/competitions/types';
import { buildUpdatedLeaderboard } from '@/lib/competitions/storage';

interface CompetitionModalProps {
  competition: CompetitionItem | null;
  registration?: CompetitionRegistration;
  latestAttempt?: CompetitionAttemptRecord;
  defaultName: string;
  defaultEmail: string;
  defaultCollege: string;
  defaultRole: string;
  onClose: () => void;
  onRegister: (
    competitionId: string,
    payload: {
      participantName: string;
      email: string;
      college: string;
      targetRole: string;
      preferredLanguage: CodingLanguage;
    },
    launchImmediately: boolean
  ) => void;
  onLaunchArena: (competition: CompetitionItem, mode: 'play' | 'results') => void;
}

export function CompetitionModal({
  competition,
  registration,
  latestAttempt,
  defaultName,
  defaultEmail,
  defaultCollege,
  defaultRole,
  onClose,
  onRegister,
  onLaunchArena,
}: CompetitionModalProps) {
  const [participantName, setParticipantName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [college, setCollege] = useState(defaultCollege);
  const [preferredLanguage, setPreferredLanguage] = useState<CodingLanguage>(
    registration?.preferredLanguage || 'python'
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setParticipantName(registration?.participantName || defaultName || 'Placement Aspirant');
    setEmail(registration?.email || defaultEmail || '');
    setCollege(registration?.college || defaultCollege || 'Campus Engineering Institute');
    setPreferredLanguage(registration?.preferredLanguage || 'python');
    setFormError(null);
  }, [competition, registration, defaultName, defaultEmail, defaultCollege]);

  if (!competition) return null;

  const leaderboard = buildUpdatedLeaderboard(
    competition,
    participantName,
    college,
    latestAttempt
  );

  const handleSubmitRegistration = (launchImmediately: boolean) => {
    if (!participantName.trim()) {
      setFormError('Please enter your full name for the competition certificate.');
      return;
    }
    if (!college.trim()) {
      setFormError('Please enter your college or institute name.');
      return;
    }
    setFormError(null);
    onRegister(
      competition.id,
      {
        participantName: participantName.trim(),
        email: email.trim(),
        college: college.trim(),
        targetRole: defaultRole || 'Fullstack Software Engineer',
        preferredLanguage,
      },
      launchImmediately
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-[#FAF8F5] border-b border-gray-200 rounded-t-3xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F5243]">
                <GraduationCap className="w-4 h-4" />
                {competition.organizerInstitute}
              </span>
              <span className="text-gray-300">·</span>
              <span className="text-xs text-gray-600">{competition.organizerClub}</span>
              <span className="text-gray-300">·</span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                <MapPin className="w-3.5 h-3.5" />
                {competition.city}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-black font-heading">
              {competition.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-gray-500 hover:text-black hover:bg-white border border-transparent hover:border-gray-200 transition-colors"
            aria-label="Close Competition Details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Brief & Specs */}
          <p className="text-sm text-gray-700 leading-relaxed">{competition.subtitle}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
              <div className="text-[10px] font-mono uppercase text-gray-500">Domain Track</div>
              <div className="text-xs font-bold text-black mt-1">{competition.domain}</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
              <div className="text-[10px] font-mono uppercase text-gray-500">Duration</div>
              <div className="text-xs font-bold text-black mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#0F5243]" />
                {competition.durationMinutes} Minutes
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
              <div className="text-[10px] font-mono uppercase text-gray-500">Format</div>
              <div className="text-xs font-bold text-black mt-1 flex items-center gap-1">
                {competition.codingProblems?.length ? (
                  <Code2 className="w-3.5 h-3.5 text-[#0F5243]" />
                ) : (
                  <Target className="w-3.5 h-3.5 text-[#D95D39]" />
                )}
                {competition.codingProblems?.length
                  ? `${competition.codingProblems.length} Coding`
                  : ''}
                {competition.codingProblems?.length && competition.domainQuestions?.length
                  ? ' + '
                  : ''}
                {competition.domainQuestions?.length
                  ? `${competition.domainQuestions.length} Domain Qs`
                  : ''}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-gray-200/80">
              <div className="text-[10px] font-mono uppercase text-gray-500">Difficulty</div>
              <div className="text-xs font-bold text-black mt-1">{competition.difficulty}</div>
            </div>
          </div>

          {/* Rewards & Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-gray-200 bg-white space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-black font-mono">
                <Award className="w-4 h-4 text-[#D95D39]" />
                Rewards & Recognition
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">{competition.prizePool}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {competition.skillsTested.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-gray-200 bg-white space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-black font-mono">
                <ShieldCheck className="w-4 h-4 text-[#0F5243]" />
                Challenge Rules
              </div>
              <ul className="space-y-1.5 text-xs text-gray-700">
                {competition.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#0F5243] font-bold">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Institute Leaderboard Snapshot */}
          <div className="p-4 rounded-2xl border border-gray-200 bg-[#FAF8F5] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-black font-mono flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#D95D39]" />
                Live Institute Leaderboard
              </span>
              <span className="text-[11px] text-gray-500 font-mono">
                {competition.participantsCount.toLocaleString()} Contenders
              </span>
            </div>
            <div className="divide-y divide-gray-200/70 bg-white rounded-xl border border-gray-200 overflow-hidden">
              {leaderboard.slice(0, 5).map((entry) => (
                <div
                  key={`${entry.rank}-${entry.participantName}`}
                  className={`flex items-center justify-between px-3.5 py-2 text-xs ${
                    entry.isCurrentUser ? 'bg-emerald-50 font-bold text-[#0F5243]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 font-mono font-bold text-gray-500">#{entry.rank}</span>
                    <div className="min-w-0">
                      <div className="truncate text-black">
                        {entry.participantName}{' '}
                        {entry.isCurrentUser && (
                          <span className="text-[10px] font-mono text-[#0F5243]">(You)</span>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">{entry.college}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono">
                    <span className="hidden sm:inline text-[10px] text-gray-500">
                      {entry.timeTakenLabel}
                    </span>
                    <span className="font-bold text-black">
                      {entry.score}/{entry.maxScore}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Registration Form OR Play Controls */}
          {!registration ? (
            <div className="p-5 rounded-2xl border-2 border-[#0F5243]/25 bg-emerald-50/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-black font-heading">
                  Register Your Entry — {competition.organizerInstitute}
                </h3>
                <span className="text-[11px] font-mono text-[#0F5243] font-semibold">
                  Free Campus Access
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-black focus:outline-none focus:border-[#0F5243]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    College / Institute *
                  </label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. COEP Tech Pune"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-black focus:outline-none focus:border-[#0F5243]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Email (Optional for Cross-Device Sync)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-black focus:outline-none focus:border-[#0F5243]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Preferred Language
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as CodingLanguage)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-black focus:outline-none focus:border-[#0F5243]"
                  >
                    <option value="python">Python 3</option>
                    <option value="javascript">JavaScript (ES6)</option>
                    <option value="java">Java (JDK 21)</option>
                    <option value="cpp">C++20 (GCC 14.2)</option>
                  </select>
                </div>
              </div>

              {formError && (
                <div className="text-xs font-semibold text-rose-600">{formError}</div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleSubmitRegistration(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F5243] hover:bg-[#0B3D32] text-[#FAF8F5] transition-colors shadow-xs"
                >
                  <Play className="w-3.5 h-3.5" />
                  Register & Start Challenge
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitRegistration(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-gray-50 text-black border border-gray-300 transition-colors"
                >
                  Register for Later
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-center gap-2.5 text-xs text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-[#0F5243] shrink-0" />
                <div>
                  <div className="font-extrabold">
                    Registered as {registration.participantName} ({registration.college})
                  </div>
                  <div className="text-[11px] text-emerald-800">
                    Preferred compiler: {registration.preferredLanguage.toUpperCase()}
                    {latestAttempt
                      ? ` · Best recorded score: ${latestAttempt.score}/${latestAttempt.maxScore} (${latestAttempt.badgeEarned})`
                      : ''}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {latestAttempt && (
                  <button
                    type="button"
                    onClick={() => onLaunchArena(competition, 'results')}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-black border border-gray-300 hover:border-black transition-colors"
                  >
                    View Scoreboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onLaunchArena(competition, 'play')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F5243] hover:bg-[#0B3D32] text-[#FAF8F5] transition-colors shadow-xs"
                >
                  <Play className="w-3.5 h-3.5" />
                  {latestAttempt ? 'Replay Challenge' : 'Enter Live Arena'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
