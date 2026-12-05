'use client';

import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useUser } from '@/lib/store/user-context';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  Target,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function LearningRoadmapPage() {
  const { roadmap, toggleRoadmapNode, profile, skillGaps } = useUser();

  const completedCount = roadmap.filter((r) => r.status === 'completed').length;
  const progressPct = Math.round((completedCount / roadmap.length) * 100);

  const activeMissingGaps = skillGaps.filter(
    (g) => g.targetProficiency > g.currentProficiency
  );

  return (
    <AppShell>
      <div className="space-y-8 max-w-5xl pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-black font-heading">
              Learning Roadmap Route
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Sequenced curriculum path tailored for <strong>{profile.targetRole}</strong> — synced with your Skill Gap progress across devices.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-black">
              {completedCount}/{roadmap.length} Modules ({progressPct}%)
            </span>
          </div>
        </div>

        {/* Dynamic Skill-Gap Bridge Banner */}
        <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F5243] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Synced with Your Skill Gap Analysis</span>
            </div>
            {activeMissingGaps.length > 0 ? (
              <p className="text-xs text-gray-600 leading-relaxed">
                This roadmap automatically prioritizes your{' '}
                <strong className="text-black">{activeMissingGaps.length} remaining skill gaps</strong>{' '}
                ({activeMissingGaps.slice(0, 3).map((g) => g.skill).join(', ')}
                {activeMissingGaps.length > 3 ? '...' : ''}). Click any module circle on the left to mark it complete.
              </p>
            ) : (
              <p className="text-xs text-emerald-800 font-medium">
                All core benchmarks for {profile.targetRole} are currently covered! Use these modules for deep interview revision.
              </p>
            )}
          </div>

          <Link
            href="/skill-gap"
            className="px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:border-black text-xs font-semibold text-black inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
          >
            <Target className="w-3.5 h-3.5 text-[#0F5243]" />
            <span>View Skill Gaps</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Roadmap Milestones Feed */}
        <div className="relative pl-6 sm:pl-8 border-l-2 border-gray-200 space-y-8">
          {roadmap.map((node) => {
            const isCompleted = node.status === 'completed';
            const isInProgress = node.status === 'in-progress';
            const linkedGaps = activeMissingGaps.filter(
              (g) => g.recommendedRoadmapNodeId === node.id
            );

            return (
              <div key={node.id} className="relative group">
                {/* Node Status Indicator on vertical line */}
                <button
                  onClick={() => toggleRoadmapNode(node.id)}
                  className={`absolute -left-[37px] sm:-left-[45px] top-4 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isCompleted
                      ? 'bg-[#0F5243] text-white'
                      : isInProgress
                      ? 'bg-white border-2 border-[#0F5243] text-[#0F5243] ring-4 ring-[#0F5243]/10'
                      : 'bg-white border border-gray-300 text-gray-400 hover:border-[#0F5243]'
                  }`}
                  title="Click to cycle status (Pending → In Progress → Completed)"
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <span className="font-mono text-xs font-bold">{node.stageNumber}</span>
                  )}
                </button>

                {/* Milestone Card */}
                <div
                  className={`bg-white border rounded-2xl p-6 transition-all space-y-4 shadow-2xs ${
                    isCompleted
                      ? 'border-emerald-200'
                      : linkedGaps.length > 0
                      ? 'border-[#D95D39]/40 group-hover:border-[#0F5243]'
                      : 'border-gray-200 group-hover:border-black'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          isCompleted
                            ? 'bg-[#0F5243] text-white'
                            : isInProgress
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {node.status.replace('-', ' ')}
                      </span>
                      <h3 className="text-lg font-bold text-black font-heading">{node.title}</h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-gray-500">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{node.durationWeeks} Weeks</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRoadmapNode(node.id)}
                        className="px-2.5 py-1 rounded-lg border border-gray-200 hover:border-black text-[11px] font-semibold text-gray-700 cursor-pointer"
                      >
                        {isCompleted ? 'Completed ✓' : isInProgress ? 'Mark Done' : 'Start Module'}
                      </button>
                    </div>
                  </div>

                  {/* Highlight Missing Skills Bridged by This Module */}
                  {linkedGaps.length > 0 && !isCompleted && (
                    <div className="flex items-center gap-2 flex-wrap p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                      <span className="text-[11px] font-bold text-amber-900">
                        Bridges your gaps:
                      </span>
                      {linkedGaps.map((g) => (
                        <span
                          key={g.id}
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-amber-300 text-amber-950"
                        >
                          {g.skill} (+{g.targetProficiency - g.currentProficiency}% needed)
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {node.description}
                  </p>

                  {/* Learning Outcomes */}
                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <div className="text-xs font-semibold text-gray-700 font-mono uppercase">
                      Core Learning Outcomes
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
                      {node.learningOutcomes.map((outcome, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5243] shrink-0" />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Curated Resources */}
                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <div className="text-xs font-semibold text-gray-700 font-mono uppercase">
                      Curated Study Syllabi &amp; Practice References
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {node.curatedResources.map((res, idx) => (
                        <a
                          key={idx}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-medium text-black transition-colors"
                        >
                          <BookOpen className="w-3 h-3 text-gray-600" />
                          <span>{res.title}</span>
                          <span className="text-[10px] text-gray-400 font-mono">({res.source})</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
