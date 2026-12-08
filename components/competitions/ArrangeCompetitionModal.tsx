'use client';

import React, { useState } from 'react';
import { GraduationCap, PlusCircle, X } from 'lucide-react';
import {
  COMPETITION_DOMAINS,
  type CompetitionDifficulty,
  type CompetitionDomain,
  type CompetitionFormat,
  type CompetitionItem,
  type InstituteTier,
} from '@/lib/competitions/types';
import { getDefaultContentForArrangedCompetition } from '@/lib/competitions/data';

interface ArrangeCompetitionModalProps {
  open: boolean;
  defaultCollege: string;
  onClose: () => void;
  onCreateCompetition: (item: CompetitionItem) => void;
}

export function ArrangeCompetitionModal({
  open,
  defaultCollege,
  onClose,
  onCreateCompetition,
}: ArrangeCompetitionModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [organizerInstitute, setOrganizerInstitute] = useState(
    defaultCollege || 'Campus Engineering Institute'
  );
  const [organizerClub, setOrganizerClub] = useState('Placement & Coding Cell');
  const [city, setCity] = useState('Pune, MH');
  const [instituteTier, setInstituteTier] = useState<InstituteTier>('Premier Autonomous');
  const [domain, setDomain] = useState<CompetitionDomain>('Coding & DSA');
  const [format, setFormat] = useState<CompetitionFormat>('coding');
  const [difficulty, setDifficulty] = useState<CompetitionDifficulty>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState<number>(25);
  const [prizePool, setPrizePool] = useState('Institute Winner Certificate + Campus Leaderboard Seal');
  const [skillsInput, setSkillsInput] = useState('DSA, Problem Solving, Clean Code');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organizerInstitute.trim()) {
      setError('Competition Title and Host Institute Name are required.');
      return;
    }

    const content = getDefaultContentForArrangedCompetition(domain, format);
    const id = `custom-${Date.now()}`;
    const skills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newCompetition: CompetitionItem = {
      id,
      slug: id,
      title: title.trim(),
      subtitle:
        subtitle.trim() ||
        `Campus challenge arranged by ${organizerInstitute.trim()} (${organizerClub.trim()}) in ${domain}.`,
      organizerInstitute: organizerInstitute.trim(),
      organizerClub: organizerClub.trim() || 'Tech Society',
      city: city.trim() || 'India',
      instituteTier,
      domain,
      targetRoles: [],
      format,
      difficulty,
      status: 'Live Now',
      startDateLabel: 'Just Published',
      deadlineLabel: 'Open This Week',
      durationMinutes: Number(durationMinutes) || 25,
      participantsCount: 1,
      prizePool: prizePool.trim() || 'Campus Merit Certificate',
      skillsTested: skills.length > 0 ? skills : [domain, difficulty],
      rules: [
        `Hosted by ${organizerInstitute.trim()} (${organizerClub.trim()}).`,
        'Supports live browser grading across multiple languages and domain scenarios.',
      ],
      codingProblems: content.codingProblems,
      domainQuestions: content.domainQuestions,
      baselineLeaderboard: [
        {
          rank: 1,
          participantName: 'Campus Benchmark Bot',
          college: organizerInstitute.trim(),
          score: format === 'domain-challenge' ? 85 : 165,
          maxScore: format === 'domain-challenge' ? 100 : 200,
          timeTakenLabel: '14m 20s',
          badge: 'Top 10% Finalist',
        },
      ],
      isUserCreated: true,
    };

    onCreateCompetition(newCompetition);
    setTitle('');
    setSubtitle('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF8F5] border-b border-gray-200 rounded-t-3xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F5243] text-[#FAF8F5] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-black font-heading">
                Arrange a College / Institute Competition
              </h2>
              <p className="text-[11px] text-gray-500">
                Publish a coding contest or domain challenge for your campus cohort.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-gray-500 hover:text-black hover:bg-white transition-colors"
            aria-label="Close Arrange Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Competition Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. PICT InC Annual Coding Hackathon"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Host Institute / College *
              </label>
              <input
                type="text"
                value={organizerInstitute}
                onChange={(e) => setOrganizerInstitute(e.target.value)}
                placeholder="e.g. PICT Pune"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Organizing Club / Department
              </label>
              <input
                type="text"
                value={organizerClub}
                onChange={(e) => setOrganizerClub(e.target.value)}
                placeholder="e.g. IEEE Student Branch"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                City / Campus Location
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune, MH"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Institute Tier
              </label>
              <select
                value={instituteTier}
                onChange={(e) => setInstituteTier(e.target.value as InstituteTier)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black bg-white focus:outline-none focus:border-[#0F5243]"
              >
                <option value="IIT / IISc">IIT / IISc</option>
                <option value="NIT / IIIT">NIT / IIIT</option>
                <option value="Premier Autonomous">Premier Autonomous</option>
                <option value="Engineering University">Engineering University</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Domain Track
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value as CompetitionDomain)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black bg-white focus:outline-none focus:border-[#0F5243]"
              >
                {COMPETITION_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Challenge Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as CompetitionFormat)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black bg-white focus:outline-none focus:border-[#0F5243]"
              >
                <option value="coding">Coding Contest (Multi-Language IDE)</option>
                <option value="domain-challenge">Domain Challenge (Scenario MCQs)</option>
                <option value="hybrid">Hybrid Sprint (Domain Qs + Coding)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as CompetitionDifficulty)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black bg-white focus:outline-none focus:border-[#0F5243]"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={10}
                max={90}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Description / Summary
              </label>
              <textarea
                rows={2}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Brief overview of what students will solve..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Skills Tested (comma-separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Prize / Recognition
              </label>
              <input
                type="text"
                value={prizePool}
                onChange={(e) => setPrizePool(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
              />
            </div>
          </div>

          {error && <div className="text-xs font-semibold text-rose-600">{error}</div>}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:text-black"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F5243] hover:bg-[#0B3D32] text-[#FAF8F5] shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              Publish Competition
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
