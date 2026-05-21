import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import ClientResults from './ClientResults' // We will extract the interactive bits

interface PageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://spendlens.vercel.app'
  
  return {
    title: 'Your AI Spend Audit | SpendLens',
    openGraph: {
      title: 'AI Spend Audit Results',
      description: 'See how this startup optimized their AI infrastructure spend.',
      images: [`${baseUrl}/api/og/${slug}`],
    },
    twitter: {
      card: 'summary_large_image',
      images: [`${baseUrl}/api/og/${slug}`],
    }
  }
}

export default async function ResultsPage({ params }: PageProps) {
  const { slug } = await params;

  // SSR fetch for SEO and fast initial load
  const { data, error } = await supabase
    .from('audits')
    .select('result, input')
    .eq('slug', slug)
    .single()

  if (error || !data) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <ClientResults slug={slug} initialResult={data.result} />
    </div>
  )
}
