'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useUser } from '@/lib/store/user-context';
import { AnimatedTabs, TabItem } from '@/components/ui/AnimatedTabs';
import {
  RealJobPosting,
  PlatformSearchPortal,
  buildPlatformSearchPortals,
  extractSkillsFromJobText,
  scoreJobMatch,
} from '@/lib/jobs/real-jobs';
import type { ApplicationStage } from '@/lib/store/progress-sync';
import {
  Briefcase,
  Building2,
  MapPin,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCw,
  Search,
  Sparkles,
  Copy,
  Check,
  FileSearch,
  Globe,
  Clock,
  Target,
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Trash2,
  Plus,
} from 'lucide-react';

const ROLE_PRESETS = [
  'Fullstack Software Engineer',
  'Backend Software Engineer',
  'Frontend Software Engineer',
  'Data Analyst',
  'Data Scientist',
  'AI/ML Engineer',
  'Cloud & DevOps Engineer',
];

const LOCATION_OPTIONS = [
  { label: 'All Locations', value: '' },
  { label: 'India / Worldwide', value: 'India' },
  { label: 'Remote Only', value: 'Remote' },
];

const APPLICATION_STAGES: ApplicationStage[] = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

export default function JobAnalyzerPage() {
  const {
    profile,
    trackedApplications,
    saveTrackedApplication,
    updateApplicationStatus,
    removeTrackedApplication,
  } = useUser();

  const [activeTab, setActiveTab] = useState<'live-jobs' | 'paste-jd' | 'tracker'>('live-jobs');
  const [manualAppTitle, setManualAppTitle] = useState('');
  const [manualAppCompany, setManualAppCompany] = useState('');
  const [manualAppUrl, setManualAppUrl] = useState('');
  const [manualAppSource, setManualAppSource] = useState('LinkedIn');
  const [roleQuery, setRoleQuery] = useState(
    profile.targetRole || 'Fullstack Software Engineer'
  );
  const [hasEditedRole, setHasEditedRole] = useState(false);
  const [locationFilter, setLocationFilter] = useState('');

  // Live Real Jobs State
  const [jobs, setJobs] = useState<RealJobPosting[]>([]);
  const [portals, setPortals] = useState<PlatformSearchPortal[]>([]);
  const [sourcesSucceeded, setSourcesSucceeded] = useState<string[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);

  // Cover note & Copy state
  const [coverNote, setCoverNote] = useState('');
  const [copiedNote, setCopiedNote] = useState(false);

  // Paste JD Analyzer State (for jobs found manually on LinkedIn / Naukri)
  const [pastedTitle, setPastedTitle] = useState('');
  const [pastedCompany, setPastedCompany] = useState('');
  const [pastedDescription, setPastedDescription] = useState('');
  const [pastedAnalysis, setPastedAnalysis] = useState<{
    requiredSkills: string[];
    matchedSkills: string[];
    missingSkills: string[];
    matchScore: number;
  } | null>(null);

  // Sync role from user profile unless user customized it on this page
  useEffect(() => {
    if (!hasEditedRole && profile.targetRole) {
      setRoleQuery(profile.targetRole);
    }
  }, [profile.targetRole, hasEditedRole]);

  const loadLiveJobs = useCallback(
    async (targetRoleToFetch: string, locToFetch: string) => {
      setIsLoading(true);
      setFetchError(null);
      setCoverNote('');

      // Immediately update multi-platform live search portals (LinkedIn, Naukri, Indeed, Wellfound, Internshala)
      setPortals(
        buildPlatformSearchPortals(
          targetRoleToFetch,
          locToFetch || 'India',
          profile.verifiedSkills || []
        )
      );

      try {
        const params = new URLSearchParams({
          role: targetRoleToFetch,
          location: locToFetch,
          skills: (profile.verifiedSkills || []).join(','),
          atsScore: String(profile.resumeAtsScore || 70),
        });

        const res = await fetch(`/api/jobs/live?${params.toString()}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Unable to load live postings.');
        }

        const fetchedJobs: RealJobPosting[] = Array.isArray(data.jobs) ? data.jobs : [];
        setJobs(fetchedJobs);
        setSourcesSucceeded(Array.isArray(data.sourcesSucceeded) ? data.sourcesSucceeded : []);
        setLastFetchedAt(data.fetchedAt || new Date().toISOString());
        if (Array.isArray(data.portals) && data.portals.length > 0) {
          setPortals(data.portals);
        }
        setSelectedJobId(fetchedJobs[0]?.id || null);
      } catch (err: any) {
        setFetchError(err.message || 'Network error while fetching live job boards.');
        setJobs([]);
        setSelectedJobId(null);
      } finally {
        setIsLoading(false);
      }
    },
    [profile.verifiedSkills, profile.resumeAtsScore]
  );

  useEffect(() => {
    loadLiveJobs(roleQuery, locationFilter);
  }, [roleQuery, locationFilter, loadLiveJobs]);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0] || null;

  const handleRoleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadLiveJobs(roleQuery, locationFilter);
  };

  const handleGenerateCoverNote = (
    jobTitle: string,
    companyName: string,
    matchedSkills: string[]
  ) => {
    const skillsList =
      matchedSkills.length > 0
        ? matchedSkills.join(', ')
        : (profile.verifiedSkills || []).slice(0, 4).join(', ') || 'modern software engineering';
    const projectsPhrase =
      profile.projectsCount > 0
        ? `across ${profile.projectsCount} engineering project${profile.projectsCount > 1 ? 's' : ''}`
        : 'across academic and hands-on engineering projects';
    const eduPhrase = profile.university
      ? ` as a ${profile.degree || 'computer science'} candidate at ${profile.university}`
      : '';

    setCoverNote(
      `Dear Hiring Team at ${companyName || 'the team'},\n\nI am excited to apply for the ${jobTitle || roleQuery} role${eduPhrase}. My verified hands-on experience includes ${skillsList} ${projectsPhrase}.\n\nMy current Placify profile reflects a ${profile.careerReadinessScore}/100 career readiness index${profile.codeSignalScore > 0 ? ` and a Code Signal score of ${profile.codeSignalScore}/850` : ''}, aligned with ${roleQuery} requirements.\n\nThank you for your time and consideration.\n\nSincerely,\n${profile.name || 'Candidate'}`
    );
    setCopiedNote(false);
  };

  const handleCopyCoverNote = () => {
    if (!coverNote) return;
    navigator.clipboard.writeText(coverNote);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  const handleAnalyzePastedJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedDescription.trim()) return;
    const extracted = extractSkillsFromJobText(
      pastedTitle || roleQuery,
      pastedDescription,
      []
    );
    const scored = scoreJobMatch(
      extracted,
      profile.verifiedSkills || [],
      profile.resumeAtsScore || 70
    );
    setPastedAnalysis({
      requiredSkills: extracted,
      ...scored,
    });
    setCoverNote('');
  };

  const handleAddManualApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualAppTitle.trim() || !manualAppCompany.trim()) return;
    saveTrackedApplication({
      id: `manual-${Date.now().toString(36)}`,
      title: manualAppTitle.trim(),
      company: manualAppCompany.trim(),
      location: locationFilter || 'India / Remote',
      source: manualAppSource,
      applyUrl: manualAppUrl.trim() || '#',
      matchScore: profile.careerReadinessScore || 70,
      status: 'Applied',
      notes: '',
    });
    setManualAppTitle('');
    setManualAppCompany('');
    setManualAppUrl('');
  };

  const tabs: TabItem[] = [
    {
      id: 'live-jobs',
      label: `Live Matching Jobs (${jobs.length})`,
      icon: Globe,
    },
    {
      id: 'paste-jd',
      label: 'Check Fit for LinkedIn / Naukri Posting',
      icon: FileSearch,
    },
    {
      id: 'tracker',
      label: `My Applications (${trackedApplications.length})`,
      icon: BookmarkCheck,
      badge: trackedApplications.length > 0 ? 'Synced' : undefined,
    },
  ];

  return (
    <AppShell>
      <div className="space-y-7 max-w-6xl pb-12">
        {/* 1. CLEAR PLAIN-ENGLISH HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-gray-200">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-9 h-9 rounded-xl bg-[#0F5243] text-[#FAF8F5] flex items-center justify-center shadow-xs">
                <Briefcase className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black font-heading">
                Job Finder &amp; Fit Analyzer
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Real Open Postings Only
              </span>
            </div>
            <p className="text-sm text-gray-600 max-w-2xl leading-relaxed">
              Finds <strong>real, currently open jobs</strong> matching your target role (
              <strong className="text-black">{roleQuery}</strong>), shows how well your verified
              skills match before you apply, and connects directly to{' '}
              <strong>LinkedIn, Naukri, Indeed &amp; Internshala</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/skill-gap"
              className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:border-black text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5 transition-colors"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Update My Skills ({profile.verifiedSkills.length})</span>
            </Link>
          </div>
        </div>

        {/* 2. TARGET ROLE & LOCATION CONTROLS */}
        <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
          <form
            onSubmit={handleRoleSearchSubmit}
            className="flex flex-col md:flex-row items-stretch md:items-center gap-3"
          >
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={roleQuery}
                onChange={(e) => {
                  setHasEditedRole(true);
                  setRoleQuery(e.target.value);
                }}
                placeholder="Enter target job role (e.g. Fullstack Software Engineer, Data Analyst)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-medium text-black placeholder:text-gray-400 focus:outline-none focus:border-[#0F5243]"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {LOCATION_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setLocationFilter(opt.value)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    locationFilter === opt.value
                      ? 'bg-[#0F5243] text-[#FAF8F5] border-[#0F5243]'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-black'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isLoading ? 'Searching...' : 'Find Live Jobs'}</span>
              </button>
            </div>
          </form>

          {/* Role Preset Pills */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">
              Quick Role:
            </span>
            {ROLE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setHasEditedRole(true);
                  setRoleQuery(preset);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                  roleQuery.toLowerCase() === preset.toLowerCase()
                    ? 'bg-[#0F5243]/10 text-[#0F5243] border-[#0F5243]/30'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 3. DIRECT LIVE PLATFORM PORTALS (LINKEDIN, NAUKRI, INDEED, WELLFOUND, INTERNSHALA) */}
        <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-black font-heading">
                Open Live Search for &ldquo;{roleQuery}&rdquo; on Major Job Platforms
              </h2>
              <p className="text-xs text-gray-500">
                Direct search links pre-filled with your role &amp; skills so you only browse real, verified listings on Indian and global boards.
              </p>
            </div>
            <span className="text-[11px] font-mono text-gray-500 shrink-0">
              Location: <strong>{locationFilter || 'India / Global'}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {portals.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-3.5 rounded-2xl border border-gray-200 bg-gray-50/70 hover:bg-white hover:border-black transition-all flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-extrabold tracking-tight"
                    style={{ color: portal.accentColor }}
                  >
                    {portal.name}
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white border border-gray-200 text-gray-600">
                    {portal.badge}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 line-clamp-1">{portal.tagline}</p>
                <div className="flex items-center gap-1 text-[11px] font-bold text-black group-hover:underline">
                  <span>View Real Jobs</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* 4. MODE SWITCHER TABS */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <AnimatedTabs
            tabs={tabs}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id)}
            layoutId="jobAnalyzerModeTab"
            variant="pills"
          />

          {activeTab === 'live-jobs' && sourcesSucceeded.length > 0 && (
            <span className="text-[11px] font-mono text-gray-500">
              Live feeds: <strong>{sourcesSucceeded.join(' • ')}</strong>
              {lastFetchedAt
                ? ` · Synced ${new Date(lastFetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </span>
          )}
        </div>

        {/* TAB 1: LIVE REAL POSTINGS & MATCH BREAKDOWN */}
        {activeTab === 'live-jobs' && (
          <>
            {profile.verifiedSkills.length === 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    <strong>Tip:</strong> You haven&apos;t added your skills yet, so match percentages only reflect baseline readiness. Add skills in Skill Gap or upload your resume to see accurate job matches!
                  </span>
                </div>
                <Link
                  href="/skill-gap"
                  className="px-3 py-1.5 rounded-xl bg-amber-900 text-white font-semibold hover:bg-black transition-colors shrink-0 inline-flex items-center gap-1 self-start sm:self-auto"
                >
                  <span>Add Skills</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-32 rounded-2xl bg-white border border-gray-200 p-5 animate-pulse space-y-3"
                    >
                      <div className="h-4 w-2/3 bg-gray-200 rounded" />
                      <div className="h-3 w-1/2 bg-gray-100 rounded" />
                      <div className="h-3 w-1/3 bg-gray-100 rounded" />
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-7 h-80 rounded-2xl bg-white border border-gray-200 p-6 animate-pulse space-y-4">
                  <div className="h-6 w-1/2 bg-gray-200 rounded" />
                  <div className="h-20 w-full bg-gray-100 rounded-xl" />
                  <div className="h-24 w-full bg-gray-100 rounded-xl" />
                </div>
              </div>
            ) : fetchError ? (
              <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-3">
                <p className="text-sm font-bold text-rose-900">
                  Could not reach live job board feeds right now
                </p>
                <p className="text-xs text-gray-600 max-w-md mx-auto">
                  {fetchError}. We do not insert fake/dummy listings—you can retry below or open real jobs directly on LinkedIn and Naukri above.
                </p>
                <button
                  type="button"
                  onClick={() => loadLiveJobs(roleQuery, locationFilter)}
                  className="px-4 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer"
                >
                  Retry Live Fetch
                </button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center space-y-3">
                <p className="text-sm font-bold text-black">
                  No exact open postings matched &ldquo;{roleQuery}&rdquo; in {locationFilter || 'this feed'} right now
                </p>
                <p className="text-xs text-gray-600 max-w-lg mx-auto">
                  Rather than showing dummy jobs, try switching location to <strong>All Locations</strong>, broadening the role keyword, or clicking <strong>LinkedIn Jobs / Naukri.com</strong> above for live regional postings.
                </p>
                {locationFilter && (
                  <button
                    type="button"
                    onClick={() => setLocationFilter('')}
                    className="px-4 py-2 rounded-xl bg-[#0F5243] text-white text-xs font-semibold hover:bg-[#0B4034] cursor-pointer"
                  >
                    Show All Locations
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 5 cols: Real Live Job List */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-gray-500">
                      {jobs.length} Real Matching Postings
                    </h3>
                    <span className="text-[11px] text-gray-400">Sorted by skill match</span>
                  </div>

                  <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
                    {jobs.map((job) => {
                      const isSelected = selectedJob?.id === job.id;
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => {
                            setSelectedJobId(job.id);
                            setCoverNote('');
                          }}
                          className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                            isSelected
                              ? 'border-[#0F5243] bg-white ring-2 ring-[#0F5243]/15 shadow-sm'
                              : 'border-gray-200 bg-white hover:border-gray-400'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="inline-block text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700 mb-1.5">
                                {job.source} • {job.workplaceType}
                              </span>
                              <h4 className="text-sm font-bold text-black line-clamp-2 leading-snug">
                                {job.title}
                              </h4>
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1 flex-wrap">
                                <Building2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="font-semibold text-gray-700">{job.company}</span>
                                <span>•</span>
                                <MapPin className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate max-w-[160px]">{job.location}</span>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                                job.matchScore >= 70
                                  ? 'bg-[#0F5243] text-white'
                                  : job.matchScore >= 45
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {job.matchScore}% Match
                            </span>
                          </div>

                          <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                            <span>
                              <strong className="text-emerald-700">
                                {job.matchedSkills.length}/{job.requiredSkills.length}
                              </strong>{' '}
                              skills matched
                            </span>
                            <span className="font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {job.postedDate}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right 7 cols: Selected Real Job Details & Skill Alignment */}
                {selectedJob && (
                  <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xs sticky top-20">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-gray-100">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#0F5243]/10 text-[#0F5243]">
                            Live on {selectedJob.source}
                          </span>
                          <span className="text-[11px] font-mono text-gray-500">
                            Posted {selectedJob.postedDate}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-black font-heading">
                          {selectedJob.title}
                        </h2>
                        <div className="text-xs font-medium text-gray-600 flex items-center gap-2 flex-wrap">
                          <span>{selectedJob.company}</span>
                          <span>•</span>
                          <span>{selectedJob.location}</span>
                          {selectedJob.salary !== 'Not disclosed by employer' && (
                            <>
                              <span>•</span>
                              <span className="font-semibold text-black">{selectedJob.salary}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end gap-2 shrink-0">
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#0F5243]">
                          {selectedJob.matchScore}% Match
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          {(() => {
                            const isTracked = trackedApplications.some(
                              (a) => a.id === selectedJob.id
                            );
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isTracked) {
                                    removeTrackedApplication(selectedJob.id);
                                  } else {
                                    saveTrackedApplication({
                                      id: selectedJob.id,
                                      title: selectedJob.title,
                                      company: selectedJob.company,
                                      location: selectedJob.location,
                                      source: selectedJob.source,
                                      applyUrl: selectedJob.applyUrl,
                                      matchScore: selectedJob.matchScore,
                                      status: 'Saved',
                                      notes: '',
                                    });
                                  }
                                }}
                                className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                  isTracked
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                    : 'bg-white text-gray-800 border-gray-200 hover:border-black'
                                }`}
                              >
                                {isTracked ? (
                                  <>
                                    <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Tracked</span>
                                  </>
                                ) : (
                                  <>
                                    <Bookmark className="w-3.5 h-3.5" />
                                    <span>Track Job</span>
                                  </>
                                )}
                              </button>
                            );
                          })()}

                          <a
                            href={selectedJob.applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 rounded-xl bg-[#0F5243] hover:bg-[#0B4034] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                          >
                            <span>Apply on {selectedJob.source}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Matched vs Missing Skills Matrix */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Skills You Have ({selectedJob.matchedSkills.length})</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedJob.matchedSkills.length > 0 ? (
                            selectedJob.matchedSkills.map((s) => (
                              <span
                                key={s}
                                className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-emerald-900"
                              >
                                ✓ {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-500">
                              No matching skills detected yet from your profile.
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                          <XCircle className="w-4 h-4 text-rose-500" />
                          <span>Missing From Your Profile ({selectedJob.missingSkills.length})</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedJob.missingSkills.length > 0 ? (
                            selectedJob.missingSkills.map((s) => (
                              <span
                                key={s}
                                className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-xs font-medium text-rose-800"
                              >
                                + {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-emerald-700 font-semibold">
                              100% of extracted skills covered!
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Real Posting Description Preview */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-mono font-semibold text-gray-500 uppercase">
                        Live Posting Excerpt
                      </h4>
                      <div className="text-xs sm:text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100 max-h-56 overflow-y-auto whitespace-pre-line">
                        {selectedJob.description || 'Open the live employer posting link above to view the complete job description.'}
                      </div>
                    </div>

                    {/* Tailored Cover Note Generator */}
                    <div className="pt-4 border-t border-gray-100 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <span className="text-xs font-bold text-black block">
                            Tailored Application Note (Based on Your Profile)
                          </span>
                          <span className="text-[11px] text-gray-500">
                            Draft a quick message referencing your matched skills to paste into your application.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleGenerateCoverNote(
                              selectedJob.title,
                              selectedJob.company,
                              selectedJob.matchedSkills
                            )
                          }
                          className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Draft Cover Note</span>
                        </button>
                      </div>

                      {coverNote && (
                        <div className="space-y-2.5">
                          <textarea
                            rows={6}
                            value={coverNote}
                            onChange={(e) => setCoverNote(e.target.value)}
                            className="w-full p-4 rounded-2xl border border-gray-200 text-xs font-mono text-gray-800 focus:border-[#0F5243] outline-none"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={handleCopyCoverNote}
                              className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:border-black text-xs font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {copiedNote ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Note</span>
                                </>
                              )}
                            </button>

                            <a
                              href={selectedJob.applyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 rounded-xl bg-[#0F5243] text-white text-xs font-semibold hover:bg-[#0B4034] transition-colors inline-flex items-center gap-1.5"
                            >
                              <span>Proceed to {selectedJob.source} Posting</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* TAB 2: PASTE ANY LINKEDIN / NAUKRI JOB DESCRIPTION TO CHECK FIT */}
        {activeTab === 'paste-jd' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAnalyzePastedJob}
              className="lg:col-span-6 bg-white border border-gray-200 rounded-3xl p-6 space-y-4 shadow-2xs"
            >
              <div>
                <h2 className="text-base font-bold text-black font-heading">
                  Paste Any Job Posting from LinkedIn or Naukri
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Copy a real job description from LinkedIn, Naukri, or a company careers page to check your exact skill fit and missing keywords.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pastedTitle}
                  onChange={(e) => setPastedTitle(e.target.value)}
                  placeholder="Job Title (e.g. SDE-1 Backend)"
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
                />
                <input
                  type="text"
                  value={pastedCompany}
                  onChange={(e) => setPastedCompany(e.target.value)}
                  placeholder="Company Name (e.g. Razorpay)"
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
                />
              </div>

              <textarea
                rows={9}
                value={pastedDescription}
                onChange={(e) => setPastedDescription(e.target.value)}
                placeholder="Paste the full job requirements & responsibilities text here..."
                className="w-full p-4 rounded-2xl border border-gray-200 text-xs sm:text-sm text-gray-900 leading-relaxed focus:outline-none focus:border-[#0F5243]"
              />

              <button
                type="submit"
                disabled={!pastedDescription.trim()}
                className="w-full py-3 rounded-xl bg-[#0F5243] hover:bg-[#0B4034] text-white text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer"
              >
                Analyze My Fit Against This Posting
              </button>
            </form>

            <div className="lg:col-span-6 bg-white border border-gray-200 rounded-3xl p-6 space-y-5 shadow-2xs">
              {!pastedAnalysis ? (
                <div className="py-16 text-center space-y-2">
                  <FileSearch className="w-8 h-8 text-gray-400 mx-auto" />
                  <p className="text-sm font-bold text-black">Waiting for Job Description</p>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto">
                    Paste any real job description on the left to instantly see your match %, matched skills, and missing keywords.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                    <div>
                      <span className="text-[11px] font-mono uppercase text-gray-400">
                        Profile Alignment Score
                      </span>
                      <h3 className="text-lg font-bold text-black">
                        {pastedTitle || 'Pasted Job Posting'}
                        {pastedCompany ? ` @ ${pastedCompany}` : ''}
                      </h3>
                    </div>
                    <span className="text-3xl font-black font-mono text-[#0F5243]">
                      {pastedAnalysis.matchScore}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-2">
                      <div className="text-xs font-bold text-emerald-900">
                        ✓ Matched ({pastedAnalysis.matchedSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {pastedAnalysis.matchedSkills.length > 0 ? (
                          pastedAnalysis.matchedSkills.map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded bg-white border border-emerald-200 text-xs font-semibold text-emerald-900"
                            >
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-500">None detected</span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-2">
                      <div className="text-xs font-bold text-rose-900">
                        + Missing ({pastedAnalysis.missingSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {pastedAnalysis.missingSkills.length > 0 ? (
                          pastedAnalysis.missingSkills.map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded bg-white border border-rose-200 text-xs font-medium text-rose-800"
                            >
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-emerald-700 font-semibold">
                            All extracted skills matched!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <Link
                      href="/skill-gap"
                      className="text-xs font-bold text-[#0F5243] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Bridge Missing Skills</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        handleGenerateCoverNote(
                          pastedTitle || roleQuery,
                          pastedCompany || 'the hiring team',
                          pastedAnalysis.matchedSkills
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer"
                    >
                      Generate Cover Note
                    </button>
                  </div>

                  {coverNote && (
                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <textarea
                        rows={5}
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        className="w-full p-3.5 rounded-xl border border-gray-200 text-xs font-mono text-gray-800"
                      />
                      <button
                        type="button"
                        onClick={handleCopyCoverNote}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedNote ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedNote ? 'Copied!' : 'Copy Note'}</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: MY APPLICATIONS TRACKER (SAVED -> APPLIED -> INTERVIEWING -> OFFER) */}
        {activeTab === 'tracker' && (
          <div className="space-y-6">
            {/* Pipeline Summary Counts */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {APPLICATION_STAGES.map((st) => {
                const count = trackedApplications.filter((a) => a.status === st).length;
                return (
                  <div
                    key={st}
                    className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs flex items-center justify-between"
                  >
                    <span className="text-xs font-bold text-gray-600">{st}</span>
                    <span className="text-xl font-black font-heading text-black">{count}</span>
                  </div>
                );
              })}
            </div>

            {/* Quick-Add External Application Form (LinkedIn / Naukri / Careers) */}
            <form
              onSubmit={handleAddManualApplication}
              className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-black font-heading">
                  Log Any External Application (LinkedIn / Naukri / Company Site)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <input
                  type="text"
                  value={manualAppTitle}
                  onChange={(e) => setManualAppTitle(e.target.value)}
                  placeholder="Role Title *"
                  className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
                />
                <input
                  type="text"
                  value={manualAppCompany}
                  onChange={(e) => setManualAppCompany(e.target.value)}
                  placeholder="Company Name *"
                  className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
                />
                <select
                  value={manualAppSource}
                  onChange={(e) => setManualAppSource(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-black bg-white focus:outline-none focus:border-[#0F5243]"
                >
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Naukri">Naukri.com</option>
                  <option value="Indeed">Indeed</option>
                  <option value="Company Portal">Company Portal</option>
                  <option value="Wellfound">Wellfound</option>
                </select>
                <input
                  type="url"
                  value={manualAppUrl}
                  onChange={(e) => setManualAppUrl(e.target.value)}
                  placeholder="Posting URL (optional)"
                  className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-black focus:outline-none focus:border-[#0F5243]"
                />
                <button
                  type="submit"
                  disabled={!manualAppTitle.trim() || !manualAppCompany.trim()}
                  className="px-4 py-2 rounded-xl bg-[#0F5243] hover:bg-[#0B4034] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Pipeline</span>
                </button>
              </div>
            </form>

            {/* Tracked Applications List */}
            {trackedApplications.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-10 text-center space-y-2">
                <Bookmark className="w-8 h-8 text-gray-400 mx-auto" />
                <p className="text-sm font-bold text-black">No tracked applications yet</p>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  Click <strong>&ldquo;Track Job&rdquo;</strong> on any open posting in Tab 1 or log an external LinkedIn/Naukri application above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {trackedApplications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                            {app.source}
                          </span>
                          <span className="text-[11px] font-mono text-gray-400">
                            Updated {new Date(app.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-black mt-1">{app.title}</h4>
                        <p className="text-xs text-gray-600">
                          <strong>{app.company}</strong> • {app.location}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {APPLICATION_STAGES.map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateApplicationStatus(app.id, st)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                              app.status === st
                                ? st === 'Offer'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : st === 'Rejected'
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-[#0F5243] text-white border-[#0F5243]'
                                : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-black'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-gray-100">
                      <input
                        type="text"
                        value={app.notes}
                        onChange={(e) => updateApplicationStatus(app.id, app.status, e.target.value)}
                        placeholder="Add interview date, referral name, or follow-up notes..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-[#0F5243]"
                      />

                      <div className="flex items-center gap-2 shrink-0">
                        {app.applyUrl && app.applyUrl !== '#' && (
                          <a
                            href={app.applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-[#0F5243] hover:border-[#0F5243] inline-flex items-center gap-1"
                          >
                            <span>Posting</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => removeTrackedApplication(app.id)}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                          title="Remove from tracker"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
