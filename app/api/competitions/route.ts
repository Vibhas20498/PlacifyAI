import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { INITIAL_COMPETITIONS_CATALOG } from '@/lib/competitions/data';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email')?.toLowerCase().trim();
    const domainFilter = searchParams.get('domain')?.trim();
    const formatFilter = searchParams.get('format')?.trim();

    let catalog = INITIAL_COMPETITIONS_CATALOG;
    if (domainFilter && domainFilter !== 'All') {
      catalog = catalog.filter(
        (c) => c.domain.toLowerCase() === domainFilter.toLowerCase()
      );
    }
    if (formatFilter && formatFilter !== 'All') {
      catalog = catalog.filter((c) => c.format === formatFilter);
    }

    if (
      !email ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return NextResponse.json({
        success: true,
        totalCompetitions: catalog.length,
        catalog,
        state: null,
        localOnly: true,
      });
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('competition_entries')
      .select('*')
      .eq('user_email', email)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({
        success: true,
        totalCompetitions: catalog.length,
        catalog,
        state: null,
        notice: error?.message,
      });
    }

    return NextResponse.json({
      success: true,
      totalCompetitions: catalog.length,
      catalog,
      state: {
        registrations: data.registrations || {},
        attempts: data.attempts || [],
        customCompetitions: data.custom_competitions || [],
      },
    });
  } catch (err: any) {
    return NextResponse.json({
      success: true,
      totalCompetitions: INITIAL_COMPETITIONS_CATALOG.length,
      catalog: INITIAL_COMPETITIONS_CATALOG,
      state: null,
      notice: err?.message || 'Fallback catalog response',
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body?.email?.toLowerCase().trim();
    const state = body?.state || {};

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return NextResponse.json({ success: true, localOnly: true });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from('competition_entries').upsert(
      {
        user_email: email,
        registrations: state.registrations || {},
        attempts: state.attempts || [],
        custom_competitions: state.customCompetitions || [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_email' }
    );

    if (error) {
      return NextResponse.json({
        success: true,
        localOnly: true,
        notice: error.message,
      });
    }

    return NextResponse.json({ success: true, synced: true });
  } catch (err: any) {
    return NextResponse.json({
      success: true,
      localOnly: true,
      notice: err?.message || 'Saved locally',
    });
  }
}
