import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import { Radar, ArrowLeft, Target, Shield, Users, Award } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'About',
  description:
    'Learn how bizradar empowers Indian contractors, interior designers, wholesalers, electrical shops, and manufacturers with unified ERP, market intelligence, and government tender radar.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-8 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-600/30">
            <Radar className="w-6 h-6" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">About BizRadar</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            Empowering Indian businesses with modern enterprise management, local market intelligence, and public procurement opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Target className="w-8 h-8 text-indigo-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Our Mission</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              To dismantle the complexity of traditional ERPs by providing contractors, retailers, manufacturers, and designers with an integrated tool that not only records what happened inside their business, but alerts them to what is happening in their market.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Shield className="w-8 h-8 text-emerald-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Architecture & Privacy</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every business record in BizRadar is protected with tenant-level authorization and strict row-level isolation. Your pricing strategies, client lists, and financial statements remain strictly confidential.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-indigo-600 text-white text-center">
          <h3 className="text-2xl font-bold mb-2">Join hundreds of growing businesses</h3>
          <p className="text-xs text-indigo-100 max-w-md mx-auto mb-6">
            Get started in under 3 minutes with our automated business onboarding wizard.
          </p>
          <Link href="/register" className="inline-flex px-6 py-3 rounded-xl bg-white text-indigo-600 font-bold text-xs shadow-md hover:bg-slate-50 transition-all">
            Start Free 14-Day Trial
          </Link>
        </div>
      </div>
    </div>
  );
}
