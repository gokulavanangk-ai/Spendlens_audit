import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { leadRateLimit } from '@/lib/rateLimit';
import { sendLeadEmail } from '@/lib/resend';

const leadSchema = z.object({
  slug: z.string(),
  email: z.string().email(),
  companyName: z.string().optional(),
  role: z.string().optional(),
  teamSize: z.number().optional(),
  honeypot: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    // 1. Rate limiting
    if (leadRateLimit) {
      const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
      const { success } = await leadRateLimit.limit(ip);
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
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid data', details: parsed.error }, { status: 400 });
    }

    const input = parsed.data;

    // 4. Look up audit to get the ID and savings amount
    const { data: audit, error: auditError } = await supabase
      .from('audits')
      .select('id, result')
      .eq('slug', input.slug)
      .single();

    if (auditError || !audit) {
      return NextResponse.json({ error: 'Audit not found' }, { status: 404 });
    }

    const savings = audit.result.totalMonthlySavings || 0;
    const credexRelevant = audit.result.credexRelevant || false;

    // 5. Store lead
    const { error: insertError } = await supabase.from('leads').insert({
      audit_id: audit.id,
      email: input.email,
      company_name: input.companyName,
      role: input.role,
      team_size: input.teamSize,
      monthly_savings: savings,
    });

    if (insertError) {
      console.error('Lead insert error', insertError);
      // We can fail gracefully here or hard error
    }

    // 6. Send email
    await sendLeadEmail(input.email, savings, credexRelevant);

    return NextResponse.json({ success: true, message: 'Lead captured successfully' });
  } catch (err) {
    console.error('Lead API error', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
