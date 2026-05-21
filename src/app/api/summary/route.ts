import { NextResponse } from 'next/server';
import { generateSummary } from '@/lib/anthropic';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { slug, result } = body;

    if (!slug || !result) {
      return NextResponse.json({ error: 'Missing slug or result' }, { status: 400 });
    }

    // Generate AI summary
    const { summary, isAiFallback } = await generateSummary(result);

    // Update the audit record with the summary
    const updatedResult = { ...result, summary };
    const { error } = await supabase
      .from('audits')
      .update({ result: updatedResult })
      .eq('slug', slug);

    if (error) {
      console.error('Failed to update audit with summary', error);
    }

    return NextResponse.json({ summary, isAiFallback });
  } catch (err) {
    console.error('Summary API error', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
