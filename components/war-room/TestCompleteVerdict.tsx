'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Code2, FileCheck2, ArrowRight, RotateCcw } from 'lucide-react';
import type { PlacementDriveSession } from '@/lib/placement-war-room/types';
import { CompanyLogo } from './CompanyLogos';

interface TestCompleteVerdictProps {
  session: PlacementDriveSession;
  onContinueToInterview: () => void;
  onRestart: () => void;
}

export function TestCompleteVerdict({
  session,
  onContinueToInterview,
  onRestart,
}: TestCompleteVerdictProps) {
  const { company, round1, round2, candidateName } = session;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Assessment Completed</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-black font-heading">
            {company.name} — Test Mode Scorecard
          </h2>
          <p className="text-xs text-gray-600">
            Candidate: <strong>{candidateName}</strong> • {company.roleTitle}
          </p>
        </div>

        <CompanyLogo companyKey={company.key} size="md" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
            <FileCheck2 className="w-4 h-4 text-black" />
            <span>Round 1: Screening Test</span>
          </div>
          {round1 ? (
            <>
              <div className="text-2xl font-black text-black font-mono">
                {round1.score} / {round1.totalPossible}
              </div>
              <p className="text-xs text-gray-600">
                Correct: {round1.correctCount} • Wrong: {round1.wrongCount} • Cutoff:{' '}
                {company.round1CutoffPercent}%
              </p>
            </>
          ) : (
            <p className="text-xs text-gray-500 italic">Skipped (jumped directly to Coding)</p>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
            <Code2 className="w-4 h-4 text-black" />
            <span>Round 2: Speed Coding</span>
          </div>
          {round2 ? (
            <>
              <div className="text-2xl font-black text-black font-mono">
                {round2.passedCases} / {round2.totalCases} Cases
              </div>
              <p className="text-xs text-gray-600">
                Language: {round2.language.toUpperCase()} • Runtime: {round2.runtimeMs}ms
              </p>
            </>
          ) : (
            <p className="text-xs text-gray-500 italic">Not attempted</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onRestart}
          className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:border-black text-xs font-bold text-black flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Back to War Room Lobby</span>
        </button>

        <button
          type="button"
          onClick={onContinueToInterview}
          className="px-5 py-2.5 rounded-xl bg-black hover:bg-gray-800 text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <span>Continue to Live Proctored Interview (R3 &amp; R4)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
