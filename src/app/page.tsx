import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-24 lg:pt-48 lg:pb-32">
        {/* Abstract background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="container mx-auto px-4 max-w-5xl text-center relative z-10">
          <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm text-zinc-300 mb-8 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            Pricing data updated May 2025
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
            Stop overpaying for AI tools.
          </h1>
          
          <p className="text-xl md:text-2xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Startups waste thousands a year on the wrong AI tiers and unused seats. Get an instant, free audit of your AI spend—no login required.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/audit">
              <Button size="lg" className="h-14 px-8 text-lg font-semibold bg-emerald-500 text-black hover:bg-emerald-400 rounded-full transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]">
                Start Free Audit
              </Button>
            </Link>
            <p className="text-sm text-zinc-500 sm:hidden">Takes 2 minutes. No credit card.</p>
          </div>
          <p className="text-sm text-zinc-500 hidden sm:block mt-4">Takes 2 minutes. No login or credit card required.</p>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-zinc-950/50 border-y border-zinc-900">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-16">How SpendLens Works</h2>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 text-2xl font-bold text-emerald-500">1</div>
              <h3 className="text-xl font-semibold mb-3">Select Your Stack</h3>
              <p className="text-zinc-400 leading-relaxed">Tell us what AI tools you currently pay for, your team size, and primary use cases.</p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 text-2xl font-bold text-emerald-500">2</div>
              <h3 className="text-xl font-semibold mb-3">Instant Analysis</h3>
              <p className="text-zinc-400 leading-relaxed">Our engine compares your spend against current pricing data to find waste and alternatives.</p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 text-2xl font-bold text-emerald-500">3</div>
              <h3 className="text-xl font-semibold mb-3">Get Your Report</h3>
              <p className="text-zinc-400 leading-relaxed">Receive a shareable breakdown of exactly how to optimize your tiers and save money.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Block (Mocked) */}
      <section className="py-24">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <p className="text-sm font-semibold text-emerald-500 uppercase tracking-widest mb-8">Trusted by smart founders</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-center opacity-50 grayscale">
             {/* Mock logos text */}
             <div className="text-xl font-bold font-serif">Acme Corp</div>
             <div className="text-xl font-bold tracking-tighter">Globex</div>
             <div className="text-xl font-bold italic">Soylent</div>
             <div className="text-xl font-bold uppercase">Initech</div>
          </div>
          <p className="text-xs text-zinc-600 mt-8">* Mocked for demonstration</p>
        </div>
      </section>
    </div>
  );
}
