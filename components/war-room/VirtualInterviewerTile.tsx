'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  User,
  Zap,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import {
  InterviewerPersona,
  SuspiciousActivityEvent,
  SuspiciousActivityType,
} from '@/lib/placement-war-room/types';
import {
  analyzeWebcamCanvasFrame,
  createSuspiciousEvent,
  FrameProctorAnalysis,
} from '@/lib/placement-war-room/proctor-detector';
import { CompanyLogo } from './CompanyLogos';
import { RealisticAIAvatarRig } from './RealisticAIAvatarRig';

interface VirtualInterviewerTileProps {
  persona: InterviewerPersona;
  currentSpeechText: string;
  isSpeaking: boolean;
  isListening: boolean;
  isAnalyzing: boolean;
  isCounterQuestionActive: boolean;
  onReplaySpeech: () => void;
  onToggleMute: () => void;
  isMuted: boolean;
  candidateName?: string;
  requireMandatoryProctoring?: boolean;
  onProctorStatusChange?: (ready: boolean) => void;
  onSuspiciousEvent?: (event: SuspiciousActivityEvent) => void;
  integrityScore?: number;
}

export function VirtualInterviewerTile({
  persona,
  currentSpeechText,
  isSpeaking,
  isListening,
  isAnalyzing,
  isCounterQuestionActive,
  onReplaySpeech,
  onToggleMute,
  isMuted,
  candidateName = 'Candidate',
  requireMandatoryProctoring = true,
  onProctorStatusChange,
  onSuspiciousEvent,
  integrityScore = 100,
}: VirtualInterviewerTileProps) {
  const [avatarMode, setAvatarMode] = useState<'animated-rig' | 'studio-feed'>('animated-rig');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [hardwareError, setHardwareError] = useState<string | null>(null);
  const [isRequestingMedia, setIsRequestingMedia] = useState(false);
  const [frameStatus, setFrameStatus] = useState<FrameProctorAnalysis>({
    status: 'clear',
    gazeLabel: 'Awaiting Camera Verification',
    brightness: 100,
    skinRatio: 0.2,
    centroidX: 0.5,
    centroidY: 0.5,
    faceCountEstimate: 1,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastAlertTimeRef = useRef<Record<string, number>>({});
  const suspiciousStreakRef = useRef<{ type: string; count: number }>({ type: '', count: 0 });
  const onProctorChangeRef = useRef(onProctorStatusChange);
  const onSuspiciousRef = useRef(onSuspiciousEvent);

  useEffect(() => {
    onProctorChangeRef.current = onProctorStatusChange;
  }, [onProctorStatusChange]);

  useEffect(() => {
    onSuspiciousRef.current = onSuspiciousEvent;
  }, [onSuspiciousEvent]);

  const emitAlert = useCallback(
    (
      type: SuspiciousActivityType,
      label: string,
      detail: string,
      severity: 'low' | 'medium' | 'high'
    ) => {
      const now = Date.now();
      const last = lastAlertTimeRef.current[type] || 0;
      if (now - last < 4000) return; // 4s cooldown per incident type
      lastAlertTimeRef.current[type] = now;
      if (onSuspiciousRef.current) {
        onSuspiciousRef.current(createSuspiciousEvent(type, label, detail, severity));
      }
    },
    []
  );

  const stopMedia = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsCameraActive(false);
    setIsMicActive(false);
    setMicLevel(0);
    onProctorChangeRef.current?.(false);
  }, []);

  const requestCameraAndMic = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setHardwareError('Browser does not support Camera & Microphone access.');
      onProctorChangeRef.current?.(false);
      return;
    }

    setIsRequestingMedia(true);
    setHardwareError(null);

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true },
      });

      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      const audioTrack = stream.getAudioTracks()[0];

      const camOk = Boolean(videoTrack && videoTrack.readyState === 'live');
      const micOk = Boolean(audioTrack && audioTrack.readyState === 'live');

      if (videoTrack) {
        videoTrack.onended = () => {
          setIsCameraActive(false);
          onProctorChangeRef.current?.(false);
          emitAlert(
            'camera-blocked',
            'Camera Disconnected Mid-Interview',
            'Mandatory interview camera stream stopped unexpectedly.',
            'high'
          );
        };
      }
      if (audioTrack) {
        audioTrack.onended = () => {
          setIsMicActive(false);
          onProctorChangeRef.current?.(false);
          emitAlert(
            'mic-muted',
            'Microphone Disconnected',
            'Mandatory interview microphone feed became inactive.',
            'high'
          );
        };
      }

      setIsCameraActive(camOk);
      setIsMicActive(micOk);
      onProctorChangeRef.current?.(camOk && micOk);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }

      // Live microphone RMS level monitoring via Web Audio API
      if (micOk) {
        try {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            audioCtxRef.current = ctx;
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);

            const buf = new Uint8Array(analyser.frequencyBinCount);
            const sampleAudio = () => {
              if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
              analyser.getByteFrequencyData(buf);
              let sum = 0;
              for (let i = 0; i < buf.length; i++) sum += buf[i];
              const avg = sum / buf.length;
              setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
              requestAnimationFrame(sampleAudio);
            };
            sampleAudio();
          }
        } catch {
          // Ignore AudioContext restriction if audio still active
        }
      }
    } catch (err: any) {
      const msg =
        err?.name === 'NotAllowedError'
          ? 'Camera & Microphone permission denied. Please allow both in your browser address bar to unlock this interview.'
          : err?.name === 'NotFoundError'
          ? 'No active Camera or Microphone detected. Connect both devices and click Enable Camera & Mic.'
          : err?.message || 'Unable to access Camera and Microphone.';
      setHardwareError(msg);
      setIsCameraActive(false);
      setIsMicActive(false);
      onProctorChangeRef.current?.(false);
    } finally {
      setIsRequestingMedia(false);
    }
  }, [emitAlert]);

  // Compulsory auto-prompt on interview mount
  useEffect(() => {
    if (requireMandatoryProctoring) {
      requestCameraAndMic();
    }
    return () => {
      stopMedia();
    };
  }, [requireMandatoryProctoring, requestCameraAndMic, stopMedia]);

  // Attach video stream whenever element renders
  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraActive]);

  // Real-Time Webcam Frame Suspicious Activity Scanner (every 750ms)
  useEffect(() => {
    if (!isCameraActive) return;

    const FaceDet = typeof window !== 'undefined' ? (window as any).FaceDetector : null;
    const faceDetector = FaceDet ? new FaceDet({ maxDetectedFaces: 4, fastMode: true }) : null;

    const interval = setInterval(async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      let result = analyzeWebcamCanvasFrame(ctx, canvas.width, canvas.height);

      // Enhance with native Chrome/Edge FaceDetector bounding counts if available
      if (faceDetector) {
        try {
          const faces = await faceDetector.detect(canvas);
          if (faces.length > 1) {
            result = {
              ...result,
              status: 'multiple-faces',
              gazeLabel: `${faces.length} Faces Detected in Frame`,
              faceCountEstimate: faces.length,
            };
          } else if (faces.length === 1) {
            const box = faces[0].boundingBox;
            const centerX = (box.x + box.width / 2) / canvas.width;
            const centerY = (box.y + box.height / 2) / canvas.height;
            if (centerX < 0.28 || centerX > 0.72 || centerY > 0.78) {
              result = {
                ...result,
                status: 'looking-away',
                gazeLabel:
                  centerY > 0.78
                    ? 'Looking Downward (Suspected Notes / Phone)'
                    : 'Looking Away From Screen',
                centroidX: centerX,
                centroidY: centerY,
              };
            } else {
              result = {
                ...result,
                status: 'clear',
                gazeLabel: 'Facing Camera & Screen ✓',
                centroidX: centerX,
                centroidY: centerY,
                faceCountEstimate: 1,
              };
            }
          }
        } catch {
          // Fall back silently to canvas chrominance tracker
        }
      }

      setFrameStatus(result);

      if (result.status === 'clear') {
        suspiciousStreakRef.current = { type: '', count: 0 };
      } else {
        if (suspiciousStreakRef.current.type === result.status) {
          suspiciousStreakRef.current.count += 1;
        } else {
          suspiciousStreakRef.current = { type: result.status, count: 1 };
        }

        // Trigger alert after 2 consecutive suspicious frames (~1.5s sustained) to avoid flicker false positives
        if (suspiciousStreakRef.current.count >= 2) {
          if (result.status === 'looking-away') {
            emitAlert(
              'looking-away',
              'Looking Away / Gaze Diverted',
              result.gazeLabel,
              'medium'
            );
          } else if (result.status === 'out-of-frame') {
            emitAlert(
              'out-of-frame',
              'Candidate Stepped Out of Frame',
              'Keep your face centered inside the camera frame.',
              'high'
            );
          } else if (result.status === 'multiple-faces') {
            emitAlert(
              'multiple-faces',
              'Multiple People Detected',
              'Only the candidate should appear on screen during evaluation.',
              'high'
            );
          } else if (result.status === 'camera-blocked') {
            emitAlert(
              'camera-blocked',
              'Camera Covered or Obstructed',
              'Camera lens appears blocked or too dark to verify identity.',
              'high'
            );
          }
        }
      }
    }, 750);

    return () => clearInterval(interval);
  }, [isCameraActive, emitAlert]);

  const isProctorReady = isCameraActive && isMicActive;
  const isFrameWarning = frameStatus.status !== 'clear' && isCameraActive;

  return (
    <div className="space-y-4">
      {/* Hidden offscreen CV analysis canvas */}
      <canvas ref={canvasRef} width={160} height={120} className="hidden" />

      {/* Dual Video Grid (Google Meet / Teams Style) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main 2 cols: Interviewer Video Tile */}
        <div className="md:col-span-2 relative bg-gray-950 rounded-3xl overflow-hidden border border-gray-800 shadow-xl aspect-16/10 flex flex-col justify-between">
          {/* Animated AI Avatar Rig OR Studio Feed */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            {avatarMode === 'animated-rig' ? (
              <RealisticAIAvatarRig
                persona={persona}
                isSpeaking={isSpeaking}
                isListening={isListening}
                isAnalyzing={isAnalyzing}
                isCounterQuestionActive={isCounterQuestionActive}
              />
            ) : (
              <>
                <motion.img
                  src={persona.avatarUrl}
                  alt={persona.name}
                  className="w-full h-full object-cover object-top opacity-90"
                  animate={{
                    scale: isSpeaking ? [1, 1.02, 1] : 1,
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: isSpeaking ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/20 to-gray-950/40" />

                {isSpeaking && (
                  <motion.div
                    initial={{ opacity: 0.2, scale: 0.95 }}
                    animate={{ opacity: [0.2, 0.45, 0.2], scale: [0.98, 1.03, 0.98] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                    className="absolute inset-0 border-2 border-emerald-400/50 rounded-3xl pointer-events-none"
                  />
                )}
              </>
            )}
          </div>

          {/* Top Bar */}
          <div className="relative z-10 p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-white shadow-sm">
                <CompanyLogo companyKey={persona.companyKey} size="sm" />
                <span className="text-[11px] font-bold tracking-tight text-white/90 truncate max-w-[130px] sm:max-w-[180px]">
                  {persona.companyName}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setAvatarMode((prev) =>
                    prev === 'animated-rig' ? 'studio-feed' : 'animated-rig'
                  )
                }
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold bg-black/50 hover:bg-black/70 text-gray-200 border border-white/10 backdrop-blur-md transition-all shadow-2xs"
              >
                <span>{avatarMode === 'animated-rig' ? '🎭 Live Animated Human' : '📸 Studio Mode'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {isSpeaking && (
                <div className="flex items-center gap-1.5 bg-emerald-500/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                  <div className="flex items-end gap-0.5 h-3">
                    <motion.span
                      animate={{ height: ['4px', '12px', '4px'] }}
                      transition={{ repeat: Infinity, duration: 0.5 }}
                      className="w-1 bg-white rounded-full"
                    />
                    <motion.span
                      animate={{ height: ['6px', '14px', '6px'] }}
                      transition={{ repeat: Infinity, duration: 0.6, delay: 0.1 }}
                      className="w-1 bg-white rounded-full"
                    />
                    <motion.span
                      animate={{ height: ['4px', '10px', '4px'] }}
                      transition={{ repeat: Infinity, duration: 0.4, delay: 0.2 }}
                      className="w-1 bg-white rounded-full"
                    />
                  </div>
                  <span>Interviewer Speaking</span>
                </div>
              )}

              {isAnalyzing && (
                <div className="flex items-center gap-1.5 bg-amber-500/90 backdrop-blur-md text-black text-[11px] font-bold px-3 py-1 rounded-full animate-pulse shadow-sm">
                  <Sparkles className="w-3 h-3 text-black" />
                  <span>Analyzing Response...</span>
                </div>
              )}

              {isListening && !isSpeaking && !isAnalyzing && (
                <div className="flex items-center gap-1.5 bg-blue-500/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  <span>Listening to Candidate</span>
                </div>
              )}

              {isCounterQuestionActive && (
                <div className="hidden sm:flex items-center gap-1 bg-rose-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  <Zap className="w-3 h-3 text-amber-300" />
                  <span>Counter-Challenge Round</span>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar: Interviewer Info & Audio Controls */}
          <div className="relative z-10 p-3.5 sm:p-4 flex items-end justify-between gap-3 bg-gradient-to-t from-black via-black/80 to-transparent">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {persona.name}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-white/20 text-emerald-300 border border-white/10">
                  Verified Evaluator
                </span>
              </div>
              <p className="text-xs text-gray-300 line-clamp-1">{persona.role}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{persona.experience}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReplaySpeech}
                title="Replay Voice"
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors backdrop-blur-md border border-white/20"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors backdrop-blur-md border ${
                  isMuted
                    ? 'bg-rose-500/80 text-white border-rose-400'
                    : 'bg-white/20 hover:bg-white/30 text-white border-white/20'
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right 1 col: Candidate Proctored Webcam + Microphone Feed */}
        <div
          className={`relative bg-gray-900 rounded-3xl overflow-hidden border shadow-xl flex flex-col justify-between aspect-16/10 md:aspect-auto transition-colors ${
            !isProctorReady
              ? 'border-amber-500/80 ring-2 ring-amber-500/30'
              : isFrameWarning
              ? 'border-rose-500 ring-2 ring-rose-500/40'
              : 'border-emerald-500/50'
          }`}
        >
          {/* Always mount video element so srcObject attaches reliably */}
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover scale-x-[-1] ${
                isCameraActive ? 'block' : 'hidden'
              }`}
            />

            {/* Gaze Tracking Frame Reticle Overlay when camera is active */}
            {isCameraActive && (
              <div
                className={`absolute inset-6 border border-dashed rounded-2xl pointer-events-none transition-colors ${
                  isFrameWarning ? 'border-rose-400/80' : 'border-emerald-400/35'
                }`}
              />
            )}

            {!isCameraActive && (
              <div className="text-center space-y-2.5 p-4 z-10">
                <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
                  {requireMandatoryProctoring ? (
                    <ShieldAlert className="w-6 h-6" />
                  ) : (
                    <User className="w-6 h-6" />
                  )}
                </div>
                <div className="text-xs font-bold text-white">{candidateName}</div>
                <div className="text-[11px] text-amber-200/90 leading-snug max-w-[220px] mx-auto">
                  {hardwareError
                    ? hardwareError
                    : 'Compulsory Camera & Microphone access required to start interview'}
                </div>
                <button
                  type="button"
                  onClick={requestCameraAndMic}
                  disabled={isRequestingMedia}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>{isRequestingMedia ? 'Connecting...' : 'Enable Camera & Mic'}</span>
                </button>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/45 pointer-events-none" />
          </div>

          {/* Top Bar: AI Proctor REC + Integrity Score + Mic Meter */}
          <div className="relative z-10 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
              <span
                className={`w-2 h-2 rounded-full ${
                  isProctorReady ? 'bg-rose-500 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="text-[10px] font-mono font-bold text-white">
                {isProctorReady ? 'PROCTOR REC' : 'CAM/MIC REQ'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Integrity Score Pill */}
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border backdrop-blur-md ${
                  integrityScore >= 80
                    ? 'bg-emerald-950/75 text-emerald-300 border-emerald-500/40'
                    : integrityScore >= 55
                    ? 'bg-amber-950/75 text-amber-300 border-amber-500/40'
                    : 'bg-rose-950/80 text-rose-300 border-rose-500/50'
                }`}
              >
                Trust {integrityScore}%
              </span>

              {/* Mic Indicator with Live Level Pulse */}
              <div
                className={`px-2 h-6 rounded-full flex items-center gap-1 text-[10px] font-mono backdrop-blur-md border ${
                  isMicActive
                    ? micLevel > 12 || isListening
                      ? 'bg-emerald-500/90 text-white border-emerald-300'
                      : 'bg-black/65 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                }`}
                title={isMicActive ? `Microphone Live (${micLevel}%)` : 'Microphone Inactive'}
              >
                {isMicActive ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
                {isMicActive && (
                  <span
                    className="w-1 bg-current rounded-full transition-all"
                    style={{ height: `${Math.max(4, Math.min(14, Math.round(micLevel / 7)))}px` }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Bottom Bar: Live Gaze / Suspicious Status */}
          <div className="relative z-10 p-3 space-y-2">
            {isCameraActive && (
              <div
                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-semibold flex items-center gap-1.5 backdrop-blur-md border ${
                  isFrameWarning
                    ? 'bg-rose-600/90 text-white border-rose-300 animate-pulse'
                    : 'bg-black/65 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {isFrameWarning ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-200" />
                ) : (
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">{frameStatus.gazeLabel}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white truncate max-w-[130px]">
                {candidateName}
              </span>

              <div className="flex items-center gap-1.5">
                {isProctorReady ? (
                  <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Cam &amp; Mic On</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={requestCameraAndMic}
                    disabled={isRequestingMedia}
                    className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1 cursor-pointer"
                  >
                    <VideoOff className="w-3 h-3" />
                    <span>Enable Devices</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Dialogue / Speech Subtitle Bar */}
      <AnimatePresence mode="wait">
        {currentSpeechText && (
          <motion.div
            key={currentSpeechText}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed shadow-sm transition-all flex items-start gap-3 ${
              isCounterQuestionActive
                ? 'bg-rose-50/90 border-rose-200 text-rose-950 ring-1 ring-rose-200'
                : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                isCounterQuestionActive
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-black text-white'
              }`}
            >
              {isCounterQuestionActive ? <Zap className="w-4 h-4 text-amber-300" /> : 'AI'}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-gray-500">
                  {persona.name}
                </span>
                {isCounterQuestionActive && (
                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-rose-200 text-rose-800">
                    Live Counter-Challenge
                  </span>
                )}
              </div>
              <p className="font-medium text-gray-800 leading-relaxed">{currentSpeechText}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
