import { ImageResponse } from 'next/og';
import { supabase } from '@/lib/supabase';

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
    const isOptimal = result.isOptimal;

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
                  That's ${(savings * 12).toLocaleString()}/yr.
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
  } catch (e: any) {
    console.error(e);
    return new Response(`Failed to generate image`, {
      status: 500,
    });
  }
}
