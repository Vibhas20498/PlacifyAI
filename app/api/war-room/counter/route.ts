import { NextResponse } from 'next/server';
import {
  generateCounterQuestion,
  evaluateMultiTurnDefense,
} from '@/lib/placement-war-room/interviewer-engine';

export const dynamic = 'force-dynamic';

const GEMINI_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
];

async function callGeminiJson(prompt: string): Promise<any | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length < 10) return null;

  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 450,
          },
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) continue;

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleanJson = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch {
      continue;
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      mode = 'counter',
      companyKey = 'tcs-digital',
      round = 'technical',
      topic = '',
      originalQuestion = '',
      candidateAnswer = '',
      counterQuestion = '',
      counterAnswer = '',
      expectedPoints = [],
      personaName = 'Interviewer',
    } = body;

    if (mode === 'counter') {
      const prompt = `You are ${personaName}, a senior corporate interviewer conducting a live ${round === 'hr' ? 'executive HR & behavioral' : 'technical architecture'} round for ${companyKey}.

Original Question asked to the candidate:
"${originalQuestion}"

Candidate's initial answer:
"${candidateAnswer}"

Your task: Ask ONE sharp, realistic, probing follow-up counter-question that directly references a specific technical choice, claim, or gap in what the candidate actually said. Challenge their trade-offs, edge cases, failure modes, or leadership maturity. Do not repeat the original question. Keep it conversational and concise (2-3 sentences max) because it will be spoken aloud.

Return ONLY valid JSON with no markdown:
{
  "counterQuestion": "${personaName}: <your direct spoken follow-up question>",
  "challengeAngle": "<short 6-10 word summary of what you are probing>"
}`;

      const aiRes = await callGeminiJson(prompt);
      if (aiRes?.counterQuestion) {
        return NextResponse.json({
          success: true,
          provider: 'gemini',
          counterQuestion: String(aiRes.counterQuestion),
          challengeAngle: String(aiRes.challengeAngle || 'Probing architectural trade-offs and edge cases.'),
        });
      }

      const fallback = generateCounterQuestion({
        companyKey,
        round,
        topic,
        originalQuestion,
        candidateAnswer,
        personaName,
      });
      return NextResponse.json({
        success: true,
        provider: 'local-rubric',
        ...fallback,
      });
    }

    // Mode: 'evaluate'
    const evalPrompt = `You are ${personaName}, grading a candidate's 2-turn ${round === 'hr' ? 'HR leadership' : 'technical defense'} interview exchange for ${companyKey}.

Original Question: "${originalQuestion}"
Initial Answer: "${candidateAnswer}"
Your Follow-up Counter-Question: "${counterQuestion}"
Candidate's Rebuttal Defense: "${counterAnswer}"
Expected Key Concepts: ${JSON.stringify(expectedPoints)}

Grade strictly and realistically on a 0-100 scale. Return ONLY valid JSON with no markdown:
{
  "score": 78,
  "feedback": "2-sentence constructive feedback referencing specific strengths and gaps from their rebuttal.",
  "breakdown": {
    "technicalDepth": 80,
    "counterDefense": 76,
    "clarity": 78
  }
}`;

    const aiEval = await callGeminiJson(evalPrompt);
    if (aiEval && typeof aiEval.score === 'number' && aiEval.feedback && aiEval.breakdown) {
      return NextResponse.json({
        success: true,
        provider: 'gemini',
        score: Math.max(25, Math.min(98, Math.round(aiEval.score))),
        feedback: String(aiEval.feedback),
        breakdown: {
          technicalDepth: Math.max(25, Math.min(100, Math.round(aiEval.breakdown.technicalDepth || aiEval.score))),
          counterDefense: Math.max(25, Math.min(100, Math.round(aiEval.breakdown.counterDefense || aiEval.score))),
          clarity: Math.max(25, Math.min(100, Math.round(aiEval.breakdown.clarity || aiEval.score))),
        },
      });
    }

    const fallbackEval = evaluateMultiTurnDefense(
      originalQuestion,
      candidateAnswer,
      counterQuestion,
      counterAnswer,
      expectedPoints,
      round === 'hr'
    );
    return NextResponse.json({
      success: true,
      provider: 'local-rubric',
      ...fallbackEval,
    });
  } catch (error: any) {
    console.error('[War Room Counter API Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Counter-question generation failed.' },
      { status: 500 }
    );
  }
}
