import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import { ArrowLeft, FileText } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions',
  description:
    'Review bizradar subscription terms, service SLAs, acceptable use guidelines, and government tender data usage policies.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-8 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <FileText className="w-8 h-8 text-indigo-600" />
          <h1 className="text-3xl font-black">Terms & Conditions</h1>
        </div>
        <p className="text-xs text-slate-500 mb-8">Effective Date: November 2026</p>

        <div className="space-y-6 text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">1. Subscription Services</h3>
            <p>BizRadar provides software-as-a-service access on monthly or annual renewal plans. Failure to renew may lead to suspension of write access, but your historical invoice data will remain available for export for 90 days.</p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">2. Commercial & Tender Disclaimers</h3>
            <p>Government tender summaries and market commodity indexes are compiled from public portals and algorithmic aggregations for intelligence purposes. Users must independently verify tender conditions directly on official e-procurement portals before executing bid bonds.</p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">3. Acceptable Use</h3>
            <p>You agree not to reverse engineer the application, attempt unauthorized cross-tenant data requests, or upload malicious payloads through file uploads.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
