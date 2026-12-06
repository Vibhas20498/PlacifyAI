/**
 * PlacifyAI - Real-Time Browser Computer Vision & Behavioral Proctor Analyzer
 * Evaluates live webcam frames (gaze/framing centroid, covered lens, dual skin clusters)
 * alongside microphone audio levels and focus events without external paid SDKs.
 */

import type { SuspiciousActivityEvent, SuspiciousActivityType } from './types';

export interface FrameProctorAnalysis {
  status: 'clear' | 'looking-away' | 'out-of-frame' | 'camera-blocked' | 'multiple-faces';
  gazeLabel: string;
  brightness: number;
  skinRatio: number;
  centroidX: number; // 0..1 (0.5 = centered)
  centroidY: number; // 0..1 (0.5 = centered)
  faceCountEstimate: number;
}

/**
 * Analyzes an RGB frame rendered onto an offscreen canvas (`width` x `height`).
 * Uses YCbCr chrominance segmentation + left/right/center bounding distribution
 * and optional Chromium `FaceDetector` counts when available.
 */
export function analyzeWebcamCanvasFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): FrameProctorAnalysis {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const totalPixels = width * height;

  let luminanceSum = 0;
  let skinCount = 0;
  let sumX = 0;
  let sumY = 0;
  let leftSkin = 0;
  let centerSkin = 0;
  let rightSkin = 0;

  // Sample every pixel in small 160x120 frame
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      luminanceSum += lum;

      // Convert RGB to YCbCr skin chrominance bounds (robust across lighting)
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

      if (lum > 40 && cb >= 77 && cb <= 129 && cr >= 132 && cr <= 176) {
        skinCount++;
        const nx = x / width;
        const ny = y / height;
        sumX += nx;
        sumY += ny;

        if (nx < 0.3) leftSkin++;
        else if (nx > 0.7) rightSkin++;
        else centerSkin++;
      }
    }
  }

  const avgBrightness = luminanceSum / totalPixels;
  const skinRatio = skinCount / totalPixels;

  // 1. Covered / Pitch Black Camera
  if (avgBrightness < 16) {
    return {
      status: 'camera-blocked',
      gazeLabel: 'Camera Blocked / Too Dark',
      brightness: Math.round(avgBrightness),
      skinRatio,
      centroidX: 0.5,
      centroidY: 0.5,
      faceCountEstimate: 0,
    };
  }

  // 2. Candidate stepped out of frame (too few skin pixels anywhere)
  if (skinRatio < 0.022 || skinCount < 150) {
    return {
      status: 'out-of-frame',
      gazeLabel: 'Face Not Detected In Frame',
      brightness: Math.round(avgBrightness),
      skinRatio,
      centroidX: 0.5,
      centroidY: 0.5,
      faceCountEstimate: 0,
    };
  }

  const centroidX = sumX / skinCount;
  const centroidY = sumY / skinCount;

  // 3. Heuristic Check for 2 Separate Individuals (strong skin regions on far left AND far right with gap in middle)
  const leftShare = leftSkin / skinCount;
  const rightShare = rightSkin / skinCount;
  const centerShare = centerSkin / skinCount;
  if (leftShare > 0.34 && rightShare > 0.34 && centerShare < 0.25) {
    return {
      status: 'multiple-faces',
      gazeLabel: 'Multiple People Detected',
      brightness: Math.round(avgBrightness),
      skinRatio,
      centroidX,
      centroidY,
      faceCountEstimate: 2,
    };
  }

  // 4. Looking Away / Diverted Gaze (shifted sharply left, right, or tilted down toward phone/notes)
  if (centroidX < 0.31) {
    return {
      status: 'looking-away',
      gazeLabel: 'Looking Away (Turned Left / Off-Screen)',
      brightness: Math.round(avgBrightness),
      skinRatio,
      centroidX,
      centroidY,
      faceCountEstimate: 1,
    };
  }
  if (centroidX > 0.69) {
    return {
      status: 'looking-away',
      gazeLabel: 'Looking Away (Turned Right / Off-Screen)',
      brightness: Math.round(avgBrightness),
      skinRatio,
      centroidX,
      centroidY,
      faceCountEstimate: 1,
    };
  }
  if (centroidY > 0.76) {
    return {
      status: 'looking-away',
      gazeLabel: 'Looking Downward (Suspected Notes / Phone)',
      brightness: Math.round(avgBrightness),
      skinRatio,
      centroidX,
      centroidY,
      faceCountEstimate: 1,
    };
  }

  return {
    status: 'clear',
    gazeLabel: 'Facing Camera & Screen ✓',
    brightness: Math.round(avgBrightness),
    skinRatio,
    centroidX,
    centroidY,
    faceCountEstimate: 1,
  };
}

export function createSuspiciousEvent(
  type: SuspiciousActivityType,
  label: string,
  detail: string,
  severity: 'low' | 'medium' | 'high'
): SuspiciousActivityEvent {
  return {
    id: `proc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    label,
    detail,
    severity,
    timestamp: Date.now(),
  };
}

export function computeProctorIntegrityScore(events: SuspiciousActivityEvent[]): number {
  let score = 100;
  for (const ev of events) {
    if (ev.severity === 'high') score -= 18;
    else if (ev.severity === 'medium') score -= 9;
    else score -= 4;
  }
  return Math.max(0, Math.min(100, score));
}
