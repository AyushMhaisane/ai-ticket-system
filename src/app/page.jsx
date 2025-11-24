'use client';

import Link from 'next/link';
import { Shield, Zap, Users, ArrowRight, Layout } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      
      {/* --- 1. Navigation Bar --- */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo Section */}
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Layout className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              Smart-Assign TMS
            </span>
          </div>

          {/* Login / Signup Buttons */}
          <nav className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
              Log In
            </Link>
            <Link href="/auth/signup?role=USER" className="group flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg">
              Sign Up
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </nav>
        </div>
      </header>

      {/* --- 2. Hero Section --- */}
      <main className="flex-grow flex items-center justify-center relative overflow-hidden">
        
        {/* Background Blob decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-200/30 blur-[100px] rounded-full -z-10" />

        <div className="container mx-auto px-4 py-16 flex flex-col md:flex-row items-center gap-12">
          
          {/* Text Content */}
          <div className="flex-1 space-y-6 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wide">
              <Zap className="w-3 h-3" />
              AI-Powered Routing
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Resolve Issues <br />
              <span className="text-indigo-600">Faster & Smarter.</span>
            </h1>
            
            <p className="text-lg text-slate-600 max-w-lg mx-auto md:mx-0 leading-relaxed">
              Stop burnout and protect momentum. Our system uses intelligent rules to match tickets with the perfect Moderator instantly.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-4">
              <Link href="/login" className="px-8 py-3 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition shadow-lg">
                Get Started
              </Link>
              <Link href="/about" className="px-8 py-3 bg-white text-slate-700 border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 transition">
                Learn More
              </Link>
            </div>
          </div>

          {/* Hero Visual (Feature Grid) */}
          <div className="flex-1 w-full max-w-md">
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 space-y-6">
              {/* Feature 1 */}
              <div className="flex items-start gap-4">
                <div className="bg-green-100 p-3 rounded-lg text-green-600">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Burnout Protection</h3>
                  <p className="text-sm text-slate-500">Automatically routes work away from overloaded moderators.</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Skill Matching</h3>
                  <p className="text-sm text-slate-500">Assigns tickets based on expertise and experience level.</p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex items-start gap-4">
                <div className="bg-purple-100 p-3 rounded-lg text-purple-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Smart Preemption</h3>
                  <p className="text-sm text-slate-500">Handles critical issues without breaking moderator momentum.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- 3. Footer --- */}
      <footer className="py-8 text-center text-slate-500 text-sm border-t border-slate-200">
        © {new Date().getFullYear()} Smart-Assign TMS. Built for speed.
      </footer>
    </div>
  );
}