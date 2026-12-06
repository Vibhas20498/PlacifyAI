import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email')?.toLowerCase().trim();

    if (!email) {
      return NextResponse.json({ success: true, progress: null });
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json({ success: true, progress: null, localOnly: true });
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_email', email)
      .maybeSingle();

    if (error) {
      // Gracefully ignore missing table / query issues so client continues using localStorage
      return NextResponse.json({ success: true, progress: null, notice: error.message });
    }

    if (!data) {
      return NextResponse.json({ success: true, progress: null });
    }

    return NextResponse.json({
      success: true,
      progress: {
        roadmapStatuses: data.roadmap_statuses || {},
        skillGapLevels: data.skill_gap_levels || {},
        trackedApplications: data.tracked_applications || [],
        warRoomHistory: data.war_room_history || [],
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: true, progress: null, notice: err.message });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body?.email?.toLowerCase().trim();
    const progress = body?.progress || {};

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json({ success: true, localOnly: true });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from('user_progress').upsert(
      {
        user_email: email,
        roadmap_statuses: progress.roadmapStatuses || {},
        skill_gap_levels: progress.skillGapLevels || {},
        tracked_applications: progress.trackedApplications || [],
        war_room_history: progress.warRoomHistory || [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_email' }
    );

    if (error) {
      return NextResponse.json({ success: true, localOnly: true, notice: error.message });
    }

    return NextResponse.json({ success: true, synced: true });
  } catch (err: any) {
    return NextResponse.json({ success: true, localOnly: true, notice: err.message });
  }
}
