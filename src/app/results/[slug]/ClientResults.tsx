"use client"

import { useState, useEffect } from 'react'
import { AuditResult, ToolAuditResult } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ClientResults({ slug, initialResult }: { slug: string, initialResult: AuditResult }) {
  const [result, setResult] = useState<AuditResult>(initialResult)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Trigger AI summary if missing
  useEffect(() => {
    if (!result.summary) {
      fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, result })
      })
      .then(r => r.json())
      .then(data => {
        if (data.summary) {
          setResult(prev => ({ ...prev, summary: data.summary }))
        }
      })
      .catch(console.error)
    }
  }, [slug, result])

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, email })
      })
      setSubmitted(true)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    alert("Link copied!")
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      
      {/* HERO SECTION */}
      <div className="text-center space-y-4">
        {result.isOptimal ? (
          <div>
            <h1 className="text-5xl font-extrabold text-emerald-500 mb-4">Highly Optimized</h1>
            <p className="text-xl text-zinc-400">Your AI spend aligns perfectly with your team size and use cases.</p>
          </div>
        ) : (
          <div>
            <h2 className="text-xl text-zinc-400 uppercase tracking-widest font-semibold mb-2">Potential Savings</h2>
            <div className="text-7xl md:text-9xl font-extrabold text-emerald-500 tracking-tighter">
              ${result.totalMonthlySavings}<span className="text-4xl text-zinc-600">/mo</span>
            </div>
            <p className="text-2xl text-zinc-400 mt-4">
              That&apos;s <strong className="text-white">${result.totalAnnualSavings.toLocaleString()}</strong> back in your runway this year.
            </p>
          </div>
        )}
      </div>

      {/* AI SUMMARY */}
      <Card className="bg-zinc-900 border-zinc-800 shadow-2xl">
        <CardContent className="p-6 md:p-8">
          <div className="flex gap-4 items-start">
            <div className="mt-1 w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Executive Summary</h3>
              <p className="text-zinc-300 leading-relaxed">
                {result.summary ? result.summary : 'Analyzing your stack...'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* PER-TOOL BREAKDOWN */}
      {!result.isOptimal && (
        <div className="space-y-4">
          <h3 className="text-2xl font-bold border-b border-zinc-800 pb-2">Tool-by-Tool Breakdown</h3>
          <div className="grid gap-4">
            {result.perTool.map((tool, i) => (
              <Card key={i} className={`bg-zinc-950 border-zinc-800 overflow-hidden ${tool.monthlySavings > 0 ? 'border-l-4 border-l-emerald-500' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
                    <div>
                      <h4 className="text-xl font-bold">{tool.toolName} <span className="text-zinc-500 font-normal text-sm ml-2">Currently ${tool.currentMonthlySpend}/mo</span></h4>
                      <p className="text-zinc-400 text-sm capitalize mt-1 border border-zinc-800 inline-block px-2 py-1 rounded bg-zinc-900">{tool.recommendationType.replace('_', ' ')}</p>
                    </div>
                    {tool.monthlySavings > 0 && (
                      <div className="text-right">
                        <div className="text-2xl font-bold text-emerald-500">${tool.monthlySavings}/mo saved</div>
                      </div>
                    )}
                  </div>
                  <div className="bg-zinc-900 rounded-lg p-4 border border-zinc-800">
                    <p className="font-medium text-zinc-200 mb-2">{tool.reason}</p>
                    <p className="text-zinc-400 text-sm leading-relaxed">{tool.detail}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* LEAD CAPTURE / CREDEX CTA */}
      <div className="grid md:grid-cols-2 gap-8 mt-16">
        <Card className="bg-gradient-to-br from-zinc-900 to-black border-zinc-800 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
           <CardHeader>
            <CardTitle>Save this report</CardTitle>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="text-emerald-500 font-medium">Report sent to your email!</div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-4">
                <p className="text-sm text-zinc-400">Get a copy of this audit sent to your inbox.</p>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input 
                    type="email" 
                    required 
                    value={email} 
                    onChange={e => setEmail(e.target.value)}
                    placeholder="founder@startup.com"
                    className="bg-zinc-950 border-zinc-800"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-white text-black hover:bg-zinc-200">
                  {loading ? 'Sending...' : 'Email me the report'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {result.credexRelevant ? (
          <Card className="bg-gradient-to-br from-emerald-950 to-zinc-900 border-emerald-900/50 shadow-[0_0_30px_-10px_rgba(16,185,129,0.3)]">
            <CardHeader>
              <CardTitle className="text-emerald-400">Maximize Your Savings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-zinc-300">
                Because your AI spend is substantial, you qualify for <strong>Credex volume discounts</strong>. 
                We source overforecast credits from other companies, allowing you to get the exact same tools for 15-30% less.
              </p>
              <Button className="w-full bg-emerald-500 text-black hover:bg-emerald-400" onClick={() => window.open('https://credex.rocks', '_blank')}>
                Book Credex Consultation
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-zinc-900 border-zinc-800 flex flex-col justify-center items-center text-center p-6">
             <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
             </div>
             <h3 className="font-semibold mb-2">Share with your team</h3>
             <p className="text-sm text-zinc-400 mb-4">This URL is permanent and strips out identifying company info.</p>
             <Button variant="outline" onClick={copyLink} className="border-zinc-700 w-full">Copy Share Link</Button>
          </Card>
        )}
      </div>
      
      {/* Share button for CredexCTA view */}
      {result.credexRelevant && (
        <div className="text-center pt-8">
           <Button variant="ghost" onClick={copyLink} className="text-zinc-400">Copy Share Link</Button>
        </div>
      )}
    </div>
  )
}
