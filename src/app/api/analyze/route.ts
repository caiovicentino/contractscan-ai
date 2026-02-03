import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const text = formData.get('text') as string | null;

    let contractText = '';

    if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      // Only support text files for now
      if (file.type === 'application/pdf') {
        return NextResponse.json(
          { error: 'PDF support coming soon! For now, please paste the contract text instead.' },
          { status: 400 }
        );
      }
      
      contractText = buffer.toString('utf-8');
    } else if (text) {
      contractText = text;
    } else {
      return NextResponse.json(
        { error: 'No contract provided' },
        { status: 400 }
      );
    }

    if (contractText.length < 100) {
      return NextResponse.json(
        { error: 'Contract text is too short. Please provide a complete contract.' },
        { status: 400 }
      );
    }

    // Truncate if too long (to manage token limits)
    const maxLength = 15000;
    if (contractText.length > maxLength) {
      contractText = contractText.substring(0, maxLength) + '\n\n[Contract truncated due to length...]';
    }

    const systemPrompt = `You are an expert contract analyst specializing in protecting freelancers and small businesses from unfair contract terms. Your job is to analyze contracts and explain them in plain, simple language that anyone can understand.

When analyzing a contract, you must:
1. Identify the overall risk level (low, medium, or high)
2. Summarize what the contract is about in 2-3 sentences
3. List all key obligations the signing party is agreeing to
4. Identify any red flags or potentially problematic clauses
5. Note all financial terms (payment amounts, fees, penalties)
6. List any important dates or deadlines
7. Provide actionable recommendations

Be specific and cite actual language from the contract when highlighting issues. Always explain WHY something is a concern, not just that it is.

Respond in JSON format with this structure:
{
  "summary": "Brief summary of the contract",
  "riskLevel": "low" | "medium" | "high",
  "keyObligations": ["obligation 1", "obligation 2", ...],
  "redFlags": ["red flag 1 with explanation", "red flag 2 with explanation", ...],
  "financialTerms": ["term 1", "term 2", ...],
  "importantDates": ["date 1 and what it means", "date 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Please analyze this contract:\n\n${contractText}` },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 2000,
    });

    const analysisText = response.choices[0]?.message?.content;
    if (!analysisText) {
      throw new Error('No analysis generated');
    }

    const analysis = JSON.parse(analysisText);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Analysis failed' },
      { status: 500 }
    );
  }
}

export const runtime = 'nodejs';
