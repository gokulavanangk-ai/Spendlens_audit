import { ImageResponse } from 'next/og';

/*
 * IMPLEMENTATION PLAN: OG Images via @vercel/og (Satori)
 * 
 * 1. Files modified: `src/app/api/og/[slug]/route.tsx`
 * 2. Dependencies: `@vercel/og` (built into Next.js App Router)
 * 3. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
 * 4. Step-by-step implementation order:
 *    a) Export `runtime = 'edge'` for low-latency generation.
 *    b) Extract `slug` from the request `params`.
 *    c) Fetch the audit `result` JSON from Supabase using the REST API (since pg won't work on edge).
 *    d) Calculate layout dynamically. If `totalMonthlySavings` > 0, show savings; else show "Highly Optimized".
 *    e) Return `ImageResponse` with embedded React (HTML/CSS layout).
 * 5. Edge cases and failure modes:
 *    - Slug not found: Catch error and return a 500 error response.
 *    - Database timeout: Edge function times out (10s limit). Handled via basic try/catch.
 * 6. How to test locally:
 *    - Complete an audit to generate a `slug`.
 *    - Navigate browser to `http://localhost:3000/api/og/{slug}`.
 *    - Check the resulting 1200x630 image. Use `ngrok` + Twitter Card Validator to verify social unfurling.
 */

export const runtime = 'edge';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    // Fetch data from supabase via REST since this is edge
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy';
    
    const res = await fetch(`${supabaseUrl}/rest/v1/audits?slug=eq.${slug}&select=result`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });

    if (!res.ok) {
      throw new Error('Audit not found');
    }

    const data = await res.json();
    if (!data || data.length === 0) {
      throw new Error('Audit not found');
    }

    const result = data[0].result;
    const savings = result.totalMonthlySavings || 0;
    // Check if any tool has savings
    const isOptimal = savings === 0;

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#09090b', // zinc-950
            fontFamily: 'Inter',
            color: 'white',
            padding: '40px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(to bottom right, #18181b, #09090b)',
              border: '1px solid #27272a', // zinc-800
              borderRadius: '24px',
              padding: '60px',
              width: '80%',
              height: '80%',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
               <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
              <span style={{ fontSize: '32px', fontWeight: 600, color: '#a1a1aa' }}>SpendLens Audit</span>
            </div>
            <div style={{ display: 'flex', fontSize: 30, color: '#a1a1aa', marginTop: 10 }}>It&apos;s time to optimize.</div>

            {isOptimal ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '72px', fontWeight: 800, color: '#10b981', marginBottom: '16px' }}>
                  Highly Optimized
                </span>
                <span style={{ fontSize: '24px', color: '#a1a1aa', textAlign: 'center' }}>
                  This team is running an efficient AI stack.
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '24px', color: '#a1a1aa', marginBottom: '8px' }}>
                  Potential Savings Found
                </span>
                <span style={{ fontSize: '96px', fontWeight: 800, color: '#10b981', marginBottom: '16px' }}>
                  ${savings.toLocaleString()}<span style={{ fontSize: '48px', color: '#71717a' }}>/mo</span>
                </span>
                <span style={{ fontSize: '24px', color: '#a1a1aa' }}>
                  That&apos;s ${(savings * 12).toLocaleString()}/yr.
                </span>
              </div>
            )}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: unknown) {
    console.error(e);
    return new Response(`Failed to generate image`, {
      status: 500,
    });
  }
}
