import { NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { runAudit } from '@/lib/audit/engine';
import type { AuditInput } from '@/types';
import { generateSummary } from '@/lib/anthropic';
import { supabase } from '@/lib/supabase';
import { auditRateLimit } from '@/lib/rateLimit';

/*
 * IMPLEMENTATION PLAN: Abuse Protection via Upstash Redis + Honeypot field
 * 
 * 1. Files modified: `src/app/api/audit/route.ts` and `src/app/api/leads/route.ts`
 * 2. Dependencies: `@upstash/ratelimit`, `@upstash/redis` (already installed)
 * 3. Environment Variables: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
 * 4. Step-by-step implementation order:
 *    a) Check for honeypot field. If present, immediately reject with 400.
 *    b) Identify IP address from `x-forwarded-for` header.
 *    c) Check Upstash Redis limit (10 requests/hour/IP).
 *    d) If limit exceeded, return a user-friendly 429 response, not a 500 error.
 * 5. Edge cases/failure modes:
 *    - If Upstash Redis is unreachable, the rate limiter is configured to fail open or we handle the exception.
 *    - If the user is running locally without Upstash env vars, we bypass rate limiting gracefully.
 * 6. Local testing:
 *    - Set invalid Redis tokens to ensure graceful bypass or failure.
 *    - Hit the API 11 times from Postman to trigger the 429 "Too many requests".
 *    - Submit a payload with `honeypot: "bot_filled_this"` to ensure a 400 rejection.
 * 7. Tradeoff (Upstash vs In-memory):
 *    - Upstash introduces an external dependency and requires env vars on day 1.
 *    - In-memory rate limiting (e.g., using a Map) would avoid this, but it fails in serverless environments (Vercel) because each request might hit a different stateless Edge/Serverless function execution environment, meaning the IP count wouldn't be tracked globally.
 */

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
        return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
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
    const auditResult = runAudit(input as AuditInput);
    
    // 5. Generate AI Summary Synchronously
    const { summary } = await generateSummary(auditResult);
    auditResult.summary = summary; // Could be a real string or a fallback template or null

    // 6. Generate slug
    const slug = nanoid(8);

    // 7. Store in Supabase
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
