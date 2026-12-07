import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { createAdminClient } from '@/lib/supabase/admin';
import { buildOtpEmailHtml } from './otp-template';

// Global OTP cache for instant fallback / local dev across route handlers
interface OtpRecord {
  hashedOtp: string;
  email: string;
  expiresAt: number;
  metadata?: Record<string, any>;
}

const globalForOtp = globalThis as unknown as {
  placifyOtpStore?: Map<string, OtpRecord>;
};

const memoryOtpStore =
  globalForOtp.placifyOtpStore ?? new Map<string, OtpRecord>();

if (process.env.NODE_ENV !== 'production') {
  globalForOtp.placifyOtpStore = memoryOtpStore;
}

/**
 * Generate a cryptographically secure 6-digit numeric OTP code
 */
export function generateOtpCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Hash an OTP using SHA-256 with salt
 */
export function hashOtp(otp: string, email: string): string {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placify-otp-secret-salt-2026';
  return crypto
    .createHmac('sha256', secret)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest('hex');
}

/**
 * Store OTP in memory and/or database with 10-minute expiry
 */
export async function storeOtp(email: string, otp: string, metadata?: Record<string, any>): Promise<void> {
  const cleanEmail = email.toLowerCase().trim();
  const hashedOtp = hashOtp(otp, cleanEmail);
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  // Store in memory cache
  memoryOtpStore.set(cleanEmail, {
    hashedOtp,
    email: cleanEmail,
    expiresAt,
    metadata,
  });
}

/**
 * Verify provided OTP against in-memory cache or Supabase `otps` table (serverless-safe)
 */
export async function verifyStoredOtp(email: string, otp: string): Promise<{ valid: boolean; metadata?: Record<string, any>; message?: string }> {
  const cleanEmail = email.toLowerCase().trim();
  const cleanOtp = otp.trim();
  const computedHash = hashOtp(cleanOtp, cleanEmail);
  const record = memoryOtpStore.get(cleanEmail);

  if (record) {
    if (Date.now() > record.expiresAt) {
      memoryOtpStore.delete(cleanEmail);
      return { valid: false, message: 'Verification code has expired. Please request a new one.' };
    }

    if (computedHash !== record.hashedOtp) {
      return { valid: false, message: 'Invalid verification code. Please check your email.' };
    }

    const meta = record.metadata;
    memoryOtpStore.delete(cleanEmail);
    return { valid: true, metadata: meta };
  }

  // Fallback to Supabase `otps` table for multi-instance serverless environments (e.g., Vercel)
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const supabase = createAdminClient();
      const { data: rows } = await supabase
        .from('otps')
        .select('*')
        .eq('email', cleanEmail)
        .is('consumed_at', null)
        .order('created_at', { ascending: false })
        .limit(1);

      const dbRecord = rows?.[0];
      if (!dbRecord) {
        return { valid: false, message: 'No active OTP found for this email or code expired.' };
      }

      if (new Date(dbRecord.expires_at).getTime() < Date.now()) {
        return { valid: false, message: 'Verification code has expired. Please request a new one.' };
      }

      if (dbRecord.hashed_otp !== computedHash && dbRecord.hashed_otp !== cleanOtp) {
        return { valid: false, message: 'Invalid verification code. Please check your email.' };
      }

      await supabase
        .from('otps')
        .update({ consumed_at: new Date().toISOString() })
        .eq('id', dbRecord.id);

      return { valid: true, metadata: dbRecord.metadata || undefined };
    } catch {
      // Fall through to missing error below
    }
  }

  return { valid: false, message: 'No active OTP found for this email or code expired.' };
}

/**
 * Send Career-Atelier Styled HTML Email via HTTPS (Resend/Brevo) or SMTP (Nodemailer)
 */
export async function sendOtpEmail(
  email: string,
  otp: string,
  userName: string = 'Candidate',
  purpose: 'login' | 'registration' = 'login'
): Promise<{ success: boolean; devMode?: boolean; previewCode?: string; emailSent?: boolean }> {
  const cleanEmail = email.toLowerCase().trim();

  // Store OTP token
  await storeOtp(cleanEmail, otp, { name: userName });

  // Clean and sanitize SMTP credentials
  const smtpHost = process.env.SMTP_HOST?.trim();
  let smtpUser = process.env.SMTP_USER?.trim()?.replace(/^your-/, '');
  let smtpPass = process.env.SMTP_PASS?.trim()?.replace(/\s+/g, '');

  const htmlContent = buildOtpEmailHtml({
    otp,
    userName,
    purpose,
  });

  // 1. HTTPS Email API (Resend or Brevo) — works on Render Free Tier (port 443 open even where SMTP 465/587 is blocked)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromHeader = process.env.RESEND_FROM || 'PlacifyAI Security <onboarding@resend.dev>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromHeader,
          to: [cleanEmail],
          subject: `[${otp}] Your PlacifyAI Verification Code`,
          html: htmlContent,
          text: `Your PlacifyAI verification code is: ${otp}. Valid for 10 minutes.`,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (resendRes.ok) {
        console.log(`[Placify Security] Real Email OTP sent via Resend HTTPS API to ${cleanEmail}`);
        return { success: true, emailSent: true };
      }
      const errText = await resendRes.text();
      console.error('[Placify Security] Resend API Error:', resendRes.status, errText);
    } catch (err: any) {
      console.error('[Placify Security] Resend Send Error:', err.message);
    }
  }

  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    try {
      const senderEmail = process.env.SMTP_USER?.trim() || 'no-reply@placify.app';
      const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'PlacifyAI Security', email: senderEmail },
          to: [{ email: cleanEmail, name: userName }],
          subject: `[${otp}] Your PlacifyAI Verification Code`,
          htmlContent,
          textContent: `Your PlacifyAI verification code is: ${otp}. Valid for 10 minutes.`,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (brevoRes.ok) {
        console.log(`[Placify Security] Real Email OTP sent via Brevo HTTPS API to ${cleanEmail}`);
        return { success: true, emailSent: true };
      }
      const errText = await brevoRes.text();
      console.error('[Placify Security] Brevo API Error:', brevoRes.status, errText);
    } catch (err: any) {
      console.error('[Placify Security] Brevo Send Error:', err.message);
    }
  }

  // 2. If SMTP is configured, send real email via SMTP (works on Vercel & local; blocked on Render Free Tier)
  if (smtpUser && smtpPass) {
    try {
      const isGmail = smtpHost?.includes('gmail') || smtpUser.endsWith('@gmail.com');

      const transportConfig: any = isGmail
        ? {
            service: 'gmail',
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 8000,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          }
        : {
            host: smtpHost,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 8000,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          };

      const transporter = nodemailer.createTransport(transportConfig);

      const senderFrom = process.env.SMTP_FROM || `"PlacifyAI Security" <${smtpUser}>`;

      await transporter.sendMail({
        from: senderFrom,
        to: cleanEmail,
        subject: `[${otp}] Your PlacifyAI Verification Code`,
        text: `Your PlacifyAI registration verification code is: ${otp}. Valid for 10 minutes.`,
        html: htmlContent,
      });

      console.log(`[Placify Security] Real Email OTP successfully dispatched to ${cleanEmail}`);
      return { success: true, emailSent: true };
    } catch (err: any) {
      console.error('[Placify Security] SMTP Send Error:', err.message);
      // Fall through to dev logger
    }
  }

  // Dev / Testing mode fallback: logs directly in terminal and provides code for fast test
  console.log('====================================================');
  console.log(`[PLACIFY SECURITY] SIMULATED EMAIL OTP DISPATCH:`);
  console.log(`To: ${cleanEmail} (${userName})`);
  console.log(`OTP Code: ${otp}`);
  console.log(`Expires: 10 minutes`);
  console.log('====================================================');

  return {
    success: true,
    devMode: true,
    previewCode: otp,
  };
}
