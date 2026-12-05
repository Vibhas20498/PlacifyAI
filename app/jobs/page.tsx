'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useUser } from '@/lib/store/user-context';
import {
  RealJobPosting,
  PlatformSearchPortal,
  buildPlatformSearchPortals,
} from '@/lib/jobs/real-jobs';
import {
  Building2,
  MapPin,
  ExternalLink,
  ArrowRight,
  RefreshCw,
  Clock,
  Globe,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react';

export default function JobsPage() {
  const {
    profile,
    trackedApplications,
    saveTrackedApplication,
    removeTrackedApplication,
  } = useUser();
  const targetRole = profile.targetRole || 'Fullstack Software Engineer';

  const [jobs, setJobs] = useState<RealJobPosting[]>([]);
  const [portals, setPortals] = useState<PlatformSearchPortal[]>(() =>
    buildPlatformSearchPortals(targetRole, 'India', profile.verifiedSkills || [])
  );
  const [sourcesSucceeded, setSourcesSucceeded] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setPortals(
      buildPlatformSearchPortals(targetRole, 'India', profile.verifiedSkills || [])
    );
    try {
      const params = new URLSearchParams({
        role: targetRole,
        skills: (profile.verifiedSkills || []).join(','),
        atsScore: String(profile.resumeAtsScore || 70),
      });
      const res = await fetch(`/api/jobs/live?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setJobs(Array.isArray(data.jobs) ? data.jobs : []);
        setSourcesSucceeded(Array.isArray(data.sourcesSucceeded) ? data.sourcesSucceeded : []);
        if (Array.isArray(data.portals) && data.portals.length > 0) {
          setPortals(data.portals);
        }
      } else {
        setJobs([]);
      }
    } catch {
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, [targetRole, profile.verifiedSkills, profile.resumeAtsScore]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return (
    <AppShell>
      <div className="space-y-8 max-w-5xl pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black font-heading">
                Real Job Feed &amp; Platform Portals
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Postings Only
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Open positions matched strictly to <strong className="text-black">{targetRole}</strong> across live job feeds and direct searches on LinkedIn &amp; Naukri.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadJobs}
              disabled={isLoading}
              className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white hover:border-black text-xs font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/job-analyzer"
              className="px-4 py-2.5 rounded-xl bg-[#0F5243] text-white text-xs font-semibold hover:bg-[#0B4034] transition-colors inline-flex items-center gap-2 shadow-xs"
            >
              <span>Open Fit Analyzer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Direct Platform Links (LinkedIn, Naukri, Indeed, Wellfound, Internshala) */}
        <section className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-sm font-bold text-black font-heading">
                Direct Live Job Search Portals for {targetRole}
              </h2>
              <p className="text-xs text-gray-500">
                Jump straight to active postings on LinkedIn, Naukri, Indeed India, Wellfound, and Internshala.
              </p>
            </div>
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
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="text-xs font-extrabold"
                    style={{ color: portal.accentColor }}
                  >
                    {portal.name}
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white border border-gray-200 text-gray-600">
                    {portal.badge}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 line-clamp-1">{portal.tagline}</p>
                <span className="text-[11px] font-bold text-black inline-flex items-center gap-1 group-hover:underline">
                  <span>Open Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Live Public Job Board Results */}
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold text-black font-heading flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#0F5243]" />
                <span>Real Open Postings Matching Your Profile</span>
              </h2>
              <p className="text-xs text-gray-500">
                {sourcesSucceeded.length > 0
                  ? `Live aggregated openings from ${sourcesSucceeded.join(', ')} ranked by your skill match.`
                  : 'Real open positions ranked by skill match.'}
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-gray-100 text-gray-800">
              {jobs.length} Real Jobs
            </span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-2xl bg-white border border-gray-200 p-6 animate-pulse space-y-3"
                >
                  <div className="h-4 w-1/3 bg-gray-200 rounded" />
                  <div className="h-5 w-3/4 bg-gray-200 rounded" />
                  <div className="h-3 w-1/2 bg-gray-100 rounded" />
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center space-y-2">
              <p className="text-sm font-bold text-black">
                No live feed postings matched &ldquo;{targetRole}&rdquo; right now
              </p>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Use the LinkedIn, Naukri, or Indeed portals above to search directly—we never display fake or dummy job cards.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white border border-gray-200 hover:border-[#0F5243] rounded-2xl p-6 transition-all space-y-4 flex flex-col justify-between shadow-2xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold bg-[#0F5243] text-white px-2.5 py-1 rounded-full">
                          {job.matchScore}% Match
                        </span>
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                          {job.source}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {job.postedDate}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-black leading-snug">{job.title}</h3>

                    <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-semibold text-gray-700">{job.company}</span>
                      <span>•</span>
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[200px]">{job.location}</span>
                    </div>

                    {job.matchedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {job.matchedSkills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-gray-600 line-clamp-2 pt-1">{job.description}</p>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-gray-700 truncate max-w-[140px]">
                      {job.salary}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {(() => {
                        const isTracked = trackedApplications.some((a) => a.id === job.id);
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              if (isTracked) {
                                removeTrackedApplication(job.id);
                              } else {
                                saveTrackedApplication({
                                  id: job.id,
                                  title: job.title,
                                  company: job.company,
                                  location: job.location,
                                  source: job.source,
                                  applyUrl: job.applyUrl,
                                  matchScore: job.matchScore,
                                  status: 'Saved',
                                  notes: '',
                                });
                              }
                            }}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                              isTracked
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-white text-gray-700 border-gray-200 hover:border-black'
                            }`}
                          >
                            {isTracked ? (
                              <>
                                <BookmarkCheck className="w-3 h-3 text-emerald-600" />
                                <span>Tracked</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-3 h-3" />
                                <span>Track</span>
                              </>
                            )}
                          </button>
                        );
                      })()}
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-[#0F5243] hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Apply on {job.source}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
