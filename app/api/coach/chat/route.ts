import { NextResponse } from 'next/server';
import { generateCoachResponse } from '@/lib/rag-engine';

export const dynamic = 'force-dynamic';

const GEMINI_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, profile, history = [] } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query text is required.' }, { status: 400 });
    }

    // Retrieve grounded Placify rubric sources first (RAG)
    const ragGrounded = generateCoachResponse(query, profile);
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey.trim().length >= 10) {
      const recentTurns = Array.isArray(history)
        ? history
            .slice(-4)
            .map((m: any) => `${m.sender === 'user' ? 'Student' : 'Coach'}: ${m.text}`)
            .join('\n')
        : '';

      const prompt = `You are Placify's RAG-grounded Placement & Career Coach. Give practical, specific, hallucination-free advice tailored to this candidate's actual profile.

Candidate Profile:
- Name: ${profile?.name || 'Candidate'}
- Target Role: ${profile?.targetRole || 'Fullstack Software Engineer'}
- University: ${profile?.university || 'Not specified'} (Tier ${profile?.tier || 2})
- CGPA: ${profile?.cgpa || 'N/A'}
- Verified Skills: ${(profile?.verifiedSkills || []).join(', ') || 'None added yet'}
- Resume ATS Score: ${profile?.resumeAtsScore || 0}/100
- Placement Probability: ${profile?.placementProbability || 0}%

Retrieved Grounded Knowledge Context:
${ragGrounded.reply}

Recent Conversation:
${recentTurns}

Student's Question:
"${query}"

Guidelines:
- Directly answer the student's question using their real metrics and verified skills above (do not invent projects or scores they don't have).
- Keep the response crisp, structured with clear bullet points, and actionable in 120-200 words.`;

      for (const model of GEMINI_MODELS) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 550,
              },
            }),
            signal: AbortSignal.timeout(15000),
          });

          if (!res.ok) continue;

          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return NextResponse.json({
              success: true,
              provider: 'gemini-rag',
              reply: text,
              sources: ragGrounded.sources,
            });
          }
        } catch {
          continue;
        }
      }
    }

    // Fallback to deterministic local RAG response
    return NextResponse.json({
      success: true,
      provider: 'local-rag',
      reply: ragGrounded.reply,
      sources: ragGrounded.sources,
    });
  } catch (error: any) {
    console.error('[AI Coach Chat API Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Coach request failed.' },
      { status: 500 }
    );
  }
}
