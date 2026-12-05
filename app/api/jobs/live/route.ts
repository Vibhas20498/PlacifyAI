import { NextResponse } from 'next/server';
import {
  fetchRealMatchingJobs,
  buildPlatformSearchPortals,
} from '@/lib/jobs/real-jobs';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role') || 'Fullstack Software Engineer';
    const location = searchParams.get('location') || '';
    const skillsParam = searchParams.get('skills') || '';
    const atsScoreParam = searchParams.get('atsScore');

    const verifiedSkills = skillsParam
      ? skillsParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const atsScore = atsScoreParam ? parseInt(atsScoreParam, 10) : 70;

    const result = await fetchRealMatchingJobs({
      targetRole: role,
      locationFilter: location,
      verifiedSkills,
      atsScore: Number.isNaN(atsScore) ? 70 : atsScore,
    });

    const portals = buildPlatformSearchPortals(
      role,
      location || 'India',
      verifiedSkills
    );

    return NextResponse.json({
      success: true,
      targetRole: role,
      location: location || 'All',
      totalJobs: result.jobs.length,
      sourcesQueried: result.sourcesQueried,
      sourcesSucceeded: result.sourcesSucceeded,
      jobs: result.jobs,
      portals,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[Live Jobs API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch live job postings.',
        jobs: [],
      },
      { status: 500 }
    );
  }
}
