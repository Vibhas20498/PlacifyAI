'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Briefcase,
  RefreshCw,
  CheckCircle2,
  ArrowLeft,
  Info,
} from 'lucide-react';
import { OtpInput } from '@/components/auth/OtpInput';
import { PlacifyLogo } from '@/components/brand/PlacifyLogo';
import { useUser } from '@/lib/store/user-context';
import { TARGET_ROLE_TITLES } from '@/lib/roles/target-roles';
import { mapAuthResponseToSession } from '@/lib/auth/session-mapper';

type AuthMethod = 'password' | 'otp';

export default function RegisterPage() {
  const router = useRouter();
  const { setSessionProfile } = useUser();

  const [authMethod, setAuthMethod] = useState<AuthMethod>('password');
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetRole, setTargetRole] = useState('Fullstack Software Engineer');
  const [otp, setOtp] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fallbackCode, setFallbackCode] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    document.title = 'Create Account | PlacifyAI';
  }, []);

  useEffect(() => {
    let interval: any;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const completeAuthRedirect = (data: any) => {
    const { profile, isConfigured } = mapAuthResponseToSession(
      data,
      email,
      name,
      targetRole
    );
    setSessionProfile(profile);
    router.push(isConfigured ? '/dashboard' : '/onboarding');
  };

  const handlePasswordRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'register',
          email,
          password,
          name,
          targetRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }
      completeAuthRedirect(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while creating your account.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setFallbackCode(null);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, targetRole, purpose: 'registration' }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to dispatch verification code.');
      }

      setSuccessMsg(data.message);
      if (data.previewCode) {
        setFallbackCode(data.previewCode);
      }
      setStep(2);
      setResendTimer(60);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while sending OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      setErrorMsg('Please enter the full 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, name, targetRole }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verification failed. Please try again.');
      }
      completeAuthRedirect(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid or expired verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#11221E] font-sans flex flex-col justify-between selection:bg-[#0F5243] selection:text-[#FAF8F5]">
      <header className="h-16 border-b border-gray-200 px-6 sm:px-12 flex items-center justify-between bg-[#FAF8F5]/90 backdrop-blur-sm">
        <Link href="/" className="group">
          <PlacifyLogo size="md" showTagline />
        </Link>

        <div className="text-xs text-gray-500 font-medium">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-black hover:underline">
            Log In
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 bg-gray-50 text-[11px] font-mono font-medium text-gray-700 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-black" />
              <span>Candidate Onboarding &amp; Auth</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
              {authMethod === 'otp' && step === 2 ? 'Verify Email Address' : 'Create Candidate Account'}
            </h1>
            <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
              {authMethod === 'password'
                ? 'Join PlacifyAI with your email and a secure password.'
                : step === 1
                ? 'Receive a single-use 6-digit verification code to create your account.'
                : `Enter the 6-digit code for ${email}`}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-2xl bg-gray-100 border border-gray-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('password');
                setStep(1);
                setErrorMsg('');
              }}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                authMethod === 'password'
                  ? 'bg-white text-black shadow-2xs'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              Email &amp; Password
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('otp');
                setStep(1);
                setErrorMsg('');
              }}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                authMethod === 'otp'
                  ? 'bg-white text-black shadow-2xs'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              Email OTP Code
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
              {errorMsg}
            </div>
          )}

          {successMsg && authMethod === 'otp' && step === 2 && !fallbackCode && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
              {successMsg} Please check your inbox (and spam folder).
            </div>
          )}

          {fallbackCode && authMethod === 'otp' && step === 2 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-bold">
                  <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Cloud Mail Relay Fallback Active</span>
                </span>
                <button
                  type="button"
                  onClick={() => setOtp(fallbackCode)}
                  className="px-2.5 py-1 rounded-lg bg-black text-white text-[11px] font-bold hover:bg-gray-800 cursor-pointer shrink-0"
                >
                  Fill Code
                </button>
              </div>
              <p className="text-[11px] text-amber-900 leading-relaxed">
                SMTP email delivery is restricted on this free host tier. Use verification code{' '}
                <strong className="text-black text-xs tracking-widest bg-white px-2 py-0.5 rounded border border-amber-300 font-mono">
                  {fallbackCode}
                </strong>{' '}
                or switch to <strong>Email &amp; Password</strong>.
              </p>
            </div>
          )}

          {/* STEP 1 FORM (Password OR OTP Step 1) */}
          {(authMethod === 'password' || step === 1) && (
            <form
              onSubmit={authMethod === 'password' ? handlePasswordRegister : handleSendOtp}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vibhas Kadam"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@university.edu"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                />
              </div>

              {authMethod === 'password' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-gray-400" />
                    <span>Password</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                  <span>Target Role</span>
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs focus:border-black focus:ring-1 focus:ring-black outline-none transition-all bg-white"
                >
                  {TARGET_ROLE_TITLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>
                      {authMethod === 'password' ? 'Create Account & Continue' : 'Send Verification Code'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* OTP STEP 2 */}
          {authMethod === 'otp' && step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 text-center block">
                  Enter 6-Digit Code
                </label>
                <OtpInput value={otp} onChange={setOtp} disabled={isLoading} />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 6}
                className="w-full py-3.5 rounded-xl bg-black text-white text-xs font-semibold hover:bg-gray-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Verify &amp; Create Account</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp('');
                    setErrorMsg('');
                    setFallbackCode(null);
                  }}
                  className="flex items-center gap-1 hover:text-black transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to details</span>
                </button>

                <button
                  type="button"
                  disabled={resendTimer > 0 || isLoading}
                  onClick={() => handleSendOtp()}
                  className={`font-mono ${
                    resendTimer > 0
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-black font-semibold hover:underline cursor-pointer'
                  }`}
                >
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-gray-400 border-t border-gray-100">
        PlacifyAI — Career Intelligence &amp; Placement System.
      </footer>
    </div>
  );
}
