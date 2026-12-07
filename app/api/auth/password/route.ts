import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      mode = 'login',
      email,
      password,
      name = 'Candidate',
      targetRole = 'Fullstack Software Engineer',
    } = body;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: 'Supabase authentication is not configured in environment variables.' },
        { status: 503 }
      );
    }

    const admin = createAdminClient();
    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    if (mode === 'register') {
      // Create confirmed auth user over HTTPS so registration works reliably even when SMTP is blocked
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email: cleanEmail,
        password,
        email_confirm: true,
        user_metadata: {
          name: name.trim() || 'Candidate',
          target_role: targetRole,
        },
      });

      if (createErr) {
        const msg = createErr.message || 'Registration failed.';
        const isDuplicate = /already|registered|exists/i.test(msg);
        return NextResponse.json(
          {
            error: isDuplicate
              ? 'An account with this email already exists. Please log in instead.'
              : msg,
          },
          { status: isDuplicate ? 409 : 400 }
        );
      }

      let profileData: any = {
        id: created.user?.id || '',
        email: cleanEmail,
        name: name.trim() || 'Candidate',
        target_role: targetRole,
      };

      try {
        if (created.user?.id) {
          const { data: upserted } = await admin
            .from('profiles')
            .upsert({
              id: created.user.id,
              email: cleanEmail,
              name: name.trim() || 'Candidate',
              target_role: targetRole,
              cgpa: 0,
              university: '',
              tier: 2,
              graduation_year: 2026,
              verified_skills: [],
              pending_skills: [],
              projects_count: 0,
              has_production_deployment: false,
              code_signal_score: 500,
              resume_ats_score: 50,
              placement_probability: 50,
              career_readiness_score: 50,
            })
            .select()
            .single();

          if (upserted) profileData = upserted;
        }
      } catch (dbErr) {
        console.warn('[Password Register Profile Sync]:', dbErr);
      }

      return NextResponse.json({
        success: true,
        message: 'Account created cleanly. Welcome to PlacifyAI!',
        user: {
          email: cleanEmail,
          name: name.trim() || 'Candidate',
          targetRole,
        },
        isOnboarded: false,
        profile: profileData,
      });
    }

    // Mode: 'login' — verify real password via Supabase Auth over HTTPS
    const { data: signInData, error: signInErr } = await anonClient.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (signInErr || !signInData.user) {
      return NextResponse.json(
        { error: 'Invalid email or password. If you previously signed up with Email OTP, log in via Email OTP.' },
        { status: 401 }
      );
    }

    const userMeta = signInData.user.user_metadata || {};
    let profileData: any = {
      id: signInData.user.id,
      email: cleanEmail,
      name: userMeta.name || 'Candidate',
      target_role: userMeta.target_role || 'Fullstack Software Engineer',
    };
    let isOnboarded = false;

    try {
      const { data: existingProfile } = await admin
        .from('profiles')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existingProfile) {
        profileData = existingProfile;
        isOnboarded = Boolean(
          existingProfile.university &&
            existingProfile.university !== 'Engineering Institution' &&
            Number(existingProfile.cgpa) > 0
        );
      }
    } catch (dbErr) {
      console.warn('[Password Login Profile Lookup]:', dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Signed in cleanly!',
      user: {
        email: cleanEmail,
        name: profileData.name || userMeta.name || 'Candidate',
        targetRole: profileData.target_role || userMeta.target_role || 'Fullstack Software Engineer',
      },
      isOnboarded,
      profile: profileData,
    });
  } catch (err: any) {
    console.error('[Password Auth Error]:', err);
    return NextResponse.json(
      { error: err.message || 'Authentication failed. Please try again.' },
      { status: 500 }
    );
  }
}
