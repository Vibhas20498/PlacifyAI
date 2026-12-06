'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { SuspiciousActivityEvent } from './types';
import { createSuspiciousEvent, computeProctorIntegrityScore } from './proctor-detector';

export function useInterviewProctor(
  onTabViolation?: () => void,
  onReportEvent?: (event: SuspiciousActivityEvent) => void
) {
  const [isProctorReady, setIsProctorReady] = useState(false);
  const [events, setEvents] = useState<SuspiciousActivityEvent[]>([]);
  const lastFocusAlertRef = useRef(0);
  const onTabViolationRef = useRef(onTabViolation);
  const onReportEventRef = useRef(onReportEvent);

  useEffect(() => {
    onTabViolationRef.current = onTabViolation;
  }, [onTabViolation]);

  useEffect(() => {
    onReportEventRef.current = onReportEvent;
  }, [onReportEvent]);

  const recordEvent = useCallback((event: SuspiciousActivityEvent) => {
    setEvents((prev) => [event, ...prev].slice(0, 12));
    onReportEventRef.current?.(event);
  }, []);

  // Monitor window blur & tab switches during active interview
  useEffect(() => {
    const triggerFocusAlert = (detail: string) => {
      const now = Date.now();
      if (now - lastFocusAlertRef.current < 3500) return;
      lastFocusAlertRef.current = now;

      const ev = createSuspiciousEvent(
        'tab-switch',
        'Tab Switch / Window Unfocus',
        detail,
        'high'
      );
      recordEvent(ev);
      onTabViolationRef.current?.();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        triggerFocusAlert('Candidate navigated away from the active interview tab.');
      }
    };

    const handleBlur = () => {
      triggerFocusAlert('Interview window lost focus (suspected second screen or external tool).');
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [recordEvent]);

  // Monitor large clipboard pastes inside interview textareas
  const handleAnswerPaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const pasted = e.clipboardData?.getData('text') || '';
      if (pasted.trim().length > 25) {
        recordEvent(
          createSuspiciousEvent(
            'clipboard-paste',
            'Bulk Clipboard Paste Detected',
            `Pasted ${pasted.trim().length} characters into answer field.`,
            'high'
          )
        );
      }
    },
    [recordEvent]
  );

  const integrityScore = computeProctorIntegrityScore(events);

  return {
    isProctorReady,
    setIsProctorReady,
    events,
    integrityScore,
    recordEvent,
    handleAnswerPaste,
  };
}
