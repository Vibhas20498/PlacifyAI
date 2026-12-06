'use client';

import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, Eye } from 'lucide-react';
import type { SuspiciousActivityEvent } from '@/lib/placement-war-room/types';

interface ProctorActivityPanelProps {
  isProctorReady: boolean;
  integrityScore: number;
  events: SuspiciousActivityEvent[];
}

export function ProctorActivityPanel({
  isProctorReady,
  integrityScore,
  events,
}: ProctorActivityPanelProps) {
  return (
    <div className="space-y-3">
      {!isProctorReady && (
        <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 text-amber-950 flex items-start gap-3 text-xs shadow-xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-amber-900">
              Compulsory Camera &amp; Microphone Verification Required
            </div>
            <p className="text-amber-800 leading-relaxed">
              This interview requires your webcam and microphone to stay enabled for live proctoring and gaze verification. Click <strong>Enable Camera &amp; Mic</strong> in your video tile above to unlock answer submission.
            </p>
          </div>
        </div>
      )}

      {isProctorReady && events.length === 0 && (
        <div className="px-4 py-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 text-emerald-900 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Live AI Proctor Active — Gaze, Camera, Mic &amp; Focus Verified</span>
          </div>
          <span className="font-mono font-bold text-emerald-700 shrink-0">
            Trust: {integrityScore}%
          </span>
        </div>
      )}

      {events.length > 0 && (
        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/75 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-rose-900">
              <Eye className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Suspicious Activity Log ({events.length} Flag{events.length > 1 ? 's' : ''})</span>
            </div>
            <span
              className={`font-mono font-bold px-2 py-0.5 rounded-full text-[11px] ${
                integrityScore >= 75
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-200 text-rose-900'
              }`}
            >
              Integrity Score: {integrityScore}%
            </span>
          </div>

          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {events.slice(0, 5).map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-xl bg-white/85 border border-rose-100"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      ev.severity === 'high' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="font-bold text-gray-900">{ev.label}: </span>
                    <span className="text-gray-600 truncate">{ev.detail}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-gray-400 shrink-0">
                  {new Date(ev.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
