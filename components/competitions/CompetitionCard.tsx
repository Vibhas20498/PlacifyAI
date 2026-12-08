'use client';

import React from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Code2,
  GraduationCap,
  Layers,
  MapPin,
  Play,
  Sparkles,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  CompetitionAttemptRecord,
  CompetitionItem,
  CompetitionRegistration,
} from '@/lib/competitions/types';

interface CompetitionCardProps {
  competition: CompetitionItem;
  registration?: CompetitionRegistration;
  latestAttempt?: CompetitionAttemptRecord;
  isRecommendedDomain: boolean;
  onInspect: (competition: CompetitionItem) => void;
  onQuickPlay: (competition: CompetitionItem) => void;
}

export function CompetitionCard({
  competition,
  registration,
  latestAttempt,
  isRecommendedDomain,
  onInspect,
  onQuickPlay,
}: CompetitionCardProps) {
  const formatMeta =
    competition.format === 'coding'
      ? {
          label: 'Coding Contest',
          icon: Code2,
          badgeClass: 'bg-[#0F5243]/10 text-[#0F5243] border-[#0F5243]/25',
        }
      : competition.format === 'hybrid'
      ? {
          label: 'Hybrid Sprint',
          icon: Layers,
          badgeClass: 'bg-[#11221E] text-[#FAF8F5] border-[#11221E]',
        }
      : {
          label: 'Domain Challenge',
          icon: Target,
          badgeClass: 'bg-[#D95D39]/12 text-[#B84725] border-[#D95D39]/25',
        };

  const FormatIcon = formatMeta.icon;

  const difficultyClass =
    competition.difficulty === 'Advanced'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : competition.difficulty === 'Intermediate'
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  const codingCount = competition.codingProblems?.length || 0;
  const questionCount = competition.domainQuestions?.length || 0;

  return (
    <div
      className={`group flex flex-col justify-between bg-white rounded-2xl border p-5 transition-all duration-200 shadow-2xs hover:shadow-md ${
        isRecommendedDomain
          ? 'border-[#0F5243]/40 hover:border-[#0F5243]'
          : 'border-gray-200/90 hover:border-black'
      }`}
    >
      <div className="space-y-4">
        {/* Top Institute & Format Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-gray-200 flex items-center justify-center text-[#0F5243] shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-extrabold text-black truncate">
                  {competition.organizerInstitute}
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 border border-gray-200">
                  {competition.instituteTier}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500 truncate mt-0.5">
                <span className="truncate">{competition.organizerClub}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  <MapPin className="w-3 h-3" />
                  {competition.city}
                </span>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${formatMeta.badgeClass}`}
          >
            <FormatIcon className="w-3 h-3" />
            {formatMeta.label}
          </span>
        </div>

        {/* Recommendation / Status Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded-md bg-[#FAF8F5] text-gray-700 border border-gray-200">
            {competition.domain}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${difficultyClass}`}>
            {competition.difficulty}
          </span>
          {isRecommendedDomain && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-[#0F5243] border border-[#0F5243]/25">
              <Sparkles className="w-3 h-3" />
              Domain Match
            </span>
          )}
          {competition.isUserCreated && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
              Host Created
            </span>
          )}
        </div>

        {/* Title & Summary */}
        <div>
          <h3 className="text-base font-extrabold text-black font-heading leading-snug group-hover:text-[#0F5243] transition-colors">
            {competition.title}
          </h3>
          <p className="text-xs text-gray-600 mt-1.5 leading-relaxed line-clamp-2">
            {competition.subtitle}
          </p>
        </div>

        {/* Format Breakdown Strip */}
        <div className="flex items-center gap-3 text-[11px] font-medium text-gray-600 bg-[#FAF8F5] border border-gray-200/70 rounded-xl px-3 py-2 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gray-500" />
            {competition.durationMinutes} mins
          </span>
          <span>·</span>
          {codingCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-black">
              <Code2 className="w-3.5 h-3.5 text-[#0F5243]" />
              {codingCount} Coding {codingCount === 1 ? 'Problem' : 'Problems'}
            </span>
          )}
          {codingCount > 0 && questionCount > 0 && <span>+</span>}
          {questionCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-black">
              <Target className="w-3.5 h-3.5 text-[#D95D39]" />
              {questionCount} Domain Qs
            </span>
          )}
        </div>

        {/* Skills Tested */}
        <div className="flex flex-wrap gap-1.5">
          {competition.skillsTested.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 border border-gray-200/70"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Footer: Prize, Status & CTA */}
      <div className="pt-4 mt-4 border-t border-gray-100 space-y-3">
        <div className="flex items-center justify-between text-[11px] text-gray-500 gap-2">
          <span className="inline-flex items-center gap-1 truncate text-gray-700 font-medium">
            <Award className="w-3.5 h-3.5 text-[#D95D39] shrink-0" />
            <span className="truncate">{competition.prizePool}</span>
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 font-mono">
            <Users className="w-3.5 h-3.5" />
            {competition.participantsCount.toLocaleString()}
          </span>
        </div>

        {latestAttempt ? (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-900 font-bold truncate">
              <Trophy className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">
                {latestAttempt.accuracyPercent}% · Rank #{latestAttempt.rankAchieved}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-700 shrink-0">
              {latestAttempt.badgeEarned}
            </span>
          </div>
        ) : registration ? (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0F5243]/8 border border-[#0F5243]/25 text-xs text-[#0F5243] font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Registered ({registration.preferredLanguage.toUpperCase()})
            </span>
            <span className="text-[10px] font-mono">{competition.deadlineLabel}</span>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          {registration ? (
            <button
              type="button"
              onClick={() => onQuickPlay(competition)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#0F5243] hover:bg-[#0B3D32] text-[#FAF8F5] transition-colors shadow-xs"
            >
              <Play className="w-3.5 h-3.5" />
              {latestAttempt ? 'Replay Challenge' : 'Play Challenge Now'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onInspect(competition)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#11221E] hover:bg-[#0F5243] text-[#FAF8F5] transition-colors shadow-xs"
            >
              Register & Play
            </button>
          )}
          <button
            type="button"
            onClick={() => onInspect(competition)}
            className="px-3 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:text-black hover:border-black bg-white transition-colors"
          >
            {latestAttempt ? 'Results' : 'Brief'}
          </button>
        </div>
      </div>
    </div>
  );
}
