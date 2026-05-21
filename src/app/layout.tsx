import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://spendlens.vercel.app"),
  title: "SpendLens | AI Spend Audit for Startups",
  description: "Instantly audit your startup's AI tool spend. Find overspend, discover cheaper alternatives, and get a personalized savings report.",
  openGraph: {
    title: "SpendLens | AI Spend Audit for Startups",
    description: "Instantly audit your startup's AI tool spend. Find overspend and discover cheaper alternatives.",
    url: "https://spendlens.credex.rocks", // to be updated
    siteName: "SpendLens",
    images: [
      {
        url: "/og-default.png", // default OG
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SpendLens | AI Spend Audit",
    description: "Stop overpaying for AI tools. Get an instant, free audit.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-black text-white min-h-screen flex flex-col`}>
        {/* Navigation Bar */}
        <header className="border-b border-zinc-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
            <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-black">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              SpendLens
            </div>
            <nav>
              <a href="https://credex.rocks" target="_blank" rel="noopener noreferrer" className="text-sm text-zinc-400 hover:text-white transition-colors">
                By Credex
              </a>
            </nav>
          </div>
        </header>

        <main className="flex-1 flex flex-col">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-zinc-900 bg-zinc-950 py-12 mt-auto">
          <div className="container mx-auto px-4 text-center text-zinc-500 max-w-5xl">
            <p className="mb-4">&copy; {new Date().getFullYear()} SpendLens by Credex. All rights reserved.</p>
            <p className="text-sm">Pricing data last verified May 2025.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
