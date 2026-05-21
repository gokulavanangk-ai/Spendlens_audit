import { NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { runAudit, type ToolEntry } from '@/lib/audit/engine';
import { supabase } from '@/lib/supabase';
import { auditRateLimit } from '@/lib/rateLimit';

const auditSchema = z.object({
  tools: z.array(
    z.object({
      toolId: z.string(),
      planId: z.string(),
      seats: z.number().min(1),
      currentMonthlySpend: z.number().min(0),
    })
  ).min(1, 'Please select at least one tool'),
  teamSize: z.number().min(1),
  primaryUseCase: z.enum(['coding', 'writing', 'data', 'research', 'mixed']),
  honeypot: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    // 1. Rate limiting
    if (auditRateLimit) {
      const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
      const { success } = await auditRateLimit.limit(ip);
      if (!success) {
        return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
      }
    }

    const body = await req.json();

    // 2. Honeypot check
    if (body.honeypot) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    // 3. Validate input
    const parsed = auditSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid data', details: parsed.error }, { status: 400 });
    }

    const input = parsed.data;

    // 4. Run pure audit logic
    const auditResult = runAudit(input as any);
    const slug = nanoid(8);

    // 5. Store in Supabase
    // We store the input and the calculated result
    const { error: dbError } = await supabase.from('audits').insert({
      slug,
      input,
      result: auditResult,
    });

    if (dbError) {
      console.error('Supabase insert error', dbError);
      return NextResponse.json({ error: 'Failed to save audit' }, { status: 500 });
    }

    return NextResponse.json({ slug, result: auditResult });
  } catch (err) {
    console.error('Audit API error', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
