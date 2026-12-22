import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import { ArrowLeft, Shield } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description:
    'Read the bizradar Privacy Policy detailing multi-tenant data isolation, GST record security, and Indian Digital Personal Data Protection (DPDP) compliance.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-8 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-indigo-600" />
          <h1 className="text-3xl font-black">Privacy Policy</h1>
        </div>
        <p className="text-xs text-slate-500 mb-8">Last updated: November 2026</p>

        <div className="space-y-6 text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">1. Data Isolation & Multi-Tenancy</h3>
            <p>BizRadar enforces strict business-level tenancy. Every customer, quotation, invoice, expense, and project record is partitioned using cryptographic and relational safeguards. Users outside your verified business membership are strictly barred from querying or accessing your records.</p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">2. Information Collection</h3>
            <p>We collect essential operational data such as your business name, GSTIN, registered phone number, employee emails, and transaction line items solely for generating invoices, calculating taxes, and offering accurate market price comparisons.</p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">3. Indian Data Protection</h3>
            <p>All data is hosted securely in compliance with the Digital Personal Data Protection (DPDP) Act of India. We do not sell, rent, or share your proprietary pricing or customer registers with any third-party advertisers.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
