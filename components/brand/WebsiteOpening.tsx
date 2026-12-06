'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

const SESSION_KEY = 'placify_intro_played';
const BRAND_LETTERS = ['P', 'l', 'a', 'c', 'i', 'f', 'y'];
const SHUTTER_COLUMNS = [0, 1, 2, 3, 4];

export function WebsiteOpening() {
  const [phase, setPhase] = useState<'active' | 'exiting' | 'done'>('active');
  const [typedCount, setTypedCount] = useState(0);
  const [showEmblemAndBadge, setShowEmblemAndBadge] = useState(false);
  const [showTagline, setShowTagline] = useState(false);

  const triggerExit = useCallback(() => {
    setPhase((prev) => (prev === 'active' ? 'exiting' : prev));
  }, []);

  useEffect(() => {
    let alreadyPlayedInSession = false;
    try {
      alreadyPlayedInSession = sessionStorage.getItem(SESSION_KEY) === '1';
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }

    // Play on every fresh website open (new tab/session) or initial page load on '/'
    const isHomeEntry = typeof window !== 'undefined' && window.location.pathname === '/';
    const shouldPlay = !alreadyPlayedInSession || isHomeEntry;
    if (!shouldPlay) {
      setPhase('done');
      return;
    }

    setTypedCount(0);
    setShowEmblemAndBadge(false);
    setShowTagline(false);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setTypedCount(BRAND_LETTERS.length);
      setShowEmblemAndBadge(true);
      setShowTagline(true);
      const quickTimer = setTimeout(() => setPhase('exiting'), 450);
      const doneTimer = setTimeout(() => setPhase('done'), 900);
      return () => {
        clearTimeout(quickTimer);
        clearTimeout(doneTimer);
      };
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerExit();
    };
    window.addEventListener('keydown', handleKeyDown);

    const timers: ReturnType<typeof setTimeout>[] = [];

    // Stage 1: Lone cursor waits cleanly for 450ms, then types P -> l -> a -> c -> i -> f -> y slowly (~2.6s for typing)
    const firstLetterDelayMs = 450;
    const perLetterStepMs = 370;

    for (let i = 1; i <= BRAND_LETTERS.length; i++) {
      timers.push(
        setTimeout(() => {
          setTypedCount(i);
        }, firstLetterDelayMs + (i - 1) * perLetterStepMs)
      );
    }

    const lastLetterMs = firstLetterDelayMs + (BRAND_LETTERS.length - 1) * perLetterStepMs; // 2670ms

    // Stage 2: Only after "Placify" finishes typing, reveal the 'AI' badge, hairline & monogram mark
    timers.push(
      setTimeout(() => {
        setShowEmblemAndBadge(true);
      }, lastLetterMs + 350) // 3020ms
    );

    // Stage 3: Clean subtitle appears after badge
    timers.push(
      setTimeout(() => {
        setShowTagline(true);
      }, lastLetterMs + 780) // 3450ms
    );

    // Stage 4: Hold finished wordmark cleanly, then part the 5 obsidian shutters
    timers.push(
      setTimeout(() => {
        triggerExit();
      }, lastLetterMs + 1850) // 4520ms
    );

    timers.push(
      setTimeout(() => {
        setPhase('done');
      }, 5900)
    );

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      timers.forEach(clearTimeout);
    };
  }, [triggerExit]); // Run only on root mount (with StrictMode-safe timer cleanup)

  useEffect(() => {
    if (phase !== 'active') {
      document.body.style.overflow = '';
    }
  }, [phase]);

  if (phase === 'done') return null;

  const progressRatio = typedCount / BRAND_LETTERS.length;

  return (
    <div
      className={`fixed inset-0 z-[999] overflow-hidden select-none ${
        phase === 'exiting' ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      aria-label="Placify Opening Animation"
      role="dialog"
      aria-modal="true"
    >
      {/* 5-Column Obsidian Noir Shutter Curtain (Zero Green) */}
      <div className="absolute inset-0 flex pointer-events-none">
        {SHUTTER_COLUMNS.map((colIdx) => (
          <motion.div
            key={colIdx}
            initial={{ y: '0%' }}
            animate={phase === 'exiting' ? { y: '-100%' } : { y: '0%' }}
            transition={{
              duration: 0.78,
              delay: phase === 'exiting' ? colIdx * 0.075 : 0,
              ease: [0.77, 0, 0.175, 1],
            }}
            onAnimationComplete={() => {
              if (phase === 'exiting' && colIdx === SHUTTER_COLUMNS.length - 1) {
                setPhase('done');
              }
            }}
            className="relative flex-1 h-full bg-[#09090B] border-r border-white/[0.04] last:border-r-0 overflow-hidden"
          />
        ))}
      </div>

      {/* Subtle Charcoal Spotlight — Minimal, Clean Focus */}
      <motion.div
        animate={phase === 'exiting' ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(39, 39, 42, 0.42) 0%, rgba(9, 9, 11, 0.45) 55%, rgba(5, 5, 7, 0.94) 100%)',
          }}
        />

        {/* Subtle Ambient Copper Warmth (Appears gently after typing) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{
            opacity: showEmblemAndBadge ? 0.16 : 0.05,
            scale: showEmblemAndBadge ? 1.15 : 0.85,
          }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-[#D95D39] blur-[150px] pointer-events-none"
        />

        {/* Center Focused Stage */}
        <div className="relative z-20 flex flex-col items-center text-center">
          {/* Emblem above the wordmark (Revealed cleanly AFTER "Placify" finishes typing) */}
          <div className="h-20 mb-4 flex items-center justify-center">
            {showEmblemAndBadge && (
              <motion.div
                initial={{ y: 14, opacity: 0, scale: 0.8 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              >
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 40 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-[0_14px_35px_rgba(0,0,0,0.75)]"
                  aria-hidden="true"
                >
                  <rect
                    x="1"
                    y="1"
                    width="38"
                    height="38"
                    rx="11"
                    fill="#141418"
                    stroke="#FAF8F5"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                  />
                  <path
                    d="M12.5 30V11.5C12.5 10.6716 13.1716 10 14 10H22.2C26.4 10 29.2 12.6 29.2 16.5C29.2 20.4 26.4 23 22.2 23H16.8"
                    stroke="#FAF8F5"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M17.5 23L25.8 14.7"
                    stroke="#D95D39"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="27.2" cy="13.3" r="2.7" fill="#D95D39" />
                  <circle cx="27.2" cy="13.3" r="1.1" fill="#141418" />
                </svg>
              </motion.div>
            )}
          </div>

          {/* Pure Slow Sequential Typewriter Wordmark: P -> l -> a -> c -> i -> f -> y */}
          <div className="min-h-[84px] flex items-center justify-center">
            <div className="inline-flex items-baseline">
              {BRAND_LETTERS.slice(0, typedCount).map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="inline-block font-heading text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight text-[#FAF8F5]"
                >
                  {char}
                </motion.span>
              ))}

              {/* Blinking Typewriter Cursor */}
              {!showEmblemAndBadge && (
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [1, 1, 0, 0] }}
                  transition={{
                    duration: 0.68,
                    repeat: Infinity,
                    times: [0, 0.49, 0.5, 1],
                  }}
                  className="inline-block w-[4px] sm:w-[5px] h-14 sm:h-20 ml-1.5 bg-[#D95D39] rounded-full self-center"
                />
              )}

              {/* Copper AI Pill (Appears cleanly after full word finishes) */}
              {showEmblemAndBadge && (
                <motion.span
                  initial={{ scale: 0, opacity: 0, x: -6 }}
                  animate={{ scale: 1, opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="ml-3.5 inline-flex items-center px-3 py-1 rounded-lg bg-[#D95D39] text-[#FAF8F5] font-mono text-xs sm:text-sm font-bold uppercase tracking-widest shadow-lg self-center"
                >
                  AI
                </motion.span>
              )}
            </div>
          </div>

          {/* Proportional Baseline Growing With Each Typed Letter */}
          <div className="w-64 sm:w-80 h-[2px] bg-white/10 rounded-full overflow-hidden mt-5">
            <motion.div
              animate={{ width: `${Math.round(progressRatio * 100)}%` }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-zinc-500 via-[#D95D39] to-[#FAF8F5]"
            />
          </div>

          {/* Stage 3: Clean Editorial Tagline */}
          <div className="h-8 mt-4 flex items-center justify-center">
            {showTagline && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs sm:text-sm uppercase tracking-[0.32em] text-zinc-400"
              >
                Precision Career Atelier
              </motion.p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Bottom Corner Skip Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'exiting' ? 0 : 1 }}
        transition={{ delay: phase === 'exiting' ? 0 : 0.6, duration: 0.3 }}
        className="fixed bottom-6 left-6 right-6 z-20 flex items-center justify-between pointer-events-none"
      >
        <span className="hidden sm:inline font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">
          PRESS ESC TO SKIP
        </span>
        <button
          type="button"
          onClick={triggerExit}
          className="ml-auto pointer-events-auto px-4 py-2 rounded-full border border-white/15 bg-black/70 hover:bg-white/10 text-zinc-300 hover:text-white font-mono text-[11px] tracking-wider uppercase transition-colors cursor-pointer backdrop-blur-md shadow-lg"
        >
          Skip Intro →
        </button>
      </motion.div>
    </div>
  );
}
